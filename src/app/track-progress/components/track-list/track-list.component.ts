import {Component, EventEmitter, inject, OnInit, Output} from '@angular/core';
import {AppState} from '../../../manage-data/models/app-state.model';
import {Router} from '@angular/router';
import {Project} from '../../../manage-data/models/project.model';
import {MatTableDataSource, MatTableModule} from '@angular/material/table';
import {MatRadioModule} from '@angular/material/radio';
import {MatButtonModule} from '@angular/material/button';
import {ProjectService} from '../../../manage-data/services/project.service';
import {MatFormFieldModule} from '@angular/material/form-field';
import {MatInputModule} from '@angular/material/input';
import {MatIconModule} from '@angular/material/icon';

@Component({
  selector: 'app-track-list',
  imports: [
    MatTableModule, MatFormFieldModule, MatInputModule, MatRadioModule, MatButtonModule, MatIconModule],
  templateUrl: './track-list.component.html',
  styleUrl: './track-list.component.scss'
})
export class TrackListComponent implements OnInit{
  private readonly projectService = inject(ProjectService);

  protected readonly AppState = AppState;

  private router = inject(Router);
  projects = new MatTableDataSource<Project>();
  displayedColumns = ['name', 'parentName', 'points', 'actions'];
  appState = AppState.Initializing;
  @Output() updateEvent = new EventEmitter<Project>();

  ngOnInit() {
    this.appState = AppState.Loading;
    this.projectService.getProjects().subscribe({
      next: (data: Project[]) => {
        this.projects.data = data;
        this.projects.filterPredicate = (row: Project, filter: string) => {
          const f = filter.trim().toLowerCase();
          return row.name.toLowerCase().includes(f)
            || row.focusTopic.name.toLowerCase().includes(f)
            || row.points.toString().includes(f);
        };
        this.appState = AppState.Ready;
      }, error: (error) => {
        this.appState = AppState.Error;
        throw error;
      }
    });
  }

  applyFilter(event: Event) {
    const filterValue = (event.target as HTMLInputElement).value;
    this.projects.filter = filterValue.trim().toLowerCase();
  }

  updateData(project: Project) {
    this.router.navigate(['track-progress/update/', project.idProject]);
  }

  viewData(project: Project){
    this.router.navigate(['track-progress/view/', project.idProject]);
  }
}
