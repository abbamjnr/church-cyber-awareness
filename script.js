{
const D = DETAILS, $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const web = u => /^https:\/\//.test(u);

// Event details
const [y, m, d] = D.date.split("-").map(Number);
const day = new Date(Date.UTC(y, m - 1, d));
const part = o => day.toLocaleDateString("en-GB", { timeZone: "UTC", ...o });
const clock = t => { const [h, n] = t.split(":"); return `${h % 12 || 12}:${n} ${h < 12 ? "am" : "pm"}`; };
const text = {
  title: D.title, organiser: D.organiser, churchTown: `${D.church}, ${D.town}`,
  dateText: `${part({ weekday: "long" })} ${d} ${part({ month: "long" })} ${y}`,
  timeText: `${clock(D.startTime)}, ${D.when.charAt(0).toLowerCase()}${D.when.slice(1)}`,
};
document.querySelectorAll("[data-d]").forEach(e => e.textContent = text[e.dataset.d]);

const stamp = t => D.date.replaceAll("-", "") + "T" + t.replace(":", "") + "00Z"; // Ghana time is UTC
const over = Date.now() > Date.parse(`${D.date}T${D.endTime}:00Z`);
$("cal").href = "https://calendar.google.com/calendar/render?" + new URLSearchParams({ action: "TEMPLATE", text: D.title, dates: `${stamp(D.startTime)}/${stamp(D.endTime)}`, location: text.churchTown });
$("cal").hidden = over;
if (web(D.siteAddress)) {
  $("share").hidden = false;
  $("share").href = "https://wa.me/?text=" + encodeURIComponent(`${D.title}\n${text.dateText}, ${clock(D.startTime)}\n${text.churchTown}\n${D.siteAddress}`);
}
if (D.handout) { $("hand").hidden = false; $("hand").href = D.handout; $("handText").textContent = "One page to print or send to somebody at home."; }

// Pictures at the top: two share each frame and take turns
$("mainPhoto").src = D.mainPhoto.file;
$("mainPhoto").alt = D.mainPhoto.shows;
const frames = [];
D.smallPhotos.forEach((p, i) => (frames[i >> 1] ??= []).push(`<img src="${esc(p.file)}" alt="${esc(p.shows)}">`));
$("snips").innerHTML = frames.map(f => `<li>${f.join("")}</li>`).join("");
$("pause").addEventListener("click", e => {
  const still = document.querySelector(".hero").classList.toggle("still");
  e.target.textContent = still ? "Play the pictures" : "Pause the pictures";
});

// What you will learn
const TOPICS = [
  { h: "Mobile money scams", img: "momo", alt: "A scammer calls while a worried man checks his mobile money", who: "SMS, then a phone call", msgs: ["You have received GH¢400.00 from KOFI MENSAH. Your new balance is GH¢412.50.", "“Please, it was for my mother’s hospital bill. Send it back now, I beg you.”"],
    pts: [["The SMS can be fake", "Check your own balance from your MoMo menu."], ["Do not send it back yourself", "If the money is real, the sender can ask the network to reverse it."], ["You never need your PIN to receive money", "Tell nobody your PIN, not even somebody from the network."]] },
  { h: "Fake church leader accounts", img: "leader", alt: "A scammer hides behind a church leader’s photo", who: "WhatsApp, new number, leader’s photo", msgs: ["God bless you, my sister. This is my new number. Please send GH¢300 to this MoMo number for a sick member.", "I am in a meeting, so don’t call. Let us keep it between us for now."],
    pts: [["Anybody can copy a photo", "A name and a picture do not prove who is writing."], ["Call the old number", "Use the number you already have, or ask another leader."], ["Voice notes can be copied too", "Computers can now imitate a voice or a face, so still call."]] },
  { h: "WhatsApp takeover", img: "code", alt: "A scammer asks a young woman for the code on her phone", who: "WhatsApp, a friend’s account", msgs: ["Please, I sent a 6-digit code to your phone by mistake. Send it to me so I can add you to the group."],
    pts: [["The code is the key to your account", "Never send it to anyone, for any reason."], ["What happens next", "They become you, and ask your family and friends for money."], ["Put on a second lock", "Two-step verification adds a PIN that only you know."]] },
  { h: "Strong passwords", img: "lock", alt: "A man smiles behind a big padlock while a scammer is kept out", who: "Hard to guess, easy to remember", good: 1, msgs: ["LadderKenkeyRainbow47"],
    pts: [["Join three words that do not belong together", "Make up your own, and do not use this one."], ["Leave out what people know", "Names, birthdays and phone numbers are tried first."], ["Do not reuse your email password", "Your email can open all your other accounts."]] },
];
$("topics").innerHTML = TOPICS.map(t => `<article class="topic"><img src="img/${t.img}.svg" width="640" height="400" alt="${t.alt}"><div><h3>${t.h}</h3><div class="chat"><span>${t.who}</span>${t.msgs.map(x => `<p${t.good ? ' class="good"' : ""}>${x}</p>`).join("")}</div><ul>${t.pts.map(([a, b]) => `<li><b>${a}</b>${b}</li>`).join("")}</ul></div></article>`).join("");

// Quiz
let at = 0, marks = [];
const card = $("card");
const dots = () => `<div class="dots" aria-hidden="true">${QUIZ.map((_, i) => `<i class="${i < marks.length ? (marks[i] ? "r" : "w") : i === at ? "now" : ""}"></i>`).join("")}</div>`;
function ask() {
  const q = QUIZ[at];
  card.innerHTML = `${dots()}<span>Question ${at + 1} of ${QUIZ.length}</span><h3 tabindex="-1">${esc(q.q)}</h3>${q.options.map((o, i) => `<button class="opt" data-i="${i}">${esc(o)}</button>`).join("")}<div class="why"></div>`;
}
function mark(i) {
  const q = QUIZ[at], ok = i === q.answer;
  marks.push(ok);
  card.querySelectorAll(".opt").forEach((b, n) => {
    b.disabled = true;
    if (n === q.answer) { b.classList.add("yes"); b.insertAdjacentHTML("afterbegin", "<em>Right answer</em>"); }
    else if (n === i) { b.classList.add("no"); b.insertAdjacentHTML("afterbegin", "<em>Your answer</em>"); }
  });
  card.querySelector(".dots").outerHTML = dots();
  card.querySelector(".why").innerHTML = `<p><strong>${ok ? "Correct." : "Not quite."}</strong> ${esc(q.why)}</p><button class="btn" id="next">${at + 1 < QUIZ.length ? "Next question" : "See my score"}</button>`;
  $("next").focus({ preventScroll: true });
}
function finish() {
  const s = marks.filter(Boolean).length, all = QUIZ.length;
  const say = s === all ? "Every answer right. Now teach one person at home." : s >= all * .6 ? "Well done. Read the safety tips once more, then try for full marks." : "Good that you tried. Read the examples above, then take it again.";
  card.innerHTML = `${dots()}<p class="score">${s} out of ${all}</p><p class="lead">${say}</p><button class="btn" id="again">Take it again</button>`;
}
card.addEventListener("click", e => {
  const b = e.target.closest("button"); if (!b) return;
  if (b.dataset.i) return mark(+b.dataset.i);
  if (b.id === "again") { at = 0; marks = []; ask(); }
  else if (++at < QUIZ.length) ask(); else return finish();
  card.querySelector("h3").focus({ preventScroll: true });
});
ask();

// Gallery and results
const cam = '<svg viewBox="0 0 32 26" aria-hidden="true"><path d="M2 6h7l3-4h8l3 4h7v18H2z"/><circle cx="16" cy="14" r="6"/></svg>';
const got = D.photos.length + D.videos.length + D.results.length + D.feedback.length;
$("gLead").textContent = got ? `${text.churchTown}, ${text.dateText}` : `Coming after the event on ${text.dateText}: photos, videos, attendance and what people said.`;
$("results").innerHTML = D.results.map(r => `<div><b>${esc(r.number)}</b>${esc(r.label)}</div>`).join("");
$("photos").innerHTML = D.photos.length
  ? D.photos.map(p => `<figure><img src="${esc(p.file)}" alt="${esc(p.caption)}" loading="lazy"><figcaption>${esc(p.caption)}</figcaption></figure>`).join("")
  : got ? "" : ["Photos of the talk", "Behind the scenes", "Videos", "Attendance and quiz results", "Feedback"].map(x => `<div class="empty">${cam}${x}</div>`).join("");
$("videos").innerHTML = D.videos.filter(v => web(v.link)).map(v => `<a href="${esc(v.link)}">Watch: ${esc(v.title)}</a>`).join("");
$("feedback").innerHTML = D.feedback.map(f => `<blockquote>“${esc(f.words)}”<cite>${esc(f.who)}</cite></blockquote>`).join("");

// Organiser
$("bio").textContent = D.bio;
$("face").innerHTML = D.organiserPhoto ? `<img src="${esc(D.organiserPhoto)}" alt="${esc(D.organiser)}">` : esc(D.organiser.split(" ").map(w => w[0]).join(""));
$("li").innerHTML = web(D.linkedin) ? `<a href="${esc(D.linkedin)}">Connect with ${esc(D.organiser)} on LinkedIn</a>` : "LinkedIn link coming soon.";
}
