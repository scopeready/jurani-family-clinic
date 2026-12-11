'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import data from '@/content/practice.json';

/** Shown for unknown URLs; picks Spanish when the URL is under /es. */
export default function NotFound() {
  const es = (usePathname() || '').startsWith('/es');
  return (
    <section className="page-hero"><div className="wrap">
      <h1>{es ? 'No encontramos esa página' : "We couldn't find that page"}</h1>
      <p className="lede">{es ? 'Es posible que la página se haya movido. Use los enlaces de abajo o llámenos al ' + data.phone + '.' : 'The page may have moved. Try the links below, or call us at ' + data.phone + '.'}</p>
      <div className="ctas"><Link className="btn btn-c" href={es ? '/es' : '/'}>{es ? 'Ir a la página de inicio' : 'Go to the home page'}</Link><button className="btn btn-o" data-book="">{es ? 'Pedir una cita' : 'Request an appointment'}</button></div>
    </div></section>
  );
}
