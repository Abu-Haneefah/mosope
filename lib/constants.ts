const VENUE_QUERY =
  "Isa Williams Memorial High School Hall, Afric Road, Iponri, Lagos State";

export const WEDDING = {
  hashtag: "#MOSOPE'27",
  title: "Aqd & Waleematun-Nikaah: Mustopha & Īmān (#MOSOPE'27)",
  dateLabel: "30TH JAN, 2027",
  dateFull: "Saturday, 30th January, 2027",
  // Lagos is UTC+1 year-round (10:00 AM WAT = 09:00 UTC)
  isoTarget: "2027-01-30T10:00:00+01:00",
  utcStart: "20270130T090000Z",
  utcEnd: "20270130T130000Z",
  googleDates: "20270130T100000/20270130T140000",
  outlookStart: "2027-01-30T10:00:00+01:00",
  outlookEnd: "2027-01-30T14:00:00+01:00",
  timezone: "Africa/Lagos",
  families: "Imran A. Agunbiade Esq. & Mr Qamarudeen K. Hassan",
  groom: {
    name: "Mustopha Hassan",
    kunya: "Abū Chioma",
    phone: "09019180414",
    whatsapp: "2349019180414",
    email: "Hassanmustapha450@gmail.com",
    rsvp: [
      { name: "Senator", phone: "08138595431" },
      { name: "Itunu", phone: "08136562031" },
    ],
  },
  bride: {
    name: "Īmān Agunbiade",
    kunya: "Umm Umaymah",
  },
  venue: {
    name: "Isa Williams Memorial High School Hall",
    address: "Afric Road, Iponri, Lagos State",
    fullAddress: VENUE_QUERY,
    mapsUrl: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(VENUE_QUERY)}`,
    mapsEmbedUrl: `https://maps.google.com/maps?q=${encodeURIComponent(VENUE_QUERY)}&t=&z=15&ie=UTF8&iwloc=&output=embed`,
  },
  times: {
    aqd: "10:00 AM (WAT)",
    arrival: "9:30 AM (WAT)",
    waleemah: "Following 'Aqd Nikaah",
    closing: "2:00 PM (WAT)",
  },
  dressCode: {
    bride: "Purple on Lilac",
    groom: "White and Burgundy",
  },
  dropOffAddress:
    "20, Olaleye Street Sawmill-Ifako Gbagada Lagos (or contact Mustopha)",
  bankAccounts: [
    {
      label: "Groom's Gift Account",
      bankName: "First Bank ",
      accountName: "Hassan Mustapha Oluwatobiloba",
      accountNumber: "3066464193",
    },
  ],
} as const;
