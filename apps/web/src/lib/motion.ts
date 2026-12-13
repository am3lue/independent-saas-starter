/**
 * TASTE-SKILL MOTION LAYER - React Integration
 * Ported from assets/motion/motion.js for React/Next.js
 * Handles: hero entrance, nav menus, tabs indicator, number counters, card loops, switches
 */

// ============================================================================
// Type Extensions
// ============================================================================

declare global {
  interface HTMLElement {
    __mCount?: {
      arm: () => boolean;
      show: () => void;
      hit: () => void;
    };
    __mLoop?: boolean;
    __momentP?: Promise<any>;
    __moment?: any;
    __ui?: { pause?: () => void; resume?: () => void };
  }
  interface Window {
    __tpGl?: number;
    __tpGlMax?: number;
    __refreshMotion?: () => void;
    __momentsManual?: boolean;
  }
  interface CharacterData {
    splitText(offset: number): CharacterData;
  }
  interface EventTarget {
    closest(selectors: string): Element | null;
  }
}

// ============================================================================
// Utilities
// ============================================================================

const reducedQ = typeof window !== 'undefined' ? window.matchMedia('(prefers-reduced-motion: reduce)') : { matches: false };
const reduced = () => reducedQ.matches;
const isHeadless = () => typeof navigator !== 'undefined' && /HeadlessChrome/.test(navigator.userAgent);

let liveContexts = 0;
const MAX_LIVE_CONTEXTS = 4;

export function acquireContext(): boolean {
  if (liveContexts >= MAX_LIVE_CONTEXTS) return false;
  liveContexts++;
  return true;
}

export function releaseContext(): void {
  liveContexts = Math.max(0, liveContexts - 1);
}

// ============================================================================
// Number Counter (data-m-count)
// ============================================================================

const NUM_REGEX = /\d+(?:[.,\u00A0\u202F]\d+)*/;

function parseNumber(text: string): { index: number; raw: string; value: number; dec: string; group: string; decimals: number } | null {
  const m = text.match(NUM_REGEX);
  if (!m) return null;
  const raw = m[0];
  const seps = raw.match(/[^\d]/g) || [];
  let dec = '', group = '', decimals = 0;
  const lastSep = raw.search(/[^\d](?=\d+$)/);
  if (lastSep >= 0) {
    const tail = raw.length - lastSep - 1;
    if (tail === 3 && !(seps.length === 1 && raw[lastSep] === '.' && /^0/.test(raw))) group = raw[lastSep];
    else { dec = raw[lastSep]; decimals = tail; group = seps.length > 1 ? seps[0] : ''; }
  }
  const intPart = dec ? raw.slice(0, lastSep) : raw;
  const value = parseFloat(intPart.replace(/[^\d]/g, '') + (dec ? '.' + raw.slice(lastSep + 1) : ''));
  return { index: m.index, raw, value, dec, group, decimals };
}

function formatNumber(v: number, p: ReturnType<typeof parseNumber>): string {
  let [i, d] = v.toFixed(p.decimals).split('.');
  if (p.group) i = i.replace(/\B(?=(\d{3})+(?!\d))/g, p.group);
  return d ? i + p.dec + d : i;
}

async function fontsReady(timeout = 3000): Promise<void> {
  if (typeof document === 'undefined' || !document.fonts) return;
  await Promise.race([document.fonts.ready, new Promise(r => setTimeout(r, timeout))]);
}

// ============================================================================
// Hero Entrance
// ============================================================================

const ENTER_MEDIA_SELECTORS = '[data-enter-media], .hero__bg, .hero__media, .hero__stage, .hero__art, .hero__window, .hero-visual, .ly-collage';
const ENTER_TEXT_SELECTOR = 'h1 ~ *, :has(> h1) ~ *, :has(~ h1)';
const ENTER_LEAF_SELECTOR = 'p, dl, ul, ol, a, button, img, picture, video, figure, blockquote, h2, h3, .pill, .btn';

