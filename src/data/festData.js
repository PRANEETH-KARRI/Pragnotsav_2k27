import { CHEMFLARE_EVENTS } from './events/chemical';
import { VINIRMITHI_EVENTS } from './events/civil';
import { SPIRIT_EVENTS } from './events/csd';
import { CURSORS_EVENTS } from './events/cse';
import { INVENTUM_EVENTS } from './events/csm';
import { ELEKTRA_EVENTS } from './events/ece';
import { ARC_EVENTS } from './events/eee';
import { RADIAN_EVENTS } from './events/it';
import { IGNITION_EVENTS } from './events/mech';

export const FEST_META = {
  name: 'Pragnotsav 2K27',
  tagline: 'Celebrating Knowledge',
  institution: 'Anil Neerukonda Institute of Technology & Sciences (ANITS)',
  location: 'Sangivalasa, Visakhapatnam, Andhra Pradesh',
  dates: 'January 7 - 8, 2027',
  inaugurationLabel: 'January 7, 2027 at 9:00 AM',
  targetIso: '2027-01-07T09:00:00+05:30',
  motto: 'Pragnanam Brahma',
  organizer: 'ANITS Student Council',
  email: 'pragnotsav2k27@anits.edu.in',
  principal: 'Prof. V. Rajyalakshmi',
};

