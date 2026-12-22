{
  const $ = id => document.getElementById(id);
  const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt()};`);

  // Hero: the name is the footage. A playhead crosses it, and at each mark the picture cuts to a new arrangement.
  const NAME = "Jgiiey", WORK = "Clipping \u2022 AI Video", SWEEP = 5.2, LOOP = 7.4;
  // Each piece is [x, y, w, h] on screen, then [x, y, w, h] taken from the name, all as fractions.
  const slices = (...dx) => dx.map((d, i) => [d, i / dx.length, 1, 1 / dx.length, 0, i / dx.length, 1, 1 / dx.length]);
  const CUTS = [
    [0, null],
    [1.15, [[0, 0, .33, 1, .02, .1, .2, .62], [.335, 0, .33, 1, .36, 0, .2, .62], [.67, 0, .33, 1, .76, .3, .2, .62]]],
    [1.6, slices(0, .09, -.06, .13, -.03)],
    [2.05, null],
    [3, [[0, 0, .5, 1, 0, 0, .5, 1], [.5, 0, .166, 1, .334, 0, .166, 1], [.667, 0, .166, 1, .334, 0, .166, 1], [.834, 0, .166, 1, .334, 0, .166, 1]]],
    [3.45, [[0, 0, 1, .49, .3, 0, .42, .3], [0, .51, 1, .49, 0, .52, 1, .48]]],
    [3.9, slices(-.05, .07, 0)],
    [4.35, null]
  ];
  const WORK_CUTS = [[0, null], [1.15, slices(0, .035, -.02)], [1.6, null], [3, slices(-.025, .03)], [3.45, null], [3.9, slices(.02, -.03, .015)], [4.35, null]];
  const hero = () => {
    const cv = $("cut"), g = cv.getContext("2d"), calm = matchMedia("(prefers-reduced-motion:reduce)").matches;
    if (!g) return;
    let W = 0, H = 0, rows = [], box = {}, t = 0, last = 0, seen = true, held = false, off = calm, id = 0;
    if (calm) t = SWEEP;
    const print = (text, w, h, colour) => {
      const c = document.createElement("canvas"); c.width = Math.ceil(w); c.height = Math.ceil(h);
      const x = c.getContext("2d"); x.font = `700 200px "Hanken Grotesk","Helvetica Neue",Arial,sans-serif`;
      const m = x.measureText(text), mw = m.actualBoundingBoxLeft + m.actualBoundingBoxRight, mh = m.actualBoundingBoxAscent + m.actualBoundingBoxDescent;
      x.scale(w / mw, h / mh); x.fillStyle = colour; const px = m.actualBoundingBoxLeft, py = m.actualBoundingBoxAscent, [one, two] = text.split("\u2022");
      x.fillText(one, px, py);
      if (two) { // the font's own bullet is square, so draw a round dot in its place
        const at = px + x.measureText(one).width, dot = x.measureText("\u2022");
        x.fillText(two, px + x.measureText(one + "\u2022").width, py);
        x.beginPath(); x.arc(at + (dot.actualBoundingBoxRight - dot.actualBoundingBoxLeft) / 2, py - (dot.actualBoundingBoxAscent - dot.actualBoundingBoxDescent) / 2, 23, 0, 7); x.fill();
      }
      c.ratio = mw / mh; return c;
    };
    const build = () => {
      const s = Math.min(2, devicePixelRatio || 1);
      W = cv.width = Math.round(cv.clientWidth * s); H = cv.height = Math.round(cv.clientHeight * s);
      const left = parseFloat(getComputedStyle(document.querySelector(".intro")).paddingLeft) * s;
      const w = W - left * 2, gap = Math.max(16 * s, w * .032);
      const h2 = w / print(WORK, 8, 8, "#fff").ratio;
      // the name takes the height that is left, stretched or squeezed only a little
      const h1 = Math.min(w / print(NAME, 8, 8, "#fff").ratio * 1.2, H - gap * 1.5 - h2);
      const top = (H - h1 - gap - h2) / 2;
      box = { x: left, w };
      rows = [[NAME, top, h1, CUTS], [WORK, top + h1 + gap, h2, WORK_CUTS]].map(([text, y, h, cuts]) => ({ y, h, cuts, lit: print(text, w, h, "#efeeec"), dim: print(text, w, h, "#38383c") }));
      $("pause").style.left = left / s + "px"; $("pause").style.top = (top + h1) / s - 44 + "px";
      draw();
    };
    const row = (src, time, { y, h, cuts }) => {
      const { x, w } = box, cut = cuts.filter(c => c[0] <= time).pop()[1];
      g.save(); g.beginPath(); g.rect(0, y, W, h); g.clip();
      if (cut) for (const [a, b, c, d, e, f, i, j] of cut) g.drawImage(src, e * src.width, f * src.height, i * src.width, j * src.height, x + a * w, y + b * h, c * w, d * h);
      else if (cuts === WORK_CUTS) g.drawImage(src, x, y, w, h);
      else for (const s of [-1, 1]) { // resting name: one diagonal splice, the two halves slightly out of line
        g.save(); g.beginPath(); g.moveTo(s < 0 ? 0 : W, y - h); g.lineTo(x + w * .66 + s * w * .003, y - h * .1); g.lineTo(x + w * .42 + s * w * .003, y + h * 1.1); g.lineTo(s < 0 ? 0 : W, y + h * 2); g.clip();
        g.drawImage(src, x, y + s * h * .028, w, h); g.restore();
      }
      g.restore();
    };
    const draw = () => {
      g.clearRect(0, 0, W, H);
      const { x, w } = box, over = w * .008;
      rows.forEach((r, i) => {
        const time = Math.max(0, t - i * .22), head = x + Math.min(1, time / SWEEP) * w;
        for (const [src, a, b] of [[r.lit, 0, head], [r.dim, head, W]]) { g.save(); g.beginPath(); g.rect(a, 0, b - a, H); g.clip(); row(src, Math.min(time, SWEEP), r); g.restore(); }
        if (time < SWEEP) { g.fillStyle = "#3557bd"; g.fillRect(Math.round(head), r.y - over, Math.max(3, W / 420), r.h + over * 2); }
      });
    };
    const loop = now => { id = 0; const d = Math.min(.1, (now - last) / 1000); last = now; if (!held && !off) { t = (t + d) % LOOP; draw(); } go(); };
    const go = () => { if (!id && seen && !off) id = requestAnimationFrame(loop); };
    const label = () => { $("pause").classList.toggle("off", off); $("pause").setAttribute("aria-label", off ? "Play motion" : "Pause motion"); };
    $("pause").onclick = () => { off = !off; if (off) { t = SWEEP + 1; draw(); } else t = 0; label(); go(); };
    cv.onpointermove = e => { held = true; const k = devicePixelRatio > 2 ? 2 : devicePixelRatio || 1; t = Math.min(SWEEP, Math.max(0, (e.offsetX * k - box.x) / box.w * SWEEP)); draw(); };
    cv.onpointerleave = cv.onpointercancel = () => { held = false; };
    const size = new ResizeObserver(build), watch = new IntersectionObserver(([e]) => { seen = e.isIntersecting; go(); });
    label(); size.observe(cv); watch.observe(cv);
    document.fonts.load('700 200px "Hanken Grotesk"', NAME).then(build, () => {});
  };
  hero();

  // Reads a YouTube, TikTok, Vimeo or file link
  const source = url => {
    let m = /(?:youtu\.be\/|youtube\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/|live\/))([\w-]{11})/.exec(url);
    if (m) return { still: `https://i.ytimg.com/vi/${m[1]}/hqdefault.jpg`, embed: `https://www.youtube-nocookie.com/embed/${m[1]}?autoplay=1&rel=0`, tall: url.includes("/shorts/") };
    m = /tiktok\.com\/.*video\/(\d+)/.exec(url);
    if (m) return { embed: `https://www.tiktok.com/player/v1/${m[1]}?autoplay=1`, tall: true };
    m = /vimeo\.com\/(?:video\/)?(\d+)(?:\/(\w+))?/.exec(url);
    return m ? { embed: `https://player.vimeo.com/video/${m[1]}?autoplay=1${m[2] ? "&h=" + m[2] : ""}` } : {};
  };

  // Work, one section per type
  const card = (p, i) => {
    const s = source(p.video), still = p.poster || s.still;
    return `<button type="button" class="card${p.vertical || s.tall ? " tall" : ""}" data-i="${i}" aria-label="Play ${esc(p.title)}"><div class="pic">${still ? `<img src="${esc(still)}" alt="">` : ""}</div></button>`;
  };
  $("empty").hidden = PROJECTS.length > 0;
  const types = [...new Set(PROJECTS.map(p => p.type))];
  $("grid").innerHTML = types.map(type => {
    const cards = PROJECTS.map((p, i) => p.type === type ? card(p, i) : "").join("");
    const cols = PROJECTS.filter(p => p.type === type).reduce((n, p) => n + (p.vertical || source(p.video).tall ? 1 : 2), 0);
    return `<section><h3>${esc(type)}</h3><div style="--n:${Math.min(5, Math.max(4, cols))}">${cards}</div></section>`;
  }).join("");

  // Player: grows out of the thumbnail that was tapped and shrinks back into it, like an iPhone app
  const box = $("player");
  let from = null, move = null;
  // A spring that overshoots by a hair, sampled for the browser's linear() easing
  const spring = `linear(${Array.from({ length: 41 }, (_, i) => { const t = i / 40 * 7.5, d = .74, w = Math.sqrt(1 - d * d); return i === 40 ? 1 : (1 - Math.exp(-d * t) * (Math.cos(w * t) + d / w * Math.sin(w * t))).toFixed(4); }).join()})`;
  const glide = "cubic-bezier(.32,.72,0,1)";
  const still = () => matchMedia("(prefers-reduced-motion:reduce)").matches;
  const run = (frames, ms, ease, part) => {
    const o = { duration: ms, easing: ease, fill: "both", ...part };
    try { return box.animate(frames, o); } catch { return part ? null : box.animate(frames, { ...o, easing: glide }); }
  };
  // The transform that lays the player's picture exactly over the thumbnail
  const onThumb = () => {
    const t = from.getBoundingClientRect(), d = box.getBoundingClientRect(), k = t.width / d.width;
    return { transform: `translate(${t.left - d.left}px,${t.top - d.top}px) scale(${k})`, borderRadius: 3 / k + "px", clipPath: `inset(0 0 ${Math.max(0, d.height - t.height / k)}px 0 round ${3 / k}px)` };
  };
  const full = { transform: "none", borderRadius: "16px", clipPath: "inset(0 0 0px 0 round 16px)" };

  $("grid").onclick = e => {
    const b = e.target.closest(".card"); if (!b || box.open) return;
    const p = PROJECTS[b.dataset.i], s = source(p.video), cover = p.poster || s.still;
    box.classList.toggle("tall", !!(p.vertical || s.tall));
    box.setAttribute("aria-label", p.title);
    $("frame").innerHTML = s.embed
      ? `<iframe src="${esc(s.embed)}" title="${esc(p.title)}" allow="autoplay; fullscreen; picture-in-picture" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe>`
      : `<video src="${esc(p.video)}"${cover ? ` poster="${esc(cover)}"` : ""} ${still() ? "controls " : ""}controlslist="nodownload" autoplay playsinline></video>`;
    from = b.querySelector(".pic");
    box.showModal();
    if (still()) return;
    if (cover) $("frame").insertAdjacentHTML("beforeend", `<img id="cover" src="${esc(cover)}" alt="">`);
    $("cover")?.animate({ opacity: [1, 1, 0] }, { duration: 420, fill: "both" });
    const start = onThumb();
    from.style.visibility = "hidden";
    move = run([start, full], 620, spring);
    move.onfinish = () => { move.cancel(); move = null; const v = $("frame").querySelector("video"); if (v) v.controls = true; };
    run({ opacity: [0, 1] }, 320, "ease-out", { pseudoElement: "::backdrop" });
  };
  let leaving = false;
  const shut = () => {
    if (!box.open || leaving) return;
    if (still() || !from) return box.close();
    leaving = true;
    const v = $("frame").querySelector("video"), shown = $("cover");
    if (v) { v.pause(); v.controls = false; }
    if (shown) { const o = getComputedStyle(shown).opacity; shown.getAnimations().forEach(a => a.cancel()); shown.animate({ opacity: [o, 1] }, { duration: 380, easing: "ease-in", fill: "both" }); }
    const c = getComputedStyle(box), now = { transform: c.transform, borderRadius: c.borderRadius, clipPath: c.clipPath === "none" ? full.clipPath : c.clipPath };
    move?.cancel();
    const end = onThumb();
    run({ opacity: [1, 0] }, 340, "ease-in-out", { pseudoElement: "::backdrop" });
    move = run([now, end], 420, glide);
    move.onfinish = () => box.close();
  };
  $("close").onclick = shut;
  box.onclick = e => { if (e.target === box) shut(); };
  box.oncancel = e => { e.preventDefault(); shut(); };
  box.onclose = () => {
    $("frame").innerHTML = "";
    if (from) from.style.visibility = "";
    box.getAnimations({ subtree: true }).forEach(a => a.cancel());
    move = null; leaving = false;
  };

  // Follower counts: a job in the repository saves them about once an hour. Until it has, or if it can't be reached, the numbers in the page stay.
  const count = async () => {
    try {
      const r = await fetch("https://raw.githubusercontent.com/jgiiey/jgiiey.github.io/data/followers.json"); if (!r.ok) return;
      const { counts } = await r.json(), good = n => Number.isInteger(n) && n > 0;
      document.querySelectorAll("#proof b").forEach((b, i) => { if (good(counts[i])) b.textContent = counts[i].toLocaleString("en-US"); });
      if (counts.length === 3 && counts.every(good)) $("total").textContent = Math.floor(counts.reduce((a, b) => a + b) / 1000).toLocaleString("en-US") + "K";
    } catch { /* keep the numbers already shown */ }
  };
  count(); setInterval(() => document.hidden || count(), 300000);

  // Introduction: six clipping folders first, the rest on request
  const others = document.querySelectorAll("#clips li[hidden]");
  $("more").onclick = () => {
    const open = $("more").getAttribute("aria-expanded") !== "true";
    others.forEach(li => { li.hidden = !open; });
    $("more").setAttribute("aria-expanded", open); $("more").textContent = open ? "Show fewer" : "Show all 22";
    if (!open) $("more").scrollIntoView({ block: "nearest" });
  };

  // Gmail: the link opens a new message on the web. On a phone, go to the Gmail app instead, and to the web if it isn't installed.
  document.querySelectorAll(".gmail").forEach(a => a.onclick = e => {
    const web = a.href, to = document.querySelector(".mail").textContent.trim(), ua = navigator.userAgent;
    let framed = true; try { framed = window.top !== window.self; } catch {}
    if (framed) return; // app links are blocked inside a preview frame
    if (/Android/.test(ua)) {
      e.preventDefault();
      location.href = `intent:${to}#Intent;action=android.intent.action.SENDTO;scheme=mailto;package=com.google.android.gm;S.browser_fallback_url=${encodeURIComponent(web)};end`;
    } else if (/iPhone|iPad|iPod/.test(ua)) {
      e.preventDefault();
      const wait = setTimeout(() => { if (!document.hidden) location.href = web; }, 1500);
      addEventListener("pagehide", () => clearTimeout(wait), { once: true });
      document.addEventListener("visibilitychange", () => document.hidden && clearTimeout(wait), { once: true });
      location.href = `googlegmail:///co?to=${encodeURIComponent(to)}`;
    }
  });

  $("copy").onclick = async () => {
    const mail = document.querySelector(".mail");
    try { await navigator.clipboard.writeText(mail.textContent); $("copy").textContent = "Copied"; }
    catch { getSelection().selectAllChildren(mail); $("copy").textContent = "Selected, now copy"; }
    setTimeout(() => { $("copy").textContent = "Copy email"; }, 2000);
  };
}