function maskWords(h1: HTMLHeadingElement): { lines: HTMLElement[][]; restore: () => void } | null {
  if (h1.matches('[data-ly-letters], [data-enter-whole]') || h1.querySelector('.ly-word, .ly-pic, .ly-mark, svg, img')) {
    return null;
  }
  const own = document.createDocumentFragment();
  own.append(...h1.childNodes);
  const copy = own.cloneNode(true);
  const words: HTMLElement[] = [];
  const walk = (node: Node) => {
    [...node.childNodes].forEach(n => {
      if (n.nodeType === 1) return walk(n);
      if (n.nodeType !== 3) return;
      const frag = document.createDocumentFragment();
      n.textContent?.split(/(\s+)/).forEach(part => {
        if (!part) return;
        if (/^\s+$/.test(part)) { frag.append(part); return; }
        const w = document.createElement('span'), i = document.createElement('span');
        w.className = 'm-w'; i.className = 'm-w__in'; i.textContent = part;
        w.append(i); frag.append(w); words.push(w);
      });
      n.replaceWith(frag);
    });
  };
  walk(copy);
  if (!h1.hasAttribute('aria-label')) {
    h1.setAttribute('aria-label', own.textContent?.replace(/\s+/g, ' ').trim() || '');
  }
  h1.append(copy);
  h1.querySelectorAll('.m-w').forEach(w => w.setAttribute('aria-hidden', 'true'));
  const lines: HTMLElement[][] = [];
  let top: number | null = null;
  words.forEach(w => {
    const t = w.getBoundingClientRect().top;
    if (top === null || Math.abs(t - top) > 3) { lines.push([]); top = t; }
    lines[lines.length - 1].push(w.firstChild as HTMLElement);
  });
  return {
    lines,
    restore() { h1.replaceChildren(own); if (!h1.hasAttribute('aria-label')) h1.removeAttribute('aria-label'); }
  };
}

function enterSteps(hero: HTMLElement, h1: HTMLHeadingElement, media: HTMLElement[]): HTMLElement[] {
  const out: HTMLElement[] = [];
  const take = (el: HTMLElement) => {
    if (el === h1 || el.contains(h1) || out.includes(el) || el.matches('img, picture, video, canvas, .frame__img')) return;
    if (media.includes(el) || media.some(m => el.contains(m))) return;
    if (el.matches('.btn-row')) { [...el.children].forEach(take); return; }
    const own = [...el.childNodes].some(n => n.nodeType === 3 && n.textContent?.trim());
    if (own || !el.children.length || el.matches(ENTER_LEAF_SELECTOR)) out.push(el);
    else [...el.children].forEach(take);
  };
  hero.querySelectorAll<HTMLElement>(ENTER_TEXT_SELECTOR).forEach(take);
  return out.filter(el => !el.closest('[aria-hidden="true"]') && !out.some(o => o !== el && o.contains(el)))
    .sort((a, b) => (a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1));
}

