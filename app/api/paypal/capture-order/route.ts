import {NextResponse} from "next/server";
export const runtime="nodejs";
const base=()=>process.env.PAYPAL_MODE==="live"?"https://api-m.paypal.com":"https://api-m.sandbox.paypal.com";
export async function POST(req:Request){
 try{
  const {orderID}=await req.json();
  if(typeof orderID!=="string"||!orderID) return NextResponse.json({error:"PayPal-Bestellnummer fehlt."},{status:400});
  const id=process.env.PAYPAL_CLIENT_ID,secret=process.env.PAYPAL_CLIENT_SECRET;
  if(!id||!secret) throw new Error("PayPal ist noch nicht eingerichtet.");
  const auth=Buffer.from(`${id}:${secret}`).toString("base64");
  const tr=await fetch(`${base()}/v1/oauth2/token`,{method:"POST",headers:{Authorization:`Basic ${auth}`,"Content-Type":"application/x-www-form-urlencoded"},body:"grant_type=client_credentials",cache:"no-store"});
  const td=await tr.json(); if(!tr.ok) throw new Error("PayPal-Anmeldung fehlgeschlagen.");
  const r=await fetch(`${base()}/v2/checkout/orders/${encodeURIComponent(orderID)}/capture`,{method:"POST",headers:{Authorization:`Bearer ${td.access_token}`,"Content-Type":"application/json"},cache:"no-store"});
  const d=await r.json();
  if(!r.ok&&d.details?.[0]?.issue!=="ORDER_ALREADY_CAPTURED") throw new Error(d.message||"Zahlung konnte nicht bestätigt werden.");
  return NextResponse.json({status:d.status||"COMPLETED"});
 }catch(e:any){return NextResponse.json({error:e.message||"Zahlungsbestätigung fehlgeschlagen."},{status:400});}
}
