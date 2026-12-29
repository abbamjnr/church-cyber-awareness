"use strict";
{
    const D = DETAILS;
    const get = (id) => {
        const el = document.getElementById(id);
        if (!el)
            throw new Error(`Missing #${id}`);
        return el;
    };
    const all = (q, from = document) => Array.from(from.querySelectorAll(q));
    const esc = (s) => s.replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
    const isWeb = (u) => /^https:\/\//.test(u);
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    // Event details. Ghana time is UTC all year.
    const start = new Date(`${D.date}T${D.startTime}:00Z`);
    const end = new Date(`${D.date}T${D.endTime}:00Z`);
    const part = (o) => start.toLocaleDateString("en-GB", { timeZone: "UTC", ...o });
    const clock = (t) => {
        const [h, m] = t.split(":").map(Number);
        return `${h % 12 || 12}:${String(m).padStart(2, "0")} ${h < 12 ? "am" : "pm"}`;
    };
    const place = `${D.church}, ${D.town}`;
    const words = {
        title: D.title, organiser: D.organiser, place, church: D.church, town: D.town,
        date: `${part({ weekday: "long" })} ${part({ day: "numeric", month: "long", year: "numeric" })}`,
        when: D.when,
    };
    all("[data-d]").forEach(el => { el.textContent = words[el.dataset.d ?? ""] ?? ""; });
    const atTime = D.showTime ? ` at ${clock(D.startTime)}` : "";
    const dayOf = (d) => Math.floor(d.getTime() / 864e5);
    const status = (now) => {
        if (now > end)
            return "This talk has taken place";
        if (now >= start)
            return "Happening now";
        const days = dayOf(start) - dayOf(now);
        return days === 0 ? `Today${atTime}` : days === 1 ? `Tomorrow${atTime}` : `In ${days} days`;
    };
    get("status").textContent = status(new Date());
    const stamp = (d) => d.toISOString().replace(/[-:]|\.\d+/g, "");
    const cal = get("cal");
    const allDay = [start, new Date(start.getTime() + 864e5)].map(d => stamp(d).slice(0, 8)).join("/");
    cal.href = "https://calendar.google.com/calendar/render?" + new URLSearchParams({ action: "TEMPLATE", text: D.title, dates: D.showTime ? `${stamp(start)}/${stamp(end)}` : allDay, details: D.when, location: place });
    cal.hidden = new Date() > end;
    get("see").hidden = !cal.hidden;
    if (isWeb(D.siteAddress)) {
        const text = `${D.title}\n${words.date}, ${D.when.toLowerCase()}\n${place}\n${D.siteAddress}`;
        all(".share").forEach(a => { a.hidden = false; a.href = "https://wa.me/?text=" + encodeURIComponent(text); });
    }
    if (D.handout) {
        const a = get("hand");
        a.href = D.handout;
        a.hidden = false;
    }
    // Header and phone menu
    const top = get("header"), menu = get("menu");
    const solid = () => { top.classList.toggle("solid", scrollY > 40); };
    addEventListener("scroll", solid, { passive: true });
    solid();
    const setMenu = (open) => {
        top.classList.toggle("open", open);
        menu.setAttribute("aria-expanded", String(open));
        menu.textContent = open ? "Close" : "Menu";
    };
    menu.addEventListener("click", () => setMenu(!top.classList.contains("open")));
    all("nav a").forEach(a => a.addEventListener("click", () => setMenu(false)));
    addEventListener("keydown", e => { if (e.key === "Escape")
        setMenu(false); });
    const here = new IntersectionObserver(seen => seen.forEach(s => {
        if (s.isIntersecting)
            all("nav a").forEach(a => a.classList.toggle("now", a.getAttribute("href") === `#${s.target.id}`));
    }), { rootMargin: "-45% 0px -50%" });
    all("section[id]").forEach(s => here.observe(s));
    // Opening scenes
    const scenes = all(".scene"), tabs = all(".tabs button"), pause = get("pause");
    let scene = 0, playing = !calm, timer = 0;
    const show = (i) => {
        scene = i;
        scenes.forEach((s, n) => s.classList.toggle("on", n === i));
        tabs.forEach((t, n) => { t.classList.toggle("on", n === i); t.setAttribute("aria-pressed", String(n === i)); });
    };
    const run = () => {
        clearInterval(timer);
        get("hero").classList.toggle("still", !playing);
        pause.textContent = playing ? "Pause" : "Play";
        if (playing)
            timer = setInterval(() => show((scene + 1) % scenes.length), 7000);
    };
    tabs.forEach((t, i) => t.addEventListener("click", () => { show(i); run(); }));
    pause.addEventListener("click", () => { playing = !playing; show(scene); run(); });
    show(0);
    run();
    // Quiz
    const card = get("card");
    let at = 0, marks = [];
    const bar = () => `<div class="dots" aria-hidden="true">${QUIZ.map((_, i) => `<i class="${i < marks.length ? (marks[i] ? "r" : "w") : i === at ? "now" : ""}"></i>`).join("")}</div>`;
    const ask = () => {
        const q = QUIZ[at];
        card.innerHTML = `${bar()}<p class="count">Question ${at + 1} of ${QUIZ.length}</p><h3 tabindex="-1">${esc(q.q)}</h3>${q.options.map((o, i) => `<button class="opt" data-i="${i}">${esc(o)}</button>`).join("")}<div class="why"></div>`;
    };
    const mark = (i) => {
        const q = QUIZ[at], ok = i === q.answer;
        marks.push(ok);
        all(".opt", card).forEach((b, n) => {
            b.disabled = true;
            if (n === q.answer) {
                b.classList.add("yes");
                b.insertAdjacentHTML("beforeend", "<em>Right answer</em>");
            }
            else if (n === i) {
                b.classList.add("no");
                b.insertAdjacentHTML("beforeend", "<em>Your answer</em>");
            }
        });
        card.querySelector(".dots").outerHTML = bar();
        card.querySelector(".why").innerHTML = `<p><strong>${ok ? "Correct." : "Not quite."}</strong> ${esc(q.why)}</p><button class="btn" id="next">${at + 1 < QUIZ.length ? "Next question" : "See my score"}</button>`;
        get("next").focus({ preventScroll: true });
    };
    const finish = () => {
        const s = marks.filter(Boolean).length, n = QUIZ.length;
        const say = s === n ? "Every answer right. Now teach one person at home." : s >= n * 0.6 ? "Well done. Read the safety steps once more, then try for full marks." : "Good that you tried. Read the four scams again, then take it once more.";
        card.innerHTML = `${bar()}<p class="score">${s} out of ${n}</p><p>${say}</p><button class="btn" id="again">Take it again</button>`;
    };
    card.addEventListener("click", e => {
        const b = e.target.closest("button");
        if (!b)
            return;
        if (b.dataset.i) {
            mark(Number(b.dataset.i));
            return;
        }
        if (b.id === "again") {
            at = 0;
            marks = [];
            ask();
        }
        else if (++at < QUIZ.length)
            ask();
        else {
            finish();
            return;
        }
        card.querySelector("h3").focus({ preventScroll: true });
    });
    ask();
    // Gallery and results, filled after the talk
    const videos = D.videos.filter(v => isWeb(v.link) || v.link.endsWith(".mp4"));
    const any = D.photos.length + videos.length + D.results.length + D.feedback.length > 0;
    get("later").hidden = any;
    get("results").innerHTML = D.results.map(r => `<div><b>${esc(r.number)}</b>${esc(r.label)}</div>`).join("");
    get("photos").innerHTML = D.photos.map(p => `<figure><img src="${esc(p.file)}" alt="${esc(p.caption)}" loading="lazy"><figcaption>${esc(p.caption)}</figcaption></figure>`).join("");
    get("videos").innerHTML = videos.map(v => isWeb(v.link)
        ? `<a class="btn line" href="${esc(v.link)}">Watch: ${esc(v.title)}</a>`
        : `<figure><video controls playsinline preload="none" poster="${esc(v.poster ?? "")}" aria-label="${esc(v.title)}"><source src="${esc(v.link)}" type="video/mp4"></video><figcaption>${esc(v.title)}</figcaption></figure>`).join("");
    get("feedback").innerHTML = D.feedback.map(f => `<blockquote>“${esc(f.words)}”<cite>${esc(f.who)}</cite></blockquote>`).join("");
    // Organiser
    get("bio").textContent = D.bio;
    get("face").innerHTML = D.organiserPhoto ? `<img src="${esc(D.organiserPhoto)}" alt="${esc(D.organiser)}">` : esc(D.organiser.split(" ").map(w => w[0]).join(""));
    const li = get("li");
    if (isWeb(D.linkedin)) {
        li.href = D.linkedin;
        li.hidden = false;
    }
}
