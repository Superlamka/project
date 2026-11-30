import type { Routes } from '@angular/router';
import { AuthPage } from './auth/auth.page';
import { requireAuthentication } from './auth/auth.guards';

export const routes: Routes = [
  { path: 'auth', component: AuthPage },
  {
    path: 'tabs',
    canActivate: [requireAuthentication],
    loadChildren: () => import('./tabs/tabs.routes').then((m) => m.routes),
  },
  { path: '', redirectTo: '/tabs/tab2', pathMatch: 'full' },
  { path: '**', redirectTo: '/tabs/tab2' },
];
