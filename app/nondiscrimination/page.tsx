import type { Metadata } from 'next';
import { practice } from '@/lib/practice';
import { LegalPage, Pending } from '@/components/Legal';

export const metadata: Metadata = { title: 'Notice of Nondiscrimination', alternates: { canonical: '/nondiscrimination' } };

export default function Nondiscrimination() {
  return (
    <LegalPage title="Notice of nondiscrimination and language help">
      <p>{practice.name} complies with applicable federal civil rights laws and does not discriminate on the basis of race, color, national origin, age, disability or sex.</p>
      <h2>Free help</h2>
      <ul>
        <li>Free aids for people with disabilities, such as large print and other formats.</li>
        <li>Free language help, including interpreters. Our staff speak English, Spanish and Tagalog.</li>
      </ul>
      <p>To ask for help, call {practice.phone}.</p>
      <p><b>Español:</b> Si habla español, tiene a su disposición servicios gratuitos de asistencia lingüística. Llame al {practice.phone}.</p>
      <p><b>Tagalog:</b> Kung nagsasalita ka ng Tagalog, maaari kang gumamit ng mga serbisyo ng tulong sa wika nang walang bayad. Tumawag sa {practice.phone}.</p>
      <h2>Complaints</h2>
      <Pending>Name the clinic&apos;s Section 1557 coordinator (name, phone and address) for grievances.</Pending>
      <p>You can also file a civil rights complaint with the U.S. Department of Health and Human Services, Office for Civil Rights, online at <a href="https://ocrportal.hhs.gov/ocr/portal/lobby.jsf">ocrportal.hhs.gov</a>, or by phone at 1-800-368-1019 (TDD 1-800-537-7697).</p>
      <p className="src">Source: <a href="https://www.hhs.gov/civil-rights/for-individuals/section-1557/index.html">HHS.gov, Section 1557 of the Affordable Care Act</a>.</p>
    </LegalPage>
  );
}
