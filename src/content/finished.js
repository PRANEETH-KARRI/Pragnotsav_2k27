/*
 * Sys Admin saves while somebody types. An entry that has no name yet, or a line of rules that is
 * still empty, is kept for Sys Admin but not shown on the website. The website lists the events of a
 * fest by date; Sys Admin keeps the order in which they were added, so no card moves while typing.
 */
import { inDateOrder } from '../data/eventTimes';

const has = (text) => Boolean(String(text ?? '').trim());
const named = (list, ...fields) => (list || []).filter((item) => fields.every((field) => has(item[field])));
const lines = (list) => (list || []).filter(has).map((line) => line.trim());

export const finishedOnly = (content) => ({
  ...content,
  departments: content.departments.map((dept) => ({
    ...dept,
    events: inDateOrder(
      named(dept.events, 'title').map((ev) => ({ ...ev, rules: lines(ev.rules) })),
      content.scheduleDays.map((day) => day.label)
    ),
    sponsors: named(dept.sponsors, 'name'),
    facultyCoordinators: named(dept.facultyCoordinators, 'name'),
    studentCoordinators: named(dept.studentCoordinators, 'name'),
  })),
  beforeFest: named(content.beforeFest, 'title'),
  scheduleDays: content.scheduleDays.map((day) => ({ ...day, items: named(day.items, 'title') })),
  faqs: named(content.faqs, 'q', 'a'),
  participationSteps: named(content.participationSteps, 'title'),
  generalRules: named(content.generalRules, 'title').map((group) => ({ ...group, rules: lines(group.rules) })),
});