export function runHeroEntrance(): void {
  if (typeof document === 'undefined') return;
  const hero = document.querySelector<HTMLElement>('.hero[data-enter]:not([data-enter="off"])');
  if (!hero || hero.classList.contains('is-entered') || hero.classList.contains('is-entering')) return;

  const done = (still = false) => { if (still) hero.classList.add('is-still'); hero.classList.add('is-entered'); };
  const late = () => setTimeout(done, 1150);

  const html = document.documentElement;
  if (!html.classList.contains('m-enter') || reduced() || isHeadless() || hero.getBoundingClientRect().bottom < 0) return done(true);
  if (html.classList.contains('m-enter-done')) return late();

  const h1 = hero.querySelector<HTMLHeadingElement>('h1');
  if (!h1) return done(true);

  const media = [...hero.querySelectorAll<HTMLElement>(ENTER_MEDIA_SELECTORS)]
    .filter((m, i, all) => !all.some(o => o !== m && o.contains(m)));
  const steps = enterSteps(hero, h1, media);
  const EASE = 'cubic-bezier(0.22, 1, 0.36, 1)';
  const anims: Animation[] = [];
  let masks: { lines: HTMLElement[][]; restore: () => void } | null = null;
  let over = false;

  const finish = () => {
    if (over) return;
    over = true;
    anims.forEach(a => { try { a.cancel(); } catch { /* gone */ } });
    masks?.restore();
    hero.classList.remove('is-entering');
    done();
  };

  // Wait for fonts, max 250ms
  Promise.race([
    fontsReady(250),
    new Promise(r => setTimeout(r, 250))
  ]).then(() => {
    if (html.classList.contains('m-enter-done') && !hero.classList.contains('is-entering')) { over = true; return late(); }
    masks = maskWords(h1);
    hero.classList.add('is-entering');
    const lines = masks ? masks.lines : [[h1]];
    const lineStep = Math.min(80, 240 / Math.max(1, lines.length - 1));

    lines.forEach((ws, k) => ws.forEach(w => anims.push(w.animate(
      masks
        ? [{ transform: 'translateY(calc(100% + 0.2em))' }, { transform: 'none' }]
        : [{ transform: 'translateY(0.35em)', opacity: 0 }, { transform: 'none', opacity: 1 }],
      { duration: 700, delay: 80 + k * lineStep, easing: EASE, fill: 'both' }
    ))));

    const after = 80 + (lines.length - 1) * lineStep + 220;
    let k = 0;
    steps.forEach(el => {
      const above = !!(el.compareDocumentPosition(h1) & Node.DOCUMENT_POSITION_FOLLOWING);
      const t: KeyframeAnimationOptions = { duration: 520, delay: above ? 40 : after + Math.min(k++, 6) * 60, easing: EASE, fill: 'both' };
      anims.push(el.animate([{ opacity: 0 }, { opacity: 1 }], t));
      anims.push(el.animate([{ transform: 'translateY(12px)' }, { transform: 'none' }], { ...t, composite: 'add' }));
    });

    anims.push({ finished: new Promise(r => setTimeout(r, 1150)), cancel() {} } as Animation);
    Promise.all(anims.map(a => a.finished)).then(finish, finish);
  }).catch(finish);

  setTimeout(finish, 2400);
}

// ============================================================================
// Nav Menu Open State (for mega menus)
// ============================================================================

export function initNavMenus(): () => void {
  if (typeof document === 'undefined') return () => {};
  const bar = document.querySelector<HTMLElement>('.nav');
  if (!bar?.dataset.mNav) return () => {};
  bar.dataset.mNav = '1';

  let timer: ReturnType<typeof setTimeout> | null = null;
  const handlePointerEnter = (item: HTMLElement) => {
    if (timer) clearTimeout(timer);
    const hasMenu = !!item.querySelector('.nav__menu');
    if (hasMenu) timer = setTimeout(() => bar?.classList.add('m-menu-open'), 150);
    else bar?.classList.remove('m-menu-open');
  };
  const handlePointerLeave = () => {
    if (timer) clearTimeout(timer);
    bar?.classList.remove('m-menu-open');
  };

  bar?.querySelectorAll<HTMLElement>('.nav__item').forEach(item => {
    item.addEventListener('pointerenter', () => handlePointerEnter(item));
  });
  bar?.addEventListener('pointerleave', handlePointerLeave);

  return () => {
    bar?.querySelectorAll<HTMLElement>('.nav__item').forEach(item => {
      item.removeEventListener('pointerenter', () => handlePointerEnter(item));
    });
    bar?.removeEventListener('pointerleave', handlePointerLeave);
    if (timer) clearTimeout(timer);
  };
}

// ============================================================================
// Tabs Indicator
// ============================================================================

