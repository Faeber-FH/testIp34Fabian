import {Routes} from '@angular/router';
import {ManageDataOverviewComponent} from './manage-data/pages/overview/manage-data-overview.component';
import {ProjectFormComponent} from './manage-data/components/project-form/project-form.component';
import {ProjectUpdateFormComponent} from './manage-data/components/project-update-form/project-update-form.component';

export const routes: Routes = [
  { path: 'manage-data', component: ManageDataOverviewComponent },
  { path: '', redirectTo: '/manage-data', pathMatch: 'full' },
  { path: 'add-project', component: ProjectFormComponent },
  { path: 'update-project', component: ProjectUpdateFormComponent },
  { path: '**', redirectTo: '/manage-data' }
];
