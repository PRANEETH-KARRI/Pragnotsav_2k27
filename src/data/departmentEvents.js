/*
 * The events of the fests that have published them, from their own websites and posters.
 * An event without a day, time or prize here is still to be announced by its department.
 */
import { BEFORE_FEST } from './eventTimes';

const event = (title, details) => ({
  title,
  type: '',
  day: '',
  slot: '',
  venue: '',
  teamSize: '',
  fee: '',
  prize: '',
  format: '',
  rules: [],
  rounds: [],
  registerUrl: '',
  ...details,
});

// An event that is held completely before the fest
const early = (title, date, time, details) =>
  event(title, { ...details, day: BEFORE_FEST, rounds: [{ name: '', date, time, venue: details.venue || '' }] });

// Events a poster names without saying more
export const announced = (...titles) => titles.map((title) => event(title));

const TECH = 'Technical';
const NON_TECH = 'Non-technical';
const DAY_1 = 'Day 01';
const DAY_2 = 'Day 02';
const BOTH = `${DAY_1} & ${DAY_2}`;
const form = (id) => `https://docs.google.com/forms/d/e/${id}/viewform`;

// spirit-2k27.ai.studio
export const SPIRIT_EVENTS = [
  early('Datathon', '2027-01-04', '09:00 AM to 05:00 PM', {
    type: TECH,
    venue: 'I Block, I-603, I-604 and I-605',
    teamSize: '3 - 4 Members',
    fee: 'INR 200 for 3, INR 250 for 4',
    format: 'An auction for the problem and the technologies, then a 7-hour build',
    rules: [
      'Teams bid with Crazy Coins for a problem statement and five technology cards.',
      'Each team uses one login only.',
      'Tampering with bids or using the account of another team is not allowed.',
    ],
  }),
  early('Vibe Coding', '2026-12-31', 'Forenoon', {
    type: TECH,
    venue: 'LAB1 and LAB2',
    teamSize: '1 - 3 Members',
    fee: 'INR 50 for 1, INR 80 for 2, INR 120 for 3',
    format: 'A web app for a domain, an audience and a constraint drawn at random',
    rules: [
      'AI tools are allowed. Projects built beforehand are not.',
      'Bring your own laptop, charger and tools.',
      'Teams demonstrate and explain what they made.',
      'Judged on creativity, function, design, innovation and presentation.',
    ],
  }),
  early('Tech Pitch', '2027-01-05', 'Forenoon', {
    type: TECH,
    venue: 'I Block, I-603 and I-604',
    teamSize: 'Individual or team',
    format: 'Pitch your own idea in round 1 and a surprise problem in round 2',
  }),
  early('Data Detective', '2027-01-06', 'Forenoon', {
    type: TECH,
    venue: 'I Block, I-603 and I-604',
    teamSize: 'Individual or team',
    format: 'Everyone investigates the same dataset',
    rules: [
      'Phones and the internet are not allowed.',
      'Late entries are not accepted.',
      'In a tie, the first submission wins.',
    ],
  }),
  early('Paper Pulse', '2027-01-05', 'Afternoon', {
    type: TECH,
    venue: 'I Block, I-605 and I-606',
    teamSize: '2 - 4 Members',
    fee: 'INR 60 for 2, INR 80 for 3, INR 100 for 4',
    format: 'Paper presentation. Abstracts are due by December 31, 2026',
    rules: ['The work must be original.', 'Bring the paper as a PDF together with your slides.'],
  }),
  event('Mr. & Ms. Data Science', { type: NON_TECH, day: DAY_1, slot: 'Day 01, Forenoon', teamSize: 'Individual' }),
  event('Short-film Contest', {
    type: NON_TECH,
    day: DAY_1,
    slot: 'Day 01, Forenoon',
    venue: 'I Block, I-503',
    teamSize: 'Individual or team',
    fee: 'INR 100 per team',
    prize: 'Cash prizes',
    format: 'A film of up to 5 minutes on the theme "Based on Mode Condition"',
    rules: ['Films made with AI are not accepted.'],
  }),
  event('Treasure Hunt', {
    type: NON_TECH,
    day: DAY_1,
    slot: 'Day 01, Afternoon',
    venue: 'I Block, I-505',
    teamSize: '1 - 3 Members',
    fee: 'INR 29 for 1, INR 49 for 2, INR 69 for 3',
    format: 'The Clone Experiment, a hunt from clue to clue',
    rules: ['Teams do not share answers and leave the clues as they found them.'],
  }),
  event('Funtopia', {
    type: NON_TECH,
    day: DAY_2,
    slot: 'Day 02, Forenoon',
    venue: 'I Block, I-504',
    format: 'Fun games, explained to the teams on the spot',
  }),
  event('Guide the Blind', {
    type: NON_TECH,
    day: DAY_2,
    slot: 'Day 02, Afternoon',
    venue: 'I Block, I-506',
    teamSize: '3 Members',
    format: 'Three rounds: Aim & Throw (10 points), Blind Artist (15) and Cup Tower (10)',
    rules: ['Help the blindfolded player with words only.', 'Touching the player or peeking is not allowed.'],
  }),
];

