/*
 * "Pragnotsav in numbers" band on the home page.
 *
 * Footfall and colleges are sample numbers for now. Change them in the admin
 * area (Fest details). Events and Engineering Departments are counted
 * from the department data on every render.
 */
export const HOME_STATS = [
  { id: 'footfall', value: 7000, suffix: '+', label: 'Expected Footfall' },
  { id: 'colleges', value: 150, suffix: '+', label: 'Colleges Participating' },
  { id: 'departments', value: 9, suffix: '', label: 'Engineering Departments' },
  { id: 'events', value: 0, suffix: '', label: 'Events' },
];
