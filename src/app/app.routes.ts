import {Routes} from '@angular/router';
import {ManageDataOverviewComponent} from './manage-data/pages/overview/manage-data-overview.component';
import {ProjectFormComponent} from './manage-data/components/project-form/project-form.component';
import {LayoutComponent} from './navigation/pages/layout/layout.component';
import {ActionFieldFormComponent} from './manage-data/components/action-field-form/action-field-form.component';
import {FocusTopicFormComponent} from './manage-data/components/focus-topic-form/focus-topic-form.component';
import {ProgramFormComponent} from './manage-data/components/program-form/program-form.component';
import {WorkItemFormComponent} from './manage-data/components/work-item-form/work-item-form.component';
import {ChooseDataScreenComponent} from './manage-data/components/choose-data-screen/choose-data-screen.component';
import {TrackProgressOverviewComponent} from './track-progress/pages/overview/track-progress-overview.component';
import {TrackFormComponent} from './track-progress/components/track-form/track-form.component';
import { NotFoundComponent } from './error-handling/error-not-found/not-found.component';
import { ManageDashboardsOverviewComponent } from './manage-dashboards/pages/manage-dashboards-overview/manage-dashboards-overview.component';
import { DashboardOverviewComponent } from './dashboard/page/dashboard-overview.component';

/**
 * Defines the application's routes.
 * These routes are used to navigate between different views.
 */
export const routes: Routes = [
  { path: '',
    component: LayoutComponent,
    children: [
      { path: '', redirectTo: 'manage-data', pathMatch: 'full' },
      { path: 'dashboard', component: DashboardOverviewComponent },
      { path: 'manage-data', component: ManageDataOverviewComponent },
      { path: 'manage-data/add', component: ChooseDataScreenComponent },
      { path: 'manage-data/project/add', component: ProjectFormComponent },
      { path: 'manage-data/project/update/:id', component: ProjectFormComponent },
      { path: 'manage-data/project/view/:id', component: ProjectFormComponent },
      { path: 'manage-data/action-field/add', component: ActionFieldFormComponent},
      { path: 'manage-data/action-field/update/:id', component: ActionFieldFormComponent },
      { path: 'manage-data/action-field/view/:id', component: ActionFieldFormComponent },
      { path: 'manage-data/focus-topic/add', component: FocusTopicFormComponent},
      { path: 'manage-data/focus-topic/update/:id', component: FocusTopicFormComponent },
      { path: 'manage-data/focus-topic/view/:id', component: FocusTopicFormComponent },
      { path: 'manage-data/program/add', component: ProgramFormComponent},
      { path: 'manage-data/program/update/:id', component: ProgramFormComponent },
      { path: 'manage-data/program/view/:id', component: ProgramFormComponent },
      { path: 'manage-data/task/add', component: WorkItemFormComponent},
      { path: 'manage-data/task/update/:id', component: WorkItemFormComponent },
      { path: 'manage-data/task/view/:id', component: WorkItemFormComponent },
      { path: 'manage-data/deferred-topic/add', component: WorkItemFormComponent},
      { path: 'manage-data/deferred-topic/update/:id', component: WorkItemFormComponent },
      { path: 'manage-data/deferred-topic/view/:id', component: WorkItemFormComponent },
      { path: 'manage-data/initiative/add', component: WorkItemFormComponent},
      { path: 'manage-data/initiative/update/:id', component: WorkItemFormComponent },
      { path: 'manage-data/initiative/view/:id', component: WorkItemFormComponent },
      { path: 'track-progress', component: TrackProgressOverviewComponent },
      { path: 'track-progress/update/:id', component: TrackFormComponent },
      { path: 'track-progress/view/:id', component: TrackFormComponent },
      { path: 'manage-dashboards', component: ManageDashboardsOverviewComponent }
  ]},
  { path: '**', component: NotFoundComponent }
] as const;
