import {Routes} from '@angular/router';
import {ManageDataOverviewComponent} from './manage-data/pages/overview/manage-data-overview.component';
import {ProjectFormComponent} from './manage-data/components/project-form/project-form.component';

export const routes: Routes = [
  { path: 'manage-data', component: ManageDataOverviewComponent },
  { path: '', redirectTo: '/manage-data', pathMatch: 'full' },
  { path: 'add-project', component: ProjectFormComponent },
  { path: '**', redirectTo: '/manage-data' }
];
