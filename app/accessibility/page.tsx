import type { Metadata } from 'next';
import { practice } from '@/lib/practice';
import { LegalPage } from '@/components/Legal';

export const metadata: Metadata = { title: 'Accessibility', alternates: { canonical: '/accessibility' } };

export default function Accessibility() {
  return (
    <LegalPage title="Accessibility">
      <p>We want everyone to be able to use this website and our clinic. This site is built to meet WCAG 2.2 Level AA: large readable text with a text-size button, strong color contrast, full keyboard use, screen reader labels, and an assistant that can read answers aloud.</p>
      <p>Our clinic is wheelchair accessible. Language assistance and auxiliary aids are available at no cost.</p>
      <p>If any part of this site is hard to use, call {practice.phone} and we will help you directly and fix the problem.</p>
    </LegalPage>
  );
}
