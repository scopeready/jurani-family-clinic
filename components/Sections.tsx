import Image from 'next/image';
import Link from 'next/link';
import { practice, providers, services, DAY_NAMES, hoursForDay, insuranceGroups } from '@/lib/practice';
import { IMG } from '@/lib/images';
import { Star, Bubble, Clock, Family, ShieldCheck, ServiceIcon } from '@/components/Icons';
import { InsuranceChecker, TodayRow } from '@/components/client/SmallBits';

export function ServicesGrid({ heading = true }: { heading?: boolean }) {
  return (
    <section className="band svc" id="services" aria-labelledby="svch"><div className="wrap">
      {heading && <><div className="kick">Our services</div><h2 id="svch">Everything your family needs from a primary care team</h2>
        <p className="lede">One trusted clinic for checkups, sick visits, vaccines and long-term health. Not sure which visit you need? Our assistant can help you choose.</p></>}
      <div className="sgrid">
        {services.map((s) => (
          <article className="scard" key={s.slug}>
            {s.image && <Image src={IMG[s.image].src} width={IMG[s.image].w} height={IMG[s.image].h} alt={s.imageAlt || ''} sizes="(max-width:520px) 100vw, (max-width:1000px) 50vw, 25vw" />}
            <div className="in">
              {!s.image && <div className="ico"><ServiceIcon name={s.icon} /></div>}
              <h3><Link href={`/services/${s.slug}`} style={{ textDecoration: 'none' }}>{s.name}</Link></h3>
              <p>{s.short}</p>
              <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap' }}><button className="lnk" data-book={s.visit}>Request →</button><Link className="lnk" href={`/services/${s.slug}`}>Learn more</Link></div>
            </div>
          </article>
        ))}
      </div>
    </div></section>
  );
}

export function MedicareBand() {
  return (
    <section className="band mc" id="medicare" aria-labelledby="mch"><div className="wrap mcg">
      <div>
        <div className="kick">Medicare patients welcome</div>
        <h2 id="mch">Turning 65 or already on Medicare? We make it simple.</h2>
        <p className="lede">We accept Original Medicare, plus Medicare Advantage plans from Alignment, Anthem, Humana, SCAN, Select Health and UnitedHealthcare through the Intermountain Health network. Two preventive visits are built into your Part B benefits, and we&apos;ll help you use them.</p>
        <MedicareCards />
        <div className="ctas"><button className="btn btn-c" data-book="Medicare wellness visit">Request my Medicare wellness visit</button><Link className="btn btn-o" href="/medicare">Learn about Medicare visits</Link></div>
        <MedicareSource />
      </div>
      <figure><Image src={IMG.phone.src} width={IMG.phone.w} height={IMG.phone.h} alt="Smiling woman texting the clinic from her phone at her kitchen table" sizes="(max-width:900px) 100vw, 40vw" /></figure>
    </div></section>
  );
}
export function MedicareCards() {
  return (<>
    <div className="vcards">
      <div className="vc"><span className="tag">New to Medicare</span><h3>&quot;Welcome to Medicare&quot; visit</h3><p>Covered once within your first 12 months of Part B. You pay nothing if your provider accepts assignment.</p></div>
      <div className="vc"><span className="tag">Every year</span><h3>Yearly Wellness visit</h3><p>Covered once every 12 months. You pay nothing if your provider accepts assignment.</p></div>
    </div>
    <ul className="chk">
      <li>A personalized prevention plan and screening checklist</li>
      <li>Review of your health history and current medications</li>
      <li>Health risk assessment and a memory (cognitive) check</li>
      <li>Time to talk through advance directives, if you&apos;d like</li>
    </ul>
  </>);
}
export function MedicareSource() {
  return <p className="src">Good to know: these are prevention-planning visits, not a full physical, and Original Medicare doesn&apos;t cover routine physicals. Extra tests during the visit may have costs.<br />Source: <a href="https://www.medicare.gov/coverage/yearly-wellness-visits">Medicare.gov, Yearly &quot;Wellness&quot; visits</a> and <a href="https://www.medicare.gov/coverage/welcome-to-medicare-preventive-visit">&quot;Welcome to Medicare&quot; preventive visit</a>.</p>;
}

