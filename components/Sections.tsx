import Image from 'next/image';
import Link from 'next/link';
import { content, hoursForDayL, dayName } from '@/lib/practice';
import { type Lang, L, href } from '@/lib/i18n';
import { IMG } from '@/lib/images';
import { Star, Bubble, Clock, Family, ShieldCheck, ServiceIcon } from '@/components/Icons';
import { TodayRow, InsuranceChecker } from '@/components/client/SmallBits';

export function ServicesGrid({ lang, heading = true }: { lang: Lang; heading?: boolean }) {
  const { services } = content(lang);
  return (
    <section className="band svc" id="services" aria-labelledby="svch"><div className="wrap">
      {heading && <><div className="kick">{L(lang, 'Our services', 'Nuestros servicios')}</div><h2 id="svch">{L(lang, 'Everything your family needs from a primary care team', 'Todo lo que su familia necesita de un equipo de atención primaria')}</h2>
        <p className="lede">{L(lang, 'One trusted clinic for checkups, sick visits, vaccines and long-term health. Not sure which visit you need? Our assistant can help you choose.', 'Una clínica de confianza para chequeos, consultas por enfermedad, vacunas y su salud a largo plazo. ¿No sabe qué consulta necesita? Nuestro asistente le ayuda a elegir.')}</p></>}
      <div className="sgrid">
        {services.map((s) => (
          <article className="scard" key={s.slug}>
            {s.image && <Image src={IMG[s.image].src} width={IMG[s.image].w} height={IMG[s.image].h} alt={s.imageAlt || ''} sizes="(max-width:520px) 100vw, (max-width:1000px) 50vw, 25vw" />}
            <div className="in">
              {!s.image && <div className="ico"><ServiceIcon name={s.icon} /></div>}
              <h3><Link href={href(lang, `/services/${s.slug}`)} style={{ textDecoration: 'none' }}>{s.name}</Link></h3>
              <p>{s.short}</p>
              <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap' }}><button className="lnk" data-book={s.visit}>{L(lang, 'Request →', 'Pedir cita →')}</button><Link className="lnk" href={href(lang, `/services/${s.slug}`)}>{L(lang, 'Learn more', 'Más información')}</Link></div>
            </div>
          </article>
        ))}
      </div>
    </div></section>
  );
}

export function MedicareBand({ lang }: { lang: Lang }) {
  return (
    <section className="band mc" id="medicare" aria-labelledby="mch"><div className="wrap mcg">
      <div>
        <div className="kick">{L(lang, 'Medicare patients welcome', 'Bienvenidos los pacientes con Medicare')}</div>
        <h2 id="mch">{L(lang, 'Turning 65 or already on Medicare? We make it simple.', '¿Cumple 65 o ya tiene Medicare? Se lo hacemos fácil.')}</h2>
        <p className="lede">{L(lang, "We accept Original Medicare, plus Medicare Advantage plans from Alignment, Anthem, Humana, SCAN, Select Health and UnitedHealthcare through the Intermountain Health network. Two preventive visits are built into your Part B benefits, and we'll help you use them.", 'Aceptamos Medicare Original, más planes Medicare Advantage de Alignment, Anthem, Humana, SCAN, Select Health y UnitedHealthcare a través de la red de Intermountain Health. Sus beneficios de la Parte B incluyen dos consultas preventivas, y le ayudamos a usarlas.')}</p>
        <Assignment lang={lang} />
        <MedicareCards lang={lang} />
        <div className="ctas"><button className="btn btn-c" data-book="Medicare wellness visit">{L(lang, 'Request my Medicare wellness visit', 'Pedir mi visita de Bienestar de Medicare')}</button><Link className="btn btn-o" href={href(lang, '/medicare')}>{L(lang, 'Learn about Medicare visits', 'Conozca las visitas de Medicare')}</Link></div>
        <MedicareSource lang={lang} />
      </div>
      <figure><Image src={IMG.phone.src} width={IMG.phone.w} height={IMG.phone.h} alt={L(lang, 'Smiling woman texting the clinic from her phone at her kitchen table', 'Mujer sonriente enviando un texto a la clínica desde su teléfono en la mesa de su cocina')} sizes="(max-width:900px) 100vw, 40vw" /></figure>
    </div></section>
  );
}

