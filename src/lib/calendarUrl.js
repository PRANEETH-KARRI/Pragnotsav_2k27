const pad2 = (n) => String(n).padStart(2, '0');

/* Build a Google Calendar link from the current fest details (2-day fest). */
export function buildCalendarUrl(meta) {
  let dates = '20270107T090000/20270108T180000';
  const match = String(meta.targetIso || '').match(
    /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/
  );
  if (match) {
    const start = new Date(
      Date.UTC(Number(match[1]), Number(match[2]) - 1, Number(match[3]))
    );
    const end = new Date(start);
    end.setUTCDate(end.getUTCDate() + 1);
    const dayStamp = (d) =>
      `${d.getUTCFullYear()}${pad2(d.getUTCMonth() + 1)}${pad2(d.getUTCDate())}`;
    dates = `${dayStamp(start)}T${match[4]}${match[5]}00/${dayStamp(end)}T180000`;
  }
  const params = new URLSearchParams({
    action: 'TEMPLATE',
    text: `${meta.name} | Inauguration Ceremony & Fest (ANITS)`,
    dates,
    ctz: 'Asia/Kolkata',
    location: `${meta.institution}, ${meta.location}`,
    details: `${meta.name} ${meta.edition} organized by ${meta.organizer}. ${meta.inaugurationLabel}.`,
  });
  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}
