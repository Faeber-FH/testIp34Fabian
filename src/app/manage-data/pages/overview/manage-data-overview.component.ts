import {Component} from '@angular/core';
import {Project} from '../../models/project.model';
import {ProjectUpdateFormComponent} from '../../components/project-update-form/project-update-form.component';
import {ProjectListComponent} from '../../components/project-list/project-list.component';
import {FocusTopicFormComponent} from '../../components/focus-topic-form/focus-topic-form.component';

@Component({
  selector: 'app-manage-data-overview',
  standalone: true,
  imports: [
    ProjectUpdateFormComponent,
    ProjectListComponent,
    FocusTopicFormComponent
  ],
  templateUrl: './manage-data-overview.component.html'
})
export class ManageDataOverviewComponent {

  protected project!: Project;

  updateData(project: Project) {
    this.project = project;
  }
}
