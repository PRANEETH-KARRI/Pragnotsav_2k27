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
  studentCoordinators: '',
  facultyCoordinators: '',
  registerUrl: '',
  ...details,
});

// An event that is held completely before the fest
const early = (title, date, time, details) =>
  event(title, { ...details, day: BEFORE_FEST, rounds: [{ name: '', date, time, venue: details.venue || '' }] });

// The poster of an event, in public/assets/events with the size of its small copy, and the people it names
const poster = (file, width, height, studentCoordinators = '', facultyCoordinators = '') => ({
  banner: { file, width, height },
  studentCoordinators,
  facultyCoordinators,
});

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
    venue: 'I Block, room to be announced',
    teamSize: '3 - 4 Members',
    fee: 'INR 200 for 3, INR 250 for 4',
    prize: 'Up to INR 2,500',
    format: 'A hackathon that starts with an auction: teams bid Crazy Coins for a problem statement and their technologies, then build',
    rules: [
      'Teams bid for their problem statement with the Crazy Coins they are given.',
      'Every team buys at least one technology stack with the coins it has left.',
      'The solution is built and handed in during the event.',
    ],
    ...poster('csd/datathon', 640, 360, 'R. Sai Harshini, Ch. Harsha Vardhan', 'Dr. S. V. S. Santhi, Dr. I. S. Srinivasa Rao'),
    registerUrl: 'https://datathon-37292818344.asia-southeast1.run.app/',
  }),
  early('Vibe Coding', '2026-12-31', '09:00 AM to 03:00 PM', {
    type: TECH,
    venue: 'I Block',
    teamSize: '1 - 3 Members',
    fee: 'INR 50 for 1, INR 80 for 2, INR 120 for 3',
    prize: 'Up to INR 2,500',
    format: 'A website, dashboard or AI agent for a domain, an objective and a deliverable drawn at random',
    rules: [
      'Round 1: the problem is drawn. Round 2: the solution is built. Round 3: it is shown and explained to the jury.',
      'AI coding tools are allowed. Projects built beforehand are not.',
      'Bring your own laptop with the tools you prefer.',
      'Every member can explain what the team made.',
      'Judged on innovation, function, problem solving, design and technical understanding.',
    ],
    ...poster('csd/vibe-coding', 640, 444, 'P. Krishna Shashank, N. Jyotsna', 'Mr. Y. Satish Kumar, Mr. G. Naveen'),
    registerUrl: form('1FAIpQLSe-io1PupfZGhrOaGob9au948f3Rdcjl3fPgQ3i8vhbwLDRhw'),
  }),
  early('Tech Pitch', '2027-01-05', '10:00 AM', {
    type: TECH,
    venue: 'I Block, I-603',
    teamSize: '1 - 2 Members',
    fee: 'INR 59 for 1, INR 99 for 2',
    prize: 'Up to INR 2,500',
    format: 'Pitch your own idea in round 1 and an answer to a surprise problem in round 2',
    rules: [
      'Ideas and solutions are original.',
      'Round 2 is answered with a presentation, an advertisement, a poster or a video.',
      'Each round is completed in the time given.',
      'Judged on creativity, presentation, communication and persuasion. The decision of the judges is final.',
    ],
    ...poster('csd/tech-pitch', 640, 452, 'B. Pavan, N. Manasa', 'Dr. B. Vasantha Rani, Mrs. B. Sujatha'),
    registerUrl: form('1FAIpQLSd4iTukQ9zX6AnQwP86mfZn8X5nPN6iw9iECCJJbIRgXCZJLg'),
  }),
  early('Data Detective', '2027-01-05', '01:00 PM', {
    type: TECH,
    venue: 'I Block, I-603',
    teamSize: '1 - 4 Members',
    fee: 'INR 30 for 1, INR 50 for 2, INR 100 for a group of up to 4',
    prize: 'Up to INR 2,500',
    format: 'About an hour of finding hidden patterns, unusual values and insights in datasets',
    rules: [
      'The challenges are solved in the time given.',
      'Unfair means and help from outside are not allowed.',
      'The best performance and accuracy wins.',
    ],
    ...poster('csd/data-detective', 640, 427, 'V. Gowtham, B. Maneesha', 'Mrs. B. V. Kavya, Mrs. P. T. S. Priya'),
    registerUrl: form('1FAIpQLSe6ow2Cjms7iicF84fYpeWKMFtRdVrYVOhz5xxVq4CCno22LQ'),
  }),
  early('Paper Pulse', '2027-01-06', '', {
    type: TECH,
    venue: 'I Block, I-605',
    teamSize: '2 - 4 Members',
    fee: 'INR 60 for 2, INR 80 for 3, INR 100 for 4',
    prize: 'Up to INR 2,500',
    format: 'An abstract, then the presentation of a technical paper',
    rules: ['Abstracts are due by December 31, 2026.', 'The time on January 6 is to be announced.'],
    ...poster('csd/paper-pulse', 640, 452, 'K. Parimala Spandana, K. Madhuri, K. Renuka', 'Mrs. G. V. Gayathri, Mrs. Pyla Uma'),
    registerUrl: form('1FAIpQLSewF5sHK6NHl25ve89tboOGv7kqZ7gAd_9MK-No_p2V_3fUdQ'),
  }),
  event('Mr. & Ms. Data Science', {
    type: NON_TECH,
    day: DAY_1,
    teamSize: 'Individual',
    fee: 'INR 50 per person',
    prize: 'INR 2,000 prize pool',
    format: 'Three rounds: a ramp walk with self introduction, a task from a lucky draw, and questions',
    rules: [
      'Only for CSE (Data Science) students, of all years.',
      'Those shortlisted in the ramp walk go on to the next rounds.',
      'Rounds 2 and 3 together decide, with one winner in each category.',
      'Proper conduct and attire are expected. The decision of the jury is final.',
    ],
    ...poster('csd/mr-and-ms-data-science', 640, 378, 'Ashra Funnisha Qadri, V. Sai Sruthi', 'Dr. Om Prakash Samantray, Mrs. K. Venkat Lakshmi'),
    registerUrl: form('1FAIpQLSdcJzg7XC2YAKbnO9vfbBKFfci4IAeGSv8lwHPTC6ncyInM-A'),
  }),
  event('Short-film Contest', {
    type: NON_TECH,
    day: DAY_1,
    slot: 'Day 01, Forenoon',
    venue: 'I Block, I-503',
    teamSize: '1 - 4 Members',
    fee: 'INR 150 per team',
    prize: 'Up to INR 2,000',
    format: 'A film of up to 5 minutes in a genre drawn 2 or 3 days before, such as comedy, drama or a message',
    rules: [
      'The finished film is handed in by the evening of January 6, 2027.',
      'Films made with AI are not accepted.',
      'Offensive or inappropriate content is disqualified.',
      'Out of 100 marks: genre 20, video 30, audio 30, story and message 20.',
      'Those who come alone can be put together in a team.',
    ],
    ...poster('csd/short-film-contest', 640, 360, 'G. Hari Kiran, Ch. Venkata Vardhan, Ch. Manikanta', 'Mrs. I. Swathi, Mrs. T. Malika'),
    registerUrl: form('1FAIpQLSeoSsrS1YTn9Z6t3baRzQf6tF7aplnkRTqNj0fJPGbNf_M5GA'),
  }),
  event('Treasure Hunt', {
    type: NON_TECH,
    day: DAY_1,
    slot: 'Day 01, Afternoon',
    venue: 'I Block, I-505',
    teamSize: '1 - 3 Members',
    fee: 'INR 29 for 1, INR 49 for 2, INR 69 for 3',
    prize: 'Up to INR 2,000',
    format: 'The Clone Experiment, a hunt of about an hour from clue to clue',
    rules: [
      'The clues are solved in the order given.',
      'Phones and help from outside are not allowed, unless the organizers permit it.',
      'Nothing on the campus is damaged or disturbed.',
      'The team that finds the treasure in the shortest time wins.',
    ],
    ...poster('csd/treasure-hunt', 640, 454, 'G. Harini Priya, A. Joshnavi', 'Dr. J. Aruna Devi, Mrs. S. Aruna Jyothi'),
    registerUrl: form('1FAIpQLScvLLEWvisV9GQ1Y-uT608hsKyyucLAU7IojzbCIbDfzkD_Pw'),
  }),
  event('Funtopia', {
    type: NON_TECH,
    day: DAY_2,
    slot: 'Day 02, Forenoon',
    venue: 'I Block, I-504',
    teamSize: '3 - 5 Members',
    fee: 'INR 100 for 3, INR 130 for 4, INR 170 for 5',
    prize: 'Up to INR 2,000',
    format: 'Five games: bottle snatching, paper unfolding, missing lyrics, balloon popping and balloon cups',
    rules: ['Follow the host, whose decision is final.', 'Cheating and help from outside are not allowed.'],
    ...poster('csd/funtopia', 640, 360, 'G. Meghana, B. Tejaswini', 'Mr. N. Seetayya, Mr. J. Chaitanya'),
    registerUrl: form('1FAIpQLSc-tZktFrq6AAeh8LSgGOhFtmxVQT9Ik71mZiRSdYuRLkRECA'),
  }),
  event('Guide the Blind', {
    type: NON_TECH,
    day: DAY_2,
    slot: 'Day 02, Afternoon',
    venue: 'I Block, I-506',
    teamSize: '3 Members',
    fee: 'INR 100 per team',
    prize: 'Up to INR 2,000',
    format: 'Three rounds: Aim & Throw (2 minutes, 10 points), Blind Artist (3 minutes, 15) and Cup Tower (4 minutes, 10)',
    rules: [
      'One player is blindfolded; the others help with words only.',
      'Touching the player, peeking or taking off the blindfold is not allowed.',
      'The highest score of all three rounds wins.',
    ],
    ...poster('csd/guide-the-blind', 640, 360, 'G. Hari Kiran, P. Harini', 'Mrs. A. Bhagya Lakshmi, Dr. I. S. Siva Rao'),
    registerUrl: form('1FAIpQLSd6ePac4cm2KdEcPSVWPLMJv7DbmxNf_bBGRg0BN2X7ggHNZA'),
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
    ...poster('cse/code-quest', 640, 452, 'Mithun Sai, Balaraju, Shanmukha', 'G. Santhoshi, N. Marline Joyce'),
    rules: [
      'Code IQ: programming questions with a choice of answers, 20 minutes.',
      'Code Shuffle: put the code in the right order, 40 minutes.',
      'Code Survival: three problems with three lives, 80 minutes.',
    ],
  })),
  event('Debug Domino', cursors(TECH, 'INR 30 per person', '1 - 4 Members', 'Find and fix the errors in code; each solution leads to the next challenge', {
    ...poster('cse/debug-domino', 640, 452, 'Kusaraju, Manaswini, Aruna', 'Y. Sujatha, Dr. N. Uday Kumar'),
  })),
  event('Tech Treasure Hunt', cursors(TECH, 'INR 50 per person', '1 - 4 Members', 'Solve technical clues one after another to reach the treasure', {
    ...poster('cse/tech-treasure-hunt', 640, 452, 'Keerthi, Bhuvana, Tanuj', 'Dr. S. A. Bhavani, Ch. Kalyani'),
  })),
  early('Poster Presentation', '2027-01-04', '', cursors(TECH, 'INR 30 per person', '2 Members', 'Present a technical idea or topic on a poster and explain it to the judges', {
    ...poster('cse/poster-presentation', 640, 452, 'P. Sai Poojitha, R. Thanusha, B. Thanmaye', 'Dr. D. Naga Tej, Dr. G. Sateesh'),
  })),
  event('Technical Tambola', cursors(TECH, '', '2 Members', 'Tambola in which the answers to tech questions are marked on the ticket', {
    ...poster('cse/technical-tambola', 640, 427, 'Indravalli, Indu, Nikitha, Ashwitha', 'K. Rachitha, S. Tanuja'),
  })),
  event('Shark Tank', cursors(TECH, 'INR 30 per team', '2 Members', 'Pitch a business idea to a panel of judges and defend it in a question round', {
    ...poster('cse/shark-tank', 640, 427, 'M. Shanmukha Rao, U. Manoj, G. Shadrak Babu', 'Dr. A. Rohini, N. Preeti'),
  })),
  event('Puzzle Vault', cursors(TECH, 'INR 30', 'Individual', 'Logic and technical puzzles to crack within a time limit', {
    ...poster('cse/puzzle-vault', 640, 427, 'Tanmaye, Poojitha, Tanusha'),
  })),
  event('Tech Trivia', cursors(TECH, 'INR 30', 'Individual', 'A quiz of three rounds of 30 minutes each on Python, Java, C, logical reasoning and aptitude', {
    ...poster('cse/tech-trivia', 640, 427, 'Gagana Sri Velagu, V. Vandhana, K. Richita', 'Dr. Ch. Babi, Dr. Ch. Lakshmi Narayana'),
  })),
  event('Paper Presentation', cursors(TECH, 'INR 30 per person', 'Individual', 'Present a research paper on a technical topic and answer the judges', {
    ...poster('cse/paper-presentation', 640, 480, 'T. Dharanish Kumar, Md. M. Fathima, Md. Mehadi Abbas', 'Dr. R. V. V. Murali Krishna, Dr. B. Meena'),
    day: DAY_1,
  })),
  event('Mr. & Ms. Cursors', cursors(NON_TECH, 'INR 50 per person', '2 Members', 'Self introduction, talent, ramp walk, questions, games and spot challenges', {
    ...poster('cse/mr-and-ms-cursors', 636, 900, 'K. Alekhya, K. Rahul, K. Krishnam Raju, Praveen Gudipudi', 'G. Gowri Pushpa, D. Aswini, S. Anusha, Dr. S. Mohan Krishna'),
    day: DAY_1,
  })),
  event('Brain Busters', cursors(NON_TECH, 'INR 30 per person', 'Individual', 'Riddles, reasoning and brain teasers', {
    ...poster('cse/brain-busters', 640, 480, 'A. Eshin, B. Gautham, S. Dhineshkumar', 'P. Spandana Valli, Y. Padmasree'),
    day: BOTH,
  })),
  event('Maze Makers', cursors(NON_TECH, 'INR 30', '2 Members', 'A maze challenge of planning, direction sense and teamwork', {
    ...poster('cse/maze-makers', 640, 427, 'Kashyap, Sreyansh, Ksheeraj'),
  })),
  event('Questopia', cursors(NON_TECH, 'INR 30 per person', '2 Members', 'A mystery auction and treasure hunt, completed stage by stage', {
    ...poster('cse/questopia', 640, 480, 'P. Sai Manikantha Reddy, B. Kumar, P. R. V. Karthikeya Reddy', 'N. Durga Prasad, V. Eswari Lakshmi'),
    day: BOTH,
  })),
  early('E-Sports', '2026-12-30', '', cursors(NON_TECH, 'INR 50 per person', 'Individual', 'A gaming tournament of strategy, reflexes and teamwork', {
    ...poster('cse/e-sports', 640, 480, 'Yaswanth', 'M. Satish, Ch. V. S. K. Rayudu'),
  })),
  event('Pixel Party', cursors(NON_TECH, 'INR 30', '2 Members', 'A visual challenge of pictures, creativity and observation', {
    ...poster('cse/pixel-party', 640, 427, 'Swaroop, Bharath, Poorna'),
  })),
  event('Reel Mania', cursors(NON_TECH, 'INR 30 per person', 'Individual', 'Shoot and edit a short reel, judged on creativity and storytelling', {
    ...poster('cse/reel-mania', 640, 480, 'Sumanth, K. M. S. Surya, Tanveer Shaik', 'B. Vineela Rani, P. Mohan Rao'),
    day: DAY_1,
  })),
  early('Mystery Room', '2027-01-04', '', cursors(NON_TECH, 'INR 30 per person', 'Individual', 'Search for clues and solve the mystery before time runs out', {
    ...poster('cse/mystery-room', 640, 480, 'Prashanthi, Spandana, Jahnavi, P. Sesrith', 'Ch. Srikanth Varma, N. Sreenivas Rao'),
  })),
  event('Arts & Crafts', cursors(NON_TECH, 'INR 30', 'Individual', 'Make artwork or craft items from the materials given', {
    ...poster('cse/arts-and-crafts', 640, 427, 'Renuka, Jahnavi Priya, Bhuvana Sri'),
  })),
  early('Flash Mob', '2026-12-31', '02:00 PM', {
    ...poster('cse/flash-mob', 640, 800),
    type: 'Launch event',
    venue: 'ANITS Open Auditorium',
  }),
];