// Names from the RADIAN poster, days and venues from radian2k27.vercel.app
export const RADIAN_EVENTS = [
  event('Twin Tech Hackathon', {
    type: TECH,
    day: DAY_1,
    slot: 'Day 01, 10:00 AM',
    venue: 'IT Programming Lab 1',
    teamSize: '1 - 2 Members',
  }),
  event('The Pixel War', {
    type: TECH,
    day: DAY_1,
    slot: 'Day 01, 11:30 AM',
    venue: 'IT Seminar Hall (G-405)',
    teamSize: '2 Members',
    format: 'UI and UX design',
  }),
  event('Mind Bucks', {
    type: NON_TECH,
    day: DAY_1,
    slot: 'Day 01, 01:30 PM',
    venue: 'IT Seminar Hall (G-405)',
    teamSize: '2 - 3 Members',
    format: 'Entrepreneurship: bid with a plan, then pitch a business model',
  }),
  event('Tech Tambola', {
    type: TECH,
    day: DAY_1,
    slot: 'Day 01, 03:00 PM',
    venue: 'AI Innovation Lab',
    teamSize: 'Individual',
  }),
  event('Trashique', {
    type: NON_TECH,
    day: DAY_2,
    slot: 'Day 02, 10:30 AM',
    venue: 'Campus Plaza',
    teamSize: '2 - 3 Members',
    format: 'Make something useful or beautiful out of waste',
  }),
  ...announced('Voxora', 'Innovision', 'Ink-Novate', 'Canvas Clash', 'E-Sports Arena'),
  early('Grand Flashmob', '2026-12-29', '04:00 PM', {
    type: 'Launch event',
    venue: 'ANITS Campus Plaza',
    format: 'The launch of RADIAN 2K27',
  }),
];