export function MedicareCards({ lang }: { lang: Lang }) {
  return (<>
    <div className="vcards">
      <div className="vc"><span className="tag">{L(lang, 'New to Medicare', 'Nuevo en Medicare')}</span><h3>{L(lang, '"Welcome to Medicare" visit', 'Consulta preventiva "Bienvenido a Medicare"')}</h3><p>{L(lang, 'Covered once within your first 12 months of Part B. With Original Medicare you pay $0, because we accept Medicare assignment.', 'Cubierta una vez durante los primeros 12 meses de su Parte B. Con Medicare Original usted paga $0, porque aceptamos la asignación de Medicare.')}</p></div>
      <div className="vc"><span className="tag">{L(lang, 'Every year', 'Cada año')}</span><h3>{L(lang, 'Yearly Wellness visit', 'Visita anual de "Bienestar"')}</h3><p>{L(lang, 'Covered once every 12 months. With Original Medicare you pay $0, because we accept Medicare assignment.', 'Cubierta una vez cada 12 meses. Con Medicare Original usted paga $0, porque aceptamos la asignación de Medicare.')}</p></div>
    </div>
    <ul className="chk">
      <li>{L(lang, 'A personalized prevention plan and screening checklist', 'Un plan de prevención personalizado y una lista de exámenes de detección')}</li>
      <li>{L(lang, 'Review of your health history and current medications', 'Revisión de su historial de salud y sus medicamentos actuales')}</li>
      <li>{L(lang, 'Health risk assessment and a memory (cognitive) check', 'Evaluación de riesgos de salud y una revisión de la memoria (cognitiva)')}</li>
      <li>{L(lang, "Time to talk through advance directives, if you'd like", 'Tiempo para hablar de sus instrucciones anticipadas, si lo desea')}</li>
    </ul>
  </>);
}

/** Plain "yes" on Medicare assignment, with what it means for the patient. */
export function Assignment({ lang }: { lang: Lang }) {
  const { practice } = content(lang);
  return <p className="assign"><span className="ok" aria-hidden="true">✓</span><span><b>{practice.assignment.short}</b> {practice.assignment.text}</span></p>;
}

export function MedicareSource({ lang }: { lang: Lang }) {
  if (lang === 'es') return <p className="src">Bueno saber: son consultas para planear su prevención, no un examen físico completo, y Medicare Original no cubre los exámenes físicos de rutina. Las pruebas adicionales durante la consulta pueden tener costo.<br />Fuente: <a href="https://es.medicare.gov/coverage/yearly-wellness-visits">Medicare.gov, visita anual de &quot;Bienestar&quot;</a> y <a href="https://es.medicare.gov/coverage/welcome-to-medicare-preventive-visit">consulta preventiva &quot;Bienvenido a Medicare&quot;</a>. Qué significa la asignación: <a href="https://es.medicare.gov/basics/costs/medicare-costs/provider-accept-medicare">Medicare.gov</a>. Nuestra asignación: datos de médicos y profesionales clínicos de Medicare en <a href="https://data.cms.gov/provider-data/dataset/mj5m-pzi6">Data.CMS.gov</a>, diciembre de 2026.</p>;
  return <p className="src">Good to know: these are prevention-planning visits, not a full physical, and Original Medicare doesn&apos;t cover routine physicals. Extra tests during the visit may have costs.<br />Source: <a href="https://www.medicare.gov/coverage/yearly-wellness-visits">Medicare.gov, Yearly &quot;Wellness&quot; visits</a> and <a href="https://www.medicare.gov/coverage/welcome-to-medicare-preventive-visit">&quot;Welcome to Medicare&quot; preventive visit</a>. What assignment means: <a href="https://www.medicare.gov/basics/costs/medicare-costs/provider-accept-medicare">Medicare.gov</a>. Our assignment status: Medicare&apos;s Doctors and Clinicians data on <a href="https://data.cms.gov/provider-data/dataset/mj5m-pzi6">Data.CMS.gov</a>, December 2026.</p>;
}

