import type { Metadata } from 'next';
import { practice, fullAddress } from '@/lib/practice';
import { JsonLd, PageHero } from '@/components/Chrome';
import { HoursTable } from '@/components/Sections';
import { breadcrumbs, graph } from '@/lib/schema';

export const metadata: Metadata = {
  title: 'Location, Hours & Contact',
  description: `Jurani Clinic, ${fullAddress}. Open Monday to Friday, 8 AM to 5 PM. Call ${practice.phone}, text ${practice.textPhone} or fax ${practice.fax}.`,
  alternates: { canonical: '/contact' },
};

export default function Contact() {
  const q = encodeURIComponent(`${practice.name}, ${fullAddress}`);
  return (
    <>
      <JsonLd data={graph(breadcrumbs([['Contact', '/contact']]))} />
      <PageHero crumbs={[['Contact', '/contact']]} kick="Visit us" title="Location, hours and contact" lede={fullAddress} />
      <section className="band"><div className="wrap two-col">
        <div className="prose">
          <iframe className="map" title={`Map to ${practice.name}`} loading="lazy" referrerPolicy="no-referrer-when-downgrade" src={`https://www.google.com/maps?q=${q}&output=embed`} />
          <p><a className="btn btn-c" href={practice.address.mapsUrl}>Get directions</a></p>
          <h2>Hours</h2>
          <HoursTable />
          <p>{practice.afterHours} If this is an emergency, call 911.</p>
          <h2>Getting here</h2>
          <p>We&apos;re on N. Decatur Blvd in Suite A, and the clinic is wheelchair accessible.</p>
        </div>
        <aside className="side">
          <h2>Contact us</h2>
          <p style={{ margin: 0 }}><b>Phone:</b> <a href={`tel:${practice.phoneE164}`}>{practice.phone}</a><br /><b>Text:</b> <a href={`sms:${practice.textPhoneE164}`}>{practice.textPhone}</a><br /><b>Fax:</b> {practice.fax}</p>
          <button className="btn btn-c" data-book="">Request an appointment</button>
          <a className="btn btn-o" href={`tel:${practice.phoneE164}`}>Call {practice.phone}</a>
          <p className="src">Please don&apos;t send private medical details by text. Our front office replies during office hours. Hablamos español.</p>
        </aside>
      </div></section>
    </>
  );
}
