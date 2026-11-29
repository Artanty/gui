import { Routes } from '@angular/router';
import { VbHome } from './screens/home';
import { VbSearch } from './screens/search';
import { VbLibrary } from './screens/library';
import { VbSettings } from './screens/settings';
import { VbAlbumScreen } from './screens/album';
import { VbArtistScreen } from './screens/artist';
import { VbPlaylistScreen } from './screens/playlist';
import { VbShorts } from './screens/shorts';

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'home' },
  { path: 'home', component: VbHome },
  { path: 'search', component: VbSearch },
  { path: 'library', component: VbLibrary },
  { path: 'settings', component: VbSettings },
  { path: 'album/:id', component: VbAlbumScreen },
  { path: 'artist/:id', component: VbArtistScreen },
  { path: 'playlist/:id', component: VbPlaylistScreen },
  { path: 'shorts/:id', component: VbShorts },
  { path: 'shorts', component: VbShorts },
  { path: '**', redirectTo: 'home' },
];

/** Routes where the tab bar + mini player stay visible. */
export const TAB_ROUTES = ['/home', '/search', '/library', '/settings'];
