import { getLenis } from './motion';

const $ = <T extends HTMLElement = HTMLElement>(sel: string, ctx: ParentNode = document) => ctx.querySelector<T>(sel);
const $$ = <T extends HTMLElement = HTMLElement>(sel: string, ctx: ParentNode = document) => Array.from(ctx.querySelectorAll<T>(sel));
const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Scroll to an in-page target (smoothly via Lenis when active) and move focus there for keyboard users. */
function goTo(id: string, push = true) {
  const target = id === 'top' ? $('#top') : document.getElementById(id);
  if (!target) return;
  const lenis = getLenis();
  const focusTarget = () => {
    const el = id === 'top' ? $('#main') : target;
    if (!el) return;
    if (!el.hasAttribute('tabindex')) el.setAttribute('tabindex', '-1');
    el.focus({ preventScroll: true });
  };
  if (lenis) {
    lenis.scrollTo(id === 'top' ? 0 : target, { offset: 0, onComplete: focusTarget });
  } else {
    target.scrollIntoView({ behavior: reduced() ? 'auto' : 'smooth', block: 'start' });
    focusTarget();
  }
  if (push) history.pushState(null, '', id === 'top' ? location.pathname : `#${id}`);
}

function anchors() {
  document.addEventListener('click', (e) => {
    const a = (e.target as Element | null)?.closest<HTMLAnchorElement>('a[href^="#"]');
    if (!a || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey) return;
    const id = a.getAttribute('href')!.slice(1);
    if (!id) return;
    e.preventDefault();
    closeMenu();
    goTo(id);
  });
}

/* ---------- header: hide on scroll down, show on scroll up ---------- */
function header() {
  const hdr = $('[data-header]');
  if (!hdr) return;
  let last = window.scrollY;
  let ticking = false;
  window.addEventListener(
    'scroll',
    () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        const y = window.scrollY;
        const menuOpen = $('[data-nav]')?.classList.contains('is-open');
        hdr.classList.toggle('is-hidden', !menuOpen && y > last && y > 240);
        last = y;
        ticking = false;
      });
    },
    { passive: true },
  );
}

/* ---------- current section in nav ---------- */
function currentSection() {
  const links = $$<HTMLAnchorElement>('[data-navlink]');
  const map = new Map(links.map((l) => [l.getAttribute('href')!.slice(1), l]));
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((en) => {
        if (!en.isIntersecting) return;
        links.forEach((l) => {
          l.classList.remove('is-current');
          l.removeAttribute('aria-current');
        });
        const link = map.get(en.target.id);
        if (link) {
          link.classList.add('is-current');
          link.setAttribute('aria-current', 'true');
        }
      });
    },
    { rootMargin: '-45% 0px -50% 0px' },
  );
  map.forEach((_, id) => {
    const el = document.getElementById(id);
    if (el) io.observe(el);
  });
}

/* ---------- mobile menu ---------- */
let closeMenu = () => {};
function menu() {
  const btn = $<HTMLButtonElement>('[data-menu-btn]');
  const nav = $('[data-nav]');
  if (!btn || !nav) return;
  const openL = $('[data-open-label]', btn)!;
  const closeL = $('[data-close-label]', btn)!;
  const set = (open: boolean) => {
    nav.classList.toggle('is-open', open);
    btn.setAttribute('aria-expanded', String(open));
    openL.hidden = open;
    closeL.hidden = !open;
    if (open) getLenis()?.stop();
    else getLenis()?.start();
  };
  closeMenu = () => {
    if (nav.classList.contains('is-open')) set(false);
  };
  btn.addEventListener('click', () => {
    const open = !nav.classList.contains('is-open');
    set(open);
    if (open) $<HTMLAnchorElement>('a', nav)?.focus();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && nav.classList.contains('is-open')) {
      set(false);
      btn.focus();
    }
  });
  window.matchMedia('(min-width: 901px)').addEventListener('change', (m) => m.matches && set(false));
}

/* ---------- CV menu (details) ---------- */
function cvMenu() {
  $$<HTMLDetailsElement>('[data-cvmenu]').forEach((det) => {
    document.addEventListener('click', (e) => {
      if (det.open && !det.contains(e.target as Node)) det.open = false;
    });
    det.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && det.open) {
        det.open = false;
        det.querySelector('summary')?.focus();
      }
    });
  });
}

/* ---------- language switch: keep the section, remember the choice ---------- */
function langSwitch() {
  const sections = $$('main section[id]');
  $$<HTMLAnchorElement>('[data-lang-switch]').forEach((a) => {
    const base = a.getAttribute('href')!;
    const update = () => {
      const mid = window.innerHeight * 0.35;
      let current = '';
      for (const s of sections) {
        if (s.getBoundingClientRect().top <= mid) current = s.id;
      }
      a.href = current && current !== 'top' ? `${base}#${current}` : base;
    };
    a.addEventListener('pointerenter', update);
    a.addEventListener('focus', update);
    a.addEventListener('click', () => {
      update();
      try {
        localStorage.setItem('lang', a.dataset.langSwitch!);
        sessionStorage.setItem('lang-redirected', '1');
      } catch {
        /* storage unavailable: the link still works */
      }
    });
  });
}

export function initUi() {
  anchors();
  header();
  currentSection();
  menu();
  cvMenu();
  langSwitch();
  // honour a hash on load (e.g. arriving from the other language)
  if (location.hash.length > 1) {
    const id = decodeURIComponent(location.hash.slice(1));
    requestAnimationFrame(() => setTimeout(() => goTo(id, false), 60));
  }
}
