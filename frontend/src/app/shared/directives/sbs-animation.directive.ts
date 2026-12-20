import { DestroyRef, Directive, ElementRef, afterNextRender, inject } from '@angular/core';

/** Шаг пошаговой анимации Tilda (step-by-step). */
interface SbsStep {
  mx: number; my: number; sx: number; sy: number; op: number; ro: number;
  ti: number; dt: number; ea: string; di: number; dd: number; fi: string;
}

const EASING: Record<string, string> = {
  '0': 'linear', easeIn: 'cubic-bezier(.42,0,1,1)', easeOut: 'cubic-bezier(0,0,.58,1)',
  easeInOut: 'cubic-bezier(.42,0,.58,1)', easeInCubic: 'cubic-bezier(.55,.055,.675,.19)',
  easeOutCubic: 'cubic-bezier(.215,.61,.355,1)', easeInOutCubic: 'cubic-bezier(.645,.045,.355,1)',
};

/**
 * Пошаговые анимации Zero-блоков: hover, появление блока (blockintoview/intoview)
 * и привязка к прокрутке (scroll, включая «закрепление» fi=fixed).
 * Реализация на Web Animations API без сторонних библиотек.
 */
@Directive({ selector: '[data-animate-sbs-event]', standalone: true })
export class SbsAnimationDirective {
  private readonly el = inject(ElementRef<HTMLElement>);
  private readonly destroyRef = inject(DestroyRef);

  constructor() {
    afterNextRender(() => this.init());
  }

  /** Значение атрибута с учётом брейкпоинтов (-res-960 и т.п.), как в движке Tilda. */
  private attr(name: string): string | undefined {
    const node = this.el.nativeElement as HTMLElement;
    const w = window.innerWidth;
    const screens = (node.closest('[data-artboard-screens]')?.getAttribute('data-artboard-screens') || '320,480,640,960,1200')
      .split(',').map(Number).sort((a, b) => a - b);
    const base = screens[screens.length - 1];
    const current = [...screens].reverse().find((bp) => w >= bp) ?? screens[0];
    if (current !== base) {
      // значение текущего брейкпоинта, иначе наследуем от ближайшего большего
      for (const bp of screens.filter((b) => b >= current && b !== base)) {
        const v = node.getAttribute(`${name}-res-${bp}`);
        if (v != null) return v;
      }
    }
    return node.getAttribute(name) ?? undefined;
  }

