import {Routes} from '@angular/router';
import {ManageDataOverviewComponent} from './manage-data/pages/overview/manage-data-overview.component';
import {ProjectFormComponent} from './manage-data/components/project-form/project-form.component';
import {ProjectUpdateFormComponent} from './manage-data/components/project-update-form/project-update-form.component';
import {LayoutComponent} from './navigation/pages/layout/layout.component';

export const routes: Routes = [
  { path: '',
    component: LayoutComponent,
    children: [
      { path: 'manage-data',
        component: ManageDataOverviewComponent,
      },
      { path: 'manage-data/project/add', component: ProjectFormComponent },
      { path: 'manage-data/project/update/:id', component: ProjectUpdateFormComponent },
      { path: '', redirectTo: 'manage-data', pathMatch: 'full' },
  ]},
  { path: '**', redirectTo: '/manage-data' }
];
