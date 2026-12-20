import { DestroyRef, Injector } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { LeadService } from '../forms/lead-form/lead.service';
import { formatRuPhone, RU_PHONE_RE } from '../forms/lead-form/phone';

/**
 * Поведение кастомных HTML-блоков оригинала, переписанное из inline-скриптов Tilda.
 * Отличия от оригинала: работа в пределах своего блока (без глобальных id),
 * снятие обработчиков при уходе со страницы, учёт prefers-reduced-motion,
 * отправка форм на собственный API вместо Tilda Forms.
 */
type Behavior = (root: HTMLElement, injector: Injector, onDestroy: (fn: () => void) => void) => void;

const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function observe(targets: Element[], cb: (el: Element, index: number) => void, onDestroy: (fn: () => void) => void, threshold = 0.15): void {
  if (!('IntersectionObserver' in window) || reduced()) { targets.forEach((t, i) => cb(t, i)); return; }
  const io = new IntersectionObserver((entries) => {
    for (const e of entries) {
      if (!e.isIntersecting) continue;
      cb(e.target, targets.indexOf(e.target));
      io.unobserve(e.target);
    }
  }, { threshold, rootMargin: '0px 0px -40px 0px' });
  targets.forEach((t) => io.observe(t));
  onDestroy(() => io.disconnect());
}

function listen(target: EventTarget, type: string, fn: EventListener, onDestroy: (fn: () => void) => void): void {
  target.addEventListener(type, fn);
  onDestroy(() => target.removeEventListener(type, fn));
}

