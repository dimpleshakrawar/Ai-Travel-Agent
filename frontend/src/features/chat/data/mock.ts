import type { Attachment, Conversation, Message } from '../types'

export const suggestions = [
  'Plan a 5-day trip to Bali',
  'Find a quiet beach under $1,500',
  'Weekend city break in Europe',
  'Best time to visit Japan?',
]

const maldives: Attachment = {
  kind: 'destination',
  name: 'Kuramathi Island',
  region: 'Maldives',
  art: 'island',
  bestTime: 'Nov – Apr',
  budget: '$$$',
  flight: '~9h from Dubai',
  tags: ['Beach', 'Snorkeling', 'Romantic'],
}

const kyoto: Attachment = {
  kind: 'destination',
  name: 'Kyoto',
  region: 'Japan',
  art: 'city',
  bestTime: 'Mar – May',
  budget: '$$',
  flight: '~14h from London',
  tags: ['Culture', 'Food', 'Temples'],
}

const alps: Attachment = {
  kind: 'destination',
  name: 'Interlaken',
  region: 'Switzerland',
  art: 'mountain',
  bestTime: 'Jun – Sep',
  budget: '$$$',
  flight: '~2h from Paris',
  tags: ['Hiking', 'Lakes', 'Scenic trains'],
}

const baliItinerary: Attachment = {
  kind: 'itinerary',
  title: '5 days in Bali',
  days: [
    { day: 1, title: 'Arrive in Ubud', items: ['Airport transfer & check-in', 'Tegallalang rice terraces', 'Sunset dinner in town'] },
    { day: 2, title: 'Culture & waterfalls', items: ['Sacred Monkey Forest', 'Tegenungan waterfall', 'Balinese cooking class'] },
    { day: 3, title: 'Head to the coast', items: ['Drive to Uluwatu', 'Beach club afternoon', 'Kecak fire dance at the cliff temple'] },
    { day: 4, title: 'Island hopping', items: ['Boat to Nusa Penida', 'Kelingking Beach viewpoint', 'Snorkel with manta rays'] },
    { day: 5, title: 'Slow departure', items: ['Spa morning', 'Souvenir shopping in Seminyak', 'Evening flight home'] },
  ],
}

export const assistantReplies: Array<Pick<Message, 'text' | 'attachment'>> = [
  {
    text: 'Great pick! Here is a spot that matches your vibe: calm turquoise water, powdery sand and plenty of room to unwind.',
    attachment: maldives,
  },
  {
    text: 'If you enjoy culture and food, Kyoto is hard to beat. Spring brings cherry blossoms and mild weather.',
    attachment: kyoto,
  },
  {
    text: 'For fresh air and big views, this alpine town is a favourite. Want me to check train routes and stays?',
    attachment: alps,
  },
]

export const itineraryReply: Pick<Message, 'text' | 'attachment'> = {
  text: "Here's a relaxed day-by-day plan. I can swap activities, add budget estimates or look for flights next.",
  attachment: baliItinerary,
}

export const conversations: Conversation[] = [
  {
    id: 'island',
    title: 'Perfect island getaway',
    preview: 'Describe and show me the perfect vacation spot…',
    updatedAt: 'Today',
    messages: [
      { id: 'i1', role: 'user', text: 'Describe and show me the perfect vacation spot on an island in the ocean', time: '09:41' },
      {
        id: 'i2',
        role: 'assistant',
        time: '09:41',
        text: 'Imagine yourself on an idyllic island in the middle of the vast ocean, where turquoise waters and powdery white sand surround you. This perfect vacation spot is a tropical paradise that offers a blend of tranquility and adventure.',
        attachment: maldives,
      },
    ],
  },
  {
    id: 'bali',
    title: '5-day Bali itinerary',
    preview: 'Plan a 5-day trip to Bali with…',
    updatedAt: 'Yesterday',
    messages: [
      { id: 'b1', role: 'user', text: 'Plan a 5-day trip to Bali with culture, beaches and a bit of adventure', time: '18:02' },
      { id: 'b2', role: 'assistant', time: '18:02', ...itineraryReply },
    ],
  },
  {
    id: 'kyoto',
    title: 'Spring in Japan',
    preview: 'Where should I go for cherry blossoms?',
    updatedAt: 'Mon',
    messages: [
      { id: 'k1', role: 'user', text: 'Where should I go for cherry blossoms and great food?', time: '12:15' },
      { id: 'k2', role: 'assistant', time: '12:15', ...assistantReplies[1] },
    ],
  },
  {
    id: 'alps',
    title: 'Swiss mountain escape',
    preview: 'Suggest a scenic summer hiking trip…',
    updatedAt: 'Last week',
    messages: [
      { id: 'a1', role: 'user', text: 'Suggest a scenic summer hiking trip in Europe', time: '20:30' },
      { id: 'a2', role: 'assistant', time: '20:30', ...assistantReplies[2] },
    ],
  },
]
