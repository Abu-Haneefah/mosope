import { WEDDING } from "./constants";

function escapeIcsText(value: string): string {
  return value
    .replace(/\\/g, "\\\\")
    .replace(/;/g, "\\;")
    .replace(/,/g, "\\,")
    .replace(/\r?\n/g, "\\n");
}

export function buildIcsContent(siteUrl: string): string {
  const cleanSite = siteUrl.replace(/\/+$/, "");
  const domain = cleanSite.replace(/^https?:\/\//, "") || "mosope27.com";
  const location = `${WEDDING.venue.name}, ${WEDDING.venue.address}`;
  const description = `You are invited to the Aqd & Waleematun-Nikaah of Mustopha (Abu Chioma) & Iman (Umm Umaymah). Details: ${cleanSite}`;

  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//MOSOPE27//Wedding//EN",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    "BEGIN:VEVENT",
    `UID:mosope27-wedding@${domain}`,
    "DTSTAMP:20261202T000000Z",
    `DTSTART:${WEDDING.utcStart}`,
    `DTEND:${WEDDING.utcEnd}`,
    `SUMMARY:${escapeIcsText(WEDDING.title)}`,
    `LOCATION:${escapeIcsText(location)}`,
    `DESCRIPTION:${escapeIcsText(description)}`,
    "BEGIN:VALARM",
    "TRIGGER:-P7D",
    "ACTION:DISPLAY",
    "DESCRIPTION:One week to go: Mustopha & Iman",
    "END:VALARM",
    "BEGIN:VALARM",
    "TRIGGER:-P1D",
    "ACTION:DISPLAY",
    "DESCRIPTION:Tomorrow: Mustopha & Iman's wedding",
    "END:VALARM",
    "BEGIN:VALARM",
    "TRIGGER:-PT2H",
    "ACTION:DISPLAY",
    "DESCRIPTION:Starting in 2 hours: Mustopha & Iman's wedding",
    "END:VALARM",
    "END:VEVENT",
    "END:VCALENDAR",
  ];

  return lines.join("\r\n") + "\r\n";
}

export function buildGoogleCalendarUrl(siteUrl: string): string {
  const location = `${WEDDING.venue.name}, ${WEDDING.venue.address}`;
  const details = `You are invited to the Aqd & Waleematun-Nikaah of Mustopha & Iman (#MOSOPE'27).\n\nDetails & gifts: ${siteUrl}`;

  const params = new URLSearchParams({
    action: "TEMPLATE",
    text: WEDDING.title,
    dates: WEDDING.googleDates,
    ctz: WEDDING.timezone,
    details,
    location,
  });

  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}

export function buildOutlookCalendarUrl(siteUrl: string): string {
  const location = `${WEDDING.venue.name}, ${WEDDING.venue.address}`;
  const body = `You are invited to the Aqd & Waleematun-Nikaah of Mustopha & Iman (#MOSOPE'27). Details: ${siteUrl}`;

  const params = new URLSearchParams({
    path: "/calendar/action/compose",
    rru: "addevent",
    subject: WEDDING.title,
    startdt: WEDDING.outlookStart,
    enddt: WEDDING.outlookEnd,
    body,
    location,
  });

  return `https://outlook.live.com/calendar/0/deeplink/compose?${params.toString()}`;
}
