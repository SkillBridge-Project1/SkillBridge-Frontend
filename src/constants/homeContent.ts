export interface WorkflowStep {
  stepNumber: string;
  title: string;
  description: string;
  icon: 'user-plus' | 'share' | 'sparkles' | 'video';
}

export const HOW_IT_WORKS_STEPS: WorkflowStep[] = [
  {
    stepNumber: '01',
    title: 'Create Your Profile',
    description:
      'Set up your learner and contributor profile with your background, availability, and learning goals.',
    icon: 'user-plus',
  },
  {
    stepNumber: '02',
    title: 'Share Your Skills',
    description:
      'List the topics you can guide others through alongside the new skills you want to learn.',
    icon: 'share',
  },
  {
    stepNumber: '03',
    title: 'Find Your Match',
    description:
      'Connect through two-way reciprocal skill matches or send a one-way learning request using credits.',
    icon: 'sparkles',
  },
  {
    stepNumber: '04',
    title: 'Learn Together',
    description:
      'Schedule a session, collaborate over live meetings, and grow your knowledge without monetary cost.',
    icon: 'video',
  },
];

export interface BenefitItem {
  title: string;
  description: string;
  icon: 'wallet' | 'git-compare' | 'book-open' | 'calendar-clock' | 'users' | 'globe';
}

export const WHY_SKILLBRIDGE_ITEMS: BenefitItem[] = [
  {
    title: 'Free Skill Learning',
    description:
      'No paid courses, subscriptions, or paywalls. Knowledge grows when people share what they know.',
    icon: 'wallet',
  },
  {
    title: 'Automatic Skill Matching',
    description:
      'Discover reciprocal peers who want to learn your strengths and can teach what you are looking for.',
    icon: 'git-compare',
  },
  {
    title: 'Knowledge Exchange',
    description:
      'Practical peer-to-peer sessions focused on real projects, feedback, and hands-on understanding.',
    icon: 'book-open',
  },
  {
    title: 'Flexible Learning Sessions',
    description:
      'Coordinate times that work around university classes, freelance deadlines, or full-time jobs.',
    icon: 'calendar-clock',
  },
  {
    title: 'Community Collaboration',
    description:
      'Built for students, freelancers, professionals, and hobbyists who value mutual growth.',
    icon: 'users',
  },
  {
    title: 'Learning Opportunities for Everyone',
    description:
      'Even if you do not have an immediate reciprocal match, credit-based requests keep learning accessible.',
    icon: 'globe',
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
      'SkillBridge is a peer-to-peer skill-sharing and learning platform where members teach what they know and learn new skills from others without monetary payments.',
  },
  {
    id: 'is-skillbridge-free',
    question: 'Is SkillBridge free to use?',
    answer:
      'Yes. SkillBridge does not charge money or use payment gateways. Learning happens through direct two-way skill swaps or internal learning credits.',
  },
  {
    id: 'how-matching-works',
    question: 'How does skill matching work?',
    answer:
      'When you list skills you can share and skills you want to learn, SkillBridge highlights peers whose offerings complement yours — for example, a developer teaching Web Development to a designer who teaches Graphic Design.',
  },
  {
    id: 'learn-without-teaching',
    question: 'Can I learn without teaching another skill?',
    answer:
      'Yes. If a provider does not need the skill you offer, you can send a one-way learning request using internal learning credits instead of a direct reciprocal swap.',
  },
  {
    id: 'how-credits-work',
    question: 'How does the credit system work?',
    answer:
      'Learning credits are internal platform points — never real currency. You earn credits by helping others in completed learning sessions and spend credits when requesting one-way sessions according to platform rules.',
  },
  {
    id: 'how-sessions-conducted',
    question: 'How are learning sessions conducted?',
    answer:
      'Once a request or match is accepted, members schedule a session time and meet online (for example via Google Meet links) or collaborate using shared learning resources.',
  },
  {
    id: 'who-can-join',
    question: 'Who can join SkillBridge?',
    answer:
      'Students, freelancers, job holders, working professionals, and hobbyists who want to share practical knowledge and learn collaboratively are welcome.',
  },
];