// inventum-anits.vercel.app
export const INVENTUM_EVENTS = [
  early('Neuro-Night Hackathon', '2027-01-04', '12:00 PM until January 5, 08:00 AM', {
    type: TECH,
    teamSize: '2 - 4 Members',
    fee: 'INR 599 for 2, INR 799 for 3, INR 1,049 for 4',
    prize: 'Worth up to INR 30,000',
    format: 'A national level, 20-hour offline hackathon. Register by January 2, 2027',
    rules: [
      'Round 1: a game that reveals the dataset.',
      'Round 2: build a machine learning model for the challenge.',
      'Round 3: turn the model into a working product and demonstrate it.',
      'Themes: MedAI, AgriTech, Smart Cities, EdTech & Accessibility, FinTech & Cybersecurity, Computer Vision.',
    ],
    registerUrl: 'https://mlquest.mlquest-anits.workers.dev/register',
  }),
  event('Paper Presentation', {
    type: TECH,
    day: DAY_2,
    teamSize: '1 - 2 Members',
    fee: 'INR 50 for 1, INR 80 for 2',
    prize: '1st INR 3,000, 2nd INR 2,000',
    format: 'Research papers in IEEE format, sent in online and presented on campus',
    rules: [
      'Present the paper with slides.',
      'The top four give a final presentation.',
      'Judged on originality, depth of research, accuracy, clarity and presentation.',
    ],
    rounds: [{ name: 'Round 1', date: '2027-01-06', time: '', venue: '' }],
    registerUrl: 'https://forms.gle/wmkFJUHGsX9fycTB6',
  }),
  event('Poster Presentation', {
    type: TECH,
    day: DAY_1,
    slot: 'Day 01, 09:00 AM',
    venue: 'I Block, Lab 5',
    teamSize: '1 - 2 Members',
    fee: 'INR 49 for 1, INR 89 for 2',
    prize: 'INR 2,500',
    format: 'A poster on the chosen theme, made and presented in the time given',
    rules: [
      'Open to students of all colleges.',
      'Judged on originality, creativity, relevance to the theme and presentation.',
      'Every participant gets an e-certificate.',
    ],
    registerUrl: 'https://forms.gle/9xVrXZ7DteaRUvUP7',
  }),
  event('Sudo Coding', {
    type: TECH,
    day: DAY_1,
    venue: 'I Block, Lab 3 and Lab 4',
    teamSize: 'Individual',
    fee: 'INR 49',
    prize: '1st INR 2,000, 2nd INR 1,000',
    format: 'Pseudocode in no particular programming language',
    rules: [
      'Trace the Logic: predict the output of pseudocode.',
      'The Programmer’s Arena: correct errors, turn flowcharts into pseudocode and improve algorithms.',
      'Judged on correct logic, approach, efficiency and finding errors.',
    ],
    registerUrl: form('1FAIpQLSeY_QVlKkn6yerI5tI4zmhlQSBiQLooexbRVIlae97VNv_nOQ'),
  }),
  event('Rapid Fire', {
    type: TECH,
    day: DAY_1,
    venue: 'I Block, Lab 1 and Lab 2',
    teamSize: 'Individual',
    fee: 'INR 50',
    prize: 'INR 3,500',
    format: 'Programming questions against the clock',
    rules: [
      'Brain.exe: programming logic, debugging and problem solving.',
      'Final Showdown: the top 10 play for the first three places.',
      'Expect output prediction, debugging, SQL, pseudocode and logical puzzles.',
    ],
    registerUrl: form('1FAIpQLSfZk9j8CnphBHe4ZpTOjbIvPpDUtaYuUb8PtDCZqBlU_4wojA'),
  }),
  event('Tech-Ludo', {
    type: TECH,
    day: BOTH,
    venue: 'I Block, Classroom I-104',
    teamSize: '2 Members',
    fee: 'INR 40 for CSI members, INR 50 for others, per team',
    prize: '1st INR 2,000, 2nd INR 1,250, 3rd INR 750',
    format: 'Ludo on a giant floor board, with a Dice Roller and a Token Player in each team',
    rules: [
      'Every roll brings a technical question. Only a correct answer moves the team forward.',
      'Round 1, Tech Quiz: Python, Java, SQL, AI, DBMS, HTML and computer basics.',
      'Round 2, Tech Challenge: output prediction, finding errors, naming technologies and puzzles.',
    ],
    registerUrl: form('1FAIpQLSddKkDQ1QjFKOFl04bFChJEaocHxE9XPurYUOlUjofk1IA28A'),
  }),
  event('Mr. & Ms. Inventum', { type: NON_TECH, day: BOTH, registerUrl: 'https://forms.gle/7iLBgAmv9kFgwvqR7' }),
  event('Spinwheel', { type: NON_TECH, day: BOTH, registerUrl: 'https://forms.gle/U6fu6K8tKbs3SAbo7' }),
  event('Peck & Pick', {
    type: NON_TECH,
    day: DAY_2,
    slot: 'Day 02, Morning',
    fee: 'INR 49',
    prize: 'INR 2,500',
    registerUrl: 'https://forms.gle/4GdDjn4GpM2fkhBWA',
  }),
  event('The Heist', {
    type: NON_TECH,
    day: DAY_2,
    slot: 'Day 02, Morning',
    registerUrl: form('1FAIpQLSd2w_nP7b_Q8-lOuTGn2joboM5qWARl3ySXdgBGhEsl_vK1zA'),
  }),
];