export function ProvidersGrid({ lang, heading = true }: { lang: Lang; heading?: boolean }) {
  const { providers } = content(lang);
  return (
    <section className="band" id="providers" aria-labelledby="prh"><div className="wrap">
      {heading && <><div className="kick">{L(lang, 'Meet your care team', 'Conozca a su equipo')}</div><h2 id="prh">{L(lang, 'Experienced, caring providers who know you by name', 'Proveedores con experiencia que le conocen por su nombre')}</h2></>}
      <div className="pgrid">
        {providers.map((p) => (
          <article className={`prov${p.lead ? ' lead' : ''}`} key={p.slug}>
            <div className="av" aria-hidden="true">{p.initials}</div><div className="ph">{L(lang, 'Provider photo coming soon', 'Foto del proveedor próximamente')}</div>
            <h3><Link href={href(lang, `/providers/${p.slug}`)} style={{ textDecoration: 'none' }}>{p.name}</Link></h3><div className="role">{p.role}</div><div className="role" style={{ fontWeight: 400 }}>{(p as any).ages}</div>
            {p.facts.length ? <ul>{p.facts.map((f) => <li key={f}>{f}</li>)}</ul> : <p>{p.bio}</p>}
            <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap', marginTop: 'auto' }}><button className="lnk" data-book="" data-prov={p.key}>{L(lang, `Request ${p.short} →`, `Pedir cita con ${p.short} →`)}</button><Link className="lnk" href={href(lang, `/providers/${p.slug}`)}>{L(lang, 'Full profile', 'Perfil completo')}</Link></div>
          </article>
        ))}
      </div>
    </div></section>
  );
}

export function InsuranceBand({ lang }: { lang: Lang }) {
  const { practice, insuranceGroups } = content(lang);
  return (
    <section className="band ins" id="insurance" aria-labelledby="insh"><div className="wrap">
      <InsuranceChecker lang={lang} groups={insuranceGroups} plans={practice.insurance} aliases={practice.insuranceAliases as Record<string, string | null>} phone={practice.phone} maText={practice.maText} maPcpNote={practice.maPcpNote} />
    </div></section>
  );
}

export function ReviewsBand({ lang }: { lang: Lang }) {
  const { practice } = content(lang);
  return (
    <section className="band" id="reviews" aria-labelledby="rvh"><div className="wrap rv">
      <div><div className="kick">{L(lang, 'What patients say', 'Lo que dicen los pacientes')}</div>
        <div className="score">{practice.rating.value}<small> / 5</small></div>
        <div className="stars" aria-label={L(lang, `${practice.rating.value} out of 5 stars`, `${practice.rating.value} de 5 estrellas`)}>{[0, 1, 2, 3, 4].map((i) => <Star key={i} size={30} />)}</div>
        <h2 id="rvh">{L(lang, 'Hundreds of patients have shared their experience', 'Cientos de pacientes han compartido su experiencia')}</h2>
        <p className="lede">{L(lang, "Here's what comes up again and again.", 'Esto es lo que más se repite.')}</p>
        <a className="btn btn-o" href={practice.rating.url}>{L(lang, 'Read patient testimonials', 'Leer testimonios (en inglés)')}</a>
        <p className="src">{L(lang, `Average rating and themes are from the ${practice.rating.source}. The live site will also show verified Google reviews.`, `La calificación promedio y los temas vienen de los ${practice.rating.source}. El sitio final también mostrará opiniones verificadas de Google.`)}</p></div>
      <div className="themes">{practice.reviewThemes.map((t) => <div className="th" key={t.title}><h3>{t.title}</h3><p>{t.text}</p></div>)}</div>
    </div></section>
  );
}

