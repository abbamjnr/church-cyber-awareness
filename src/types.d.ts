/** What details.js and quiz.js provide. */
interface Details {
  title: string; church: string; town: string; organiser: string;
  date: string; startTime: string; endTime: string; showTime: boolean; when: string;
  siteAddress: string; handout: string;
  bio: string; linkedin: string; organiserPhoto: string;
  photos: { file: string; caption: string }[];
  videos: { title: string; link: string; poster?: string }[];
  results: { number: string; label: string }[];
  feedback: { words: string; who: string }[];
}
interface Question { q: string; options: string[]; answer: number; why: string }
declare const DETAILS: Details;
declare const QUIZ: Question[];