// ignition2k27.in, club by club
const solo = (type, fee, more) => ({ type, fee, teamSize: 'Individual', ...more });
export const IGNITION_EVENTS = [
  event('Telugu Ammayi, Telugu Abbayi', solo(NON_TECH, 'Free', { day: DAY_1, prize: 'Memento' })),
  early('Find the Culprit', '2026-12-05', '', solo(NON_TECH, 'INR 100', { prize: 'INR 1,000' })),
  early('Mock Parliament', '2026-12-26', '', solo(TECH, 'Free', { prize: 'Memento' })),
  early('E-Sports', '2027-01-05', 'until January 6', {
    type: NON_TECH,
    teamSize: 'Team',
    fee: 'INR 100 per team',
    prize: 'INR 3,000 and 20,000 diamonds',
  }),
  early('Screening', '2027-01-06', '', solo(NON_TECH, 'INR 100')),
  event('Arts and Crafts', solo(TECH, 'INR 50', { day: DAY_1, prize: 'Memento', format: 'Arts and crafts on a technical theme' })),
  early('Mind Clash', '2026-12-26', '', solo(TECH, 'Free', { prize: 'Certificate' })),
  event('CAD Clash', solo(TECH, 'INR 50')),
  event('Guess the Car or Logo', solo(NON_TECH, 'INR 30')),
  event('Guess the Components', solo(TECH, 'INR 30')),
  event('Innovation Pitching on Go Karts', solo(TECH, 'Free')),
  event('Project Expo', solo(TECH, 'INR 50', { day: DAY_1 })),
  early('Paper Presentations', '', '', solo(TECH, 'Free', { format: 'On campus and online' })),
  event('Debate', solo(TECH, 'INR 50')),
  early('Workshop', '2026-12-26', '', solo(TECH, 'Free')),
  event('Idea Hackathon', solo(TECH, 'Free, INR 100 for other colleges')),
  early('Unscripted ’27', '2026-12-29', '10:00 AM to 01:00 PM', solo('Talk', 'Free', {
    venue: 'Mechanical Department',
    format: 'Five entrepreneurs in a live panel discussion, with questions and networking. 300 seats, register by December 28, 2026',
  })),
  event('The Barter Race', {
    type: 'Business',
    day: DAY_1,
    slot: 'Day 01, 10:00 AM',
    venue: 'Mechanical Department',
    teamSize: '2 Members',
    fee: 'INR 59 per team',
    format: 'Start with INR 10 and trade up for two hours. 50 teams, register by January 6, 2027',
    rules: [
      'The organisers give each team its INR 10.',
      'All exchanges must be genuine, voluntary and finished within the two hours.',
      'The final item with the highest market value wins.',
    ],
  }),
  early('BizQuest', '2027-01-05', '10:00 AM', solo('Business', 'INR 39', {
    venue: 'Mechanical Department',
    format: 'An innovation and startup quiz. 200 seats, register by January 4, 2027',
    rules: [
      'Guess the Innovation: name products from close-ups, silhouettes or clues.',
      'Guess the Startup: name companies from clues about their story.',
      'Pitch or Pass: say whether an unusual startup idea worked or failed.',
      'The highest total over the three rounds wins.',
    ],
  })),
  event('Robo FIFA', solo(TECH, 'INR 300')),
  event('Line Follower', solo(TECH, 'INR 300')),
  event('Robo Race', solo(TECH, 'INR 300')),
  event('Pick and Place', solo(TECH, 'Free')),
  event('CAD Workshop', solo(TECH, '')),
  event('Design Challenge', solo(TECH, 'INR 100')),
  early('Technical Quiz', '2026-12-27', '', solo(TECH, 'INR 50', { prize: 'Certificate' })),
  event('Expert Session', solo(TECH, 'Free')),
];

