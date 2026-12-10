import type { Metadata } from 'next';
import { practice } from '@/lib/practice';
import { LegalPage } from '@/components/Legal';

export const metadata: Metadata = { title: 'Terms of Use', alternates: { canonical: '/terms' } };

export default function Terms() {
  return (
    <LegalPage title="Terms of use">
      <p>This website gives general information about {practice.name} and lets you request an appointment. It is not medical advice and does not create a patient relationship. A request is not a confirmed appointment until our front office confirms it with you.</p>
      <p>Do not use this website or its chat assistant for emergencies. Call 911, or call or text 988 in a mental health crisis.</p>
      <p>Medicare facts on this site come from Medicare.gov and may change. Check your own coverage with your plan or at Medicare.gov.</p>
    </LegalPage>
  );
}
