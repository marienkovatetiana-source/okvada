/* =========================================================
   Все тексты, которые выводит JavaScript, на обоих языках.
   Тексты из HTML переводятся отдельно: tools/de.json → npm run de.
   Язык берётся из <html lang>. Правите английский — правьте и немецкий.
   ========================================================= */

const STRINGS = {
  en: {
    retry: 'Try again',
    play: 'Play',
    pause: 'Pause',
    // Города коридора и карточка маршрута (пример)
    cities: ['HAMBURG', 'KÖLN', 'ANTWERPEN', 'BRUXELLES', 'PARIS', 'LYON'],
    eta: 'ETA THU 14:30',
    arrived: 'ARRIVED THU 14:30',
    // Live-статусы: truck — машина и маршрут (на телефоне только это), note — добавка на широком экране.
    // short — своя короткая строка там, где без note не обойтись
    statuses: [
      { truck: 'Truck 23 · Hamburg → Lyon', note: 'on time' },
      { truck: 'Truck 41 · Kaunas → Köln', note: 'loading' },
      { truck: 'Truck 08 · Paris → Köln', note: 'on time' },
      { truck: 'Truck 17 · Rhauderfehn', note: 'service check', short: 'Truck 17 · service check' },
    ],
    advantages: [
      {
        title: ['60+ trucks.', 'All of them ours.'],
        bullets: [
          'Mercedes-Benz EURO 6 curtainsiders, 13.6 m',
          'GPS on every truck — tracking link with your order',
          'Maintained at our own service point in Rhauderfehn',
        ],
        tile: ['OWN FLEET · 2026', '60+', 'own Mercedes-Benz trucks with GPS, maintained at our own service point.', 'own trucks with GPS'],
      },
      {
        title: ['€300,000 cover.', 'On every load.'],
        bullets: [
          'CMR insurance up to €300,000 per load',
          'Claims handled by our team, not passed back to you',
          'Policy copy sent on request for supplier checks',
        ],
        tile: ['CMR COVER · 2026', '€300k', 'cargo cover per load, included in every rate.', 'cover per load'],
      },
      {
        title: ['Audited every year.', 'Ready for your tender.'],
        bullets: [
          'ISO 9001 quality and ISO 14001 environmental management',
          'TAPA TSR security standard for high-value cargo',
          'Certificate status and audit dates shared on request',
        ],
        tile: ['CERTIFICATES · 2026', '3', 'active certificates, valid until 2027.', 'active certificates'],
      },
      {
        title: ['One manager.', 'Booking to signed CMR.'],
        bullets: [
          'One contact for the quote, loading and delivery',
          'Status updates by email or messenger at every stop',
          'Signed CMR and invoice sent after delivery',
        ],
        tile: ['PER LOAD', '1', 'manager who follows your cargo from booking to signed CMR.', 'manager per load'],
      },
    ],
  },
  de: {
    retry: 'Erneut senden',
    play: 'Abspielen',
    pause: 'Pause',
    cities: ['HAMBURG', 'KÖLN', 'ANTWERPEN', 'BRÜSSEL', 'PARIS', 'LYON'],
    eta: 'ETA DO 14:30',
    arrived: 'DA · DO 14:30',
    statuses: [
      { truck: 'Lkw 23 · Hamburg → Lyon', note: 'pünktlich' },
      { truck: 'Lkw 41 · Kaunas → Köln', note: 'Beladung' },
      { truck: 'Lkw 08 · Paris → Köln', note: 'pünktlich' },
      { truck: 'Lkw 17 · Rhauderfehn', note: 'Wartung', short: 'Lkw 17 · Wartung' },
    ],
    advantages: [
      {
        title: ['Über 60 Lkw.', 'Alle gehören uns.'],
        bullets: [
          'Mercedes-Benz EURO 6 Planensattel, 13,6 m',
          'GPS in jedem Lkw — Tracking-Link zum Auftrag',
          'Wartung an eigenem Standort in Rhauderfehn',
        ],
        tile: ['EIGENE FLOTTE · 2026', '60+', 'eigene Mercedes-Benz Lkw mit GPS, gewartet an unserem Servicestandort.', 'eigene Lkw mit GPS'],
      },
      {
        title: ['300.000 € Deckung.', 'Bei jeder Ladung.'],
        bullets: [
          'CMR-Versicherung bis 300.000 € je Ladung',
          'Schäden regelt unser Team, nicht Sie',
          'Kopie der Police für Ihre Lieferantenprüfung auf Anfrage',
        ],
        tile: ['CMR-VERSICHERUNG · 2026', '300k€', 'Deckung je Ladung, in jedem Preis enthalten.', 'Deckung je Ladung'],
      },
      {
        title: ['Jährlich geprüft.', 'Bereit für Ausschreibungen.'],
        bullets: [
          'Qualität nach ISO 9001, Umwelt nach ISO 14001',
          'TAPA-TSR-Sicherheitsstandard für wertvolle Fracht',
          'Zertifikatsstatus und Auditdaten auf Anfrage',
        ],
        tile: ['ZERTIFIKATE · 2026', '3', 'aktive Zertifikate, gültig bis 2027.', 'aktive Zertifikate'],
      },
      {
        title: ['Ein Ansprechpartner,', 'von Buchung bis CMR.'],
        bullets: [
          'Ein Ansprechpartner für Angebot, Verladung und Lieferung',
          'Status per E-Mail oder Messenger bei jedem Stopp',
          'Quittierter CMR und Rechnung nach Lieferung',
        ],
        tile: ['PRO LADUNG', '1', 'Ansprechpartner begleitet Ihre Fracht von der Buchung bis zum CMR.', 'Ansprechpartner je Ladung'],
      },
    ],
  },
};

export const t = STRINGS[document.documentElement.lang === 'de' ? 'de' : 'en'];
