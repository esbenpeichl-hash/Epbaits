# EP BAITS – Onlineshop

Next.js-Shop mit Produktverwaltung, Produktbild-Upload, Warenkorb und ausschließlicher PayPal-Zahlung.

## Enthalten
- Öffentliche Jerkbait-Shopseite
- Admin-Login und Produktverwaltung (anlegen, bearbeiten, löschen, sichtbar/unsichtbar)
- Upload von Produktfotos in Supabase Storage
- Warenkorb und PayPal Checkout in Euro
- Serverseitige Preis- und Lagerbestandsprüfung vor dem Checkout

## Einrichtung
1. Supabase-Projekt erstellen: https://supabase.com
2. In `supabase/schema.sql` beide Vorkommen von `REPLACE_WITH_YOUR_ADMIN_EMAIL` durch `Esbenp04@icloud.com` ersetzen und das SQL im Supabase SQL Editor ausführen.
3. In Supabase unter Authentication einen Benutzer mit genau dieser E-Mail anlegen und ein Passwort setzen.
4. Supabase Project URL, anon key und service role key kopieren.
5. PayPal Developer-Konto öffnen: https://developer.paypal.com/dashboard/ . Unter Apps & Credentials eine App erstellen und Client ID sowie Secret kopieren. Für erste Tests `Sandbox` verwenden.
6. `.env.example` in `.env.local` kopieren und folgende Werte eintragen:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `SUPABASE_SERVICE_ROLE_KEY` (geheim halten, niemals mit NEXT_PUBLIC beginnen)
   - `PAYPAL_CLIENT_ID`
   - `PAYPAL_CLIENT_SECRET` (geheim halten)
   - `PAYPAL_MODE=sandbox` für Tests oder `live` für echte Zahlungen
   - `NEXT_PUBLIC_SITE_URL` (lokal http://localhost:3000, live deine Shop-Domain)
   - `ADMIN_EMAIL` und `NEXT_PUBLIC_ADMIN_EMAIL` (beide identisch)
7. Lokal starten:
   ```bash
   npm install
   npm run dev
   ```
8. Shop: http://localhost:3000 · Verwaltung: http://localhost:3000/admin

## Livegang
- Repository zu GitHub pushen und als Render Web Service deployen (Build: `npm install && npm run build`, Start: `npm start`, Runtime Node).
- Alle Variablen aus `.env.local` als Render Environment Variables eintragen.
- Erst nach erfolgreichen Sandbox-Tests `PAYPAL_MODE=live` setzen und Live-Client-ID sowie Live-Secret eintragen.
- Domain in Render verbinden und `NEXT_PUBLIC_SITE_URL` auf die endgültige HTTPS-Adresse setzen.

## Vor echtem Verkauf unbedingt ergänzen/prüfen
Impressum, Datenschutzerklärung, Widerrufsbelehrung, Versandkosten/Lieferzeiten, Rückgabeinformationen, Anbieterkennzeichnung, Steuer-/Preisangaben und rechtssichere Bestell-/Checkout-Texte. Für zuverlässige Lagerbestandsbuchung und Bestellverwaltung nach Zahlung muss zusätzlich eine serverseitige Bestell-/Webhook-Verarbeitung eingerichtet und getestet werden. Der Shop ist noch nicht live, bis Supabase, PayPal und Hosting konfiguriert und getestet sind.
