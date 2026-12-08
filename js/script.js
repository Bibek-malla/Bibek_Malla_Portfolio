(() => {
    const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
    const EMAIL = "thakuribibek990@gmail.com", RM = matchMedia("(prefers-reduced-motion: reduce)").matches;
    document.documentElement.classList.add("js");

    if (/[?&]motion=on/.test(location.search)) document.documentElement.classList.add("force-motion");
    $("#year").textContent = new Date().getFullYear();
    const nav = $(".nav"), menu = $(".menu"), tg = $(".toggle");
    tg.onclick = () => { const o = menu.classList.toggle("open"); tg.setAttribute("aria-expanded", o) };
    menu.onclick = e => { if (e.target.closest("a")) menu.classList.remove("open") };
    const links = $$("a", menu), spy = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) links.forEach(a => a.classList.toggle("active", a.hash === "#" + e.target.id)) }), { rootMargin: "-45% 0px -50% 0px" });

    links.forEach(a => { const s = $(a.hash); s && spy.observe(s) });
    const sl = $$(".slide"); let i = 0;
    if (sl.length > 1) setInterval(() => { sl[i].classList.remove("on"); i = (i + 1) % sl.length; sl[i].classList.add("on") }, 6500);

    const slides = $(".slides"); let tick = false;
    const tl = $(".tl"), fill = $(".tl-fill"), titems = $$(".titem");
    const updTL = () => { const r = tl.getBoundingClientRect(), p = Math.max(0, Math.min(r.height, innerHeight * .62 - r.top)); fill.style.height = p + "px"; titems.forEach(t => t.classList.toggle("reached", t.offsetTop + 32 <= p)) };
    addEventListener("resize", updTL);

    const onScroll = () => {
        const y = scrollY; nav.classList.toggle("scrolled", y > 60);
        if (!RM && y < innerHeight * 1.2) { slides.style.transform = `translate3d(0,${y * .18}px,0)`; slides.style.opacity = Math.max(0, 1 - y / (innerHeight * .9)) } updTL(); tick = false
    };
    addEventListener("scroll", () => { if (!tick) { tick = true; requestAnimationFrame(onScroll) } }, { passive: true }); onScroll();
    const count = el => { const n = +el.dataset.n, t = performance.now(); const f = now => { const p = Math.min(1, (now - t) / 1600), e = 1 - Math.pow(1 - p, 3); el.textContent = Math.round(n * e); p < 1 && requestAnimationFrame(f) }; requestAnimationFrame(f) };


    // staggered reveal; after it finishes the helper classes are removed so hover transitions stay instant
    let batch = 0, timer;
    const io = new IntersectionObserver(es => {
        es.filter(e => e.isIntersecting).forEach(e => {
            const el = e.target; el.style.setProperty("--rd", (batch++ * 0.12) + "s"); el.classList.add("in"); $$("[data-n]", el).forEach(count); io.unobserve(el);
            if (el.classList.contains("rv")) setTimeout(() => { el.classList.remove("rv", "in"); el.style.removeProperty("--rd") }, 1500 + batch * 120)
        });
        clearTimeout(timer); timer = setTimeout(() => batch = 0, 120)
    }, { threshold: .15, rootMargin: "0px 0px -6% 0px" });
    $$(".rv").forEach(el => io.observe(el));


    // project spotlight
    const hov = matchMedia("(hover:hover)").matches && !RM;
    const tilt = (el, max) => {
        el.addEventListener("pointermove", e => { const r = el.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height; el.style.setProperty("--mx", (e.clientX - r.left) + "px"); el.style.setProperty("--my", (e.clientY - r.top) + "px"); if (hov) { el.style.setProperty("--ry", ((x - .5) * max) + "deg"); el.style.setProperty("--rx", (-(y - .5) * max) + "deg") } });
        el.addEventListener("pointerleave", () => { el.style.setProperty("--rx", "0deg"); el.style.setProperty("--ry", "0deg") })
    };
    $$(".proj").forEach(c => tilt(c, 5)); const ring = $(".ring"); if (ring) tilt(ring, 12);


    // project filters (cards fade out, the rest glide to their new spots)
    const cards = $$(".proj"), btns = $$(".fbtn"), empty = $(".empty"); let cur = "all", busy = null;
    const apply = f => {
        cur = f; btns.forEach(b => { const on = b.dataset.f === f; b.classList.toggle("on", on); b.setAttribute("aria-pressed", on) });
        const match = c => f === "all" || c.dataset.cat.split(" ").includes(f), keep = cards.filter(match), drop = cards.filter(c => !match(c) && !c.hidden);
        const stay = keep.filter(c => !c.hidden), before = new Map(stay.map(c => [c, c.getBoundingClientRect()]));
        drop.forEach(c => c.classList.add("out")); clearTimeout(busy);
        busy = setTimeout(() => {
            drop.forEach(c => { c.hidden = true; c.classList.remove("out") });
            keep.forEach(c => { if (c.hidden) { c.hidden = false; c.classList.add("out") } });
            stay.forEach(c => { const b = before.get(c), a = c.getBoundingClientRect(), dx = b.left - a.left, dy = b.top - a.top; if (dx || dy) { c.style.transition = "none"; c.style.transform = `translate(${dx}px,${dy}px)` } });
            empty.hidden = keep.length > 0;
            requestAnimationFrame(() => requestAnimationFrame(() => {
                keep.forEach((c, k) => { c.style.transition = ""; c.style.transform = ""; c.style.transitionDelay = (k * 70) + "ms"; c.classList.remove("out") });
                setTimeout(() => keep.forEach(c => c.style.transitionDelay = ""), 1000)
            }))
        }, drop.length && !RM ? 320 : 0)
    };
    btns.forEach(b => b.onclick = () => { if (b.dataset.f !== cur) apply(b.dataset.f) });


    // contact: open the visitor's email app (or Gmail) addressed to me with everything prefilled
    const form = $("#cf"), val = n => form.elements[n].value.trim();
    const mail = () => { const subject = val("subject") || "Hello Bibek", body = `Hi Bibek,\n\n${val("message")}\n\nName: ${val("name")}\nEmail: ${val("email")}`; return { subject, body } };
    form.onsubmit = e => { e.preventDefault(); const m = mail(); location.href = `mailto:${EMAIL}?subject=${encodeURIComponent(m.subject)}&body=${encodeURIComponent(m.body)}` };
    $("#gm").onclick = () => { if (!form.reportValidity()) return; const m = mail(); open(`https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(EMAIL)}&su=${encodeURIComponent(m.subject)}&body=${encodeURIComponent(m.body)}`, "_blank", "noopener") };
})();
