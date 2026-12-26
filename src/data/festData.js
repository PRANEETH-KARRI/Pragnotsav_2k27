import { announced, IGNITION_EVENTS, INVENTUM_EVENTS, RADIAN_EVENTS, SPIRIT_EVENTS } from './departmentEvents';

export const FEST_META = {
  name: 'Pragnotsav 2K27',
  tagline: 'Celebrating Knowledge',
  edition: 'Silver Jubilee Edition',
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
    logoTone: 'clear',
    shortDesc:
      'CURSORS 2K27 is the fest of the Department of Computer Science & Engineering. Its events will be announced here.',
    venue: 'CSE Block',
    // Not published yet: the page then offers the email of Pragnotsav
    email: '',
    instagram: '',
    hod: {
      name: 'Prof. Srinivas Gorla',
      role: 'Head of the Department & Dean (CSE Allied)',
      qualification: 'Ph.D., M.I.E',
      experience: '20+ Years',
    },
    facultyMembers: [
      { name: 'Dr. R.V.V. Murali Krishna', role: 'Professor' },
      { name: 'Dr. Rohini A', role: 'Professor' },
    ],
    studentCoordinators: [
      { name: 'B. Yuvan Manideep', role: 'Student Convener' },
      { name: 'T. Sai Sameera', role: 'Student Convener' },
      { name: 'MD Sheihjadi', role: 'Student Convener' },
      { name: 'Ch. Vijay Krishna Kalyan', role: 'Student Co-convener' },
      { name: 'P. Jaya Surya', role: 'Student Co-convener' },
      { name: 'Bhuvana', role: 'Student Co-convener' },
    ],
    facultyCoordinators: [
      { name: 'Dr. B. Mahesh', role: 'Faculty Convener' },
      { name: 'Mrs. G. Pranitha', role: 'Faculty Convener' },
    ],
    // The fest's poster. fromPoster: this list has the people and events the department published.
    // A higher number gives them once more to copies saved before (see ContentContext)
    fromPoster: 3,
    poster: {
      src: '/assets/posters/cursors.webp',
      width: 1600,
      height: 1131,
    },
    // Its poster names no events yet
    events: [],
  },
  {
    id: 'ece',
    deptCode: 'ECE',
    deptName: 'Electronics & Communication Engineering',
    festName: 'ELEKTRA',
    accent: '#46B6CC',
    accentInk: '#050814',
    logo: '/assets/logos/elektra.webp',
    logoTone: 'clear',
    shortDesc:
      'ELEKTRA 2K27 is the fest of the Department of Electronics & Communication Engineering. Its events will be announced here.',
    venue: 'ECE Block',
    email: '',
    instagram: '',
    hod: {
      name: 'Prof. Dr. B. Jagadeesh',
      role: 'Professor & Head of the Department',
      qualification: 'B.E., M.E., Ph.D., FIE, FIETE, MIEEE',
      experience: '24.0 Years',
    },
    facultyMembers: [
      { name: 'Dr. B. Somasekhar', role: 'Professor' },
      { name: 'Dr. S. Srinivas', role: 'Associate Professor' },
      { name: 'Dr. T. Vidyavathi', role: 'Associate Professor' },
    ],
    // Nothing published yet: the page says so
    fromPoster: 1,
    studentCoordinators: [],
    events: [],
  },
  {
    id: 'eee',
    deptCode: 'EEE',
    deptName: 'Electrical & Electronics Engineering',
    festName: 'ARC',
    accent: '#D99B43',
    accentInk: '#050814',
    logo: '/assets/logos/arc.webp?v=2',
    logoTone: 'clear',
    shortDesc:
      'ARC 2K27 brings a project expo, paper and poster presentations, circuit debugging, trouble shooting, a technical quiz and a treasure hunt.',
    venue: 'EEE Block',
    email: '',
    instagram: '@_arc_2k27',
    hod: {
      name: 'Dr. J. Vijaya Kumar',
      role: 'Professor & Head of the Department',
      qualification: 'M.Tech (NITB), Ph.D (NITW)',
      experience: '19.4 Years',
    },
    facultyMembers: [
      { name: 'Prof. G. Raja Rao', role: 'Professor & Dean (Academics)' },
    ],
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
    fromPoster: 3,
    poster: {
      src: '/assets/posters/arc.webp',
      width: 1600,
      height: 768,
      line: 'The 19th national level student technical symposium',
    },
    registerUrl: 'https://forms.gle/5yjgNEVuMP5nwris9',
    events: announced(
      'Project Expo',
      'Poster Presentation',
      'Ensemble',
      'Trouble Shooting',
      'Technical Quiz',
      'Treasure Hunt',
      'Paper Presentation',
      'Circuit Debugging'
    ),
  },
  {
    id: 'chemical',
    deptCode: 'CHEMICAL',
    deptName: 'Chemical Engineering',
    festName: 'CHEM FLARE',
    accent: '#2E6BF5',
    accentInk: '#FFFFFF',
    logo: '/assets/logos/chemflare.webp?v=2',
    logoTone: 'clear',
    shortDesc:
      'CHEM FLARE 2K27 is the fest of the Department of Chemical Engineering. Its events will be announced here.',
    venue: 'Chemical Block',
    email: '',
    instagram: '',
    hod: {
      name: 'Dr. R. Srikanth',
      role: 'Professor & Head of the Department',
      qualification: 'Ph.D',
      experience: '26.0 Years',
    },
    facultyMembers: [
      { name: 'Prof. V. Sridevi', role: 'Professor' },
      { name: 'Dr. Ch. Anil', role: 'Professor' },
      { name: 'Dr. K. China Malakondaiah', role: 'Assistant Professor' },
    ],
    // Nothing published yet: the page says so
    fromPoster: 1,
    studentCoordinators: [],
    events: [],
  },
  {
    id: 'mech',
    deptCode: 'MECH',
    deptName: 'Mechanical Engineering',
    festName: 'IGNITION',
    accent: '#FB7707',
    accentInk: '#050814',
    logo: '/assets/logos/ignition.webp?v=2',
    logoTone: 'clear',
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
    facultyMembers: [
      { name: 'Dr. T.V. Hanumantha Rao', role: 'Professor & Director (IQAC)' },
      { name: 'Dr. N.V.N. Indra Kiran', role: 'Professor & Dean (Exams)' },
      { name: 'Dr. K. Siva Prasad', role: 'Professor' },
    ],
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
    fromPoster: 3,
    poster: {
      src: '/assets/posters/ignition.webp',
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
    deptName: 'Information Technology',
    festName: 'RADIAN',
    accent: '#E9B569',
    accentInk: '#050814',
    logo: '/assets/logos/radian.webp?v=2',
    logoTone: 'clear',
    shortDesc:
      'RADIAN 2K27 brings together a hackathon, interface design, business ideas, creative contests and gaming.',
    venue: 'IT Block',
    email: 'radian.2k27@gmail.com',
    instagram: '@radian_2k27',
    hod: {
      name: 'Prof. M. Rekha Sundari',
      role: 'Professor & Head of the Department',
      qualification: 'M.Tech, Ph.D',
      experience: '17 Years',
    },
    facultyMembers: [
      { name: 'Dr. Ram Prasad Reddy Sadi', role: 'Professor' },
      { name: 'Dr. Pydipala LaxmiKanth', role: 'Professor' },
    ],
    studentCoordinators: [
      { name: 'K.V.J. Sanjana', role: 'Student Co-ordinator' },
      { name: 'G. Pritham Varma', role: 'Student Co-ordinator' },
      { name: 'K. John Tobby', role: 'Student Co-ordinator' },
      { name: 'B. Niteesh', role: 'Student Co-ordinator' },
      { name: 'P. Kranthi', role: 'Student Co-ordinator' },
      { name: 'P. Balaram', role: 'Student Co-ordinator' },
    ],
    facultyCoordinators: [
      { name: 'Mr. Reddi Prasadu', role: 'Faculty Co-ordinator' },
      { name: 'Mr. A. Durga Praveen', role: 'Faculty Co-ordinator' },
    ],
    fromPoster: 2,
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
    logoTone: 'clear',
    shortDesc:
      'INVENTUM 2K27 brings an overnight AI hackathon, coding contests, paper and poster presentations and games.',
    venue: 'I Block',
    email: 'inventum2k27@gmail.com',
    instagram: '@inventum2k27',
    hod: {
      name: 'Dr. K. Selvani Deepthi',
      role: 'Professor & Head of the Department',
      qualification: 'B.Tech, M.Tech, Ph.D',
      experience: '19 Years',
    },
    facultyMembers: [
      { name: 'Dr. R. Sivaranjani', role: 'Professor & Dean (R&D)' },
      { name: 'Mr. S. Ratan Kumar', role: 'Associate Professor' },
      { name: 'Dr. Appala Srinuvasu Muttipati', role: 'Associate Professor' },
    ],
    studentCoordinators: [
      { name: 'T. Saketh', role: 'Student Convener' },
      { name: 'Ch. Lohitha', role: 'Student Convener' },
      { name: 'B. Sai Subramanyam', role: 'Student Convener' },
      { name: 'M. Hasini', role: 'Student Convener' },
      { name: 'S. Guna Naveen Sidhardha', role: 'Student Co-convener' },
      { name: 'Yagna Sri Namala', role: 'Student Co-convener' },
    ],
    facultyCoordinators: [
      { name: 'Mrs. Ch. Sowndarya Lahari', role: 'Faculty Convener' },
      { name: 'Mr. P. Santosh Kumar', role: 'Faculty Convener' },
      { name: 'Mrs. Ch. Sravanthi Sowdanya', role: 'Faculty Convener' },
    ],
    fromPoster: 2,
    poster: {
      src: '/assets/posters/inventum.webp',
      width: 1600,
      height: 1066,
      line: 'A two-day national level tech fest',
    },
    registerUrl: 'https://forms.gle/4aod6pm682W3Dkb76',
    registerNote: 'Event pass: INR 200 for CSI members, INR 250 for others.',
    websiteUrl: 'https://inventum-anits.vercel.app/',
    events: INVENTUM_EVENTS,
  },
  {
    id: 'csd',
    deptCode: 'CSD',
    deptName: 'CSE - Data Science',
    festName: 'SPIRIT',
    accent: '#E03418',
    accentInk: '#FFFFFF',
    logo: '/assets/logos/spirit.webp?v=2',
    logoTone: 'clear',
    shortDesc:
      'SPIRIT 2K27 brings a datathon, vibe coding, tech pitches, paper presentations, a short film contest and a treasure hunt.',
    venue: 'I Block',
    email: 'spirit.2k27.datascience@gmail.com',
    instagram: '@spirit_2k27',
    hod: {
      name: 'Prof. Adinarayana Salina',
      role: 'Professor & Head of the Department',
      qualification: 'M.E (CSE), Ph.D (CSE), PDF (USF, USA)',
      experience: '26 Years',
    },
    facultyMembers: [
      { name: 'Dr. I. Sundara Siva Rao', role: 'Professor' },
    ],
    studentCoordinators: [
      { name: 'P. Navya Tej', role: 'Student Convener' },
      { name: 'B. Chandini', role: 'Student Convener' },
      { name: 'M. Zarafsha Abbas', role: 'Student Convener' },
    ],
    facultyCoordinators: [
      { name: 'Mr. P. Uday Bhaskar', role: 'Faculty Convener' },
      { name: 'Mrs. K. Sowjanya Naidu', role: 'Faculty Convener' },
    ],
    fromPoster: 4,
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
    logoTone: 'clear',
    shortDesc:
      'VINIRMITHI 2K27 is the fest of the Department of Civil Engineering. Its events will be announced here.',
    venue: 'Civil Block',
    email: '',
    instagram: '',
    hod: {
      name: 'Dr. J. Vikranth',
      role: 'Professor & Head of the Department',
      qualification: 'M.E., Ph.D',
      experience: '21.0 Years',
    },
    facultyMembers: [
      { name: 'Dr. B.N.D. Narasinga Rao', role: 'Professor & Dean (Student Affairs)' },
      { name: 'Dr. P.V.R.K. Reddy', role: 'Associate Professor' },
      { name: 'Dr. Balendra Mouli Marrapu', role: 'Associate Professor' },
    ],
    // Nothing published yet: the page says so
    fromPoster: 1,
    studentCoordinators: [],
    events: [],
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

// What Pragnotsav itself holds before the fest days. The date is written 2026-12-28
export const BEFORE_FEST_ITEMS = [
  { date: '2026-12-28', time: '', title: 'Pragnotsav Banner Launch', venue: '', track: 'Ceremonial' },
];

export const FEST_FAQS = [
  {
    q: 'Who can participate in Pragnotsav 2K27 departmental fests?',
    a: 'All undergraduate and postgraduate engineering, science, and diploma students from ANITS and external institutions nationwide are welcome to participate across any of our departmental fests.',
  },
  {
    q: 'Can a student participate in events from multiple departments?',
    a: 'Yes. Use the My Planner tool to bookmark events across all department fests while checking the day-wise time slots so your rounds do not overlap.',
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
