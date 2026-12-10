import type { Metadata } from 'next';
import { practice } from '@/lib/practice';
import { LegalPage, Pending } from '@/components/Legal';

export const metadata: Metadata = { title: 'Notice of Privacy Practices', alternates: { canonical: '/notice-of-privacy-practices' } };

export default function NPP() {
  return (
    <LegalPage title="Notice of Privacy Practices">
      <Pending>Post the clinic&apos;s current HIPAA Notice of Privacy Practices here (the same notice given to patients at check-in), with its effective date and the name of the privacy officer.</Pending>
      <p>This notice describes how medical information about you may be used and disclosed and how you can get access to this information. Please review it carefully.</p>
      <p>To request a paper copy or ask a question about your privacy rights, call {practice.phone}.</p>
      <p className="src">The HIPAA Privacy Rule requires covered providers to post their notice on their website. Source: <a href="https://www.hhs.gov/hipaa/for-professionals/privacy/guidance/privacy-practices-for-protected-health-information/index.html">HHS.gov, Notice of Privacy Practices for Protected Health Information</a>.</p>
    </LegalPage>
  );
}
