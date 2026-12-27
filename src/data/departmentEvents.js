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
  websiteUrl: '',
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
    venue: 'I Block, I-603, I-604 and I-605',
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
    venue: 'I Block, Lab 1 and Lab 2',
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
    slot: 'Day 01, Forenoon',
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
  early('Grand Flashmob', '2026-12-29', '01:00 PM onwards', {
    type: 'Launch event',
    venue: 'ANITS Open Auditorium',
    format: 'The launch of RADIAN 2K27',
    studentCoordinators: 'G. Harsha Vardhan, S. Rohika, B. Geethanjali',
  }),
];

// The file of the department
export const ARC_EVENTS = [
  early('Ampere Arena', '2026-12-22', '10:00 AM to 03:00 PM', {
    type: TECH,
    prize: '1st INR 2,000, 2nd INR 1,500, 3rd INR 1,000',
    format: 'The pre-fest hackathon: new ideas and solutions for problems of the real world',
  }),
  event('Project Expo', {
    type: TECH,
    day: BOTH,
    prize: '1st INR 3,000, 2nd INR 2,000, 3rd INR 1,500',
    format: 'Projects, working models and technical ideas, demonstrated and explained',
  }),
  event('Paper Presentation', {
    type: TECH,
    day: DAY_1,
    teamSize: '2 Members',
    prize: '1st INR 4,000, 2nd INR 3,000, 3rd INR 2,000',
    format: 'Technical ideas and concepts presented with PowerPoint, then evaluated',
    rules: ['Each prize is for the team of two, half of it for each member.'],
  }),
  event('Ensemble', {
    type: TECH,
    day: DAY_1,
    prize: '1st INR 1,500, 2nd INR 1,200, 3rd INR 900',
    format: 'The organizers show how a craft is made, then the participants make the same one',
    rules: ['Watch the demonstration carefully.', 'The organizers provide the materials.'],
  }),
  event('Poster Presentation', {
    type: TECH,
    day: DAY_1,
    prize: '1st INR 1,500, 2nd INR 1,200, 3rd INR 900',
    format: 'New ideas, technical concepts and research topics, shown and explained on a poster',
  }),
  event('Technical Quiz', {
    type: TECH,
    day: DAY_2,
    prize: '1st INR 1,500, 2nd INR 1,200, 3rd INR 900',
    format: 'A quiz of technical knowledge, logical thinking and problem solving',
  }),
  event('Trouble Shooting', {
    type: TECH,
    day: DAY_2,
    prize: '1st INR 1,500, 2nd INR 1,200, 3rd INR 900',
    format: 'Find and solve technical problems of electrical systems',
  }),
  event('Circuit Debugging', {
    type: TECH,
    day: DAY_2,
    prize: '1st INR 1,500, 2nd INR 1,200, 3rd INR 900',
    format: 'Find the errors in electrical and electronic circuits and correct them',
  }),
  event('Treasure Hunt', {
    type: NON_TECH,
    day: DAY_2,
    prize: 'Winner INR 1,500',
    format: 'Teams solve clues and complete challenges to find the treasure',
  }),
  event('Artistic Event', {
    type: NON_TECH,
    prize: '1st INR 2,000, 2nd INR 1,000',
    format: 'Artistic talent, creativity and imagination, expressed through art',
  }),
];