  private steps(): SbsStep[] {
    const raw = this.attr('data-animate-sbs-opts');
    if (!raw) return [];
    try {
      const arr = JSON.parse(raw.replace(/'/g, '"')) as Record<string, string | number>[];
      return arr.map((s) => ({
        mx: +(s['mx'] ?? 0), my: +(s['my'] ?? 0), sx: +(s['sx'] ?? 1), sy: +(s['sy'] ?? 1),
        op: +(s['op'] ?? 1), ro: +(s['ro'] ?? 0), ti: +(s['ti'] ?? 0), dt: +(s['dt'] ?? 0),
        ea: String(s['ea'] ?? '0'), di: +(s['di'] ?? 0), dd: +(s['dd'] ?? 0), fi: String(s['fi'] ?? '0'),
      }));
    } catch {
      return [];
    }
  }

  private frame(s: SbsStep): Keyframe {
    return {
      transform: `translate(${s.mx}px, ${s.my}px) scale(${s.sx}, ${s.sy}) rotate(${s.ro}deg)`,
      opacity: s.op,
    };
  }

  private init(): void {
    const node = this.el.nativeElement as HTMLElement;
    // Tilda прячет элемент классом до старта анимации; дальше видимостью управляет сама анимация (атома)
    const unhide = () => node.classList.remove('canvas__item--pending');
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return unhide();
    const event = this.attr('data-animate-sbs-event');
    const steps = this.steps();
    if (!event || steps.length < 2) return unhide();
    const atom = (node.querySelector(':scope > .canvas__content') as HTMLElement) || node;

    if (event === 'scroll') { unhide(); return this.initScroll(atom, steps); }

    // Временная шкала: каждый шаг = задержка dt + длительность ti
    const total = steps.slice(1).reduce((t, s) => t + s.dt + s.ti, 0) || 1;
    let acc = 0;
    const frames: Keyframe[] = [{ ...this.frame(steps[0]), offset: 0 }];
    for (const s of steps.slice(1)) {
      if (s.dt) { acc += s.dt; frames.push({ ...frames[frames.length - 1], offset: acc / total, easing: 'linear' }); }
      acc += s.ti;
      frames.push({ ...this.frame(s), offset: Math.min(1, acc / total), easing: EASING[s.ea] || 'linear' });
    }
    // Шаг с ti=0 после первого задаёт начальное состояние (например, «скрыто» перед появлением)
    const anim = atom.animate(dedupeOffsets(frames), { duration: total, fill: 'both' });
    anim.pause();
    unhide();

    if (event === 'hover') {
      const triggers = this.hoverTriggers(node);
      const enter = () => { anim.playbackRate = 1; anim.play(); };
      const leave = () => { anim.playbackRate = -1; anim.play(); };
      for (const t of triggers) {
        t.addEventListener('mouseenter', enter);
        t.addEventListener('mouseleave', leave);
      }
      this.destroyRef.onDestroy(() => triggers.forEach((t) => {
        t.removeEventListener('mouseenter', enter); t.removeEventListener('mouseleave', leave);
      }));
      return;
    }

    // blockintoview / intoview: запуск, когда блок (или элемент) попадает в видимую область
    const target = event === 'blockintoview' ? (node.closest('.canvas__board') as HTMLElement) || node : node;
    const offset = Number(this.attr('data-animate-sbs-trgofst') || 0);
    const io = new IntersectionObserver((entries) => {
      if (entries.some((e) => e.isIntersecting)) { anim.play(); io.disconnect(); }
    }, { rootMargin: `0px 0px -${Math.min(offset, window.innerHeight * 0.9)}px 0px` });
    io.observe(target);
    this.destroyRef.onDestroy(() => io.disconnect());
  }

  private hoverTriggers(node: HTMLElement): HTMLElement[] {
    const ids = this.attr('data-animate-sbs-trgels');
    if (!ids) return [node];
    const board = node.closest('.canvas__board');
    const list = ids.split(',').map((id) => board?.querySelector<HTMLElement>(`[data-elem-id="${id.trim()}"], [data-group-id="${id.trim()}"]`)).filter(Boolean) as HTMLElement[];
    return list.length ? list : [node];
  }

  /** Анимация, привязанная к прокрутке: di — дистанция шага в px, fi=fixed — «залипание». */
  private initScroll(atom: HTMLElement, steps: SbsStep[]): void {
    const node = this.el.nativeElement as HTMLElement;
    const offset = Number(this.attr('data-animate-sbs-trgofst') || 0);
    const trg = this.attr('data-animate-sbs-trg') || '0'; // 0 — верх экрана, 1 — центр, 2 — низ
    const segments = steps.slice(1);
    const totalDist = segments.reduce((t, s) => t + s.dd + s.di, 0);
    const onScroll = () => {
      const rect = node.getBoundingClientRect();
      const vh = window.innerHeight;
      const line = trg === '1' ? vh / 2 : trg === '2' ? vh : 0;
      let passed = line - rect.top - offset;
      passed = Math.max(0, Math.min(totalDist, passed));
      let rest = passed;
      let state = { ...steps[0] };
      let fixed = 0;
      for (const s of segments) {
        if (rest <= s.dd) break;
        rest -= s.dd;
        const k = s.di ? Math.min(1, rest / s.di) : 1;
        if (s.fi === 'fixed') fixed += Math.min(rest, s.di);
        state = {
          ...state,
          mx: state.mx + (s.mx - state.mx) * k, my: state.my + (s.my - state.my) * k,
          sx: state.sx + (s.sx - state.sx) * k, sy: state.sy + (s.sy - state.sy) * k,
          op: state.op + (s.op - state.op) * k, ro: state.ro + (s.ro - state.ro) * k,
        };
        rest -= Math.min(rest, s.di);
        if (k < 1) break;
      }
      atom.style.transform = `translate(${state.mx}px, ${state.my + fixed}px) scale(${state.sx}, ${state.sy}) rotate(${state.ro}deg)`;
      atom.style.opacity = String(state.op);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    onScroll();
    this.destroyRef.onDestroy(() => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    });
  }
}

function dedupeOffsets(frames: Keyframe[]): Keyframe[] {
  const out: Keyframe[] = [];
  for (const f of frames) {
    const last = out[out.length - 1];
    if (last && last.offset === f.offset) out[out.length - 1] = f;
    else out.push(f);
  }
  return out;
}