export function NewPatientSteps({ lang }: { lang: Lang }) {
  const { practice } = content(lang);
  return (
    <section className="band steps" aria-labelledby="sth"><div className="wrap">
      <div className="row"><div><div className="kick" style={{ color: '#f6b892' }}>{L(lang, 'New patients', 'Pacientes nuevos')}</div><h2 id="sth" style={{ margin: 0 }}>{L(lang, 'Your first visit in three easy steps', 'Su primera consulta en tres pasos fáciles')}</h2></div><button className="btn btn-c" data-book="">{L(lang, 'Start step 1 now', 'Empezar el paso 1')}</button></div>
      <div className="sg">
        <div className="st"><b>{L(lang, '1. Send a request, call or text', '1. Envíe una solicitud, llame o mande un texto')}</b><p>{L(lang, `Request a visit online any time, call ${practice.phone} or text ${practice.textPhone}. Our front office calls or texts you back to confirm.`, `Pida una cita en línea a cualquier hora, llame al ${practice.phone} o mande un texto al ${practice.textPhone}. Nuestra recepción le llama o le escribe para confirmar.`)}</p></div>
        <div className="st"><b>{L(lang, '2. Bring a few things', '2. Traiga algunas cosas')}</b><p>{L(lang, 'A valid photo ID, your insurance card and a list of your medications.', 'Una identificación con foto vigente, su tarjeta del seguro y una lista de sus medicamentos.')}</p></div>
        <div className="st"><b>{L(lang, '3. Meet your provider', '3. Conozca a su proveedor')}</b><p>{L(lang, "Please arrive 15 to 30 minutes early. We'll get to know you, your history and your goals for your health.", 'Por favor, llegue entre 15 y 30 minutos antes. Queremos conocerle a usted, su historial y sus metas de salud.')}</p></div>
      </div>
    </div></section>
  );
}

export function FaqList({ faqs }: { faqs: { q: string; a: string }[] }) {
  return <div>{faqs.map((f, i) => <details key={f.q} open={i === 0}><summary>{f.q}</summary><p>{f.a}</p></details>)}</div>;
}

export function HoursTable({ lang }: { lang: Lang }) {
  return <table className="hours" aria-label={L(lang, 'Clinic hours', 'Horario de la clínica')}><tbody>{[1, 2, 3, 4, 5, 6, 0].map((d) => <TodayRow key={d} day={d} lang={lang}>{[dayName(lang, d).replace(/^./, (c) => c.toUpperCase()), hoursForDayL(lang, d)]}</TodayRow>)}</tbody></table>;
}

export function VisitBand({ lang }: { lang: Lang }) {
  const { practice } = content(lang);
  return (
    <section className="visit" id="visit" aria-labelledby="vh">
      <Image src={IMG.valley.src} width={IMG.valley.w} height={IMG.valley.h} alt={L(lang, 'Las Vegas valley neighborhoods at sunrise with mountains in the distance', 'Vecindarios del valle de Las Vegas al amanecer, con montañas al fondo')} sizes="100vw" />
      <div className="wrap vgrid">
        <div><div className="kick" style={{ color: '#f6b892' }}>{L(lang, 'Visit us', 'Visítenos')}</div><h2 id="vh">{L(lang, 'Your neighborhood family clinic in Las Vegas', 'Su clínica familiar de barrio en Las Vegas')}</h2></div>
        <div className="vcard">
          <h3>{practice.name}</h3>
          <p className="addr">{practice.address.street}<br />{practice.address.city}, {practice.address.state} {practice.address.zip}</p>
          <HoursTable lang={lang} />
          <div className="ctas"><a className="btn btn-c" href={practice.address.mapsUrl}>{L(lang, 'Get directions', 'Cómo llegar')}</a><a className="btn btn-o" href={`tel:${practice.phoneE164}`}>{practice.phone}</a></div>
        </div>
      </div>
    </section>
  );
}

