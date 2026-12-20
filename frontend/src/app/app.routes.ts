import { Routes } from '@angular/router';

/**
 * Адреса страниц совпадают с оригиналом (teplyy-bereg.ru), чтобы сохранить
 * позиции в поиске. Старые/ошибочные адреса перенаправляются (301 — на сервере, см. server.ts).
 */
export const routes: Routes = [
  { path: '', pathMatch: 'full', loadComponent: () => import('./pages/home/home-page.component').then((m) => m.HomePageComponent) },
  { path: 'domikivroshe', loadComponent: () => import('./pages/cottages/cottages-page.component').then((m) => m.CottagesPageComponent) },
  { path: 'teploipar', loadComponent: () => import('./pages/bath/bath-page.component').then((m) => m.BathPageComponent) },
  { path: 'poolbeach', loadComponent: () => import('./pages/pool/pool-page.component').then((m) => m.PoolPageComponent) },
  { path: 'vkusnokakdoma', loadComponent: () => import('./pages/cafe/cafe-page.component').then((m) => m.CafePageComponent) },
  { path: 'sunnyside', loadComponent: () => import('./pages/yacht-club/yacht-club-page.component').then((m) => m.YachtClubPageComponent) },
  { path: 'spitomcem', loadComponent: () => import('./pages/pets/pets-page.component').then((m) => m.PetsPageComponent) },
  { path: 'happynewyear2027', loadComponent: () => import('./pages/new-year/new-year-page.component').then((m) => m.NewYearPageComponent) },
  { path: 'booking', loadComponent: () => import('./pages/booking/booking-page.component').then((m) => m.BookingPageComponent) },
  { path: 'privacy', loadComponent: () => import('./pages/privacy/privacy-page.component').then((m) => m.PrivacyPageComponent) },
  { path: '**', loadComponent: () => import('./pages/not-found/not-found-page.component').then((m) => m.NotFoundPageComponent) },
];
