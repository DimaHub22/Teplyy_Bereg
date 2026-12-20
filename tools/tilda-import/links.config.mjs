// Исправления ссылок оригинала при импорте.
// Ключ: точный href, либо "<page>:<href>", либо "<page>:<rec>:<текст кнопки>".

// Якоря для записей, которые не являются Zero-блоками (реализованы вручную).
export const anchors = {
  poolbeach: { '4365356901': 'pool', '4367593601': 'prokat', '4366725501': 'beach' },
  sunnyside: { '4121616701': 'advantages', '4119761301': 'contacts' },
  domikivroshe: { '4342041701': 'top' },
  happynewyear2027: { '6107449901': 'vb-pkg1', '6109865201': 'vb-pkg2', '5807141101': 'vb-bkk' },
};

export const links = {
  // В оригинале ведёт на несуществующую страницу (404) — правильный адрес /spitomcem
  'http://teplyy-bereg.ru/otdyhspitomcem': '/spitomcem',
  'otdyhspitomcem': '/spitomcem',
  // Внешние сайты ресторана и отеля — открываются по https
  'http://teply-restoran.ru': 'https://teply-restoran.ru/',
  'http://teplybereg-hotel.ru': 'https://teplybereg-hotel.ru/',
  'http://teply-restoran.ru/dailymenu': 'https://teply-restoran.ru/dailymenu',
  'http://bnovo.ru/': 'https://bnovo.ru/',
  // Логотип в первом экране «С питомцем» никуда не вёл
  'spitomcem:#': '/',
  // Кнопка в пакете «Тёплый» вела на несуществующий якорь #book — форма бронирования находится в #vb-bkk
  'happynewyear2027:#book': '#vb-bkk',
  // Подвал главной: ссылки вели на несуществующие якоря (#options, #toeat) или все на карту (#map)
  'index:#options': '/domikivroshe',
  'index:#toeat': 'https://teply-restoran.ru/',
  'index:4110914701:Открытый бассейн': '/poolbeach',
  'index:4110914701:Семейное кафе': '/vkusnokakdoma',
  'index:4110914701:Яхт-клуб': '/sunnyside',
  // «Карта территории» в подвале бани: карты на странице нет — ведём к карте на главной
  'teploipar:#map': '/#map',
  // Подвал кафе: «3D-ТУР» вёл на якорь #advantages из шаблона
  'vkusnokakdoma:#advantages': 'https://vrn360studio.ru/vr-tours/tbereg/1/',
  // Домики: якоря из шаблона Tilda (#whyvisit, #program, #accommodation, #team) → реальные разделы
  'domikivroshe:#whyvisit': '#rooms',
  'domikivroshe:#program': '#terms',
  'domikivroshe:4020730401:ГДЕ ПОЕСТЬ': '#gastronomy',
  'domikivroshe:4020730401:3D-ТУР': 'https://vrn360studio.ru/vr-tours/tbereg/1/',
  'domikivroshe:#team': '/',
  // «АКЦИИ»: на странице домиков акций нет, действующая акция «Девичник» — на странице бани
  'domikivroshe:#pricing': '/teploipar#promotion',
  // «СМОТРЕТЬ ФОТО» у домиков вели на удалённые блоки — ведём к галерее своего домика
  'domikivroshe:#rec4018300601': '#rec4328361801',
  'domikivroshe:#rec4020222601': '#rec4327822301',
  'domikivroshe:#rec4021415501': '#rec4328888301',
  'domikivroshe:#rec4021632801': '#rec4330457101',
  'domikivroshe:#rec4021829101': '#rec4330472101',
  'domikivroshe:#rec4021949101': '#rec4330478601',
  'domikivroshe:#rec4022032901': '#rec4330486001',
  'domikivroshe:#rec4022087201': '#rec4330487901',
  // Кнопки «Связаться» (и кнопка-стрелка рядом) на странице бассейна были без действия — звонок на номер бассейна
  'poolbeach:4364665701:Связаться': 'tel:+79805561114',
  'poolbeach:4364665701:': 'tel:+79805561114',
  'poolbeach:4364665801:Связаться': 'tel:+79805561114',
  'poolbeach:4364665801:': 'tel:+79805561114',
  // «Отзывы» в подвале кафе — отзывы о кафе на Яндекс Картах (как в меню страницы)
  'vkusnokakdoma:4348487801:Отзывы': 'https://yandex.ru/maps/org/vkusno_kak_doma/30200246049/reviews',
  // Тестовый номер из шаблона Tilda
  'tel:+3579999999': 'tel:+79805561112',
};

// Исправления отдельных элементов: "<page>:<rec>:<elem-id>" → { href?, replace?: [было, стало] }.
export const elems = {
  // Единственный H1 на страницах из Zero-блоков (в оригинале H1 не было вовсе)
  'domikivroshe:4342041701:1777973436684': { tag: 'h1' },
  'teploipar:4111055101:1778596440645': { tag: 'h1' },
  'poolbeach:4364665801:1768495280369000009': { tag: 'h1' },
  'vkusnokakdoma:4348485801:1683224467237': { tag: 'h1' },
  // Главная, «Локации»: карточка «Домики в берёзовой роще» была без ссылки и с текстом о бассейне
  'index:3815153001:1789141545035000007': { href: '/domikivroshe' },
  'index:3815153001:1778101238008000025': { replace: ['Открытый подогреваемый бассейн 375 м², песчаный пляж с выходом к реке, фудкорт с летней кухней и баром, прокат сап-бордов и катамаранов', '8 уютных домиков в берёзовой роще, в 50 шагах от реки Воронеж'] },
  // Главная, «Бассейн и пляж»: кнопка вела на сайт ресторана
  'index:4314081301:1789141527294000002': { href: '/poolbeach' },
  // Подвал: в номере ресторана пропущен «+»
  'index:4110914701:1790072757658000001': { replace: ['Ресторан и банкеты: 7 (980)', 'Ресторан и банкеты: +7 (980)'] },
};
