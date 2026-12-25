/* ------------------------------------------------------------------
   Every fact about the event lives here. Both pages read this file.
   (Names in <title> and the WhatsApp preview tags are in the <head> of
   index.html and ar.html, because WhatsApp does not run JavaScript.)
------------------------------------------------------------------- */
window.INVITATION = {
  // Cairo is UTC+02:00 in winter, +03:00 in summer time.
  start: "2027-01-30T19:00:00+02:00",
  end:   "2027-01-30T23:00:00+02:00",
  timeZone: "Africa/Cairo",

  mapsUrl:  "https://maps.app.goo.gl/BKRtPYfAC4PepY5f7", // "Get directions" button
  mapQuery: "30.0124909,31.2178204",                     // pin on the embedded map

  // Put your song at this path. It plays from startAt (seconds) to the end, then
  // repeats from startAt. Set file to "" for no music.
  music: { file: "assets/audio/music.mp3", startAt: 28 },

  en: {
    names: ["Mohamed", "Sara"],
    initials: ["M", "S"],
    venue: "Al Saraya El Bahr El Azam Halls",
    address: "Al Bahr Al Aazam St, Giza, Egypt",
    calendarTitle: "Mohamed & Sara's engagement"
  },
  ar: {
    names: ["محمد", "سارة"],
    initials: ["م", "س"],
    venue: "قاعات السرايا البحر الأعظم",
    address: "شارع البحر الأعظم، الجيزة، مصر",
    calendarTitle: "خطوبة محمد وسارة"
  }
};
