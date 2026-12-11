import type { Metadata } from 'next';
import { content } from '@/lib/practice';
import { L, alternates, langOf, type LangParams } from '@/lib/i18n';
import { LegalPage } from '@/components/Legal';

export async function generateMetadata({ params }: LangParams): Promise<Metadata> {
  const lang = await langOf(params);
  return { title: L(lang, 'Accessibility', 'Accesibilidad'), alternates: alternates(lang, '/accessibility') };
}

export default async function Accessibility({ params }: LangParams) {
  const lang = await langOf(params);
  const { practice } = content(lang);
  if (lang === 'es') return (
    <LegalPage lang={lang} title="Accesibilidad">
      <p>Queremos que todas las personas puedan usar este sitio web y nuestra clínica. Este sitio está hecho para cumplir con las pautas WCAG 2.2, nivel AA: letra grande y fácil de leer con un botón para agrandarla, buen contraste de colores, uso completo con el teclado, etiquetas para lectores de pantalla y un asistente que puede leer las respuestas en voz alta.</p>
      <p>Nuestra clínica tiene acceso para sillas de ruedas. Ofrecemos ayuda con el idioma y apoyos auxiliares sin costo.</p>
      <p>Si alguna parte del sitio es difícil de usar, llame al {practice.phone} y le ayudaremos directamente y corregiremos el problema.</p>
    </LegalPage>
  );
  return (
    <LegalPage lang={lang} title="Accessibility">
      <p>We want everyone to be able to use this website and our clinic. This site is built to meet WCAG 2.2 Level AA: large readable text with a text-size button, strong color contrast, full keyboard use, screen reader labels, and an assistant that can read answers aloud.</p>
      <p>Our clinic is wheelchair accessible. Language assistance and auxiliary aids are available at no cost.</p>
      <p>If any part of this site is hard to use, call {practice.phone} and we will help you directly and fix the problem.</p>
    </LegalPage>
  );
}
