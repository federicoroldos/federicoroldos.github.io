import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { DrawSVGPlugin } from 'gsap/DrawSVGPlugin';
import { SplitText } from 'gsap/SplitText';
import Lenis from 'lenis';

gsap.registerPlugin(ScrollTrigger, DrawSVGPlugin, SplitText);

const root = document.documentElement;
const $ = <T extends Element = HTMLElement>(sel: string, ctx: ParentNode = document) => ctx.querySelector<T>(sel as string) as T | null;
const $$ = <T extends Element = HTMLElement>(sel: string, ctx: ParentNode = document) => Array.from(ctx.querySelectorAll<T>(sel as string)) as T[];

let lenis: Lenis | null = null;
export const getLenis = () => lenis;

const reducedQuery = window.matchMedia('(prefers-reduced-motion: reduce)');

/* ---------------- smooth scroll ---------------- */
function startLenis() {
  if (reducedQuery.matches || lenis) return;
  lenis = new Lenis({ autoRaf: false, lerp: 0.11, wheelMultiplier: 1 });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add(raf);
  gsap.ticker.lagSmoothing(0);
}
function raf(time: number) {
  lenis?.raf(time * 1000);
}
function stopLenis() {
  gsap.ticker.remove(raf);
  lenis?.destroy();
  lenis = null;
}

/* ---------------- intro ---------------- */
function intro() {
  const letters = $$('.hero-name .ch');
  const fades = $$('.hero-fade');
  if (root.classList.contains('intro-done') || reducedQuery.matches || !letters.length) {
    root.classList.add('intro-done');
    return;
  }
  const tl = gsap.timeline({
    defaults: { ease: 'expo.out' },
    onComplete: () => {
      root.classList.add('intro-done');
      gsap.set([...letters, ...fades], { clearProps: 'opacity,transform' });
    },
  });
  root.classList.add('intro-done'); // CSS hide rule off; GSAP now owns the initial state
  tl.fromTo(letters, { '--w': 50, yPercent: 40, opacity: 0 }, { '--w': 62, yPercent: 0, opacity: 1, duration: 0.85, stagger: 0.04 })
    .fromTo(fades, { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: 0.6, stagger: 0.07 }, 0.45);
  // skippable: any key or pointer press finishes it
  const skip = () => tl.progress(1);
  window.addEventListener('keydown', skip, { once: true });
  window.addEventListener('pointerdown', skip, { once: true });
}

/* ---------------- pointer wave on the hero name ---------------- */
function heroWave() {
  const hero = $('.hero');
  const letters = $$('.hero-name .ch');
  if (!hero || !letters.length) return () => {};
  const setters = letters.map((el) => gsap.quickTo(el, '--w', { duration: 0.5, ease: 'power3.out' }));
  let rects: DOMRect[] = [];
  const measure = () => (rects = letters.map((l) => l.getBoundingClientRect()));
  const move = (e: PointerEvent) => {
    if (!rects.length) measure();
    const R = hero.clientWidth * 0.26;
    rects.forEach((r, i) => {
      const dx = e.clientX - (r.left + r.width / 2);
      const dy = (e.clientY - (r.top + r.height / 2)) * 1.3;
      let k = Math.max(0, 1 - Math.hypot(dx, dy) / R);
      k = k * k;
      setters[i](62 + 72 * k);
    });
  };
  const leave = () => setters.forEach((s) => s(62));
  const reset = () => (rects = []);
  hero.addEventListener('pointerenter', measure);
  hero.addEventListener('pointermove', move);
  hero.addEventListener('pointerleave', leave);
  window.addEventListener('scroll', reset, { passive: true });
  window.addEventListener('resize', reset);
  return () => {
    hero.removeEventListener('pointerenter', measure);
    hero.removeEventListener('pointermove', move);
    hero.removeEventListener('pointerleave', leave);
    window.removeEventListener('scroll', reset);
    window.removeEventListener('resize', reset);
    leave();
  };
}

