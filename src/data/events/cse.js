import { BEFORE_FEST } from '../eventTimes';
import { DAY_1, early, event, NON_TECH, poster, TECH } from './kit';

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
