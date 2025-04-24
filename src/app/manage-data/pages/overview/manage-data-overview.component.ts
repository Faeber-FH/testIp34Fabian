import {ProjectListComponent} from '../../components/project-list/project-list.component';
import {Component} from '@angular/core';

@Component({
  selector: 'app-manage-data-overview',
  standalone: true,
  imports: [ProjectListComponent],
  templateUrl: './manage-data-overview.component.html'
})
export class ManageDataOverviewComponent {}
