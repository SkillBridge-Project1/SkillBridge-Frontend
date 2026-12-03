export interface HomeListItem {
  title: string;
  description: string;
}

export const HOW_IT_WORKS_STEPS: HomeListItem[] = [
  {
    title: 'Create your profile',
    description: 'Add your background, when you are free and what you want to get better at',
  },
  {
    title: 'List your skills',
    description: 'Post the skills you can teach next to the ones you want to learn',
  },
  {
    title: 'Get matched',
    description:
      'SkillBridge pairs you with members who need your skill and have the one you want, or you can send a request with credits',
  },
  {
    title: 'Learn together',
    description: 'Schedule a session, meet online and review each other afterwards',
  },
];

export const WHY_SKILLBRIDGE_ITEMS: HomeListItem[] = [
  {
    title: 'Free to use',
    description: 'No courses to buy, no subscriptions and no payment details',
  },
  {
    title: 'Matches found for you',
    description:
      'List what you teach and what you want to learn, and SkillBridge finds members whose skills mirror yours',
  },
  {
    title: 'Practical sessions',
    description: 'Learn from people doing the work, with real projects, feedback and hands-on help',
  },
  {
    title: 'Fits around your week',
    description: 'Schedule sessions around classes, freelance deadlines or a full-time job',
  },
  {
    title: 'Open to everyone',
    description: 'Students, freelancers, professionals and hobbyists learn side by side',
  },
  {
    title: 'Learn without a swap',
    description:
      'A credit request lets you learn from anyone who teaches the skill, even without a direct match',
  },
];

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

export const FAQ_ITEMS: FaqItem[] = [
  {
    id: 'what-is-skillbridge',
    question: 'What is SkillBridge?',
    answer:
      'SkillBridge is a peer-to-peer skill-sharing platform where members teach what they know and learn new skills from others, without paying money.',
  },
  {
    id: 'is-skillbridge-free',
    question: 'Is SkillBridge free to use?',
    answer:
      'Yes. SkillBridge does not charge money or use payment gateways. Learning happens through direct two-way skill swaps or learning credits.',
  },
  {
    id: 'how-matching-works',
    question: 'How does skill matching work?',
    answer:
      'When you list the skills you can share and the skills you want to learn, SkillBridge finds members whose skills complement yours, for example a developer who teaches web development to a designer who teaches graphic design.',
  },
  {
    id: 'learn-without-teaching',
    question: 'Can I learn without teaching another skill?',
    answer:
      'Yes. If a teacher does not need a skill you offer, you can send a one-way learning request paid with credits instead of a direct swap.',
  },
  {
    id: 'how-credits-work',
    question: 'How does the credit system work?',
    answer:
      'Credits are platform points, not money. Every new member starts with 100 credits. A one-way request uses 20, and the teacher receives them once you both confirm the session took place.',
  },
  {
    id: 'how-sessions-conducted',
    question: 'How are learning sessions conducted?',
    answer:
      'Once a request or match is accepted, members schedule a time and meet online, usually with a Google Meet link, or work through shared learning resources together.',
  },
  {
    id: 'who-can-join',
    question: 'Who can join SkillBridge?',
    answer:
      'Students, freelancers, professionals and hobbyists who want to share practical knowledge and learn from each other.',
  },
];