export function WhyUs({ lang }: { lang: Lang }) {
  const { practice } = content(lang);
  return (
    <section className="band"><div className="wrap why">
      <figure><Image src={IMG.lobby.src} width={IMG.lobby.w} height={IMG.lobby.h} alt={L(lang, 'Bright, calm clinic waiting room with teal chairs and plants', 'Sala de espera luminosa y tranquila, con sillas color turquesa y plantas')} sizes="(max-width:820px) 100vw, 50vw" /></figure>
      <div>
        <div className="kick">{L(lang, `Why families choose ${practice.name}`, `Por qué las familias eligen ${practice.name}`)}</div>
        <h2>{L(lang, "Unhurried care, from your baby's first checkup to your Medicare years", 'Atención sin prisas, desde el primer chequeo de su bebé hasta sus años con Medicare')}</h2>
        <div className="points">
          <div className="pt"><div className="ico"><Bubble /></div><div><h3>{L(lang, 'Providers who listen', 'Proveedores que escuchan')}</h3><p>{L(lang, 'Patients tell us our providers never rush, explain things clearly and remember them by name.', 'Nuestros pacientes nos dicen que los proveedores nunca tienen prisa, explican todo con claridad y los recuerdan por su nombre.')}</p></div></div>
          <div className="pt"><div className="ico"><Clock /></div><div><h3>{L(lang, 'Same-day visits, usually', 'Citas el mismo día, por lo general')}</h3><p>{L(lang, 'We can usually see you the same day, and walk-ins are welcome when a provider is free. Send a request any time, day or night.', 'Por lo general podemos atenderle el mismo día, y recibimos pacientes sin cita cuando hay un proveedor disponible. Envíe una solicitud a cualquier hora, de día o de noche.')}</p></div></div>
          <div className="pt"><div className="ico"><Family /></div><div><h3>{L(lang, 'The whole family under one roof', 'Toda la familia en un solo lugar')}</h3><p>{L(lang, 'A pediatrician for newborns to teens, and family nurse practitioners for adults and seniors. We speak English, Spanish and Tagalog.', 'Una pediatra para recién nacidos y adolescentes, y enfermeros practicantes de familia para adultos y personas mayores. Hablamos inglés, español y tagalo.')}</p></div></div>
          <div className="pt"><div className="ico"><ShieldCheck /></div><div><h3>{L(lang, 'Experience you can trust', 'Experiencia de confianza')}</h3><p>{L(lang, 'Dr. Jurani has cared for Las Vegas children for more than four decades, in the clinic she started in the 1980s.', 'La Dra. Jurani ha cuidado a los niños de Las Vegas por más de cuatro décadas, en la clínica que fundó en los años ochenta.')}</p></div></div>
        </div>
      </div>
    </div></section>
  );
}

/** No Surprises Act notice for uninsured or self-pay patients (plain-language wording; source CMS.gov). */
export function GoodFaithNotice({ lang }: { lang: Lang }) {
  if (lang === 'es') return (
    <div className="note" id="good-faith-estimate">
      <h3 style={{ marginTop: 0 }}>Su derecho a un estimado de buena fe</h3>
      <p>Si no tiene seguro médico, o decide no usarlo para una consulta, la ley federal le da derecho a recibir por escrito un estimado de buena fe de lo que se espera que cueste su atención. Lo recibirá cuando programe su atención con anticipación, y puede pedir uno en cualquier momento. Si su factura final es por lo menos $400 más alta que el estimado, es posible que pueda disputarla.</p>
      <p style={{ marginBottom: 0 }}>¿Preguntas sobre este derecho? Visite <a href="https://www.cms.gov/derechos-facturas-medicas">CMS.gov/derechos-facturas-medicas</a> o llame a la línea de ayuda de la ley Sin Sorpresas al 1-800-985-3059.</p>
      <p className="src">Fuente: <a href="https://www.cms.gov/derechos-facturas-medicas/conozca-sus-derechos/sin-seguro">CMS.gov, Conozca sus derechos sin seguro médico</a>.</p>
    </div>
  );
  return (
    <div className="note" id="good-faith-estimate">
      <h3 style={{ marginTop: 0 }}>Your right to a Good Faith Estimate</h3>
      <p>If you don&apos;t have health insurance, or you choose not to use it for a visit, federal law gives you the right to a written Good Faith Estimate of what your care is expected to cost. You&apos;ll get one when you schedule care in advance, and you can ask for one at any time. If your final bill is at least $400 more than your estimate, you may be able to dispute it.</p>
      <p style={{ marginBottom: 0 }}>Questions about this right? Visit <a href="https://www.cms.gov/medical-bill-rights">CMS.gov/medical-bill-rights</a> or call the No Surprises Help Desk at 1-800-985-3059.</p>
      <p className="src">Source: <a href="https://www.cms.gov/nosurprises/consumers/medical-bill-disagreements-if-you-are-uninsured">CMS.gov, Medical bill rights if you&apos;re uninsured or self-pay</a>.</p>
    </div>
  );
}
