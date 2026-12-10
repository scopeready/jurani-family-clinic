import Link from 'next/link';
import { practice } from '@/lib/practice';
import { PageHero } from '@/components/Chrome';

export default function NotFound() {
  return (
    <PageHero title="We couldn't find that page" lede={`The page may have moved. Try the links below, or call us at ${practice.phone}.`}>
      <div className="ctas"><Link className="btn btn-c" href="/">Go to the home page</Link><button className="btn btn-o" data-book="">Request an appointment</button></div>
    </PageHero>
  );
}