const behaviors: Record<string, Behavior> = {
  none: () => undefined,

  /** «Что внутри» (домики): пункты появляются по очереди. */
  staggerItems(root, _i, onDestroy) {
    const items = Array.from(root.querySelectorAll<HTMLElement>('.vb-x4q__item'));
    if (reduced()) return;
    items.forEach((el, i) => {
      el.style.opacity = '0';
      el.style.transform = 'translateY(18px)';
      el.style.transition = `opacity .7s cubic-bezier(.22,1,.36,1) ${i * 0.08}s, transform .7s cubic-bezier(.22,1,.36,1) ${i * 0.08}s, background-color .45s cubic-bezier(.22,1,.36,1)`;
    });
    observe(items, (el) => { (el as HTMLElement).style.opacity = '1'; (el as HTMLElement).style.transform = 'translateY(0)'; }, onDestroy, 0.18);
  },

  /** Появление элементов .*__reveal (класс is-visible). */
  reveal(root, _i, onDestroy) {
    observe(Array.from(root.querySelectorAll('[class*="__reveal"]')), (el) => el.classList.add('is-visible'), onDestroy, 0.12);
  },

  /** То же, с задержкой по порядку. */
  revealStagger(root, _i, onDestroy) {
    observe(Array.from(root.querySelectorAll('[class*="__reveal"]')), (el, i) => setTimeout(() => el.classList.add('is-visible'), i * 110), onDestroy);
  },

  /** Прокат (бассейн): карточки переворачиваются по клику, клик вне — закрывает. */
  flipCards(root, _i, onDestroy) {
    const cards = Array.from(root.querySelectorAll<HTMLElement>('.vb-ceramics-services__card'));
    const set = (card: HTMLElement, flipped: boolean) => {
      card.classList.toggle('is-flipped', flipped);
      card.setAttribute('aria-expanded', String(flipped));
      card.querySelector('.vb-ceramics-services__face--back')?.setAttribute('aria-hidden', flipped ? 'false' : 'true');
      card.querySelector('.vb-ceramics-services__face--front')?.setAttribute('aria-hidden', flipped ? 'true' : 'false');
    };
    const closeAll = () => cards.forEach((c) => set(c, false));
    cards.forEach((card) => {
      card.setAttribute('tabindex', '0');
      card.setAttribute('role', 'button');
      const toggle = (e: Event) => {
        if (card.classList.contains('is-flipped') && (e.target as HTMLElement).closest('.vb-ceramics-services__back-btn')) return;
        const was = card.classList.contains('is-flipped');
        closeAll();
        if (!was) set(card, true);
      };
      listen(card, 'click', toggle, onDestroy);
      listen(card, 'keydown', ((e: KeyboardEvent) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggle(e); } }) as EventListener, onDestroy);
    });
    listen(document, 'click', (e) => { if (!(e.target as HTMLElement).closest('.vb-ceramics-services__card')) closeAll(); }, onDestroy);
  },

  /** Пакет «Пламенный»: появление и выбор карточки. */
  selectCards(root, _i, onDestroy) {
    const section = root.querySelector<HTMLElement>('#plamen') || root;
    observe([section], () => section.classList.add('is-visible'), onDestroy, 0.08);
    const cards = Array.from(section.querySelectorAll<HTMLElement>('.vb-plm-plamen__card'));
    cards.forEach((card) => listen(card, 'click', () => {
      cards.forEach((c) => c.classList.remove('is-selected'));
      card.classList.add('is-selected');
    }, onDestroy));
  },

  /** Пакет «Тёплый»: переключатель-точки. */
  dots(root, _i, onDestroy) {
    const dots = Array.from(root.querySelectorAll<HTMLElement>('.vb-twp__dot'));
    dots.forEach((dot) => listen(dot, 'click', () => {
      dots.forEach((d) => { d.classList.remove('vb-twp__dot--active'); d.setAttribute('aria-selected', 'false'); });
      dot.classList.add('vb-twp__dot--active');
      dot.setAttribute('aria-selected', 'true');
    }, onDestroy));
  },

  /**
   * Первый экран «Новый год»: заставка (показывается 1 раз за сессию и не дольше 3,7 с —
   * в оригинале появлялась при каждом заходе и блокировала прокрутку), меню, гирлянда, блёстки.
   */
  nyHero(root, _i, onDestroy) {
    const ny = root.querySelector<HTMLElement>('#vb-ny7') || root;
    const intro = ny.querySelector<HTMLElement>('.vb-ny7__intro');
    const html = document.documentElement;
    let seen = false;
    try { seen = sessionStorage.getItem('tb-ny-intro') === '1'; sessionStorage.setItem('tb-ny-intro', '1'); } catch { /* приватный режим */ }
    if (intro) {
      let done = false;
      const finish = () => {
        if (done) return;
        done = true;
        ny.classList.remove('vb-ny7--intro-pending');
        intro.style.animation = 'none';
        intro.classList.add('vb-ny7__intro--out');
        html.style.overflow = '';
        setTimeout(() => intro.remove(), 800);
      };
      if (reduced() || seen) { intro.remove(); ny.classList.remove('vb-ny7--intro-pending'); }
      else {
        html.style.overflow = 'hidden';
        const snow = intro.querySelector('.vb-ny7__intro-snow');
        if (snow) for (let f = 0; f < 46; f++) {
          const s = document.createElement('span');
          s.style.left = `${(Math.random() * 100).toFixed(2)}%`;
          s.style.setProperty('--s', `${(2 + Math.random() * 3.4).toFixed(1)}px`);
          s.style.setProperty('--d', `${(7 + Math.random() * 9).toFixed(2)}s`);
          s.style.setProperty('--del', `${(-Math.random() * 12).toFixed(2)}s`);
          s.style.setProperty('--dx', `${(Math.random() * 90 - 45).toFixed(0)}px`);
          snow.appendChild(s);
        }
        const skip = intro.querySelector('.vb-ny7__intro-skip');
        if (skip) listen(skip, 'click', finish, onDestroy);
        listen(intro, 'click', (e) => { if (e.target === intro) finish(); }, onDestroy);
        listen(document, 'keydown', ((e: KeyboardEvent) => { if (['Escape', 'Enter', ' '].includes(e.key)) finish(); }) as EventListener, onDestroy);
        const t = setTimeout(finish, 3700);
        onDestroy(() => { clearTimeout(t); html.style.overflow = ''; });
      }
    }
    const burger = ny.querySelector<HTMLElement>('.vb-ny7__burger');
    const menu = ny.querySelector<HTMLElement>('.vb-ny7__menu');
    if (burger && menu) {
      const set = (open: boolean) => {
        ny.classList.toggle('vb-ny7--menu-open', open);
        burger.setAttribute('aria-expanded', String(open));
        burger.setAttribute('aria-label', open ? 'Закрыть меню' : 'Открыть меню');
      };
      listen(burger, 'click', () => set(!ny.classList.contains('vb-ny7--menu-open')), onDestroy);
      listen(menu, 'click', (e) => { if ((e.target as HTMLElement).closest('a')) set(false); }, onDestroy);
      listen(document, 'keydown', ((e: KeyboardEvent) => { if (e.key === 'Escape') set(false); }) as EventListener, onDestroy);
    }
    if (reduced()) return;
    const lights = ny.querySelector<HTMLElement>('.vb-ny7__lights');
    if (lights) {
      const NS = 'http://www.w3.org/2000/svg';
      const svg = document.createElementNS(NS, 'svg');
      svg.setAttribute('class', 'vb-ny7__wire-svg'); svg.setAttribute('viewBox', '0 0 100 100');
      svg.setAttribute('preserveAspectRatio', 'none'); svg.setAttribute('aria-hidden', 'true');
      let d = '';
      for (let s = 0; s <= 48; s++) { const st = s / 48; d += `${s ? 'L' : 'M'}${(st * 100).toFixed(2)},${(6 + 20 * Math.sin(Math.PI * st)).toFixed(2)} `; }
      const p = document.createElementNS(NS, 'path');
      p.setAttribute('class', 'vb-ny7__wire'); p.setAttribute('d', d); p.setAttribute('vector-effect', 'non-scaling-stroke');
      svg.appendChild(p); lights.appendChild(svg);
      for (let b = 0; b < 15; b++) {
        const t = b / 14;
        const bulb = document.createElement('span');
        bulb.className = 'vb-ny7__bulb';
        bulb.style.left = `${(t * 100).toFixed(2)}%`;
        bulb.style.top = `calc(${(6 + 20 * Math.sin(Math.PI * t)).toFixed(2)}% + 4px)`;
        bulb.style.setProperty('--d', `${(b * 0.17).toFixed(2)}s`);
        lights.appendChild(bulb);
      }
    }
    const spark = ny.querySelector<HTMLElement>('.vb-ny7__sparkles');
    if (spark) {
      for (let g = 0; g < 4; g++) {
        const el = document.createElement('span');
        el.className = 'vb-ny7__glow';
        el.style.left = `${(8 + Math.random() * 84).toFixed(2)}%`; el.style.top = `${(Math.random() * 58).toFixed(2)}%`;
        el.style.setProperty('--w', `${(180 + Math.random() * 220).toFixed(0)}px`);
        el.style.setProperty('--dur', `${(14 + Math.random() * 10).toFixed(2)}s`);
        el.style.setProperty('--delay', `${(Math.random() * 6).toFixed(2)}s`);
        spark.appendChild(el);
      }
      for (let i = 0; i < 36; i++) {
        const el = document.createElement('span');
        el.className = 'vb-ny7__spark';
        el.style.left = `${(Math.random() * 100).toFixed(2)}%`; el.style.top = `${(Math.random() * 100).toFixed(2)}%`;
        el.style.setProperty('--s', `${(2 + Math.random() * 4).toFixed(1)}px`);
        el.style.setProperty('--dur', `${(4 + Math.random() * 5).toFixed(2)}s`);
        el.style.setProperty('--delay', `${(Math.random() * 7).toFixed(2)}s`);
        spark.appendChild(el);
      }
    }
  },

  /** Форма бронирования новогоднего праздника → POST /api/leads (вместо Tilda Forms). */
  nyForm(root, injector, onDestroy) {
    const form = root.querySelector<HTMLFormElement>('form');
    if (!form) return;
    const leads = injector.get(LeadService);
    const startedAt = Date.now();
    const phone = form.querySelector<HTMLInputElement>('[name="Phone"]');
    if (phone) {
      phone.placeholder = '+7 (___) ___-__-__';
      listen(phone, 'input', () => { phone.value = formatRuPhone(phone.value); }, onDestroy);
    }
    // ловушка для ботов
    const trap = document.createElement('input');
    trap.type = 'text'; trap.name = 'website'; trap.tabIndex = -1; trap.autocomplete = 'off';
    trap.setAttribute('aria-hidden', 'true');
    trap.style.cssText = 'position:absolute;left:-9999px;width:1px;height:1px;opacity:0';
    form.appendChild(trap);
    const submit = form.querySelector<HTMLButtonElement>('[type="submit"]');
    const errorbox = form.querySelector<HTMLElement>('.js-errorbox-all');
    const success = form.querySelector<HTMLElement>('.js-successbox');
    const setError = (input: HTMLElement, msg: string) => {
      const box = input.closest('.vb-bkk__group')?.querySelector<HTMLElement>('.form-error');
      if (box) { box.textContent = msg; box.style.display = msg ? 'block' : 'none'; }
      input.setAttribute('aria-invalid', msg ? 'true' : 'false');
    };
    let sending = false;
    listen(form, 'submit', async (e) => {
      e.preventDefault();
      if (sending) return;
      const name = form.querySelector<HTMLInputElement>('[name="Name"]')!;
      let ok = true;
      setError(name, ''); if (phone) setError(phone, '');
      if (name.value.trim().length < 2) { setError(name, 'Укажите имя'); ok = false; }
      if (phone && !RU_PHONE_RE.test(phone.value)) { setError(phone, 'Укажите телефон в формате +7 (999) 999-99-99'); ok = false; }
      if (errorbox) errorbox.style.display = ok ? 'none' : 'block';
      if (!ok) return;
      const fd = new FormData(form);
      sending = true;
      if (submit) { submit.disabled = true; submit.setAttribute('aria-busy', 'true'); }
      try {
        await firstValueFrom(leads.send({
          source: 'newyear/booking',
          name: name.value.trim(),
          phone: phone?.value || '',
          interest: String(fd.get('Format') || ''),
          guests: String(fd.get('Guests') || ''),
          message: String(fd.get('Comment') || ''),
          consent: true,
          website: trap.value,
          elapsed: Date.now() - startedAt,
          page: location.pathname,
        }));
        form.querySelectorAll<HTMLElement>('.vb-bkk__group, .vb-bkk__submit').forEach((el) => (el.style.display = 'none'));
        if (success) { success.style.display = 'block'; success.setAttribute('role', 'status'); }
      } catch {
        if (errorbox) {
          errorbox.textContent = 'Не удалось отправить заявку. Позвоните нам: +7 (980) 556-11-13';
          errorbox.style.display = 'block';
        }
      } finally {
        sending = false;
        if (submit) { submit.disabled = false; submit.removeAttribute('aria-busy'); }
      }
    }, onDestroy);
  },
};

export function runVibeBehavior(name: string, root: HTMLElement, injector: Injector): void {
  const destroyRef = injector.get(DestroyRef);
  const cleanups: (() => void)[] = [];
  destroyRef.onDestroy(() => cleanups.forEach((fn) => fn()));
  (behaviors[name] || behaviors['none'])(root, injector, (fn) => cleanups.push(fn));
}