// The file and the banners of the department, and inventum-anits.vercel.app
const inventum = (file, height, students, faculty, width = 640) => poster(`csm/${file}-2`, width, height, students, faculty);
export const INVENTUM_EVENTS = [
  early('Neuro-Night Hackathon', '2027-01-04', '12:00 PM until January 5, 08:00 AM', {
    type: TECH,
    venue: 'ANITS campus',
    teamSize: '1 - 5 Members',
    fee: 'INR 299 for 1, INR 599 for 2, INR 799 for 3, INR 1,049 for 4, INR 1,299 for 5',
    prize: 'Worth up to INR 30,000',
    format: 'A national level, 20-hour offline hackathon. Register by January 2, 2027',
    rules: [
      'Round 1: a game that reveals the dataset.',
      'Round 2: build a machine learning model for the challenge.',
      'Round 3: turn the model into a working product and demonstrate it.',
      'All three rounds are completed within the 20 hours.',
      'Themes: MedAI, AgriTech, Smart Cities, EdTech & Accessibility, FinTech & Cybersecurity, Computer Vision.',
    ],
    ...inventum('neuro-night-hackathon', 360, 'P. Harsha Vardhan, T. Saketh, V. Govardhan, K. Mahitha, L. Divya, T. Suvarna', 'Dr. D. Karun Kumar Reddy, Mr. Viswanathasarma Ch., Ms. Y. Sruthi'),
    registerUrl: 'https://mlquest.mlquest-anits.workers.dev/register',
  }),
  event('Paper Presentation', {
    type: TECH,
    day: DAY_2,
    slot: 'Day 02, 09:30 AM onwards',
    venue: 'I Block, I-306',
    teamSize: '1 - 2 Members',
    fee: 'INR 50 for 1, INR 80 for 2',
    prize: '1st INR 3,000, 2nd INR 2,000',
    format: 'Research papers in IEEE format, sent in online and presented on campus',
    rules: [
      'Papers are sent in online by January 6, 2027.',
      'Those shortlisted present the same topic with slides.',
      'The top four give a final presentation.',
      'Judged on originality, depth of research, accuracy, clarity and presentation.',
    ],
    rounds: [{ name: 'Paper submission', date: '2027-01-06', time: '', venue: 'Online' }],
    ...inventum('paper-presentation', 453, 'G. Padmasree, K. Suhas Varma, A. Pallavi, K. Sri Priya', 'Dr. M. A. Srinuvasu, Dr. B. Siva Lakshmi'),
    registerUrl: 'https://forms.gle/wmkFJUHGsX9fycTB6',
  }),
  event('Poster Presentation', {
    type: TECH,
    day: DAY_1,
    slot: 'Day 01, 09:30 AM onwards',
    venue: 'I Block, Lab 5',
    teamSize: '1 - 2 Members',
    fee: 'INR 49 for 1, INR 89 for 2',
    prize: '1st INR 1,500, 2nd INR 1,000',
    format: 'A poster on the chosen theme, made and presented in the time given',
    rules: [
      'Open to students of all colleges.',
      'You can bring your own laptop.',
      'Judged on originality, creativity, relevance to the theme and presentation.',
      'Every participant gets an e-certificate.',
    ],
    ...inventum('poster-presentation', 658, 'Reddi Naveen, D. Umesh, Bhavsiya Vani, P. Prasanthi', 'Dr. V. Tejaswini, Dr. G. Prasanna Priya', 480),
    registerUrl: 'https://forms.gle/9xVrXZ7DteaRUvUP7',
  }),
  event('Sudo Code', {
    type: TECH,
    day: DAY_1,
    slot: 'Day 01, 09:30 AM',
    venue: 'I Block, Lab 3 and Lab 4',
    teamSize: '1 - 2 Members',
    fee: 'INR 50 for 1, INR 80 for 2',
    prize: '1st INR 2,000, 2nd INR 1,000',
    format: 'Pseudocode in no particular programming language',
    rules: [
      'Trace the Logic: predict the output of pseudocode.',
      'The Programmer’s Arena: correct errors, turn flowcharts into pseudocode and improve algorithms.',
      'Mobile phones, the internet and help from outside are not allowed.',
      'Judged on correct logic, approach, efficiency and finding errors. The decision of the judges is final.',
    ],
    ...inventum('sudo-code', 304, 'K. Balaji, V. V. VedaVyas, G. Harikishan, B. Varun', 'Mr. Botta Avinash Kumar, Mr. Ch. Seshadri'),
    registerUrl: form('1FAIpQLSeY_QVlKkn6yerI5tI4zmhlQSBiQLooexbRVIlae97VNv_nOQ'),
  }),
  event('Rapid Fire', {
    type: TECH,
    day: DAY_1,
    venue: 'I Block, Lab 1 and Lab 2',
    teamSize: 'Individual',
    fee: 'INR 50',
    prize: '1st INR 1,000, 2nd INR 600, 3rd INR 400',
    format: 'A computer science quiz against the clock, in three rounds',
    rules: [
      'Warm Up Blitz: 30 questions in 20 to 25 minutes. The top half goes on.',
      'Brain.exe: 25 questions on output prediction, debugging, SQL and puzzles in 25 to 30 minutes. The top 10 go on.',
      'Final Showdown: 20 advanced questions in 25 to 30 minutes for the first three places.',
      'A correct answer earns 10 marks and nothing is taken off for a wrong one. Every round starts from zero.',
      'A tie is decided by accuracy, then speed, then one more question.',
    ],
    ...inventum('rapid-fire', 453, 'Neyyila Manoj Kumar, Sutari Manikanta, Tammina Usha Sri, Badagala Charishma, Sasupulli Deekshitha', 'Mr. Ch. K. Rupesh Kumar, Mr. D. Satti Babu'),
    registerUrl: form('1FAIpQLSfZk9j8CnphBHe4ZpTOjbIvPpDUtaYuUb8PtDCZqBlU_4wojA'),
  }),
  event('Tech-Ludo', {
    type: TECH,
    day: BOTH,
    slot: 'Day 01 & Day 02, 09:30 AM onwards',
    venue: 'I Block, I-104',
    teamSize: '2 Members',
    fee: 'INR 50 per team',
    prize: '1st INR 2,000, 2nd INR 1,250, 3rd INR 750',
    format: 'Ludo on a giant floor board, with a Dice Roller and a Token Player in each team',
    rules: [
      'Every roll brings a technical question. A correct answer moves the token, a wrong one skips the turn.',
      'Round 1, Tech Quiz: Python, Java, SQL, AI, DBMS, HTML and computer basics, with 30 seconds for each question.',
      'Round 2, Tech Challenge: output prediction, finding errors, naming technologies and puzzles, with 60 seconds for each.',
      'The first team home wins, or the one furthest along when the time ends.',
      'Mobile phones and help from outside are not allowed. The decision of the coordinator is final.',
    ],
    ...inventum('tech-ludo', 453, 'M. Sahiti, P. Shishir, A. Jaya Prakash, S. Jayavanth, V. Veronica', 'Mr. S. Ratan Kumar, Mr. M. Sundarababu'),
    registerUrl: form('1FAIpQLSddKkDQ1QjFKOFl04bFChJEaocHxE9XPurYUOlUjofk1IA28A'),
  }),
  event('Mr. & Ms. Inventum', {
    type: NON_TECH,
    day: BOTH,
    slot: 'Day 01 & Day 02, 10:00 AM onwards',
    venue: 'I Block, I-105',
    teamSize: 'Individual',
    fee: 'INR 59',
    prize: 'INR 5,000 prize pool',
    format: 'A contest of confidence, talent, communication and stage presence',
    rules: [
      'Five rounds: a creative self introduction, talent, a ramp walk, games and questions.',
      'Judged on confidence, communication, creativity, talent and problem solving.',
      'The titles go to the best overall performance in all the rounds.',
    ],
    ...inventum('mr-and-ms-inventum', 453, 'Pooja, Pavitra Choudary, Charan', 'Mrs. B. Sailaja, Mrs. K. Sanghamitra'),
    registerUrl: 'https://forms.gle/7iLBgAmv9kFgwvqR7',
  }),
  event('Spin the Wheel', {
    type: NON_TECH,
    day: DAY_1,
    slot: 'Day 01, 09:30 AM onwards',
    venue: 'I Block, I-305',
    teamSize: '1 - 2 Members',
    fee: 'INR 50 per person',
    prize: '1st INR 1,500, 2nd INR 1,000, 3rd INR 500',
    format: 'Spin a wheel, then answer its question or take its challenge',
    rules: [
      'Open to students of all departments and years.',
      'The Opening Spin: three spins with easy questions.',
      'The Challenge Spin: two spins with harder ones.',
      'The Ultimate Spin: one spin with the hardest questions.',
      'Answers are given in the time allowed. One more challenge decides a tie.',
    ],
    ...inventum('spin-the-wheel', 440, 'Shanmukha Priya, V. Mokshmika, Sandeep, Ravi Teja', 'Mrs. G. Suryakala Easwari, Mrs. K. Moni Sushma Deep'),
    registerUrl: 'https://forms.gle/U6fu6K8tKbs3SAbo7',
  }),
  event('Pick & Peck', {
    type: NON_TECH,
    day: DAY_1,
    slot: 'Day 01, 09:30 AM onwards',
    venue: 'I Block, I-303',
    teamSize: 'Individual',
    fee: 'INR 50',
    prize: '1st INR 1,500, 2nd INR 1,000',
    format: 'Two mini games of speed, focus and control',
    rules: [
      'Pick: grab the cups from the centre first.',
      'Peck: pour water into a bottle while looking through a cone.',
      'Both games are completed. Speed, accuracy and overall performance decide.',
      'The decision of the organizers is final.',
    ],
    ...inventum('pick-and-peck', 307, 'Shajini, Goutham, Abhinash', 'Mrs. J. Ananda Lavanya, Mrs. G. V. N. Bhagya Sree'),
    registerUrl: 'https://forms.gle/4GdDjn4GpM2fkhBWA',
  }),
  event('The Heist', {
    type: NON_TECH,
    day: DAY_1,
    slot: 'Day 01, 09:30 AM onwards',
    venue: 'I Block, I-304',
    teamSize: '2 - 3 Members',
    fee: 'INR 60 per team',
    prize: '1st INR 1,500, 2nd INR 1,000',
    format: 'A race to find three secret digits and open a locked vault',
    rules: [
      'Crack the Code: move exactly one matchstick to correct an equation.',
      'The Vault Transfer: build a pyramid of cups without touching them.',
      'Blind Escape: guide a blindfolded teammate through a maze with your voice alone.',
      'The two teams that open the vault fastest win.',
    ],
    ...inventum('the-heist', 365, 'A. Vijaykumar, Md. Almas, G. Kavya, D. Suswetha', 'Mrs. Ch. Swathi, Mrs. Anusha Mahanti'),
    registerUrl: form('1FAIpQLSd2w_nP7b_Q8-lOuTGn2joboM5qWARl3ySXdgBGhEsl_vK1zA'),
  }),
];

