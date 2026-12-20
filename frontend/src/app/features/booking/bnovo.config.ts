import {environment} from '../../../environments/environment';

/** Номера Bnovo (ids категорий) для домиков в берёзовой роще — из оригинала. */
export const COTTAGE_ROOM_IDS = '645649,645650,645651,645652,645699,645700,645684,645685,645701,645702,645703,645704';

const base = {
  type: 'horizontal', uid: environment.bnovoUid, lang: 'ru', width: '100%', bg_alpha: '0',
  padding: '0', padding_mobile: '0', font_type: 'inter', title_size: '30', without_title: 'on',
  adults_default: '2', dates_preset: 'on', dfrom_tomorrow: 'on', dto_nextday: 'on', switch_mobiles: 'on',
};

/** Оформление поисковой формы Bnovo для разных страниц — как в оригинале. */
export const BNOVO_WIDGETS: Record<string, Record<string, string>> = {
  index: {
    ...base, background: '#ffffff', border_radius: '30', title_color: '#ffffff',
    inp_color: '#ffffff', inp_bordhover: 'rgba(255,255,255,0.3)', inp_bordcolor: '#ffffff', inp_alpha: '10',
    btn_background: '#cda58d', btn_background_over: '#be957d', btn_textcolor: '#4a3319', btn_textover: '#4a3319',
    btn_bordcolor: '#cda58d', btn_bordhover: '#be957d',
    url: `${environment.siteUrl}/booking`, switch_mobiles_width: '980',
  },
  domikivroshe: {
    ...base, background: '#fcf6e6', border_radius: '6', title_color: '#1a1a1a',
    inp_color: '#1a1a1a', inp_bordhover: 'rgba(26,26,26,0.5)', inp_bordcolor: '#1a1a1a', inp_alpha: '95',
    btn_background: '#1a1a1a', btn_background_over: '#333333', btn_textcolor: '#ffffff', btn_textover: '#ffffff',
    btn_bordcolor: '#1a1a1a', btn_bordhover: '#333333',
    url: `${environment.siteUrl}/booking?onlyrooms=${COTTAGE_ROOM_IDS}`, switch_mobiles_width: '960',
  },
};
