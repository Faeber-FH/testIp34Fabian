import { Component, EventEmitter, inject, OnInit, Output } from '@angular/core';
import { ProjectService } from '../../services/project.service';
import { DatePipe } from '@angular/common';
import { Project } from '../../models/project.model';
import { MatTableModule } from '@angular/material/table';
import { MatRadioModule } from '@angular/material/radio';
import { MatButtonModule } from '@angular/material/button';
import { AppState } from '../../models/app-state.model';
import { Router } from '@angular/router';

@Component({
  selector: 'app-project-list',
  standalone: true,
  imports: [MatTableModule, MatRadioModule, MatButtonModule, DatePipe],
  templateUrl: './project-list.component.html',
  styleUrls: ['./project-list.component.scss']
})
export class ProjectListComponent implements OnInit {
  private readonly projectService = inject(ProjectService);

  protected readonly AppState = AppState;

  private router = inject(Router);
  projects: Project[] = [];
  displayedColumns = ['select', 'name', 'owner', 'created'];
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

  addData() {
    this.router.navigate(['manage-data/project/add/']);
  }

  deleteData(idProject: number | undefined) {
    if (idProject) {
      this.projectService.deleteProject(idProject).subscribe({
        next: () => {
          this.ngOnInit(); // Load the updated list again
        },
        error: (error) => {
          this.appState = AppState.Error;
          throw error;
        }
      });
    }
  }

  updateData(idProject: number | undefined) {
    this.router.navigate(['manage-data/project/update/', idProject]);
  }

  viewData(idProject: number){
    this.router.navigate(['manage-data/project/view/', idProject]);
  }
}