// Events a department renamed: a saved copy and the planners of visitors can still have the old name
export const RENAMED_EVENTS = {
  'csm::Sudo Coding': 'Sudo Code',
  'csm::Spinwheel': 'Spin the Wheel',
  'csm::Peck & Pick': 'Pick & Peck',
};

// ignition2k27.in, club by club; the faculty and the banners are those of its event posters
const mech = (file, students, faculty, height = 360) => poster(`mech/${file}`, 640, height, students, faculty);
const solo = (type, fee, more) => ({ type, fee, teamSize: 'Individual', ...more });
const IIC_STUDENTS = 'P. Hari Krishna, J. Nithin Reddy, P. Uma Maheshwararao';
// Where the codes on the banners lead: the page of the event, or the one form of the Robotics Club
const ignitionPage = (id) => `https://www.ignition2k27.in/events/${id}`;
const ROBOTICS_FORM = form('1FAIpQLSeT5k9PiTvTmRC8TOiznYaQOCoHGZtzNo-p-akrHieOp46xAw');
export const IGNITION_EVENTS = [
  event('Telugu Ammayi, Telugu Abbayi', {
    type: NON_TECH,
    day: DAY_1,
    slot: 'Day 01, 10:00 AM',
    teamSize: '1 - 2 Members',
    fee: 'INR 50 per person or pair',
    prize: 'Memento',
    format: 'Three rounds: a ramp walk, a talk show and the importance of tradition',
    rules: [
      'Traditional Telugu attire is a must.',
      'Every round has a time limit.',
      'Judged on confidence, culture and presentation.',
    ],
    ...mech('telugu-ammayi-telugu-abbayi', 'D. Chaitanya', 'Dr. M. Vinod Babu, Dr. V. Bindu Neeharika'),
  }),
  early('The Last Clue', '2027-01-05', '09:30 AM', {
    type: NON_TECH,
    teamSize: '2 - 4 Members',
    fee: 'INR 100 per team',
    prize: 'INR 1,000',
    format: 'A race from clue to clue',
    rules: ['A team that tampers with a clue is disqualified.', 'The first team to finish wins.'],
    studentCoordinators: 'Balaji Gella',
    facultyCoordinators: 'Dr. D. S. S. Ravi Kiran',
  }),
  early('Mock Parliament', '2027-01-04', '', solo(TECH, 'Free', {
    prize: 'Memento',
    format: 'A debate as in Parliament, in any official Indian language',
    rules: ['Formal or traditional attire is preferred.', 'Keep to the time and to the manners of Parliament.'],
    ...mech('mock-parliament', 'L. Mourya Sai', 'P. Bala Divya'),
  })),
  early('E-Sports', '2027-01-05', '10:00 AM, until January 6', {
    type: NON_TECH,
    teamSize: '4 Members',
    fee: 'INR 100 per team',
    prize: 'INR 3,000 and 20,000 diamonds',
    format: 'Squads of four players',
    rules: ['Emulators and triggers are not allowed.', 'Hacks, or teaming up with another squad, disqualify at once.'],
    ...mech('e-sports', 'Venkatesh'),
  }),
  early('Screening', '2027-01-06', '', solo(NON_TECH, 'INR 50', {
    prize: 'No prize money',
    rules: ['Entry is with a valid pass only.', 'Phones are on silent.', 'Recording the screen is strictly prohibited.'],
    ...mech('screening', 'L. Shivatej, K. Hari Karthik, K. Charan Raj', 'Dr. Ch. Maheswara Rao, Dr. B. Krishna Prafulla', 558),
  })),
  event('Arts and Crafts', solo(TECH, 'INR 50', {
    day: DAY_1,
    prize: 'Memento',
    format: 'Beyond the Canvas: arts and crafts on a technical theme',
    rules: ['A3 sheets are given. Bring your own stationery.', 'The artwork has to match the theme.'],
    ...mech('arts-and-crafts', 'R. Sri Ram', 'Dr. Ch. Maheswara Rao, Dr. B. Krishna Prafulla', 558),
  })),
  early('Mind Clash', '2027-01-05', '', solo(TECH, 'Free', {
    prize: 'Certificate',
    rules: [
      'Keep to the time for speaking and for answering.',
      'Arguments are respectful and based on facts.',
      'The decision of the judges is final.',
    ],
    ...mech('mind-clash', 'Gowri Shankar'),
  })),
  early('CAD Clash', '2027-01-04', '', solo(TECH, 'INR 50', {
    prize: 'Certificate',
    format: 'Model the drawing you are given, in the time given',
    rules: ['The computers of the college are used. USB drives are not allowed.', 'Judged on accuracy and speed.'],
    ...mech('cad-clash', 'B. Gautham'),
  })),
  early('Guess the Logo', '2027-01-03', '', solo(NON_TECH, 'INR 30', {
    prize: 'Certificate',
    format: 'A quiz on cars and their logos',
    rules: ['Phones and gadgets are not allowed.', 'The decision of the quizmaster is final.'],
    ...mech('guess-the-logo', 'J. Prabhas, Ch. Emmanuel', 'Dr. Behera V. Ravi Teja'),
  })),
  event('Guess the Components', solo(TECH, 'INR 30', {
    day: DAY_1,
    prize: 'Certificate',
    format: 'Name mechanical parts in the time given',
    rules: ['Phones and reference material are not allowed.', 'Saying what a part does earns bonus points.'],
    ...mech('guess-the-components', 'J. Hemachalam, Raj Kumar', 'Dr. S. Krishna Kireeti'),
  })),
  early('Innovation Pitching on Go Karts', '2027-01-04', '', {
    type: TECH,
    teamSize: '1 - 4 Members',
    fee: 'Free',
    prize: 'Memento',
    format: 'A pitch of 10 minutes, then 5 minutes of questions',
    rules: ['Bring a detailed presentation.', 'Judged on innovation, safety and feasibility.'],
    ...mech('innovation-pitching', 'J. B. Vinay'),
  }),
  event('Project Expo', {
    type: TECH,
    day: DAY_1,
    teamSize: '2 - 4 Members',
    fee: 'INR 50 per team',
    prize: 'Certificate',
    rules: ['A working prototype and an abstract are a must.', 'Judged on innovation and the live demonstration.'],
    ...mech('project-expo', 'Gowthami', 'Dr. V. Bindu Neeharika'),
  }),
  early('Paper Presentations', '2027-01-03', '', {
    type: TECH,
    teamSize: '1 - 4 Members',
    fee: 'Free',
    prize: 'Certificate',
    format: 'On campus and online: 5 minutes to present, then 2 minutes of questions',
    rules: ['The paper follows the given format and has at most four authors.', 'More than 15% plagiarism disqualifies.'],
    ...mech(
      'paper-presentations',
      'Sahiti',
      'Dr. Lenin V. R., Dr. M. V. N. V. Satyanarayana, Dr. S. Krishna Kireeti, Dr. R. Chandra Mouli'
    ),
  }),
  early('Debate', '2027-01-04', '', solo(TECH, 'INR 50', {
    prize: 'Certificate',
    rules: [
      'Keep to the time for speaking and for answering.',
      'Arguments are respectful and based on facts.',
      'The decision of the judges is final.',
    ],
    ...mech('debate', 'Sagar', 'Dr. V. Bindu Neeharika'),
  })),
  early('Workshop', '2027-01-06', '', solo(TECH, 'Free', {
    prize: 'Certificate of participation',
    format: 'By the Entrepreneurship Development Club',
    ...mech('workshop', 'Mahendra'),
  })),
  early('Unscripted ’27', '2026-12-29', '10:00 AM to 01:00 PM', solo('Talk', 'Free', {
    venue: 'Mechanical Department',
    prize: 'Certificate of participation',
    format: 'Five entrepreneurs in a live panel discussion, with questions and networking. 300 seats, register by December 28, 2026',
    ...mech('unscripted', IIC_STUDENTS, 'R. Varaprasad', 453),
    registerUrl: ignitionPage('unscripted'),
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
    ...mech('the-barter-race', IIC_STUDENTS, 'R. Varaprasad', 453),
    registerUrl: ignitionPage('the-barter-race'),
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
    ...mech('bizquest', IIC_STUDENTS, 'R. Varaprasad', 453),
    registerUrl: ignitionPage('bizquest'),
  })),
  event('Robo FIFA', {
    type: TECH,
    day: BOTH,
    teamSize: '1 - 3 Members',
    fee: 'INR 300 per team',
    format: 'Football between robots',
    rules: ['Each team plays with one robot and one operator.', 'Report 15 minutes before the match.', 'The most goals win.'],
    ...mech('robo-fifa', 'P. Vinay, R. Varun', 'Dr. M. Raja Roy'),
    registerUrl: ROBOTICS_FORM,
  }),
  event('Line Follower', {
    type: TECH,
    day: BOTH,
    teamSize: '2 - 3 Members',
    fee: 'INR 300 per team',
    rules: ['The robot runs on its own, without manual control.', 'The fastest accurate run wins.'],
    ...mech('line-follower', 'P. Vinay, Ahad Khan', 'Dr. S. Phani Kumar'),
    registerUrl: ROBOTICS_FORM,
  }),
  event('Robo Race', solo(TECH, 'INR 300', {
    day: BOTH,
    rules: ['One robot and one operator.', 'Touching the robot by hand costs time.', 'The fastest run on the track wins.'],
    ...mech('robo-race', 'P. Harish, R. Varun', 'Dr. K. Satyanarayana'),
    registerUrl: ROBOTICS_FORM,
  })),
  event('Pick and Place', {
    type: TECH,
    teamSize: 'Team',
    fee: 'Free',
    format: 'Move blocks with a robotic arm in the time given',
    rules: ['One operator controls the arm.', 'A block dropped outside its zone costs points.'],
    ...mech('pick-and-place', 'K. Sai Harshith, O. Anu Sri', 'Dr. Srinivasa Rao Mallipudi'),
    registerUrl: ROBOTICS_FORM,
  }),
  early('CAD Workshop', '2027-01-05', '', solo(TECH, 'INR 200', {
    format: '2D sketching and 3D modelling. No CAD experience is needed',
    ...mech('cad-workshop', 'N. Lakshminath, Mohit', 'Dr. J. V. Bhanu Tej'),
    registerUrl: ROBOTICS_FORM,
  })),
  early('Design Challenge', '2027-01-05', '', {
    type: TECH,
    teamSize: '1 - 4 Members',
    fee: 'INR 100 per team',
    format: 'A CAD competition',
    rules: [
      'Report a technical problem to the coordinators at once.',
      'Keep discipline throughout the competition.',
      'The decision of the judges and coordinators is final.',
    ],
    ...mech('design-challenge', 'P. Vinay, Ahad Khan', 'Dr. V. Bindu Neeharika'),
    registerUrl: ROBOTICS_FORM,
  }),
  early('Technical Quiz', '2027-01-05', '', solo(TECH, 'INR 50', {
    prize: 'Certificate',
    rules: ['Gadgets are not allowed.', 'The decision of the quizmaster is final.'],
    ...mech('technical-quiz', 'M. Kesava'),
  })),
  early('Expert Session', '', '', { type: TECH, fee: 'Free', ...mech('expert-session', 'Vishnuvardhan') }),
];

