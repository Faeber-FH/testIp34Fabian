import {Component, EventEmitter, inject, OnInit, Output} from '@angular/core';
import {AppState} from '../../../manage-data/models/app-state.model';
import {Router} from '@angular/router';
import {Project} from '../../../manage-data/models/project.model';
import {MatTableModule} from '@angular/material/table';
import {MatRadioModule} from '@angular/material/radio';
import {MatButtonModule} from '@angular/material/button';
import {ProjectService} from '../../../manage-data/services/project.service';

@Component({
  selector: 'app-track-list',
  imports: [MatTableModule, MatRadioModule, MatButtonModule],
  templateUrl: './track-list.component.html',
  styleUrl: './track-list.component.scss'
})
export class TrackListComponent implements OnInit{
  private readonly projectService = inject(ProjectService);

  protected readonly AppState = AppState;

  private router = inject(Router);
  projects: Project[] = [];
  displayedColumns = ['select', 'name', 'parentName', 'points'];
  appState = AppState.Initializing;
  selectedProject: Project | null = null;
  @Output() updateEvent = new EventEmitter<Project>();

  ngOnInit() {
    this.appState = AppState.Loading;
    this.projectService.getProjects().subscribe({
      next: (data: Project[]) => {
        this.projects = data;
        this.appState = AppState.Ready;
      }, error: (error) => {
        this.appState = AppState.Error;
        throw error;
      }
    });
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

  updateData() {
    this.router.navigate(['track-progress']);
  }

  viewData(){
    this.router.navigate(['track-progress']);
  }
}
