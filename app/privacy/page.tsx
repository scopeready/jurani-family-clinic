import type { Metadata } from 'next';
import { practice } from '@/lib/practice';
import { LegalPage } from '@/components/Legal';

export const metadata: Metadata = { title: 'Website Privacy Policy', alternates: { canonical: '/privacy' } };

export default function Privacy() {
  return (
    <LegalPage title="Website privacy policy">
      <p>This policy covers this website. How we protect your health information as a patient is described in our <a href="/notice-of-privacy-practices">Notice of Privacy Practices</a>.</p>
      <h2>What we collect</h2>
      <p>When you request an appointment, we collect only what our front office needs to call or text you back: your name, phone number, optional email, the type of visit, your preferred time and your insurance plan name. We ask you not to include symptoms or medical details.</p>
      <h2>How we use it</h2>
      <p>We use this information only to contact you about your request and your visit, including a reminder before your appointment. If you agree to texts, we text you about your request and reminders; reply STOP to opt out.</p>
      <h2>Advertising and tracking</h2>
      <p>This website does not use advertising pixels or tracking cookies, and we never sell your information.</p>
      <h2>Chat assistant</h2>
      <p>Our website assistant answers general questions and can send a visit request for you. Please don&apos;t share private medical details in chat. For emergencies, call 911.</p>
      <h2>Questions</h2>
      <p>Call {practice.phone} or write to {practice.name}, {practice.address.street}, {practice.address.city}, {practice.address.state} {practice.address.zip}.</p>
    </LegalPage>
  );
}