export function initTabsIndicator(): () => void {
  if (typeof document === 'undefined') return () => {};
  const lists = document.querySelectorAll<HTMLElement>('.tabs[role="tablist"], [role="tablist"].m-tabs');
  const observers: MutationObserver[] = [];
  const resizeObservers: ResizeObserver[] = [];

  lists.forEach(list => {
    if (!list.querySelector('[role="tab"]') || list.querySelector(':scope > .m-tab-ind')) return;
    const ind = document.createElement('span');
    ind.className = 'm-tab-ind';
    ind.setAttribute('aria-hidden', 'true');
    list.prepend(ind);
    list.classList.add('m-has-ind');

    let instant = true;
    let at: { x: number; y: number; w: number; h: number } | null = null;

    const place = () => {
      const sel = list.querySelector<HTMLElement>('[role="tab"][aria-selected="true"]');
      if (!sel) { ind.style.opacity = '0'; return; }
      ind.style.opacity = '';
      const to = { x: sel.offsetLeft, y: sel.offsetTop, w: sel.offsetWidth, h: sel.offsetHeight };
      if (instant || reduced() || !at || !to.w || !to.h) {
        ind.classList.add('is-jump');
        setStyle(ind, to);
        ind.getBoundingClientRect();
        ind.classList.remove('is-jump');
      } else {
        ind.classList.add('is-jump');
        setStyle(ind, { ...to, x: at.x, y: at.y }, at.w / to.w, at.h / to.h);
        ind.getBoundingClientRect();
        ind.classList.remove('is-jump');
        setStyle(ind, to);
      }
      at = to;
      instant = false;
    };

    place();
    const mo = new MutationObserver(place);
    mo.observe(list, { subtree: true, attributes: true, attributeFilter: ['aria-selected'] });
    observers.push(mo);
    const ro = new ResizeObserver(() => { instant = true; place(); });
    ro.observe(list);
    resizeObservers.push(ro);
    document.fonts?.ready.then(() => { instant = true; place(); });
  });

  return () => {
    observers.forEach(o => o.disconnect());
    resizeObservers.forEach(o => o.disconnect());
  };
}

function setStyle(el: HTMLElement, b: { x: number; y: number; w: number; h: number }, sx = 1, sy = 1): void {
  el.style.setProperty('--x', `${b.x}px`);
  el.style.setProperty('--y', `${b.y}px`);
  el.style.setProperty('--w', `${b.w}px`);
  el.style.setProperty('--h', `${b.h}px`);
  el.style.setProperty('--sx', String(sx));
  el.style.setProperty('--sy', String(sy));
}

// ============================================================================
// Number Counters
// ============================================================================

