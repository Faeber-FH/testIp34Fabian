import {Routes} from '@angular/router';
import {ManageDataOverviewComponent} from './manage-data/pages/overview/manage-data-overview.component';
import {ProjectFormComponent} from './manage-data/components/project-form/project-form.component';
import {LayoutComponent} from './navigation/pages/layout/layout.component';
import {TrackProgressOverviewComponent} from './track-progress/pages/overview/track-progress-overview.component';
import {TrackFormComponent} from './track-progress/components/track-form/track-form.component';

export const routes: Routes = [
  { path: '',
    component: LayoutComponent,
    children: [
      { path: 'manage-data',
        component: ManageDataOverviewComponent,
      },
      { path: 'manage-data/project/add', component: ProjectFormComponent },
      { path: 'manage-data/project/update/:id', component: ProjectFormComponent },
      { path: 'manage-data/project/view/:id', component: ProjectFormComponent },
      { path: '', redirectTo: 'manage-data', pathMatch: 'full' },
      { path: 'track-progress', component: TrackProgressOverviewComponent },
      { path: 'track-progress/update/:id', component: TrackFormComponent },
      { path: 'track-progress/view/:id', component: TrackFormComponent },
  ]},
  { path: '**', redirectTo: '/manage-data' }
];
