export const STAGES = ['Idea', 'Started', 'Built'];

export const state = {
  data: null,
  demo: false,
  signedIn: false,
  includePrivate: false,
  year: null,
  things: [],
  alibi: null,
  linkedin: null,
};

export const VALERIES_THINGS = [
  { name: 'Huddle puck', art: 'puck', stage: 2 },
  { name: 'Still stand', art: 'stand', stage: 1 },
  { name: 'Phone buddy', art: 'buddy', stage: 1 },
  { name: 'Giant Kobo', art: 'reader', stage: 0 },
  { name: 'Smart bookmark', art: 'mark', stage: 0 },
  { name: 'Pandem', art: 'ticket', stage: 1 },
];

// from my linkedin. it covers the 159 days GitHub missed
export const VALERIES_ALIBI = [
  {
    name: 'Nursing office',
    did: 'Moved their whole site, built an agent',
    start: '2026-05-01',
    end: '2026-08-31',
  },
  {
    name: 'Student Engagement',
    did: 'Planned events, started another agent',
    start: '2026-08-01',
    end: '2026-12-31',
  },
  { name: 'Capsrow', did: 'Contract work, the whole time', start: '2026-01-01', end: '2026-12-31' },
  { name: 'Blueprint', did: 'Still running the club', start: '2026-01-01', end: '2026-12-31' },
];

// one post all year, nov 25. views are the last 90 days, that's all LinkedIn shows
export const VALERIES_LINKEDIN = { month: 10, about: 'E-nvoy', views: 155 };

export const kept = () => state.things.filter((t) => !t.skip);
