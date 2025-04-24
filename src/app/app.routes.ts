import {Routes} from '@angular/router';
import {ManageDataOverviewComponent} from './manage-data/pages/overview/manage-data-overview.component';

export const routes: Routes = [
  { path: '/manage-data', component: ManageDataOverviewComponent },
  { path: '', redirectTo: '/manage-data', pathMatch: 'full' },
  { path: '**', redirectTo: '/manage-data' }
];