// An event of which only the name and the kind are published
const contest = (title, format, details) => event(title, { type: TECH, format, ...details });

// The CHEM FLARE poster and the file of the department
const CHEMICAL_VENUE = 'Chemical Engineering Department';
export const CHEMFLARE_EVENTS = [
  contest('Resonate', 'Paper presentation', {
    day: BOTH,
    slot: 'Day 01 & Day 02, 09:30 AM to 12:30 PM',
    venue: CHEMICAL_VENUE,
    teamSize: '3 Members',
    prize: 'INR 4,500 prize pool',
    rules: ['A presentation takes 10 minutes at most.'],
  }),
  contest('Re-Vibe', 'Poster presentation', {
    day: BOTH,
    slot: 'Day 01 & Day 02, 01:00 PM to 03:30 PM',
    venue: CHEMICAL_VENUE,
    teamSize: '3 Members',
    prize: 'INR 4,500 prize pool',
    rules: ['A presentation takes 5 to 10 minutes.'],
  }),
  contest('Reflux', 'Model expo', {
    day: BOTH,
    slot: 'Day 01 & Day 02, 09:00 AM to 03:00 PM',
    venue: CHEMICAL_VENUE,
    teamSize: '2 - 4 Members',
    prize: 'INR 4,500 prize pool',
    rules: ['Working models only.'],
  }),
  contest('Reminisce', 'Crosswords'),
  contest('Resolve', 'Technical quiz', {
    day: DAY_2,
    slot: 'Day 02, 10:30 AM to 12:30 PM',
    venue: CHEMICAL_VENUE,
    teamSize: '3 Members',
    prize: 'INR 6,500 prize pool',
    rules: ['Mobile phones are not allowed.'],
  }),
];

