import {Routes} from '@angular/router';
import {ManageDataOverviewComponent} from './manage-data/pages/overview/manage-data-overview.component';
import {ProjectFormComponent} from './manage-data/components/project-form/project-form.component';
import {ProjectUpdateFormComponent} from './manage-data/components/project-update-form/project-update-form.component';
import {LayoutComponent} from './navigation/pages/layout/layout.component';
import {ActionFieldFormComponent} from './manage-data/components/action-field-form/action-field-form.component';
import {FocusTopicFormComponent} from './manage-data/components/focus-topic-form/focus-topic-form.component';
import {ProgramFormComponent} from './manage-data/components/program-form/program-form.component';

export const routes: Routes = [
  { path: '',
    component: LayoutComponent,
    children: [
      { path: 'manage-data',
        component: ManageDataOverviewComponent,
      },
      { path: 'manage-data/project/add', component: ProjectFormComponent },
      { path: 'manage-data/project/update', component: ProjectUpdateFormComponent },
      { path: 'manage-data/action-field/add', component: ActionFieldFormComponent},
      { path: 'manage-data/focus-topic/add', component: FocusTopicFormComponent},
      { path: 'manage-data/program/add', component: ProgramFormComponent},
      { path: '', redirectTo: 'manage-data', pathMatch: 'full' },
  ]},
  { path: '**', redirectTo: '/manage-data' }
];
