/* EDIT THIS FILE to change the website's details.
   Keep the quotation marks and commas. Save, and the page updates itself. */

const DETAILS = {
  title: "Watch and Pray: Staying Safe Online",
  church: "Effiakuma Church of Christ",
  town: "Takoradi",
  organiser: "Abbam Jnr",

  // Date as year-month-day, times in 24-hour form (10:30 pm would be 22:30)
  date: "2026-12-27",
  startTime: "10:30",
  endTime: "11:30",
  showTime: false,     // true shows the clock time on the page
  when: "Right after the morning service",

  // The website's own address, once it is online. The WhatsApp share button appears when this is filled.
  siteAddress: "https://abbamjnr.github.io/church-cyber-awareness/",

  // Put the file beside index.html and write its name here, for example "handout.pdf"
  handout: "handout.pdf",

  // About the organiser
  bio: "Abbam Jnr studies cybersecurity and organised this talk as a university course project, to bring simple online safety advice to the church.",
  linkedin: "https://www.linkedin.com/in/oheneba-abbam-jnr-2970103a4/",          // full link, for example "https://www.linkedin.com/in/..."
  organiserPhoto: "photos/abbam-jnr.webp",    // for example "photos/abbam.jpg"

  // AFTER THE EVENT. Fill these with real photos, numbers and words only.
  photos: [
    { file: "photos/talk-speaking.webp", caption: "Abbam Jnr giving the talk" },
    { file: "photos/talk-hands.webp", caption: "A hand goes up during the talk" },
    { file: "photos/talk-slide.webp", caption: "What do we protect? Confidentiality, integrity and availability" },
    { file: "photos/talk-blue-shirt.webp", caption: "He asked: if a caller says they sent you money and you check your account, can they take your money?" },
    { file: "photos/talk-smock.webp", caption: "He advised everybody to be careful with WhatsApp verification codes" },
    { file: "photos/talk-white-dress.webp", caption: "She asked: can somebody take your money when your phone is off?" },
    { file: "photos/talk-green-shirt.webp", caption: "Sharing his thoughts with the church" },
    { file: "photos/talk-stop-check-tell.webp", caption: "The rule to remember: Stop. Check. Tell." },
    { file: "photos/talk-save-292.webp", caption: "Save this number: 292, the Cyber Security Authority" },
  ],
  videos: [
    // A video file in the photos folder plays on the page. A full https link becomes a button.
    { title: "The talk in 30 seconds", link: "photos/trailer.mp4", poster: "photos/trailer-poster.jpg" },
  ],
  results: [
    { number: "300+", label: "people attended" },
  ],
  feedback: [
    // { words: "What the person said", who: "Church member" },
  ],
};