export function ProvidersGrid({ heading = true }: { heading?: boolean }) {
  return (
    <section className="band" id="providers" aria-labelledby="prh"><div className="wrap">
      {heading && <><div className="kick">Meet your care team</div><h2 id="prh">Experienced, caring providers who know you by name</h2></>}
      <div className="pgrid">
        {providers.map((p) => (
          <article className={`prov${p.lead ? ' lead' : ''}`} key={p.slug}>
            <div className="av" aria-hidden="true">{p.initials}</div><div className="ph">Provider photo coming soon</div>
            <h3><Link href={`/providers/${p.slug}`} style={{ textDecoration: 'none' }}>{p.name}</Link></h3><div className="role">{p.role}</div><div className="role" style={{ fontWeight: 400 }}>{(p as any).ages}</div>
            {p.facts.length ? <ul>{p.facts.map((f) => <li key={f}>{f}</li>)}</ul> : <p>{p.bio.split('. ')[1] ? p.bio.split('. ').slice(1, 2).join('') + '.' : p.bio}</p>}
            <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap', marginTop: 'auto' }}><button className="lnk" data-book="" data-prov={p.key}>Request {p.short} →</button><Link className="lnk" href={`/providers/${p.slug}`}>Full profile</Link></div>
          </article>
        ))}
      </div>
    </div></section>
  );
}

export function InsuranceBand() {
  return (
    <section className="band ins" id="insurance" aria-labelledby="insh"><div className="wrap">
      <InsuranceChecker groups={insuranceGroups} plans={practice.insurance} aliases={practice.insuranceAliases as Record<string, string | null>} phone={practice.phone} maText={practice.maText} maPcpNote={practice.maPcpNote} />
    </div></section>
  );
}

export function ReviewsBand() {
  return (
    <section className="band" id="reviews" aria-labelledby="rvh"><div className="wrap rv">
      <div><div className="kick">What patients say</div>
        <div className="score">{practice.rating.value}<small> / 5</small></div>
        <div className="stars" aria-label={`${practice.rating.value} out of 5 stars`}>{[0, 1, 2, 3, 4].map((i) => <Star key={i} size={30} />)}</div>
        <h2 id="rvh">Hundreds of patients have shared their experience</h2>
        <p className="lede">Here&apos;s what comes up again and again.</p>
        <a className="btn btn-o" href={practice.rating.url}>Read patient testimonials</a>
        <p className="src">Average rating and themes are from the {practice.rating.source}. The live site will also show verified Google reviews.</p></div>
      <div className="themes">{practice.reviewThemes.map((t) => <div className="th" key={t.title}><h3>{t.title}</h3><p>{t.text}</p></div>)}</div>
    </div></section>
  );
}

export function NewPatientSteps() {
  return (
    <section className="band steps" aria-labelledby="sth"><div className="wrap">
      <div className="row"><div><div className="kick" style={{ color: '#f6b892' }}>New patients</div><h2 id="sth" style={{ margin: 0 }}>Your first visit in three easy steps</h2></div><button className="btn btn-c" data-book="">Start step 1 now</button></div>
      <div className="sg">
        <div className="st"><b>1. Send a request, call or text</b><p>Request a visit online any time, call {practice.phone} or text {practice.textPhone}. Our front office calls or texts you back to confirm.</p></div>
        <div className="st"><b>2. Bring a few things</b><p>A valid photo ID, your insurance card and a list of your medications.</p></div>
        <div className="st"><b>3. Meet your provider</b><p>Please arrive 15 to 30 minutes early. We&apos;ll get to know you, your history and your goals for your health.</p></div>
      </div>
    </div></section>
  );
}

