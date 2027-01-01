import { notFound } from 'next/navigation';
import { getContent } from '@/content';
import { registrationOpen } from '@/lib/event-window';
import { isLocale, SITE } from '@/lib/site';
import { Header } from '@/components/Header';
import { Hero } from '@/components/Hero';
import { Facts } from '@/components/Facts';
import { Paths } from '@/components/Paths';
import { DemoDay } from '@/components/DemoDay';
import { SuperNourah } from '@/components/SuperNourah';
import { Programme } from '@/components/Programme';
import { Partners } from '@/components/Partners';
import { PartnerCta } from '@/components/PartnerCta';
import { Footer } from '@/components/Footer';
import { MobileBar } from '@/components/MobileBar';

/** Rebuilt every 10 minutes, so tickets and forms close by themselves when the date passes. */
export const revalidate = 600;

/** Sections that only make sense before the event */
const BEFORE_EVENT = ['#demo-day', '#paths'];

function eventJsonLd(locale: 'en' | 'ar', open: boolean) {
  const c = getContent(locale);
  return {
    '@context': 'https://schema.org',
    '@type': 'Event',
    name: 'Experts Live Saudi 2026',
    description: open ? c.meta.description : c.closed.lead,
    inLanguage: locale,
    startDate: SITE.eventStart,
    endDate: '2026-11-30',
    eventStatus: 'https://schema.org/EventScheduled',
    eventAttendanceMode: 'https://schema.org/OfflineEventAttendanceMode',
    url: `${SITE.url}/${locale}`,
    location: {
      '@type': 'Place',
      name: 'PNU Conference & Convention Center',
      address: {
        '@type': 'PostalAddress',
        addressLocality: 'Riyadh',
        addressCountry: 'SA',
        streetAddress: 'Princess Nourah bint Abdulrahman University',
      },
    },
    organizer: { '@type': 'Organization', name: 'Experts Live Saudi', url: SITE.links.website },
    // Ticket prices only while they can still be bought
    offers: !open ? undefined : [
      ['Early Bird', '99'],
      ['Standard', '399.90'],
      ['VIP', '1299.90'],
      ['Team (5 people)', '1499.90'],
    ].map(([name, price]) => ({
      '@type': 'Offer',
      name,
      price,
      priceCurrency: 'SAR',
      url: SITE.links.tickets,
    })),
  };
}

export default async function Page({ params }: PageProps<'/[locale]'>) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const c = getContent(locale);
  const open = registrationOpen();
  const nav = open ? c.nav : c.nav.filter((item) => !BEFORE_EVENT.includes(item.href));

  return (
    <>
      <Header c={{ dir: c.dir, a11y: c.a11y, nav, langSwitch: c.langSwitch, ctaTicket: c.ctaTicket, closed: c.closed }} open={open} />
      <main id="main" tabIndex={-1}>
        <Hero c={c} open={open} en={getContent('en')} ar={getContent('ar')} />
        <Facts c={c} />
        <DemoDay c={c} open={open} />
        {open ? <Paths c={{ dir: c.dir, paths: c.paths, a11y: c.a11y }} /> : null}
        {open ? <SuperNourah c={c} /> : null}
        <Programme c={c} />
        {/* Speakers slot: the section is removed for now and will be replaced with new content here (src/components/Speakers.tsx kept for reference). */}
        <Partners c={c} />
        {open ? <PartnerCta c={c} /> : null}
      </main>
      <Footer c={c} />
      {open ? <MobileBar c={{ a11y: c.a11y, mobileBar: c.mobileBar, ctaTicket: c.ctaTicket }} /> : null}
      <script
        type="application/ld+json"
        // Static, server-built JSON; no user input
        dangerouslySetInnerHTML={{ __html: JSON.stringify(eventJsonLd(locale, open)).replace(/</g, '\\u003c') }}
      />
    </>
  );
}