export function initNumberCounters(): () => void {
  if (typeof document === 'undefined') return () => {};
  const els = [...document.querySelectorAll<HTMLElement>('[data-m-count]')].filter(el => !el.__mCount);
  if (!els.length || reduced() || isHeadless()) return () => {};

  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) (e.target as HTMLElement).__mCount?.hit(); }), { threshold: 0.6 });
  const ro = new ResizeObserver(es => es.forEach(e => (e.target as HTMLElement).__mCount?.arm()));

  els.forEach(el => {
    const walk = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    let node: Node | null = null, p: ReturnType<typeof parseNumber> | null = null;
    while ((node = walk.nextNode()) && !(p = parseNumber(node.textContent || ''))) { /* next */ }
    if (!node || !p) return;

    const after = (node as CharacterData).splitText(p.index);
    (after as CharacterData).splitText(p.raw.length);
    const span = document.createElement('span');
    span.className = 'm-count__n';
    span.style.display = 'inline-block';
    span.style.textAlign = 'right';
    span.textContent = p.raw;
    after.replaceWith(span);

    const ms = +(el.dataset.mCount || '1200');
    let state: 'wait' | 'armed' | 'run' | 'done' = 'wait';
    let timer: ReturnType<typeof setTimeout> | null = null;

    const stop = () => { if (timer) clearTimeout(timer); io.unobserve(el); ro.unobserve(el); };

    const onScreen = () => {
      const r = span.getBoundingClientRect();
      return r.width > 0 && r.bottom > 0 && r.top < innerHeight && r.right > 0 && r.left < innerWidth && document.visibilityState === 'visible';
    };

    const watch = () => {
      if (timer) clearTimeout(timer);
      timer = setTimeout(() => {
        if (state !== 'armed') return;
        if (onScreen()) { state = 'done'; stop(); span.textContent = p.raw; } else watch();
      }, 6000);
    };

    const ctl = {
      arm() {
        if (state === 'run' || state === 'done') return false;
        span.textContent = p.raw;
        span.style.minWidth = '';
        const w = span.getBoundingClientRect().width;
        if (!w) { state = 'wait'; if (timer) clearTimeout(timer); return false; }
        span.style.minWidth = `${w}px`;
        span.textContent = formatNumber(0, p);
        if (state !== 'armed') { state = 'armed'; watch(); }
        return true;
      },
      show() { if (state === 'done') return; state = 'done'; stop(); span.textContent = p.raw; },
      hit() {
        if (state === 'run' || state === 'done' || !ctl.arm()) return;
        state = 'run';
        stop();
        const t0 = performance.now();
        const step = (now: number) => {
          const k = Math.min(1, (now - t0) / ms);
          span.textContent = k < 1 ? formatNumber(p.value * (1 - Math.pow(1 - k, 4)), p) : p.raw;
          if (k < 1) requestAnimationFrame(step); else state = 'done';
        };
        requestAnimationFrame(step);
      },
    };
    el.__mCount = ctl;
  });

  fontsReady().then(() => els.forEach(el => { el.__mCount?.arm(); ro.observe(el); io.observe(el); }));

  const beforePrint = () => els.forEach(el => el.__mCount?.show());
  window.addEventListener('beforeprint', beforePrint);

  return () => {
    io.disconnect();
    ro.disconnect();
    window.removeEventListener('beforeprint', beforePrint);
  };
}

// ============================================================================
// Card Loops (data-m-loop)
// ============================================================================

const ICON_PAUSE = '<svg viewBox="0 0 16 16" aria-hidden="true"><rect x="4.25" y="3.25" width="2.75" height="9.5" rx="0.9"/><rect x="9" y="3.25" width="2.75" height="9.5" rx="0.9"/></svg>';
const ICON_PLAY = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M5.25 3.7v8.6c0 .62.68 1 1.2.66l6.5-4.3c.47-.31.47-1 0-1.32l-6.5-4.3c-.52-.34-1.2.04-1.2.66Z"/></svg>';

function boxOf(el: HTMLElement): HTMLElement {
  return el.closest('[data-ui-pause-host], .panel__screen, .panel, .frame') || el;
}
function hostOf(el: HTMLElement): HTMLElement {
  return el.closest('.card, .tile, .menu-card, a') || boxOf(el);
}

function restartLoop(loop: HTMLElement): void {
  if (reduced() || loop.classList.contains('is-m-paused')) return;
  const anims = loop.getAnimations({ subtree: true }).filter(a => typeof CSSAnimation === 'function' && a instanceof CSSAnimation);
  if (!anims.length) return;
  const dur = (a: Animation) => Number(a.effect?.getComputedTiming().duration) || 0;
  const main = anims.reduce((m, a) => (dur(a) > dur(m) ? a : m));
  const d = dur(main), t = Number(main.currentTime) || 0;
  if (!d || (t % d) / d > 0.25) anims.forEach(a => { a.currentTime = 0; });
}

function setPaused(box: HTMLElement, paused: boolean): void {
  box.querySelectorAll('[data-m-loop]').forEach(l => l.classList.toggle('is-m-paused', paused));
  if (box.matches('[data-m-loop]')) box.classList.toggle('is-m-paused', paused);
}

function pauseButton(loop: HTMLElement): void {
  const box = boxOf(loop);
  if (box.querySelector(':scope > .loop-pause')) return;
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'loop-pause m-own';
  const show = (paused: boolean) => {
    btn.innerHTML = paused ? ICON_PLAY : ICON_PAUSE;
    btn.setAttribute('aria-label', `${paused ? 'Play' : 'Pause'} animation`);
    btn.title = btn.getAttribute('aria-label') || '';
    btn.classList.toggle('is-paused', paused);
  };
  show(false);
  if (getComputedStyle(box).position === 'static') box.style.position = 'relative';
  box.append(btn);
  (btn as any).__show = show;
}