/* ---------------- shared scroll effects ---------------- */
function sectionTitles() {
  $$('[data-widen]').forEach((el) => {
    gsap.fromTo(
      el,
      { '--w': 58 },
      { '--w': 150, ease: 'none', scrollTrigger: { trigger: el, start: 'top 92%', end: 'top 35%', scrub: 0.6 } },
    );
  });
}

function workRows() {
  $$('[data-job]').forEach((job) => {
    ScrollTrigger.create({ trigger: job, start: 'top 58%', end: 'bottom 42%', toggleClass: 'lit' });
  });
  $$('[data-now]').forEach((el) => {
    gsap.from(el, { xPercent: -60, opacity: 0, duration: 0.7, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 88%' } });
  });
}

function tickers() {
  const rows = $$('[data-ticker]');
  const loops = rows.map((row) => {
    const track = $('.mq-track', row)!;
    const dir = Number(row.dataset.ticker) || -1;
    gsap.set(track, { xPercent: dir < 0 ? 0 : -50 });
    return gsap.to(track, { xPercent: dir < 0 ? -50 : 0, duration: 42, ease: 'none', repeat: -1 });
  });
  const skewTargets = rows.map((r) => $('.mq-track', r)!);
  const skewTo = skewTargets.map((t) => gsap.quickTo(t, 'skewX', { duration: 0.5, ease: 'power3.out' }));
  let idle: gsap.core.Tween | null = null;
  ScrollTrigger.create({
    trigger: '#skills',
    start: 'top bottom',
    end: 'bottom top',
    onUpdate(self) {
      const v = self.getVelocity();
      const speed = 1 + Math.min(Math.abs(v) / 250, 7);
      loops.forEach((l) => gsap.to(l, { timeScale: speed * (v < 0 ? -1 : 1), duration: 0.25, overwrite: true }));
      const skew = gsap.utils.clamp(-10, 10, v / -220);
      skewTo.forEach((s) => s(skew));
      idle?.kill();
      idle = gsap.delayedCall(0.18, () => {
        loops.forEach((l) => gsap.to(l, { timeScale: 1, duration: 1.1, ease: 'power2.out', overwrite: true }));
        skewTo.forEach((s) => s(0));
      });
    },
  });
  return () => loops.forEach((l) => l.kill());
}

function clipReveals() {
  $$('[data-reveal-clip]').forEach((sec) => {
    gsap.fromTo(
      sec,
      { clipPath: 'inset(7% 3.5% 0% 3.5%)' },
      { clipPath: 'inset(0% 0% 0% 0%)', ease: 'none', scrollTrigger: { trigger: sec, start: 'top bottom', end: 'top 25%', scrub: 0.4 } },
    );
  });
}

function counters() {
  $$('[data-count]').forEach((el) => {
    const target = Number(el.dataset.count);
    if (!target) return;
    const prefix = el.dataset.prefix ?? '';
    const suffix = el.dataset.suffix ?? '';
    const final = el.textContent;
    const obj = { v: 0 };
    gsap.to(obj, {
      v: target,
      duration: 1.6,
      ease: 'power3.out',
      scrollTrigger: { trigger: el, start: 'top 88%', once: true },
      onUpdate: () => (el.textContent = `${prefix}${Math.round(obj.v)}${suffix}`),
      onComplete: () => (el.textContent = final),
    });
  });
}

function drawings() {
  $$('[data-asur], [data-clarifi]').forEach((svg) => {
    const wires = $$('.wire', svg);
    if (!wires.length) return;
    gsap.from(wires, {
      drawSVG: '0%',
      duration: 1.1,
      ease: 'power2.inOut',
      stagger: 0.05,
      scrollTrigger: { trigger: svg, start: 'top 80%', once: true },
    });
  });
}

function bioLines() {
  const bio = $('[data-split]');
  if (!bio) return;
  SplitText.create(bio, {
    type: 'lines',
    mask: 'lines',
    // lines only, words stay intact, so screen readers can read the split markup as is
    aria: 'none',
    autoSplit: true,
    onSplit(self) {
      return gsap.from(self.lines, {
        yPercent: 105,
        duration: 0.9,
        ease: 'expo.out',
        stagger: 0.07,
        scrollTrigger: { trigger: bio, start: 'top 82%', once: true },
      });
    },
  });
}

/* ---------------- Tandem: pinned stage (desktop) ---------------- */
function tandemPinned() {
  const sec = $('[data-tandem]');
  const stage = $('[data-tandem-stage]');
  if (!sec || !stage) return () => {};
  const screens = $$('.phone', sec);
  const watches = $$('.watch', sec);
  const steps = $$('.step', sec);
  const word = $('[data-tandem-word]', sec);
  sec.classList.add('is-pinned');

  gsap.set(screens, { autoAlpha: 0 });
  gsap.set(screens[0], { autoAlpha: 1 });
  gsap.set(watches, { autoAlpha: 0 });

  const screenStep = screens.map((s) => Number(s.dataset.step));
  const watchStart = screens.length + 0.6;
  const setStep = (time: number) => {
    let idx = 0;
    if (time >= watchStart) idx = steps.length - 1;
    else idx = screenStep[Math.max(0, Math.min(screens.length - 1, Math.floor(time - 0.4)))] ?? 0;
    steps.forEach((s, i) => s.classList.toggle('is-active', i === idx));
  };

  const tl = gsap.timeline({
    defaults: { ease: 'none' },
    scrollTrigger: {
      trigger: stage,
      start: 'top top',
      end: () => `+=${(screens.length + 3) * window.innerHeight * 0.55}`,
      pin: true,
      scrub: 0.6,
      anticipatePin: 1,
      invalidateOnRefresh: true,
    },
    // driven by the (smoothed) timeline, so the highlighted step always matches the visible screen
    onUpdate: () => setStep(tl.time()),
  });
  tl.fromTo(word, { '--w': 150 }, { '--w': 56, duration: 1.2 }, 0)
    .fromTo(screens[0], { yPercent: 18 }, { yPercent: 0, duration: 1, ease: 'power2.out' }, 0);
  screens.forEach((s, i) => {
    if (i === 0) return;
    const at = i + 0.4;
    tl.to(screens[i - 1], { autoAlpha: 0, duration: 0.25 }, at).fromTo(s, { autoAlpha: 0, yPercent: 4 }, { autoAlpha: 1, yPercent: 0, duration: 0.3 }, at);
  });
  tl.fromTo(watches[0], { autoAlpha: 0, xPercent: -50, yPercent: 30 }, { autoAlpha: 1, xPercent: 0, yPercent: 0, duration: 0.7, ease: 'power2.out' }, watchStart)
    .to(watches[0], { autoAlpha: 0, duration: 0.25 }, watchStart + 1.1)
    .fromTo(watches[1], { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.25 }, watchStart + 1.1)
    .to({}, { duration: 0.6 });
  setStep(0);

  return () => {
    sec.classList.remove('is-pinned');
    steps.forEach((s) => s.classList.remove('is-active'));
    gsap.set([...screens, ...watches, word], { clearProps: 'all' });
  };
}

/* ---------------- Projects: horizontal track (desktop) ---------------- */
function projectsHorizontal() {
  const sec = $('[data-projects]');
  const pin = $('[data-projects-pin]');
  const track = $('[data-projects-track]');
  if (!sec || !pin || !track) return () => {};
  sec.classList.add('is-horizontal');
  const dist = () => Math.max(0, track.scrollWidth - window.innerWidth + 32);
  const tween = gsap.to(track, {
    x: () => -dist(),
    ease: 'none',
    scrollTrigger: {
      trigger: pin,
      start: 'top top',
      end: () => `+=${dist()}`,
      pin: true,
      scrub: 0.5,
      anticipatePin: 1,
      invalidateOnRefresh: true,
    },
  });
  $$('[data-panel]', track).forEach((panel) => {
    ScrollTrigger.create({ trigger: panel, containerAnimation: tween, start: 'left 62%', end: 'right 38%', toggleClass: 'lit' });
  });
  // keyboard: when focus lands in a panel that is translated off screen, scroll the page so it slides in
  const onFocus = (e: FocusEvent) => {
    const panel = (e.target as Element).closest<HTMLElement>('[data-panel]');
    const st = tween.scrollTrigger;
    if (!panel || !st) return;
    const progress = gsap.utils.clamp(0, 1, (panel.offsetLeft - 32) / dist());
    const y = st.start + progress * (st.end - st.start);
    if (lenis) lenis.scrollTo(y, { immediate: true });
    else window.scrollTo(0, y);
  };
  track.addEventListener('focusin', onFocus);
  return () => {
    track.removeEventListener('focusin', onFocus);
    sec.classList.remove('is-horizontal');
    gsap.set(track, { clearProps: 'transform' });
  };
}

/* ---------------- magnetic buttons + cursor (fine pointers) ---------------- */
function magnetic() {
  const cleanups: (() => void)[] = [];
  $$('.magnetic').forEach((el) => {
    const xTo = gsap.quickTo(el, 'x', { duration: 0.5, ease: 'power3.out' });
    const yTo = gsap.quickTo(el, 'y', { duration: 0.5, ease: 'power3.out' });
    const move = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      xTo((e.clientX - (r.left + r.width / 2)) * 0.28);
      yTo((e.clientY - (r.top + r.height / 2)) * 0.36);
    };
    const leave = () => {
      xTo(0);
      yTo(0);
    };
    el.addEventListener('pointermove', move);
    el.addEventListener('pointerleave', leave);
    cleanups.push(() => {
      el.removeEventListener('pointermove', move);
      el.removeEventListener('pointerleave', leave);
      gsap.set(el, { clearProps: 'transform' });
    });
  });
  return () => cleanups.forEach((c) => c());
}

function cursor() {
  const dot = document.createElement('div');
  dot.className = 'cursor';
  dot.setAttribute('aria-hidden', 'true');
  document.body.appendChild(dot);
  gsap.set(dot, { autoAlpha: 0 });
  const xTo = gsap.quickTo(dot, 'x', { duration: 0.22, ease: 'power3.out' });
  const yTo = gsap.quickTo(dot, 'y', { duration: 0.22, ease: 'power3.out' });
  const move = (e: PointerEvent) => {
    gsap.set(dot, { autoAlpha: 1 });
    xTo(e.clientX);
    yTo(e.clientY);
    const t = e.target as Element | null;
    dot.classList.toggle('is-hover', !!t?.closest('a, button, summary, input, textarea, [data-panel]'));
  };
  const out = () => gsap.set(dot, { autoAlpha: 0 });
  window.addEventListener('pointermove', move, { passive: true });
  document.addEventListener('pointerleave', out);
  return () => {
    window.removeEventListener('pointermove', move);
    document.removeEventListener('pointerleave', out);
    dot.remove();
  };
}

/* ---------------- boot ---------------- */
export function initMotion() {
  const mm = gsap.matchMedia();

  mm.add('(prefers-reduced-motion: no-preference)', () => {
    startLenis();
    intro();
    sectionTitles();
    workRows();
    const stopTickers = tickers();
    counters();
    drawings();
    bioLines();
    return () => {
      stopTickers();
      stopLenis();
    };
  });

  mm.add('(prefers-reduced-motion: reduce)', () => {
    root.classList.add('intro-done');
    // static: highlight every role title so nothing depends on motion
    $$('[data-job]').forEach((j) => j.classList.add('lit'));
  });

  mm.add('(prefers-reduced-motion: no-preference) and (min-width: 1024px)', () => {
    clipReveals();
  });

  mm.add('(prefers-reduced-motion: no-preference) and (min-width: 1024px) and (min-height: 680px)', () => tandemPinned());
  mm.add('(prefers-reduced-motion: no-preference) and (min-width: 1200px) and (min-height: 860px)', () => projectsHorizontal());

  mm.add('(prefers-reduced-motion: no-preference) and (hover: hover) and (pointer: fine)', () => {
    const a = heroWave();
    const b = magnetic();
    const c = cursor();
    return () => {
      a();
      b();
      c();
    };
  });

  // refresh after fonts settle (variable widths change layout)
  document.fonts?.ready.then(() => ScrollTrigger.refresh());

  // clean up on navigation away (and bfcache)
  window.addEventListener('pagehide', (e) => {
    if (!e.persisted) mm.revert();
  });
}
