export const STAGES = ['Idea', 'Started', 'Built'];

export const state = {
  data: null,
  demo: false,
  signedIn: false,
  includePrivate: false,
  year: null,
  things: [],
  alibi: null,
};

export const VALERIES_THINGS = [
  { name: 'Huddle puck', art: 'puck', stage: 2 },
  { name: 'Still stand', art: 'stand', stage: 1 },
  { name: 'Phone buddy', art: 'buddy', stage: 1 },
  { name: 'Giant Kobo', art: 'reader', stage: 0 },
  { name: 'Smart bookmark', art: 'mark', stage: 0 },
  { name: 'Pandem', art: 'ticket', stage: 1 },
];

export const kept = () => state.things.filter((t) => !t.skip);
