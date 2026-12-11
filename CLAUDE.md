# CLAUDE.md: Jurani Clinic website

## Rules for this repo
- Single source of truth: `content/practice.json`. Never hard-code clinic facts in components.
- The clinic does NOT allow online self-scheduling. Every "book" button opens a request (`openRequest`), and copy must say the front office calls or texts to confirm. Never promise a specific time.
- Never collect symptoms, date of birth, SSN, member IDs or payment details. No analytics or ad pixels.
- Medicare facts must come from Medicare.gov and carry a source line. Keep any insurance-agency branding off this site.
- Do not name Dr. Paterno S. Jurani anywhere on the site. The ownership story is: Dr. Rosalita Jurani and her husband started the clinic in the 1980s; current owners since 2016.
- Dr. Rosalita Jurani is the **pediatrician** (newborn to 18). Do not call her a family physician or claim board certification unless the clinic confirms it.
- Medicare Advantage: accepted only through the Intermountain Health network (Alignment, Anthem, Humana, SCAN, Select Health, UnitedHealthcare/AARP), per Intermountain's affiliate directory, where Dayco and Ferrer are listed. HealthSpring (formerly Cigna Medicare) is NOT in that network; don't list it unless the clinic shows a direct HealthSpring contract. Edit `medicareMA`, `maText` and `maPcpNote` in practice.json.
- Insurance lives in `insuranceGroups` in practice.json, in five categories: Medicare, Affordable Care Act (ACA), Union and employer, Medicaid, Self-pay (group key `other`). Don't show the word "Obamacare" on the site; it stays only as a chat keyword so patients who type it still get an answer. Spanish name: "Ley del Cuidado de Salud a Bajo Precio (ACA)" (CuidadoDeSalud.gov). Each plan has a short `label` (shown) and a unique `name` (used for matching and the request form). The flat plan list is computed in lib/practice.ts.
- Medicare assignment: the clinic accepts it. CMS Doctors and Clinicians file (Data.CMS.gov, dataset mj5m-pzi6, checked 12/10/2026) shows ind_assgn=Y and grp_assgn=Y for Dayco and Ferrer under JURANI LLC (org PAC 6406833888). Dr. Jurani is not in that file (pediatrics only). Text lives in `assignment` in practice.json / practice.es.json. Re-check every December, because providers can change participation once a year; if it ever shows anything other than Y, take the claim down.
- Phones: main (702) 258-4900, text (702) 506-4750, fax (702) 534-4610. The old (775) 363-0695 number was a PatientPop tracking line; don't use it. Use only the numbers the clinic gave on its questionnaire, even where other directories differ.
- Abhinav Sinha, MD no longer works at the clinic (still listed in Intermountain's directory). Never add him.

## English and Spanish
- Every page lives in `app/[lang]/`. `proxy.ts` serves English at the root (rewrites `/x` to `/en/x`) and Spanish at `/es/x`; `/en/...` URLs redirect to the clean English URL.
- English facts stay in `content/practice.json`. Spanish wording for that content is in `content/practice.es.json` (keyed by service slug, provider key, visit-type name and insurance-group key); `content(lang)` in lib/practice.ts merges them. When you add or change content in English, update the Spanish file too.
- UI strings sit next to each other in the components: `L(lang, 'English', 'Español')`. Use formal "usted" in Spanish.
- Spanish Medicare terms follow es.Medicare.gov: "Medicare Original", consulta preventiva "Bienvenido a Medicare", visita anual de "Bienestar", "acepta la asignación". No Surprises Act terms follow CMS.gov: "estimado de buena fe", "ley Sin Sorpresas".
- Requests sent from the Spanish site get the GHL tag `prefers-spanish` and a "Preferred language: Spanish" line in the note.
- Dayco's bio: never "Dr." or "MD" with his name. It may say he earned his medical degree and practiced as a physician and surgeon in the Philippines (license still active there), and must say he is licensed in Nevada as an APRN (NRS 629.076).

- `app/` pages and API routes (`/api/request`, `/api/chat`), `robots.ts`, `sitemap.ts`, `llms.txt`.
- `components/` server components; `components/client/` interactive pieces (RequestDialog, ChatWidget, SmallBits, SiteBehaviors).
- `lib/` practice helpers, JSON-LD schema, GHL client, request handler, assistant brief and tools.

## Open items from the clinic questionnaire (12/9/2026)
- Year the clinic opened (written as "198_").
- "I chose the 3rd, it has the logo": get the logo file and which design option they mean.
- New provider headshots; bios for Dayco and Ferrer.
- Confirm Tdap is offered; confirm Dr. Jurani's board certification wording.
- Privacy officer, Section 1557 coordinator and the clinic's Notice of Privacy Practices.
- New patient form: printable form to bring in, or eClinicalWorks portal link (no patient data through this site).
- Facebook page link once created; Google Business Profile transfer from PatientPop.