// The form of the CSE department, with the fees, days and team sizes of its posters
const CURSORS_PRIZE = '1st INR 1,000, 2nd INR 500';
const cursors = (type, fee, teamSize, format, more) => ({ type, fee, teamSize, format, prize: CURSORS_PRIZE, ...more });
export const CURSORS_EVENTS = [
  // vibathon-cse-anits.onrender.com
  event('Hacknova 2K27', {
    type: TECH,
    day: BEFORE_FEST,
    rounds: [
      { name: 'Check-in and round 1', date: '2027-01-05', time: '08:30 AM', venue: '' },
      { name: 'Final demonstration', date: '2027-01-06', time: '10:00 AM', venue: '' },
    ],
    teamSize: '2 - 5 Members',
    fee: 'INR 700 for 2, INR 999 for 3, INR 1,300 for 4, INR 1,500 for 5',
    prize: 'INR 50,000 prize pool',
    format: 'A national level hackathon of 24 hours, from January 5 at 10:00 AM to January 6 at 10:00 AM',
    rules: [
      'Registrations are closed.',
      'Teams choose one of the listed themes or bring an idea of their own.',
      'The project is built during the 24 hours. AI tools and open-source work are allowed when declared.',
      'The code is in a GitHub repository the judges can open, and is handed in by 9:00 AM on January 6.',
      'Bring your college ID, your entry pass, a laptop and its charger.',
    ],
  }),
  event('Code Quest', cursors(TECH, 'INR 50 per person', '1 - 2 Members', 'Programming problems against the clock, in three levels', {
    rules: [
      'Code IQ: programming questions with a choice of answers, 20 minutes.',
      'Code Shuffle: put the code in the right order, 40 minutes.',
      'Code Survival: three problems with three lives, 80 minutes.',
    ],
  })),
  event('Debug Domino', cursors(TECH, 'INR 30 per person', '1 - 4 Members', 'Find and fix the errors in code; each solution leads to the next challenge')),
  event('Tech Treasure Hunt', cursors(TECH, 'INR 50 per person', '1 - 4 Members', 'Solve technical clues one after another to reach the treasure')),
  early('Poster Presentation', '2027-01-04', '', cursors(TECH, 'INR 30 per person', '2 Members', 'Present a technical idea or topic on a poster and explain it to the judges')),
  event('Technical Tambola', cursors(TECH, '', '2 Members', 'Tambola in which the answers to tech questions are marked on the ticket')),
  event('Shark Tank', cursors(TECH, 'INR 30 per team', '2 Members', 'Pitch a business idea to a panel of judges and defend it in a question round')),
  event('Puzzle Vault', cursors(TECH, 'INR 30', 'Individual', 'Logic and technical puzzles to crack within a time limit')),
  event('Tech Trivia', cursors(TECH, 'INR 30', 'Individual', 'A quiz of three rounds of 30 minutes each on Python, Java, C, logical reasoning and aptitude')),
  event('Paper Presentation', cursors(TECH, 'INR 30 per person', 'Individual', 'Present a research paper on a technical topic and answer the judges', { day: DAY_1 })),
  event('Mr. & Ms. Cursors', cursors(NON_TECH, 'INR 50 per person', '2 Members', 'Self introduction, talent, ramp walk, questions, games and spot challenges', { day: DAY_1 })),
  event('Brain Busters', cursors(NON_TECH, 'INR 30 per person', 'Individual', 'Riddles, reasoning and brain teasers', { day: BOTH })),
  event('Maze Makers', cursors(NON_TECH, 'INR 30', '2 Members', 'A maze challenge of planning, direction sense and teamwork')),
  event('Questopia', cursors(NON_TECH, 'INR 30 per person', '2 Members', 'A mystery auction and treasure hunt, completed stage by stage', { day: BOTH })),
  early('E-Sports', '2026-12-30', '', cursors(NON_TECH, 'INR 50 per person', 'Individual', 'A gaming tournament of strategy, reflexes and teamwork')),
  event('Pixel Party', cursors(NON_TECH, 'INR 30', '2 Members', 'A visual challenge of pictures, creativity and observation')),
  event('Reel Mania', cursors(NON_TECH, 'INR 30 per person', 'Individual', 'Shoot and edit a short reel, judged on creativity and storytelling', { day: DAY_1 })),
  early('Mystery Room', '2027-01-04', '', cursors(NON_TECH, 'INR 30 per person', 'Individual', 'Search for clues and solve the mystery before time runs out')),
  event('Arts & Crafts', cursors(NON_TECH, 'INR 30', 'Individual', 'Make artwork or craft items from the materials given')),
  early('Flash Mob', '2026-12-31', '02:00 PM', { type: 'Launch event', venue: 'ANITS Open Auditorium' }),
];