// The VINIRMITHI poster, with what each event is from its registration form
const spot = (title) => event(title, { type: 'Spot event' });
export const VINIRMITHI_EVENTS = [
  contest('Texplora', 'Paper presentation'),
  contest('Virtuoso', 'Poster presentation'),
  contest('CADClash', 'AutoCAD contest'),
  contest('Popsicle Ponte', 'Design a bridge out of popsicle sticks'),
  contest('Castellete', 'Build an arch in brickwork'),
  contest('Techniz', 'Technical quiz'),
  contest('Technova', 'Project expo'),
  spot('Technobuzz'),
  spot('Shutterbug'),
  spot('Indiana Cube'),
];

// The ELEKTRA poster, with the banners and details the department sent
const elektra = (file, height, students, faculty) => poster(`ece/${file}`, 640, height, students, faculty);
export const ELEKTRA_EVENTS = [
  event('Tech Forge', {
    type: TECH,
    day: DAY_1,
    fee: 'INR 300',
    prize: '1st INR 7,000, 2nd INR 5,000, 3rd INR 3,000',
    format: 'Engineering challenges that call for practical knowledge and new solutions',
    ...elektra('tech-forge', 452, 'N. Sowmya, D. Uma Srivalli, Ramadurga Lokesh, B. Geetha Madhuri, T. Venkatesh, B. Lalitha', 'Mr. N. Srinivasa Naidu'),
    registerUrl: form('1FAIpQLSdbWLhsknGoyEC2cKTirS3PCMhPZlxGcMv61Xf9tgucEPL5bA'),
  }),
  event('Pitch Your Tech', {
    type: TECH,
    day: DAY_1,
    teamSize: '1 - 3 Members',
    fee: 'INR 100 for 1, INR 150 for 2, INR 200 for 3',
    prize: '1st INR 3,000, 2nd INR 2,000, 3rd INR 1,000',
    format: 'A paper presentation: an idea, a project or a technical solution, how it works and where it can be used',
    ...elektra('pitch-your-tech', 452, 'N. Sowmya, D. Uma Srivalli, N. Saranya, Ch. Jyoshika', 'Prof. B. Somasekhar, Dr. Ch. Anoosha, Dr. B. Jena'),
    registerUrl: form('1FAIpQLSf7VRbJUd9uvs6wKMxfFRaeryAasebH4IFLs4Ebz0QuR52C1Q'),
  }),
  early('Idea 2 IC', '2027-01-04', '', {
    type: TECH,
    fee: 'INR 300',
    prize: 'INR 10,000 prize pool',
    format: 'Digital logic and VLSI: solve logic problems, design the circuit and turn it into working hardware',
    ...elektra('idea-2-ic', 452, 'N. Sowmya, D. Uma Srivalli, Shaik Sameer Gouse, N. Varateja', 'Dr. K. V. G. Srinivas, Dr. P. Devi Pradeep'),
    registerUrl: form('1FAIpQLSe6L7C-RKJnZF8QXRDOfVtf9DiAor-NNsHToFbiplkTd70RQQ'),
  }),
  early('Vault Run', '2027-01-05', '', {
    type: TECH,
    teamSize: '1 - 4 Members',
    fee: 'INR 50 per person',
    prize: '1st INR 2,500, 2nd INR 1,500, 3rd INR 1,000',
    format: 'Puzzles, brain teasers and technical questions, round after round, to crack the clues and open the vault',
    ...elektra('vault-run', 483, 'N. Sowmya, D. Uma Srivalli, V. Divya, R. Monika', 'Ms. D. Nagamani'),
    registerUrl: form('1FAIpQLSfS1y3aTAj5VrH8X_FRR6OhjTQeKq57DrHC-7lfQZKqSjGJuQ'),
  }),
  ...['Business Combat', 'Workshop'].map((title) => event(title, { type: TECH })),
  event('Marathon', { type: NON_TECH }),
  early('Switch & Sketch', '2027-01-02', '', {
    type: NON_TECH,
    fee: 'INR 40',
    prize: '1st INR 1,500, 2nd INR 1,000',
    format: 'An art contest: finish what you did not start',
    ...elektra('switch-and-sketch-2', 466, 'M. Leela Rani, V. Hemalatha', 'Mr. P. Rajesh, Ms. V. Shireesha'),
    registerUrl: form('1FAIpQLSfLwDLXU32yxDhitJh0T2qq8BxZlawldIiIj-ritkdGIBoGyg'),
  }),
  event('Pixel Arena', {
    type: NON_TECH,
    day: DAY_1,
    venue: 'ECE-108',
    teamSize: 'Solo, duo or squad',
    fee: 'INR 30 for 1, INR 50 for 2, INR 100 for a squad',
    format: 'A gaming contest',
    ...elektra('pixel-arena-2', 453, 'J.S.K. Chethan, K. Bhanu Prakash', 'Mr. B. Chandra Mouli'),
    registerUrl: form('1FAIpQLScbJITULh6v_GRFDGz3uxxJQidWWFj9ig_uiEAruPV11GifHA'),
  }),
  event('Sound Wave', {
    type: NON_TECH,
    day: DAY_1,
    fee: 'INR 100',
    prize: 'INR 5,000+ prize pool',
    format: 'A music event',
    ...elektra('sound-wave-2', 453, 'Dhavala Prasad, David Raj', 'Dr. D. Anil Prasad'),
    registerUrl: form('1FAIpQLScXTPzo8d_yw-C8HfFaRSBUSzQ5xqycs4ezFee1uOjKJsnZ0A'),
  }),
  event('Infinity Wars', {
    type: NON_TECH,
    day: DAY_2,
    venue: 'ECE-301',
    teamSize: '2 - 4 Members',
    fee: 'INR 100 for 2, INR 150 for 3 or 4',
    prize: '1st INR 1,000, 2nd INR 700, 3rd INR 500',
    ...elektra('infinity-wars-2', 453, 'Rahman SK, D. Navneeth', 'Ms. P.S.M. Veena'),
    registerUrl: form('1FAIpQLSf8M4qL9tdHB4HqxSoXDoB9StkX2tOWB9ZkREv45v-xqMMvNQ'),
  }),
  event('Scene Stealer', {
    type: NON_TECH,
    fee: 'INR 50',
    prize: 'INR 3,000+ prize pool',
    format: 'A film-themed event',
    ...elektra('scene-stealer-2', 453, 'B. Dileep, G. Deekshith Sai', 'Mr. S. Ravi Kumar'),
    registerUrl: form('1FAIpQLSczwsrVzxNxQrB3CdHvvhPxkfSIQq3SBTs9_jwlyDQ012pl2Q'),
  }),
];