export function FaqList({ faqs }: { faqs: { q: string; a: string }[] }) {
  return <div>{faqs.map((f, i) => <details key={f.q} open={i === 0}><summary>{f.q}</summary><p>{f.a}</p></details>)}</div>;
}

export function HoursTable() {
  return <table className="hours" aria-label="Clinic hours"><tbody>{[1, 2, 3, 4, 5, 6, 0].map((d) => <TodayRow key={d} day={d}>{[DAY_NAMES[d], hoursForDay(d)]}</TodayRow>)}</tbody></table>;
}

export function VisitBand() {
  return (
    <section className="visit" id="visit" aria-labelledby="vh">
      <Image src={IMG.valley.src} width={IMG.valley.w} height={IMG.valley.h} alt="Las Vegas valley neighborhoods at sunrise with mountains in the distance" sizes="100vw" />
      <div className="wrap vgrid">
        <div><div className="kick" style={{ color: '#f6b892' }}>Visit us</div><h2 id="vh">Your neighborhood family clinic in Las Vegas</h2></div>
        <div className="vcard">
          <h3>{practice.name}</h3>
          <p className="addr">{practice.address.street}<br />{practice.address.city}, {practice.address.state} {practice.address.zip}</p>
          <HoursTable />
          <div className="ctas"><a className="btn btn-c" href={practice.address.mapsUrl}>Get directions</a><a className="btn btn-o" href={`tel:${practice.phoneE164}`}>{practice.phone}</a></div>
        </div>
      </div>
    </section>
  );
}

export function WhyUs() {
  return (
    <section className="band"><div className="wrap why">
      <figure><Image src={IMG.lobby.src} width={IMG.lobby.w} height={IMG.lobby.h} alt="Bright, calm clinic waiting room with teal chairs and plants" sizes="(max-width:820px) 100vw, 50vw" /></figure>
      <div>
        <div className="kick">Why families choose {practice.name}</div>
        <h2>Unhurried care, from your baby&apos;s first checkup to your Medicare years</h2>
        <div className="points">
          <div className="pt"><div className="ico"><Bubble /></div><div><h3>Providers who listen</h3><p>Patients tell us our providers never rush, explain things clearly and remember them by name.</p></div></div>
          <div className="pt"><div className="ico"><Clock /></div><div><h3>Same-day visits, usually</h3><p>We can usually see you the same day, and walk-ins are welcome when a provider is free. Send a request any time, day or night.</p></div></div>
          <div className="pt"><div className="ico"><Family /></div><div><h3>The whole family under one roof</h3><p>A pediatrician for newborns to teens, and family nurse practitioners for adults and seniors. We speak English, Spanish and Tagalog.</p></div></div>
          <div className="pt"><div className="ico"><ShieldCheck /></div><div><h3>Experience you can trust</h3><p>Dr. Jurani has cared for Las Vegas children for more than four decades, in the clinic she started in the 1980s.</p></div></div>
        </div>
      </div>
    </div></section>
  );
}

/** No Surprises Act notice for uninsured or self-pay patients (wording in plain language; source CMS.gov). */
export function GoodFaithNotice() {
  return (
    <div className="note" id="good-faith-estimate">
      <h3 style={{ marginTop: 0 }}>Your right to a Good Faith Estimate</h3>
      <p>If you don&apos;t have health insurance, or you choose not to use it for a visit, federal law gives you the right to a written Good Faith Estimate of what your care is expected to cost. You&apos;ll get one when you schedule care in advance, and you can ask for one at any time. If your final bill is at least $400 more than your estimate, you may be able to dispute it.</p>
      <p style={{ marginBottom: 0 }}>Questions about this right? Visit <a href="https://www.cms.gov/medical-bill-rights">CMS.gov/medical-bill-rights</a> or call the No Surprises Help Desk at 1-800-985-3059.</p>
      <p className="src">Source: <a href="https://www.cms.gov/nosurprises/consumers/medical-bill-disagreements-if-you-are-uninsured">CMS.gov, Medical bill rights if you&apos;re uninsured or self-pay</a>.</p>
    </div>
  );
}
