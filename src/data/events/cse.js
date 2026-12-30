import { BEFORE_FEST } from '../eventTimes';
import { DAY_1, early, event, flashMob, form, NON_TECH, poster, TECH } from './kit';

// The form of the CSE department, with the fees, team sizes and registration forms of its posters and the
// days and rooms of its list of dates and venues
const CURSORS_PRIZE = '1st INR 1,000, 2nd INR 500';
const cursors = (type, fee, teamSize, format, more) => ({ type, fee, teamSize, format, prize: CURSORS_PRIZE, ...more });
// The codes on the banners of these two events open the same form
const TAMBOLA_AND_TRIVIA_FORM = form('1FAIpQLSc1RHvchFcd2lpo3xuLoP2xvk40C1izPBesMfM1SHrRWbNX7Q');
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
  early('Code Quest', '2027-01-04', 'Forenoon', cursors(TECH, 'INR 30 for 1, INR 50 for 2', '1 - 2 Members', 'Programming problems against the clock, in three levels', {
    venue: 'Lab 1, CSE Department',
    ...poster('cse/code-quest-3', 640, 427, 'Mithun Sai Kumar, Balaraju, Shanmukha', 'G. Santoshi, N. Marline Joyce'),
    registerUrl: form('1FAIpQLSelo2pYLY2BGcv4tlJ4qDAd69e1GzeA6aT00U8GxCu1H-fSew'),
    rules: [
      'Code IQ: programming questions with a choice of answers, 20 minutes.',
      'Code Shuffle: put the code in the right order, 40 minutes.',
      'Code Survival: three problems with three lives, 80 minutes.',
    ],
  })),
  early('Debug Domino', '2027-01-04', 'Forenoon', cursors(TECH, 'INR 30 per person', 'Individual', 'Find and fix the errors in code; each solution leads to the next challenge', {
    venue: 'Lab 2, CSE Department',
    ...poster('cse/debug-domino-3', 640, 453, 'Manaswini, Aruna, Keerthana', 'Dr. N. Uday Kumar, Dr. P. Mohan Rao'),
    registerUrl: form('1FAIpQLSc6XwjVcgfVdPp-DsTj2ikB8e6oh7vNHJocXC3tWFUme9Z2Ig'),
  })),
  early('Tech Treasure Hunt', '2027-01-04', 'Afternoon', cursors(TECH, 'INR 50 per person', '1 - 4 Members', 'Solve technical clues one after another to reach the treasure', {
    venue: 'Lab 1, CSE Department',
    ...poster('cse/tech-treasure-hunt-3', 640, 453, 'Keerthi, Bhuvana, Thanuj', 'Dr. S. A. Bhavani, Ch. Kalyani'),
    registerUrl: form('1FAIpQLScWXbKchMGF5yUZMzMTl8k07ySVj7T8Z6AFLhbe2lcEcVDjOQ'),
  })),
  event('Poster Presentation', cursors(TECH, 'INR 30 per person', '2 Members', 'Present a technical idea or topic on a poster and explain it to the judges', {
    venue: 'Room 206, CSE Department',
    ...poster('cse/poster-presentation-3', 640, 466, 'P. Sai Poojitha, R. Thanusha, B. Thanmaye', 'Dr. D. Naga Tej, Dr. G. Sateesh'),
    registerUrl: form('1FAIpQLScL25n5b_4XZVC8fBLELxoNjIvEYL8AINoM5HYgr6qsFstOsA'),
    day: DAY_1,
  })),
  early('Technical Tambola', '2027-01-04', '', cursors(TECH, 'INR 30', '2 Members', 'Tambola in which the answers to tech questions are marked on the ticket', {
    venue: 'Room 205, CSE Department',
    ...poster('cse/technical-tambola-3', 640, 427, 'T. Indravalli, D. Indu, S. Nikitha, R. Ashwitha', 'K. Rachitha, S. Tanuja'),
    prize: 'INR 2,000 prize pool',
    registerUrl: TAMBOLA_AND_TRIVIA_FORM,
  })),
  early('Shark Tank', '2027-01-04', '', cursors(TECH, 'INR 30 per team', '2 Members', 'Pitch a business idea to a panel of judges and defend it in a question round', {
    venue: 'Room 206, CSE Department',
    ...poster('cse/shark-tank-3', 640, 427, 'K. Gnana Vardhan, U. Manoj, G. Sai Manikanta, M. Neehar', 'Dr. A. Rohini, N. Preeti'),
    registerUrl: form('1FAIpQLSfCjI2j4tRi21eCLAzlcOFRyX6fMtv9ysUWWfRsffXGVV9iSw'),
  })),
  early('Puzzle Vault', '2027-01-04', '', cursors(TECH, 'INR 30 per person', 'Individual', 'Logic and technical puzzles to crack within a time limit', {
    venue: 'Room 401, CSE Department',
    ...poster('cse/puzzle-vault-3', 640, 360, 'Munnangi Vivek, M. Keerthi, Ch. Isaac, K. Hemalatha', 'D. Anusha, A. Sravanthi'),
    registerUrl: form('1FAIpQLSeUO59zy77HnfNREHRTH4a4sWYCvOFcRTqA9Coy-IXHJ54-RA'),
  })),
  early('Tech Trivia', '2027-01-04', 'Afternoon', cursors(TECH, 'INR 30', 'Individual', 'A quiz of three rounds of 30 minutes each on Python, Java, C, logical reasoning and aptitude', {
    venue: 'Lab 2, CSE Department',
    ...poster('cse/tech-trivia-3', 640, 427, 'Gagana Sri Velagu, V. Vandhana, K. Richita, S. Chaitanya', 'Dr. Ch. Babi, Dr. Ch. Lakshmi Narayana'),
    registerUrl: TAMBOLA_AND_TRIVIA_FORM,
  })),
  event('Paper Presentation', cursors(TECH, 'INR 30 per person', 'Individual', 'Present a research paper on a technical topic and answer the judges', {
    venue: 'Room 205, CSE Department',
    ...poster('cse/paper-presentation-3', 640, 482, 'T. Dharanish Kumar, Md. M. Fathima, Md. Mehadi Abbas', 'Dr. R. V. V. Murali Krishna, Dr. B. Meena'),
    registerUrl: form('1FAIpQLSeeX2Re0k5nvA_V7iSZOu4MtR5QMOez5o-khjJYLlTcqtMlgg'),
    day: DAY_1,
  })),
  event('Mr. & Ms. Cursors', cursors(NON_TECH, 'INR 50 per person', '2 Members', 'Self introduction, talent, ramp walk, questions, games and spot challenges', {
    venue: 'Room 401, CSE Department',
    ...poster('cse/mr-and-ms-cursors-3', 637, 900, 'K. Alekhya, K. Rahul, K. Krishnam Raju, Praveen Gudipudi', 'G. Gowri Pushpa, D. Aswini, S. Anusha, Dr. S. Mohan Krishna'),
    prize: 'Mr. Cursors INR 1,000, Ms. Cursors INR 1,000',
    registerUrl: form('1FAIpQLScfgyXJw-razl51Tv5n1n2LGbvQhjM_-UwF2WSagT3tXLZx-w'),
    day: DAY_1,
  })),
  early('Brain Busters', '2027-01-06', '', cursors(NON_TECH, 'INR 30 per person', 'Individual', 'Riddles, reasoning and brain teasers', {
    venue: 'Room 205, CSE Department',
    ...poster('cse/brain-busters-3', 640, 479, 'A. Eshin, B. Gautham, S. Dhineshkumar', 'P. Spandana Valli, Y. Padmasri'),
    registerUrl: form('1FAIpQLSepXsvatpE-udKVcd9TWlIrcgYyoNh_6tOMIkMCnTjSHzid6Q'),
  })),
  early('Maze Makers', '2027-01-06', '', cursors(NON_TECH, 'INR 30 per person', '2 Members', 'A maze challenge of planning, direction sense and teamwork', {
    venue: 'Room 206, CSE Department',
    ...poster('cse/maze-makers-3', 640, 360, 'Kashyap, Shriyansh, Ksheeraj', 'Dr. S. Radhika, A. Swarna Latha'),
    registerUrl: form('1FAIpQLSeYZFz-0u8z2XQ4Du354S0nMs7UMBp5bSzQalMtsOoaBhUfeQ'),
  })),
  early('Questopia', '2027-01-06', '', cursors(NON_TECH, 'INR 30 per person', '2 Members', 'A mystery auction and treasure hunt, completed stage by stage', {
    venue: 'Room 306, CSE Department',
    ...poster('cse/questopia-3', 640, 480, 'P. Sai Manikantha Reddy, B. Kumar, P. R. V. Karthikeya Reddy', 'N. Durga Prasad, V. Eswari Lakshmi'),
    registerUrl: form('1FAIpQLSd0o8AwNDddGCG5Zu3BDhroWDQmdxo3tmoOW7pW1UomKSZK1g'),
  })),
  early('E-Sports', '2026-12-31', '', cursors(NON_TECH, 'INR 50 per squad', 'Squad', 'A gaming tournament of strategy, reflexes and teamwork', {
    ...poster('cse/e-sports-3', 640, 535, 'S. Yaswant Kumar, A. Mohan Sai, P. S. L. Deepthi, P. Sahithi', 'M. Satish Kumar, Ch. N. V. S. K. Rayudu Enakoti'),
    registerUrl: form('1FAIpQLSfLc8um1-qzMsf90ev8APImZ_cAJAhqN01_paRNfeuNTt_b0w'),
  })),
  event('Pixel Party', cursors(NON_TECH, 'INR 30 per person', '2 Members', 'A photography event of creativity and visual storytelling', {
    venue: 'Room 307, CSE Department',
    ...poster('cse/pixel-party-3', 640, 418, 'P. Teja Swaroop, Bharath Eati, T. Sai Purna Chand', 'S. Anand Kumar, B. Ravi Kumar'),
    registerUrl: form('1FAIpQLSfTZh0Lk6BA28btgOm7BJQhzjBryP40GsmRI2_mu-JJL1CcLA'),
    day: DAY_1,
  })),
  event('Reel Mania', cursors(NON_TECH, 'INR 30 per person', 'Individual', 'Shoot and edit a short reel, judged on creativity and storytelling', {
    venue: 'Room 313, CSE Department',
    ...poster('cse/reel-mania-3', 640, 496, 'Sumanth, K. M. S. Surya, Tanveer Shaik', 'B. Vineela Rani, Y. Sujatha'),
    registerUrl: form('1FAIpQLScGR65Y_mkRizqEMbgaoYOQqhWfXxNJaMARk9UXmih3_WmEGA'),
  })),
  early('Mystery Room', '2027-01-04', '', cursors(NON_TECH, 'INR 90 for 3, INR 120 for 4, INR 150 for 5', '3 - 5 Members', 'A detective investigation: study the case files, decode the clues and solve the mystery before time runs out', {
    venue: 'Cyber Lab, CSE Department',
    ...poster('cse/mystery-room-3', 640, 427, 'K. Prashanthi, K. Jahnavi, E. Laxmi Spandana, Divya, Lasya', 'Ch. Srikanth Varma, Srinivas Rao Nammi'),
    registerUrl: form('1FAIpQLSdp5_vIo5m0pau2P7a4VyCBI3-r7EH5jZtzY63V2lJOp7JbiA'),
  })),
  early('Arts & Crafts', '2027-01-04', '', cursors(NON_TECH, 'INR 30', 'Individual', 'Make artwork or craft items from the materials given', {
    venue: 'Room 306, CSE Department',
    ...poster('cse/arts-and-crafts-3', 640, 427, 'V. Nagalaxmi, K. Princy, T. Prasanthi', 'M. Jyothi, D. Lalitha'),
    registerUrl: form('1FAIpQLSfq5sPs-pP10rW_zFGOGbd7aGczgoezSNw348MC4DA06e2yew'),
  })),
  flashMob('Flash Mob', '2026-12-31', '02:00 PM', {
    ...poster('cse/flash-mob-2', 640, 800),
    venue: 'ANITS Open Auditorium',
  }),
];