// The form of the CSE department, with the fees, days and team sizes of its posters
const CURSORS_PRIZE = '1st INR 1,000, 2nd INR 500';
const cursors = (type, fee, teamSize, format, more) => ({ type, fee, teamSize, format, prize: CURSORS_PRIZE, ...more });
export const CURSORS_EVENTS = [
  event('Hacknova 2K27', {
    type: TECH,
    day: BEFORE_FEST,
    rounds: [
      { name: 'Check-in', date: '2027-01-05', time: '08:30 AM', venue: '' },
      { name: 'Round 1', date: '2027-01-05', time: '05:00 PM onwards', venue: '' },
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
      'Participants are given a place to stay and snacks, not meals.',
    ],
    studentCoordinators: 'MD. Sheihjadi, S. Lakshmi, Ch. Sai Vivek',
    websiteUrl: 'https://vibathon-cse-anits.onrender.com/',
  }),
  event('Code Quest', cursors(TECH, 'INR 50 per person', '1 - 2 Members', 'Programming problems against the clock, in three levels', {
    ...poster('cse/code-quest-2', 640, 452, 'Mithun Sai, Balaraju, Shanmukha, Gnana Vardham', 'G. Santhoshi, N. Marline Joyce'),
    rules: [
      'Code IQ: programming questions with a choice of answers, 20 minutes.',
      'Code Shuffle: put the code in the right order, 40 minutes.',
      'Code Survival: three problems with three lives, 80 minutes.',
    ],
  })),
  event('Debug Domino', cursors(TECH, 'INR 30 per person', '1 - 4 Members', 'Find and fix the errors in code; each solution leads to the next challenge', {
    ...poster('cse/debug-domino-2', 640, 452, 'Kusaraju, Manaswini, Aruna, Keerthana', 'Y. Sujatha, Dr. N. Uday Kumar'),
  })),
  event('Tech Treasure Hunt', cursors(TECH, 'INR 50 per person', '1 - 4 Members', 'Solve technical clues one after another to reach the treasure', {
    ...poster('cse/tech-treasure-hunt-2', 640, 452, 'Keerthi, Bhuvana, Tanuj, Tejaswari', 'Dr. S. A. Bhavani, Ch. Kalyani'),
  })),
  early('Poster Presentation', '2027-01-04', '', cursors(TECH, 'INR 30 per person', '2 Members', 'Present a technical idea or topic on a poster and explain it to the judges', {
    ...poster('cse/poster-presentation-2', 640, 452, 'P. Sai Poojitha, R. Thanusha, B. Thanmaye', 'Dr. D. Naga Tej, Dr. G. Sateesh'),
  })),
  event('Technical Tambola', cursors(TECH, '', '2 Members', 'Tambola in which the answers to tech questions are marked on the ticket', {
    ...poster('cse/technical-tambola-2', 640, 427, 'Indravalli, Indu, Nikitha, Ashwitha', 'K. Rachitha, S. Tanuja'),
  })),
  event('Shark Tank', cursors(TECH, 'INR 30 per team', '2 Members', 'Pitch a business idea to a panel of judges and defend it in a question round', {
    ...poster('cse/shark-tank-2', 640, 427, 'M. Shanmukha Rao, U. Manoj, G. Sai Manikanta', 'Dr. A. Rohini, N. Preeti'),
  })),
  early('Puzzle Vault', '2026-12-29', '', cursors(TECH, 'INR 30', 'Individual', 'Logic and technical puzzles to crack within a time limit', {
    ...poster('cse/puzzle-vault-2', 640, 427, 'Munnangi Vivek, M. Keerthi, Ch. Isaac, K. Hemalatha'),
  })),
  event('Tech Trivia', cursors(TECH, 'INR 30', 'Individual', 'A quiz of three rounds of 30 minutes each on Python, Java, C, logical reasoning and aptitude', {
    ...poster('cse/tech-trivia-2', 640, 427, 'Gagana Sri Velagu, V. Vandhana, K. Richita, S. Chaitanya', 'Dr. Ch. Babi, Dr. Ch. Lakshmi Narayana'),
  })),
  event('Paper Presentation', cursors(TECH, 'INR 30 per person', 'Individual', 'Present a research paper on a technical topic and answer the judges', {
    ...poster('cse/paper-presentation-2', 640, 482, 'T. Dharanish Kumar, Md. M. Fathima, Md. Mehadi Abbas', 'Dr. R. V. V. Murali Krishna, Dr. B. Meena'),
    day: DAY_1,
  })),
  event('Mr. & Ms. Cursors', cursors(NON_TECH, 'INR 50 per person', '2 Members', 'Self introduction, talent, ramp walk, questions, games and spot challenges', {
    ...poster('cse/mr-and-ms-cursors-2', 636, 900, 'K. Alekhya, K. Rahul, K. Krishnam Raju, Praveen Gudipudi', 'G. Gowri Pushpa, D. Aswini, S. Anusha, Dr. S. Mohan Krishna'),
    day: DAY_1,
  })),
  early('Brain Busters', '2026-12-30', '', cursors(NON_TECH, 'INR 30 per person', 'Individual', 'Riddles, reasoning and brain teasers', {
    ...poster('cse/brain-busters-2', 640, 477, 'A. Eshin, B. Gautham, S. Dhineshkumar', 'P. Spandana Valli, Y. Padmasree'),
  })),
  early('Maze Makers', '2026-12-30', '', cursors(NON_TECH, 'INR 30', '2 Members', 'A maze challenge of planning, direction sense and teamwork', {
    ...poster('cse/maze-makers-2', 640, 427, 'Kashyap, Sreyansh, Ksheeraj'),
  })),
  event('Questopia', cursors(NON_TECH, 'INR 30 per person', '2 Members', 'A mystery auction and treasure hunt, completed stage by stage', {
    ...poster('cse/questopia-2', 640, 480, 'P. Sai Manikantha Reddy, B. Kumar, P. R. V. Karthikeya Reddy', 'N. Durga Prasad, V. Eswari Lakshmi'),
    day: DAY_1,
  })),
  early('E-Sports', '2026-12-30', '', cursors(NON_TECH, 'INR 50 per person', 'Individual', 'A gaming tournament of strategy, reflexes and teamwork', {
    ...poster('cse/e-sports-2', 640, 480, 'Yaswanth', 'M. Satish, Ch. V. S. K. Rayudu'),
  })),
  event('Pixel Party', cursors(NON_TECH, 'INR 30', '2 Members', 'A visual challenge of pictures, creativity and observation', {
    ...poster('cse/pixel-party-2', 640, 427, 'Swaroop, Bharath, Poorna'),
    day: DAY_1,
  })),
  event('Reel Mania', cursors(NON_TECH, 'INR 30 per person', 'Individual', 'Shoot and edit a short reel, judged on creativity and storytelling', {
    ...poster('cse/reel-mania-2', 640, 480, 'Sumanth, K. M. S. Surya, Tanveer Shaik', 'B. Vineela Rani, P. Mohan Rao'),
    day: DAY_1,
  })),
  early('Mystery Room', '2027-01-04', '', cursors(NON_TECH, 'INR 30 per person', 'Individual', 'Search for clues and solve the mystery before time runs out', {
    ...poster('cse/mystery-room-2', 640, 480, 'Prashanthi, Spandana, Jahnavi, P. Sesrith', 'Ch. Srikanth Varma, N. Sreenivas Rao'),
  })),
  event('Arts & Crafts', cursors(NON_TECH, 'INR 30', 'Individual', 'Make artwork or craft items from the materials given', {
    ...poster('cse/arts-and-crafts-2', 640, 427, 'Prashanthi, Srivalli'),
    day: DAY_1,
  })),
  early('Flash Mob', '2026-12-31', '02:00 PM', {
    ...poster('cse/flash-mob-2', 640, 800),
    type: 'Launch event',
    venue: 'ANITS Open Auditorium',
  }),
];
