// Only include material cleared for public access. Static files are accessible
// by URL even before their links appear on the page.
const releasePlan = [
  {
    id: 'hai-hai',
    title: 'HAI HAI',
    date: '2027-01-03',
    publishAt: '2027-01-03T00:00:00+09:00',
    cover: '08_JACKET/hai-hai-cover.webp',
    coverAlt: 'Black chair with the HAI HAI title in red',
    clip: '05_VIDEO/fragments/web/hai_hai.mp4',
    clipPoster: '05_VIDEO/fragments/web/hai_hai-poster.jpg',
    headline: 'Obedience has its own choreography.',
    description: [
      'Drawing on the visual language of Japanese yakuza culture and political authority, HAI HAI explores the rituals of power, hierarchy and submission.',
      'Through electronic sound and cinematic imagery, KEHAI examines the fragile boundary between obedience and individual autonomy.'
    ],
    links: []
  },
  {
    id: 'tokyo-layer',
    title: 'TOKYO LAYER',
    date: '2027-01-19',
    publishAt: '2027-01-19T00:00:00+09:00',
    cover: '08_JACKET/tokyo-layer-cover.webp',
    coverAlt: 'Stainless steel panel with a red B1 display and the TOKYO LAYER title',
    headline: 'One city. Countless worlds.',
    description: [
      'Tokyo is a city unlike any other, where different eras coexist. Old neighbourhoods stand alongside towering skyscrapers, and the past remains woven into the present.',
      'TOKYO LAYER explores the invisible worlds layered within this city.',
      'People, architecture, traffic, signals, machines and countless individual lives exist simultaneously, often unaware of one another.',
      'Within a single city, countless worlds unfold.',
      'And we ourselves are part of its vast, layered structure.'
    ],
    links: []
  }
];

// Set date to the confirmed release day and publishAt to the approved ISO
// timestamp with a time zone.
// Local previews change the display only and never enable release links.
const localHost = ['localhost', '127.0.0.1', '[::1]'].includes(location.hostname);
const preview = localHost && new URLSearchParams(location.search).get('preview');
const previewStates = {
  before: [],
  'hai-hai': ['hai-hai'],
  all: ['hai-hai', 'tokyo-layer']
};
const now = Date.now();
const dateFormat = new Intl.DateTimeFormat('en-GB', {
  day: '2-digit', month: 'long', year: 'numeric', timeZone: 'UTC'
});

window.kehaiReleases = releasePlan.map(work => {
  const hasZone = /(?:Z|[+-]\d\d:\d\d)$/.test(work.publishAt);
  const published = Boolean(work.date && hasZone && Date.parse(work.publishAt) <= now);
  const released = Object.hasOwn(previewStates, preview)
    ? previewStates[preview].includes(work.id)
    : published;
  const dateText = work.date ? dateFormat.format(new Date(work.date)).toUpperCase() : 'DATE TBA';
  return {
    id: work.id,
    title: work.title,
    date: work.date,
    dateText,
    status: released ? 'RELEASED' : work.date ? 'SCHEDULED' : 'UPCOMING',
    headline: work.headline,
    description: work.description,
    clipVideo() {
      if (!work.clip) return null;
      const video = document.createElement('video');
      video.muted = video.defaultMuted = video.loop = video.playsInline = true;
      video.preload = 'none';
      video.poster = work.clipPoster;
      const source = document.createElement('source');
      source.src = work.clip;
      source.type = 'video/mp4';
      video.append(source);
      return video;
    },
    coverImage(base = '', decorative = false) {
      const image = document.createElement('img');
      image.src = base + work.cover;
      image.alt = decorative ? '' : work.coverAlt;
      image.width = image.height = 1440;
      image.decoding = 'async';
      return image;
    },
    dateLabel(formatter = dateFormat) {
      if (!work.date) return document.createTextNode(dateText);
      const time = document.createElement('time');
      time.dateTime = work.date;
      time.textContent = formatter === dateFormat ? dateText : formatter.format(new Date(work.date));
      return time;
    },
    links() {
      if (!released || !published) return [];
      return work.links.map(({ label, url }) => {
        const link = document.createElement('a');
        link.className = 'plat';
        link.href = url;
        link.textContent = label;
        return link;
      });
    },
    pressLink() {
      const link = document.createElement('a');
      link.className = 'plat';
      link.href = 'press/' + (localHost ? location.search : '') + '#' + work.id;
      link.textContent = 'Press ↗';
      return link;
    }
  };
}).sort((a, b) => {
  const aReleased = a.status === 'RELEASED';
  const bReleased = b.status === 'RELEASED';
  if (aReleased !== bReleased) return Number(aReleased) - Number(bReleased);
  const chronological = (a.date ?? '9999').localeCompare(b.date ?? '9999');
  return aReleased ? -chronological : chronological;
});
