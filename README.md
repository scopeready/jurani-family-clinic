# Jurani Clinic website

Next.js 16 (App Router) site for Jurani Clinic, 633 N Decatur Blvd, Suite A, Las Vegas, NV 89107.
Deploys to Vercel from the `main` branch. Production domain: juranifamilyclinic.com.

## What's in it
- Every page is server-rendered with full JSON-LD (MedicalClinic, Person per provider, FAQPage, BreadcrumbList), a sitemap, robots rules and `/llms.txt` for AI search.
- **Appointment requests, not self-scheduling** (the clinic's choice). The form, the chat assistant and the `/book` page all send a request; the front office calls or texts back to confirm. Requests go to GoHighLevel when `GHL_*` is set, otherwise the site runs in preview mode and nothing is sent.
- Chat assistant with voice (read-aloud and speak-to-type). Uses the Anthropic API when `ANTHROPIC_API_KEY` is set; otherwise a built-in guided assistant.
- No tracking pixels. No symptoms or medical details are collected on the site.

## Languages
English at the site root, Spanish under `/es` (every page). Spanish text for clinic content is in `content/practice.es.json`; see CLAUDE.md.

## Edit content
All clinic facts live in **`content/practice.json`** (phones, hours, providers, services, insurance, FAQs, redirects). Change it there and every page, the schema, the assistant and `llms.txt` update together. To reuse this site for another practice, replace that file and the photos in `public/img/`.

## Run locally
```bash
npm install
cp .env.example .env.local
npm run dev      # http://localhost:3000
npm run build    # production build + type check
```

## Go-live checklist
1. Clinic approves all content (see open items in `CLAUDE.md`).
2. GHL: create the Jurani sub-account, add the HIPAA add-on, sign the BAA, then set `GHL_API_TOKEN` and `GHL_LOCATION_ID` in Vercel. Build a workflow on the `appointment-request` tag that alerts the front office and sends the 24-hour reminder.
3. Move Google Business Profile ownership from PatientPop to the clinic before the PatientPop contract ends (12/30/2026).
4. Point juranifamilyclinic.com DNS to Vercel, then set `NEXT_PUBLIC_SITE_LIVE=true` and redeploy.
5. Submit the sitemap in Google Search Console and Bing Webmaster Tools.
