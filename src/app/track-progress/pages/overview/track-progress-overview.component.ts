import { Component } from '@angular/core';
import {TrackListComponent} from '../../components/track-list/track-list.component';
import {Project} from '../../../manage-data/models/project.model';

@Component({
  selector: 'app-track-progress-overview',
  imports: [
    TrackListComponent
  ],
  templateUrl: './track-progress-overview.component.html',
})
export class TrackProgressOverviewComponent {

  protected project!: Project;

}
