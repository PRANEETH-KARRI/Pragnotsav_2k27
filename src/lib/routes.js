/* Which page an address asks for */

export function getDeptIdFromHash(departments) {
  const match = window.location.hash.match(/^#\/fest\/([a-z0-9-]+)$/i);
  if (!match) return null;
  const found = departments.find((d) => d.id === match[1].toLowerCase());
  return found ? found.id : null;
}

export function isSysAdminRoute() {
  return (
    /^#\/sys-admin/i.test(window.location.hash) ||
    /^\/sys-admin\/?$/i.test(window.location.pathname)
  );
}

// The pages beside the home page and the departments: 'gallery', 'map', 'faq', 'planner', or null
export const getSidePage = () => window.location.hash.match(/^#\/(gallery|map|faq|planner)\/?$/i)?.[1].toLowerCase() || null;