export function initCardLoops(): () => void {
  if (typeof document === 'undefined') return () => {};
  const els = [...document.querySelectorAll<HTMLElement>('[data-m-loop]')].filter(el => !el.__mLoop);
  if (!els.length) return () => {};
  if (reduced() || window.matchMedia('(max-width: 639px)').matches) return () => {};

  const io = new IntersectionObserver(es => es.forEach(e => e.target.classList.toggle('is-m-off', !e.isIntersecting)), { rootMargin: '48px' });

  els.forEach(el => {
    el.__mLoop = true;
    io.observe(el);
    pauseButton(el);
    hostOf(el).addEventListener('pointerenter', e => { if (e.pointerType !== 'touch') restartLoop(el); });
    hostOf(el).addEventListener('focusin', e => { if (!e.target?.closest('.loop-pause')) restartLoop(el); });
  });

  // Global pause button handler
  const handleClick = (e: MouseEvent) => {
    const btn = e.target as HTMLElement;
    const pauseBtn = btn.closest('.loop-pause');
    if (!pauseBtn) return;
    const box = pauseBtn.parentElement;
    if (!box) return;
    if (pauseBtn.classList.contains('m-own')) {
      const paused = !pauseBtn.classList.contains('is-paused');
      (pauseBtn as any).__show?.(paused);
      setPaused(box, paused);
      box.querySelectorAll('[data-ui]').forEach(r => { try { paused ? (r as any).__ui?.pause() : (r as any).__ui?.resume(); } catch { /* none */ } });
    } else setPaused(box, pauseBtn.classList.contains('is-paused'));
  };
  document.addEventListener('click', handleClick);

  return () => {
    io.disconnect();
    document.removeEventListener('click', handleClick);
  };
}

// ============================================================================
// Switches (m-switch)
// ============================================================================

export function initSwitches(): () => void {
  if (typeof document === 'undefined') return () => {};
  const handleClick = (e: MouseEvent) => {
    const sw = (e.target as HTMLElement).closest('.m-switch');
    if (!sw || e.defaultPrevented) return;
    sw.setAttribute('aria-checked', String(sw.getAttribute('aria-checked') !== 'true'));
  };
  document.addEventListener('click', handleClick);
  return () => document.removeEventListener('click', handleClick);
}

// ============================================================================
// Main Init
// ============================================================================

export function initMotion(): () => void {
  if (typeof document === 'undefined') return () => {};
  const html = document.documentElement;
  if (html.dataset.motion === 'off') { html.classList.add('m-enter-done'); return () => {}; }
  if (!html.hasAttribute('data-motion')) html.setAttribute('data-motion', '');

  const cleanups: (() => void)[] = [];

  try { runHeroEntrance(); } catch (e) { console.warn('motion: enter', e); document.querySelector('.hero[data-enter]')?.classList.add('is-entered'); }
  try { cleanups.push(initNavMenus()); } catch (e) { console.warn('motion: nav', e); }
  try { cleanups.push(initTabsIndicator()); } catch (e) { console.warn('motion: tabs', e); }
  try { cleanups.push(initNumberCounters()); } catch (e) { console.warn('motion: counts', e); }
  try { cleanups.push(initCardLoops()); } catch (e) { console.warn('motion: loops', e); }
  try { cleanups.push(initSwitches()); } catch (e) { console.warn('motion: switches', e); }

  return () => cleanups.forEach(fn => fn());
}

// Re-run after dynamic content added
export function refreshMotion(): void {
  initMotion();
}

// Auto-init on DOM ready
if (typeof document !== 'undefined') {
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initMotion, { once: true });
  } else {
    initMotion();
  }
}

export default { init: initMotion, refresh: refreshMotion };