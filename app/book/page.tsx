import type { Metadata } from 'next';
import { practice } from '@/lib/practice';
import { JsonLd, PageHero } from '@/components/Chrome';
import { breadcrumbs, graph } from '@/lib/schema';

export const metadata: Metadata = {
  title: 'Request an Appointment',
  description: `Request a visit at Jurani Clinic in Las Vegas. Our front office calls or texts you to confirm. Same-day visits usually available. Call ${practice.phone} or text ${practice.textPhone}.`,
  alternates: { canonical: '/book' },
};

export default function Book() {
  return (
    <>
      <JsonLd data={graph(breadcrumbs([['Request an appointment', '/book']]))} />
      <PageHero crumbs={[['Request an appointment', '/book']]} kick="Appointments" title="Request an appointment"
        lede="Tell us what you need and when you're free. Our front office will call or text you during office hours to confirm your time. Same-day visits are usually available.">
        <div className="ctas">
          <button className="btn btn-c" data-book="">Start my request</button>
          <a className="btn btn-o" href={`tel:${practice.phoneE164}`}>Call {practice.phone}</a>
          <a className="btn btn-o" href={`sms:${practice.textPhoneE164}`}>Text {practice.textPhone}</a>
        </div>
      </PageHero>
      <section className="band"><div className="wrap prose">
        <h2 style={{ marginTop: 0 }}>How it works</h2>
        <ol className="steps-list">
          <li><span>Send a request online, by chat, or by text with the day and time you prefer.</span></li>
          <li><span>{practice.frontOffice.join(' or ')} from our front office calls or texts you to confirm a time.</span></li>
          <li><span>You get a reminder before your visit. Bring {practice.bringSentence}, and arrive {practice.arrive}.</span></li>
        </ol>
        <p className="note">For an emergency, call 911. Please don&apos;t include symptoms or medical details in your request.</p>
      </div></section>
    </>
  );
}