export const DEPARTMENT_FESTS = [
  {
    id: 'cse',
    deptCode: 'CSE',
    deptName: 'Computer Science & Engineering',
    festName: 'CURSORS',
    accent: '#1FBDCB',
    accentInk: '#050814',
    logo: '/assets/logos/cursors.webp?v=3',
    shortDesc:
      'CURSORS 2K27 brings coding contests, paper presentations, gaming and reel making, and celebrates skill, creativity and teamwork.',
    venue: 'C Block, CSE Department',
    email: 'cursors@anits.edu.in',
    instagram: '@cursors_2k27',
    hod: {
      name: 'Prof. Srinivas Gorla',
      role: 'Head of the Department & Dean (CSE Allied)',
      qualification: 'Ph.D., M.I.E',
      experience: '22 Years',
    },
    studentCoordinators: [
      { name: 'B. Yuvan Manideep', role: 'Student Convener' },
      { name: 'T. Sai Sameera', role: 'Student Convener' },
      { name: 'MD Sheihjadi', role: 'Student Convener' },
      { name: 'Ch. Vijay Krishna Kalyan', role: 'Student Co-convener' },
      { name: 'P. Jaya Surya', role: 'Student Co-convener' },
      { name: 'T. Bhuvana Sri Lakshmi', role: 'Student Co-convener' },
    ],
    facultyCoordinators: [
      { name: 'Dr. B. Mahesh', role: 'Faculty Convener, Associate Professor' },
      { name: 'Mrs. G. Pranitha', role: 'Faculty Convener, Assistant Professor' },
    ],
    // The fest's poster. fromPoster: this list has the people and events the department published.
    // A higher number gives them once more to copies saved before (see ContentContext)
    fromPoster: 12,
    poster: {
      src: '/assets/posters/cursors.webp?v=2',
      width: 1599,
      height: 1131,
    },
    events: CURSORS_EVENTS,
  },
  {
    id: 'ece',
    deptCode: 'ECE',
    deptName: 'Electronics & Communication Engineering',
    festName: 'ELEKTRA',
    accent: '#46B6CC',
    accentInk: '#050814',
    logo: '/assets/logos/elektra.webp',
    shortDesc:
      'ELEKTRA 2K27 brings technical contests, a workshop, a marathon, music, gaming, art and film events.',
    venue: 'ECE Block',
    email: '',
    instagram: '@elektra__2k27',
    hod: {
      name: 'Prof. Dr. B. Jagadeesh',
      role: 'Professor & Head of the Department',
      qualification: 'B.E., M.E., Ph.D., FIE, FIETE, MIEEE',
      experience: '24.0 Years',
    },
    studentCoordinators: [
      { name: 'M. Thrilok', role: 'Student Convener' },
      { name: 'D. Vaishnavi', role: 'Student Convener' },
      { name: 'G. Surya Teja', role: 'Student Co-convener' },
      { name: 'S. Gowtham', role: 'Student Co-convener' },
    ],
    facultyCoordinators: [
      { name: 'Dr. K. V. G. Srinivas', role: 'Co-convener' },
      { name: 'Dr. B. Deepa', role: 'Co-convener' },
      { name: 'Dr. P. Chaya Devi', role: 'Co-convener' },
      { name: 'Mr. P. Rajesh', role: 'Co-convener' },
    ],
    fromPoster: 10,
    poster: {
      src: '/assets/posters/elektra.webp',
      width: 1280,
      height: 720,
      line: 'A two-day national level tech fest',
    },
    events: ELEKTRA_EVENTS,
  },
  {
    id: 'eee',
    deptCode: 'EEE',
    deptName: 'Electrical & Electronics Engineering',
    festName: 'ARC',
    accent: '#D99B43',
    accentInk: '#050814',
    logo: '/assets/logos/arc.webp?v=2',
    shortDesc:
      'ARC 2K27 is a platform for students to show their technical knowledge, creativity, new ideas and problem solving, with a project expo, paper and poster presentations, circuit debugging, trouble shooting, a technical quiz and a treasure hunt.',
    venue: 'EEE Department',
    email: 'anitsarc@gmail.com',
    instagram: '@_arc_2k27_',
    hod: {
      name: 'Dr. J. Vijaya Kumar',
      role: 'Professor & Head of the Department',
      qualification: 'M.Tech (NITB), Ph.D (NITW)',
      experience: '25 Years',
    },
    studentCoordinators: [
      { name: 'Ch. Uday Kiran', role: 'Student Co-ordinator' },
      { name: 'S.V. Abhishek Sharma', role: 'Student Co-ordinator' },
      { name: 'M. Sankeerthana', role: 'Student Co-ordinator' },
      { name: 'V. Harshini', role: 'Student Co-ordinator' },
    ],
    facultyCoordinators: [
      { name: 'Mrs. D. Sri Lakshmi', role: 'Faculty Co-ordinator' },
      { name: 'Mrs. V. Rangavalli', role: 'Faculty Co-ordinator' },
      { name: 'Mr. S. Harish', role: 'Faculty Co-ordinator' },
      { name: 'Prof. J. Vijaya Kumar', role: 'Convener' },
    ],
    fromPoster: 4,
    poster: {
      src: '/assets/posters/arc.webp',
      width: 1600,
      height: 768,
      line: 'The 19th national level student technical symposium',
    },
    registerUrl: 'https://forms.gle/5yjgNEVuMP5nwris9',
    events: ARC_EVENTS,
  },
  {
    id: 'chemical',
    deptCode: 'CHEMICAL',
    deptName: 'Chemical Engineering & Biotechnology',
    festName: 'CHEM FLARE',
    accent: '#2E6BF5',
    accentInk: '#FFFFFF',
    logo: '/assets/logos/chemflare.webp?v=2',
    shortDesc:
      'Excellence in every reaction: CHEM FLARE 2K27 brings paper and poster presentations, a model expo, crosswords and a technical quiz.',
    venue: 'Chemical Engineering Department',
    email: 'chemflare@anits.edu.in',
    instagram: '@chemflare_2k27',
    hod: {
      name: 'Dr. R. Srikanth',
      role: 'Professor & Head of the Department',
      qualification: 'Ph.D',
      experience: '26 Years',
    },
    studentCoordinators: [
      { name: 'K. Sankar', role: 'Student Convener, RACE President' },
      { name: 'N. V. Mutyala Rao', role: 'Student Co-ordinator, RACE Vice President' },
      { name: 'M. Rohith', role: 'Student Co-ordinator, RACE Secretary' },
    ],
    facultyCoordinators: [
      { name: 'Dr. Anjali Dasari', role: 'Faculty Co-ordinator, Assistant Professor' },
      { name: 'Prof. R. Srikanth', role: 'Convener' },
    ],
    fromPoster: 6,
    poster: {
      src: '/assets/posters/chemflare-3.webp',
      width: 1280,
      height: 905,
      line: 'A two-day national level tech fest',
    },
    registerUrl: 'https://forms.gle/UpoR9UnqQTjGB1mX9',
    registerNote: 'Entry fee: INR 400.',
    events: CHEMFLARE_EVENTS,
  },
  {
    id: 'mech',
    deptCode: 'MECH',
    deptName: 'Mechanical Engineering',
    festName: 'IGNITION',
    accent: '#FB7707',
    accentInk: '#050814',
    logo: '/assets/logos/ignition.webp?v=2',
    logoWide: true,
    shortDesc:
      'IGNITION 2K27 brings robot contests, CAD, idea pitches, quizzes, debates, short films and gaming.',
    venue: 'MECH Block',
    email: 'ignition.mech@anits.edu.in',
    instagram: '@ignition_2k27',
    hod: {
      name: 'Dr. B. Naga Raju',
      role: 'Professor & Head of the Department',
      qualification: 'M.Tech., M.E., Ph.D., MISTE, MIE',
      experience: '25 Years',
    },
    studentCoordinators: [
      { name: 'N. Midun Kumar', role: 'Student Co-ordinator' },
      { name: 'S. Siri', role: 'Student Co-ordinator' },
      { name: 'M. Chandra Sekhar', role: 'Student Co-ordinator' },
      { name: 'D. Hemanth Reddy', role: 'Student Co-ordinator' },
    ],
    facultyCoordinators: [
      { name: 'Mr. B.B. Ashok Kumar', role: 'Faculty Co-ordinator' },
      { name: 'Mr. G. Naresh', role: 'Faculty Co-ordinator' },
      { name: 'Dr. J.V. BhanuTej', role: 'Faculty Co-ordinator' },
      { name: 'Prof. B. NagaRaju', role: 'Convener' },
    ],
    fromPoster: 8,
    poster: {
      src: '/assets/posters/ignition.webp?v=2',
      width: 1476,
      height: 1066,
      line: 'A two-day national level tech fest',
    },
    registerUrl: 'https://docs.google.com/forms/d/e/1FAIpQLSd3sxZrzByMhESgrk4PipbB4O-CPV7ooiEBME3vxSIigAP3Sg/viewform',
    websiteUrl: 'https://www.ignition2k27.in/',
    events: IGNITION_EVENTS,
  },
  {
    id: 'it',
    deptCode: 'IT',
    deptName: 'Information Technology & Cyber Security',
    festName: 'RADIAN',
    accent: '#E9B569',
    accentInk: '#050814',
    logo: '/assets/logos/radian.webp?v=2',
    shortDesc:
      'RADIAN 2K27 is a national-level technical and cultural fest with tech events, workshops, competitions and non-tech activities.',
    venue: 'G Block, IT Department',
    email: 'radian.2k27@gmail.com',
    instagram: '@radian_2k27',
    hod: {
      name: 'Dr. M. Rekha Sundari',
      role: 'Professor & Head of the Department',
      qualification: 'M.Tech, Ph.D',
      experience: '17 Years',
    },
    studentCoordinators: [
      { name: 'K. V. J. Sanjana', role: 'Student Convener & Budget Lead' },
      { name: 'G. V. V. S. Pritham Varma', role: 'Student Convener' },
      { name: 'K. John Tobby', role: 'Student Convener' },
      { name: 'B. Niteesh', role: 'Student Co-ordinator' },
      { name: 'P. Kranthi', role: 'Student Co-ordinator' },
      { name: 'P. Balaram', role: 'Student Co-ordinator' },
      { name: 'K. Sashank', role: 'Event Co-ordinator' },
      { name: 'K. Divoja', role: 'Event Co-ordinator' },
      { name: 'A. Sujitha', role: 'Event Co-ordinator' },
    ],
    facultyCoordinators: [
      { name: 'Mr. Reddi Prasadu', role: 'Assistant Professor' },
      { name: 'Mr. A. Durga Praveen', role: 'Assistant Professor' },
    ],
    fromPoster: 6,
    poster: {
      src: '/assets/posters/radian.webp',
      width: 1600,
      height: 902,
    },
    websiteUrl: 'https://radian2k27.vercel.app/',
    events: RADIAN_EVENTS,
  },
  {
    id: 'csm',
    deptCode: 'CSM',
    deptName: 'CSE - Artificial Intelligence & Machine Learning',
    festName: 'INVENTUM',
    accent: '#FB7E48',
    accentInk: '#050814',
    logo: '/assets/logos/inventum.webp?v=2',
    shortDesc:
      'INVENTUM 2K27 is a platform for students to show their technical skills, creativity and teamwork, with an overnight AI hackathon, coding contests, paper and poster presentations and games.',
    venue: 'I Block, CSM Department',
    email: 'inventum2k27@gmail.com',
    instagram: '@anits.aiml.official',
    hod: {
      name: 'Dr. K. Selvani Deepthi',
      role: 'Professor & Head of the Department',
      qualification: 'B.Tech, M.Tech, Ph.D',
      experience: '18 Years',
    },
    studentCoordinators: [
      { name: 'T. Saketh', role: 'Student Convener' },
      { name: 'Ch. Lohitha', role: 'Student Convener' },
      { name: 'B. Sai Subramanyam', role: 'Student Convener' },
      { name: 'M. Hasini', role: 'Student Convener' },
      { name: 'S. Guna Naveen Sidhardha', role: 'Student Co-convener' },
      { name: 'Yagna Sri Namala', role: 'Student Co-convener' },
    ],
    facultyCoordinators: [
      { name: 'Mrs. Ch. Sowndarya Lahari', role: 'Faculty Convener, Assistant Professor' },
      { name: 'Mr. P. Santosh Kumar', role: 'Faculty Convener, Assistant Professor' },
      { name: 'Mrs. Ch. Sravanthi Sowdanya', role: 'Faculty Convener, Assistant Professor' },
    ],
    fromPoster: 9,
    prizeTotal: 'INR 60,500',
    poster: {
      src: '/assets/posters/inventum.webp',
      width: 1600,
      height: 1066,
      line: 'A two-day national level tech fest',
    },
    registerNote: 'Event pass: INR 200 for CSI members, INR 250 for others.',
    websiteUrl: 'https://inventum-anits.vercel.app/',
    sponsors: [
      { id: 'csm-shariff-bhai', name: 'Andhra Shariff Bhai Biryani', logo: '/assets/sponsors/csm/andhra-shariff-bhai-biryani.webp' },
      { id: 'csm-amrutha', name: 'Amrutha Girls Hostel & PG', role: 'Pink Hostel', logo: '/assets/sponsors/csm/amrutha-girls-hostel.webp' },
      { id: 'csm-vasavi-services', name: 'Sri Vasavi Online Services', role: 'Common Services Center', logo: '/assets/sponsors/csm/sri-vasavi-online-services.webp' },
      { id: 'csm-vasavi-travels', name: 'Sri Vasavi Online Services & Travels', logo: '/assets/sponsors/csm/sri-vasavi-online-services-and-travels.webp' },
      { id: 'csm-s-and-h', name: 'S&H Arabian Mandi Restaurant', logo: '/assets/sponsors/csm/s-and-h-arabian-mandi-restaurant.webp' },
    ],
    events: INVENTUM_EVENTS,
  },
  {
    id: 'csd',
    deptCode: 'CSD',
    deptName: 'CSE - Data Science',
    festName: 'SPIRIT',
    accent: '#E03418',
    accentInk: '#FFFFFF',
    logo: '/assets/logos/spirit-2.webp',
    shortDesc:
      'SPIRIT 2K27 is a national level technical and cultural fest with a datathon, vibe coding, tech pitches, paper presentations, a short film contest, fun games and a treasure hunt.',
    venue: 'I Block',
    email: 'spirit.2k27.datascience@gmail.com',
    instagram: '@spirit_2k27',
    hod: {
      name: 'Prof. Adinarayana Salina',
      role: 'Professor & Head of the Department',
      qualification: 'M.E (CSE), Ph.D (CSE), PDF (USF, USA)',
      experience: '28 Years',
    },
    studentCoordinators: [
      { name: 'Pilla Navya Tej', role: 'Student Convener' },
      { name: 'Bylapudi Chandini', role: 'Student Convener' },
      { name: 'Molla Zarafsha Abbas', role: 'Student Convener' },
      { name: 'Surla Manogna', role: 'Student Co-convener' },
      { name: 'Durga Pavan Sai', role: 'Student Co-convener' },
      { name: 'T. Namanan Shri Vasthav', role: 'Student Co-convener' },
      { name: 'Nagireddi Vishal', role: 'Technical Head' },
      { name: 'Korada Vamsi Krishna', role: 'Non-technical Head' },
    ],
    facultyCoordinators: [
      { name: 'Mr. P. Uday Bhaskar', role: 'Assistant Professor, M.Tech' },
      { name: 'Mrs. K. Sowjanya Naidu', role: 'Assistant Professor, M.Tech, (Ph.D)' },
    ],
    fromPoster: 9,
    poster: {
      src: '/assets/posters/spirit.webp',
      width: 1600,
      height: 1131,
      line: 'A two-day national level tech fest',
    },
    registerUrl: 'https://spirit-2k27.ai.studio/',
    registerNote:
      'The Single Pass covers 1 to 3 technical and 1 or 2 non-technical events. The Combo Pass covers any of the ten events.\n' +
      'ANITS second and third years and students of other colleges pay INR 300 for the Single Pass or INR 350 for the Combo Pass. ANITS fourth years pay INR 200 or INR 250.\n' +
      'The pass for ANITS first years is INR 100.',
    events: SPIRIT_EVENTS,
  },
  {
    id: 'civil',
    deptCode: 'CIVIL',
    deptName: 'Civil Engineering',
    festName: 'VINIRMITHI',
    accent: '#A3B3C6',
    accentInk: '#050814',
    logo: '/assets/logos/vinirmithi.webp?v=2',
    shortDesc:
      'VINIRMITHI 2K27 brings paper and poster presentations, an AutoCAD contest, bridge and arch building, a technical quiz and a project expo.',
    venue: 'Civil Block',
    email: 'vinirmithi@anits.edu.in',
    instagram: '',
    hod: {
      name: 'Dr. J. Vikranth',
      role: 'Professor & Head of the Department',
      qualification: 'M.E., Ph.D',
      experience: '21.0 Years',
    },
    studentCoordinators: [
      { name: 'S. Madhu', role: 'Student Co-ordinator' },
      { name: 'V. Amrutha', role: 'Student Co-ordinator' },
    ],
    facultyCoordinators: [
      { name: 'Dr. T. Kiran Kumar', role: 'Faculty Co-ordinator' },
      { name: 'Dr. K. Satya Eswar', role: 'Faculty Co-ordinator' },
      { name: 'Dr. J. Vikranth', role: 'Convener' },
    ],
    fromPoster: 4,
    poster: {
      src: '/assets/posters/vinirmithi.webp',
      width: 1600,
      height: 1094,
      line: 'The 12th national level technical symposium',
    },
    registerUrl: 'https://docs.google.com/forms/d/e/1FAIpQLSdgdAIxrFJiIhwC_nEA66K5WNA3qb7Q6ENhr7EIHSRSr4QUOw/viewform',
    events: VINIRMITHI_EVENTS,
  },
];

