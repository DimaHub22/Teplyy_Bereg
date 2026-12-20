// Соответствие классов Tilda → семантические классы проекта (BEM-подобные).
// Блок `canvas` — свободная («Zero») раскладка: холст → элемент → содержимое.
//   canvas                  секция со свободной раскладкой (было .t396)
//   canvas__board           холст с размерами под ширину экрана (.t396__artboard)
//   canvas__backdrop/tint   фон холста и затемнение/фильтр поверх него (carrier/filter)
//   canvas__item            позиционируемый элемент (.tn-elem + .t396__elem)
//   canvas__content         внутреннее содержимое элемента (.tn-atom)
//   canvas__group / __cell  группа элементов и её внутренняя обёртка (group/molecule)
// Блок `flex-button` — кнопка со вставками слева/справа (было .t-btnflex).
// Состояния и формы: is-animated, form-error, form-success, form-submit, form-box.
export const CLASS_MAP = {
  't396__elem--anim-hidden': 'canvas__item--pending',
  't396__artboard-flex': 'canvas__board--flex',
  't396__artboard_scale': 'canvas__board--scaled',
  't396__artboard': 'canvas__board',
  't396__carrier': 'canvas__backdrop',
  't396__filter': 'canvas__tint',
  't396__elem-flex': 'canvas__item--flex',
  't396__elem': 'canvas__item',
  'tn-elem_window': 'canvas__item--window',
  'tn-elem__absolute': 'canvas__item--absolute',
  'tn-elem': 'canvas__item',
  't396__group-flex': 'canvas__group--flex',
  't396__group': 'canvas__group',
  'tn-group__absolute': 'canvas__group--absolute',
  'tn-group': 'canvas__group',
  'tn-molecule_bg': 'canvas__cell--bg',
  'tn-molecule': 'canvas__cell',
  't396_safari': 'canvas--safari',
  't396': 'canvas',
  'tn-atom__button-border': 'canvas__button-frame',
  'tn-atom__button-content': 'canvas__button-body',
  'tn-atom__button-text': 'canvas__button-label',
  'tn-atom__button-icon-arrow-default': 'canvas__button-icon--arrow-default',
  'tn-atom__button-icon-arrow-hover': 'canvas__button-icon--arrow-hover',
  'tn-atom__button-icon-no-hover': 'canvas__button-icon--no-hover',
  'tn-atom__button-icon-no-default': 'canvas__button-icon--no-default',
  'tn-atom__button-icon': 'canvas__button-icon',
  'tn-atom__img': 'canvas__image',
  'tn-atom__html': 'canvas__html',
  'tn-atom__form': 'canvas__form',
  'tn-atom__video-play-icon': 'canvas__video-icon',
  'tn-atom__video-play-link': 'canvas__video-link',
  'tn-atom_imageposition-custom': 'canvas__content--positioned',
  'tn-atom': 'canvas__content',
  't-btnflex__text': 'flex-button__label',
  't-btnflex_md': 'flex-button--md',
  't-btnflex_lg': 'flex-button--lg',
  't-btnflex': 'flex-button',
  't-animate_started': 'is-animated',
  't-input-error': 'form-error',
  't-form__successbox': 'form-success',
  't-submit': 'form-submit',
  't-form': 'form-box',
};

const alt = Object.keys(CLASS_MAP).sort((a, b) => b.length - a.length).map((k) => k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|');
const RE = new RegExp(`(?<![\\w-])(${alt})(?![\\w-])`, 'g');
export const TILDA_RE = RE;

/** Заменяет старые классы на новые (один проход) и убирает повторы в class="…". */
export function renameClasses(text) {
  const out = text.replace(RE, (m) => CLASS_MAP[m]);
  return out.replace(/class="([^"]*)"/g, (all, v) => {
    const seen = new Set(); const parts = v.split(/\s+/).filter(Boolean).filter((c) => (seen.has(c) ? false : (seen.add(c), true)));
    return `class="${parts.join(' ')}"`;
  });
}
