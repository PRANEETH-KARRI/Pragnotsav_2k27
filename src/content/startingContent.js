import {
  DEPARTMENT_FESTS,
  FEST_FAQS,
  FEST_META,
  SCHEDULE_DAYS,
  SOCIAL_LINKS,
} from '../data/festData';
import { HOME_STATS } from '../data/statsData';
import { DEPT_GALLERIES, FEST_GALLERY } from '../data/galleryData';
import { GENERAL_RULES, PARTICIPATION_STEPS } from '../data/rulesData';
import { SECTION_CARDS } from '../data/sectionCards';

export function sortDepartmentsAsc(list) {
  return [...list].sort((a, b) =>
    String(a?.deptCode || '').localeCompare(String(b?.deptCode || ''))
  );
}

/* A deep copy of the starting content, so editing never changes it. */
export function startingContent() {
  return {
    meta: { ...FEST_META },
    departments: sortDepartmentsAsc(
      DEPARTMENT_FESTS.map((dept) => ({
        ...dept,
        // More are added in Sys Admin once they are confirmed
        sponsors: (dept.sponsors || []).map((sponsor) => ({
          code: '',
          tier: '',
          role: '',
          accent: dept.accent,
          ...sponsor,
        })),
        hod: { ...dept.hod },
        facultyCoordinators: (dept.facultyCoordinators || []).map((person) => ({ ...person })),
        studentCoordinators: (dept.studentCoordinators || []).map((person) => ({ ...person })),
        events: dept.events.map((ev) => ({
          ...ev,
          rules: [...ev.rules],
          rounds: (ev.rounds || []).map((round) => ({ ...round })),
        })),
      }))
    ),
    scheduleDays: SCHEDULE_DAYS.map((day) => ({
      ...day,
      items: day.items.map((item) => ({ ...item })),
    })),
    beforeFest: [], // what Pragnotsav itself holds before the fest, added in Sys Admin
    faqs: FEST_FAQS.map((faq) => ({ ...faq })),
    homeStats: HOME_STATS.map((stat) => ({ ...stat })),
    festGallery: FEST_GALLERY.map((photo) => ({ ...photo })),
    deptGalleries: Object.fromEntries(
      Object.entries(DEPT_GALLERIES).map(([deptId, items]) => [
        deptId,
        items.map((photo) => ({ ...photo })),
      ])
    ),
    socials: { ...SOCIAL_LINKS },
    participationSteps: PARTICIPATION_STEPS.map((step) => ({ ...step })),
    generalRules: GENERAL_RULES.map((group) => ({ ...group, rules: [...group.rules] })),
    sectionCards: Object.fromEntries(
      Object.entries(SECTION_CARDS).map(([id, card]) => [id, { ...card }])
    ),
    // Sys Admin kill switch: when on, visitors see only the countdown to the fest
    // opensAt: when the launch timer opens it, an ISO time. title: what visitors see while it is off,
    // else the name of the fest. hideTime: only the title, no countdown.
    // begin: a Begin button opens it, on the device where the Sys Admin is signed in
    siteControl: { killSwitch: false, opensAt: null, title: '', hideTime: false, begin: false },
  };
}
