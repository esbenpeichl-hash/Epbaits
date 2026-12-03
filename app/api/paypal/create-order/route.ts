import {NextResponse} from "next/server";
import {supabaseAdmin} from "@/lib/supabaseAdmin";
export const runtime="nodejs";
const base=()=>process.env.PAYPAL_MODE==="live"?"https://api-m.paypal.com":"https://api-m.sandbox.paypal.com";
async function accessToken(){
 const id=process.env.PAYPAL_CLIENT_ID,secret=process.env.PAYPAL_CLIENT_SECRET;
 if(!id||!secret) throw new Error("PayPal ist noch nicht eingerichtet.");
 const auth=Buffer.from(`${id}:${secret}`).toString("base64");
 const r=await fetch(`${base()}/v1/oauth2/token`,{method:"POST",headers:{Authorization:`Basic ${auth}`,"Content-Type":"application/x-www-form-urlencoded"},body:"grant_type=client_credentials",cache:"no-store"});
 const d=await r.json(); if(!r.ok) throw new Error(d.error_description||"PayPal-Anmeldung fehlgeschlagen."); return d.access_token as string;
}
export async function POST(req:Request){
 try{
  const {items,address,expectedTotal}=await req.json();
  if(!address||address.country!=="DE"||![address.name,address.street,address.city,address.postal].every(x=>typeof x==="string"&&x.trim().length>0&&x.length<=120)||!/^\d{5}$/.test(address.postal)) throw new Error("Bitte eine vollständige deutsche Lieferadresse eingeben.");
  if(!Array.isArray(items)||items.length===0) return NextResponse.json({error:"Warenkorb ist leer."},{status:400});
  const ids=[...new Set(items.map((x:any)=>x.id))];
  if(ids.length!==items.length) throw new Error("Doppelte Produkte im Warenkorb.");
  const {data,error}=await supabaseAdmin.from("products").select("id,name,price_cents,stock,active").in("id",ids);
  if(error||!data) throw new Error("Produkte konnten nicht geladen werden.");
  let total=0;
  const lines=items.map((item:any)=>{
   const p=data.find(x=>x.id===item.id);
   if(!p||!p.active||!Number.isInteger(item.quantity)||item.quantity<1||item.quantity>p.stock) throw new Error("Ein Produkt ist nicht verfügbar oder der Bestand reicht nicht.");
   total+=p.price_cents*item.quantity; return `${item.quantity} x ${p.name}`;
  });
  if(total<=0) throw new Error("Ungültiger Bestellbetrag.");
  const shipping=499;
  if(expectedTotal!==total+shipping) throw new Error("Preis geändert. Bitte Warenkorb aktualisieren.");
  const token=await accessToken();
  const site=process.env.NEXT_PUBLIC_SITE_URL;
  if(!site) throw new Error("Shop-Adresse fehlt in der Konfiguration.");
  const r=await fetch(`${base()}/v2/checkout/orders`,{method:"POST",headers:{Authorization:`Bearer ${token}`,"Content-Type":"application/json"},body:JSON.stringify({intent:"CAPTURE",purchase_units:[{description:lines.join(", ").slice(0,127),shipping:{name:{full_name:address.name},address:{address_line_1:address.street,admin_area_2:address.city,postal_code:address.postal,country_code:"DE"}},amount:{currency_code:"EUR",value:((total+shipping)/100).toFixed(2),breakdown:{item_total:{currency_code:"EUR",value:(total/100).toFixed(2)},shipping:{currency_code:"EUR",value:(shipping/100).toFixed(2)}}}}],application_context:{brand_name:"EP BAITS",user_action:"PAY_NOW",shipping_preference:"SET_PROVIDED_ADDRESS",return_url:`${site}/?paypal=success`,cancel_url:`${site}/?paypal=cancel`}}),cache:"no-store"});
  const order=await r.json(); if(!r.ok) throw new Error(order.message||"PayPal-Bestellung konnte nicht erstellt werden.");
  const approve=order.links?.find((x:any)=>x.rel==="approve")?.href;
  if(!approve) throw new Error("PayPal-Freigabelink fehlt.");
  const saved=await supabaseAdmin.from("shop_orders").insert({paypal_id:order.id,items:items.map((i:any)=>({id:i.id,quantity:i.quantity,name:data.find(p=>p.id===i.id)?.name})),address,total_cents:total+shipping}); if(saved.error) throw new Error("Bestellung konnte nicht gespeichert werden."); return NextResponse.json({url:approve});
 }catch(e:any){return NextResponse.json({error:e.message||"PayPal-Checkout fehlgeschlagen."},{status:400});}
}
