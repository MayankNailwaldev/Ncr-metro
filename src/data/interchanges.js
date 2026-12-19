
export const interchanges = [
  // Blue Line ↔ Aqua Line (pedestrian walkway)
  {
    from: { station: "Noida Sector 52", line: "blue-main" },
    to: { station: "Noida Sector 51", line: "aqua" },
    type: "walkway",
    name: "Noida Sector 52 ↔ Noida Sector 51",
  },

  // Major interchange stations
  {
    from: { station: "Kashmere Gate", line: "red" },
    to: { station: "Kashmere Gate", line: "yellow" },
    type: "same-station",
  },
  {
    from: { station: "Kashmere Gate", line: "yellow" },
    to: { station: "Kashmere Gate", line: "violet" },
    type: "same-station",
  },
  {
    from: { station: "Rajiv Chowk", line: "yellow" },
    to: { station: "Rajiv Chowk", line: "blue-main" },
    type: "same-station",
  },
  {
    from: { station: "Inderlok", line: "red" },
    to: { station: "Inderlok", line: "green-main" },
    type: "same-station",
  },
  {
    from: { station: "New Delhi", line: "yellow" },
    to: { station: "New Delhi", line: "airport-express" },
    type: "same-station",
  },
  {
    from: { station: "Central Secretariat", line: "yellow" },
    to: { station: "Central Secretariat", line: "violet" },
    type: "same-station",
  },
  {
    from: { station: "Dwarka Sector 21", line: "blue-main" },
    to: { station: "Dwarka Sector 21", line: "airport-express" },
    type: "same-station",
  },
  {
    from: { station: "Kirti Nagar", line: "blue-main" },
    to: { station: "Kirti Nagar", line: "green-kirti-nagar" },
    type: "same-station",
  },
  {
    from: { station: "Mandi House", line: "blue-main" },
    to: { station: "Mandi House", line: "violet" },
    type: "same-station",
  },
  {
    from: { station: "Azadpur", line: "yellow" },
    to: { station: "Azadpur", line: "pink-ring" },
    type: "same-station",
  },
  {
    from: { station: "Netaji Subhash Place", line: "red" },
    to: { station: "Netaji Subhash Place", line: "pink-ring" },
    type: "same-station",
  },
  {
    from: { station: "Rajouri Garden", line: "blue-main" },
    to: { station: "Rajouri Garden", line: "pink-ring" },
    type: "same-station",
  },
  {
    from: { station: "Dilli Haat - INA", line: "yellow" },
    to: { station: "Dilli Haat - INA", line: "pink-ring" },
    type: "same-station",
  },
  {
    from: { station: "Lajpat Nagar", line: "violet" },
    to: { station: "Lajpat Nagar", line: "pink-ring" },
    type: "same-station",
  },
  {
    from: { station: "Janakpuri West", line: "blue-main" },
    to: { station: "Janakpuri West", line: "magenta-main" },
    type: "same-station",
  },
  {
    from: { station: "Hauz Khas", line: "yellow" },
    to: { station: "Hauz Khas", line: "magenta-main" },
    type: "same-station",
  },
  {
    from: { station: "Kalkaji Mandir", line: "violet" },
    to: { station: "Kalkaji Mandir", line: "magenta-main" },
    type: "same-station",
  },
  {
    from: { station: "Botanical Garden", line: "blue-main" },
    to: { station: "Botanical Garden", line: "magenta-main" },
    type: "same-station",
  },
  {
    from: { station: "Karkarduma", line: "blue-vaishali" },
    to: { station: "Karkarduma", line: "pink-ring" },
    type: "same-station",
  },
  {
    from: { station: "Welcome", line: "red" },
    to: { station: "Welcome", line: "pink-ring" },
    type: "same-station",
  },
  {
    from: { station: "Mayur Vihar-I", line: "blue-main" },
    to: { station: "Mayur Vihar-I", line: "pink-ring" },
    type: "same-station",
  },
  {
    from: { station: "Dwarka", line: "blue-main" },
    to: { station: "Dwarka", line: "grey" },
    type: "same-station",
  },
  {
    from: { station: "Punjabi Bagh West", line: "green-main" },
    to: { station: "Punjabi Bagh West", line: "pink-ring" },
    type: "same-station",
  },
  {
    from: { station: "Anand Vihar", line: "blue-vaishali" },
    to: { station: "Anand Vihar ISBT", line: "pink-ring" },
    type: "walkway",
  },

  // Blue Line main ↔ Vaishali branch
  {
    from: { station: "Yamuna Bank", line: "blue-main" },
    to: { station: "Yamuna Bank", line: "blue-vaishali" },
    type: "same-station",
  },

  // Green Line main ↔ Kirti Nagar branch
  {
    from: { station: "Ashok Park Main", line: "green-main" },
    to: { station: "Ashok Park Main", line: "green-kirti-nagar" },
    type: "same-station",
  },

  // Pink Line ring ↔ Shiv Vihar branch
  {
    from: { station: "Maujpur-Babarpur", line: "pink-ring" },
    to: { station: "Maujpur-Babarpur", line: "pink-shiv-vihar" },
    type: "same-station",
  },

  // Pink Line ↔ Magenta northern section
  {
    from: { station: "Majlis Park", line: "pink-ring" },
    to: { station: "Majlis Park", line: "magenta-north" },
    type: "same-station",
  },

];
