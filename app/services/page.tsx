import type { Metadata } from 'next';
import { JsonLd, PageHero } from '@/components/Chrome';
import { ServicesGrid, MedicareBand } from '@/components/Sections';
import { breadcrumbs, graph } from '@/lib/schema';

export const metadata: Metadata = {
  title: 'Family Medicine Services in Las Vegas',
  description: 'Primary care, well-child exams, vaccines, virtual visits, lab draws and EKG, Medicare wellness visits, physicals, women’s health, allergy evaluation and medical weight loss at Jurani Clinic in Las Vegas.',
  alternates: { canonical: '/services' },
};

export default function Services() {
  return (
    <>
      <JsonLd data={graph(breadcrumbs([['Services', '/services']]))} />
      <PageHero crumbs={[['Services', '/services']]} kick="Our services" title="Care for every age, all in one clinic"
        lede="Sick visits, checkups, vaccines and long-term care for newborns, children, adults and seniors. Lab draws and EKGs are done right in the office, and same-day visits are usually available." />
      <ServicesGrid heading={false} />
      <MedicareBand />
    </>
  );
}