// The programme of the college itself. An empty time or venue reads as to be announced
export const SCHEDULE_DAYS = [
  {
    id: 'day1',
    label: 'Day 01',
    date: 'January 7, 2027',
    items: [{ time: '09:00 AM', title: 'Inauguration Ceremony', venue: '', track: 'Ceremonial' }],
  },
  {
    id: 'day2',
    label: 'Day 02',
    date: 'January 8, 2027',
    items: [{ time: '', title: 'Valedictory Ceremony', venue: '', track: 'Ceremonial' }],
  },
];

export const FEST_FAQS = [
  {
    q: 'Who can participate in Pragnotsav 2K27 departmental fests?',
    a: 'All undergraduate and postgraduate engineering, science, and diploma students from ANITS and external institutions nationwide are welcome to participate across any of our departmental fests.',
  },
  {
    q: 'Can a student participate in events from multiple departments?',
    a: 'Yes. Save events from any of the department fests to My Fest Planner and check their days and times, so that your rounds do not overlap.',
  },
  {
    q: 'Where is the venue located and how do external delegates reach campus?',
    a: 'Pragnotsav 2K27 is held at the ANITS campus in Sangivalasa, Visakhapatnam. The map page shows the gates and every block. Travel arrangements for visitors are to be announced.',
  },
  {
    q: 'Are certificates and merit prizes awarded per department fest?',
    a: 'Yes. Each respective department issues official participation and merit certificates and announces its own prizes. The prize of an event is shown beside it where it is fixed.',
  },
];

export const SOCIAL_LINKS = {
  instagram: 'https://www.instagram.com/pragnotsav.2027_anits/',
  linkedin: 'https://www.linkedin.com/school/anits-visakhapatnam/',
};
