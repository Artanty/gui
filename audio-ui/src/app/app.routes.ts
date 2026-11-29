import { Routes } from '@angular/router';
import { Showcase } from './components/showcase';

export const routes: Routes = [
  { path: '', component: Showcase },
  { path: '**', redirectTo: '' },
];
