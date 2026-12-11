# Surakshit Nepal (सुरक्षित नेपाल)

An Android-first Expo app that helps people in Nepal get police help fast and keep a record when a
missing-person report isn't acted on.

| Tab | What it does |
| --- | --- |
| **SOS** | One tap calls 100. Sends an SMS with GPS location to up to 5 trusted contacts (picked from the phone's contacts or typed in). Lists helplines. |
| **Police** | Nearest police stations by distance, with directions and call buttons. Uses OpenStreetMap; stations seen once are cached for offline use. |
| **Missing** | Missing-person report form with a photo. Produces a PDF to hand to police or share on WhatsApp/Viber. |
| **Log** | Timestamped record of every contact with police (station, officer, registration number, response). Exports to PDF and shows the escalation steps. |
| **Rights** | What you can expect from police when someone goes missing. |

All data stays on the device (AsyncStorage). There is no backend.

## Run

```bash
npm install
npx expo start        # scan the QR code with Expo Go on Android
```

Material You colors and the contacts picker need Android 12+ for the full effect. Everything else
works in Expo Go.

## Bundle stations for offline use

`assets/data/police-stations.json` ships empty. Fill it with every police station in Nepal from
OpenStreetMap:

```bash
node scripts/fetch-stations.mjs                       # default Overpass server
node scripts/fetch-stations.mjs https://<mirror>/api/interpreter
```

## Before release

- ⚠ Verify every number in `src/constants/emergency.ts` against official sources.
- ⚠ Have the Rights and escalation text reviewed by a Nepali lawyer or legal aid organisation.
- Translate the UI fully into Nepali (labels are currently mostly English).
- Build the app: `npx eas-cli@latest build -p android`.
