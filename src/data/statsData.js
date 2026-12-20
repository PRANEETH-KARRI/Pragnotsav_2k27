/*
 * "Pragnotsav in numbers" band on the home page (mock figures).
 *
 * Footfall and colleges are sample numbers for now. Change them in the admin
 * area (Fest details). Competitions and Engineering Departments are recalculated
 * from the department data on every render.
 */
export const HOME_STATS = [
  { id: 'footfall', value: 12000, suffix: '+', label: 'Expected Footfall' },
  { id: 'colleges', value: 150, suffix: '+', label: 'Colleges Participating' },
  { id: 'departments', value: 9, suffix: '', label: 'Engineering Departments' },
  { id: 'events', value: 36, suffix: '', label: 'Competitions' },
];
