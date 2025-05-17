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

@Component({
  selector: 'app-track-list',
  imports: [
    MatTableModule, MatFormFieldModule, MatInputModule, MatRadioModule, MatButtonModule],
  templateUrl: './track-list.component.html',
  styleUrl: './track-list.component.scss'
})
export class TrackListComponent implements OnInit{
  private readonly projectService = inject(ProjectService);

  protected readonly AppState = AppState;

  private router = inject(Router);
  projects = new MatTableDataSource<Project>();
  displayedColumns = ['select', 'name', 'parentName', 'points'];
  appState = AppState.Initializing;
  selectedProject: Project | null = null;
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

  select(project: Project) {
    if (this.selectedProject?.idProject === project.idProject) {
      this.selectedProject = null;
    } else {
      this.selectedProject = project;
    }
  }

  isSelectedProject(project: Project): boolean {
    return this.selectedProject ? this.selectedProject?.name === project?.name : false;
  }

  updateData(idProject: number | undefined) {
    this.router.navigate(['track-progress/update/', idProject]);
  }

  viewData(idProject: number){
    this.router.navigate(['track-progress/view/', idProject]);
  }
}
