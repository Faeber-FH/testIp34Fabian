import { Component, inject, OnInit, OnDestroy } from '@angular/core';
import { Router } from '@angular/router';
import { CommonModule, DatePipe } from '@angular/common';
import { MatTableModule } from '@angular/material/table';
import { MatRadioModule } from '@angular/material/radio';
import { MatButtonModule } from '@angular/material/button';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';

import { ProjectService } from '../../../services/project.service';
import { Project } from '../../models/project.model';
import { AppState } from '../../models/app-state.model';

@Component({
  selector: 'app-manage-data-overview',
  standalone: true,
  imports: [
    CommonModule,
    MatTableModule,
    MatRadioModule,
    MatButtonModule,
    DatePipe
  ],
  templateUrl: './manage-data-overview.component.html',
  styleUrls: ['./manage-data-overview.component.scss']
})
export class ManageDataOverviewComponent implements OnInit, OnDestroy {
  private readonly projectService = inject(ProjectService);
  private readonly router = inject(Router);
  private readonly destroy$ = new Subject<void>();

  protected readonly AppState = AppState;

  projects: Project[] = [];
  displayedColumns: string[] = ['select', 'name', 'owner', 'created'];
  appState: AppState = AppState.Initializing;
  selectedProject: Project | null = null;

  /**
   * Initializes the component by loading the project data.
   */
  ngOnInit(): void {
    this.loadProjects();
  }

  /**
   * Cleans up subscriptions when the component is destroyed.
   */
  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  /**
   * Loads all projects from the service.
   */
  private loadProjects(): void {
    this.appState = AppState.Loading;
    this.projectService.getProjects()
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (data: Project[]) => {
          this.projects = data;
          this.appState = AppState.Ready;
        },
        error: (error) => {
          console.error('Error loading projects:', error);
          this.appState = AppState.Error;
          // Consider adding user-facing error message here
        }
      });
  }

  /**
   * Selects or deselects a project.
   * If the given project is already selected, it deselects it. Otherwise, it selects the given project.
   * @param project The project to select or deselect.
   */
  select(project: Project): void {
    if (this.selectedProject?.idProject === project.idProject) {
      this.selectedProject = null;
    } else {
      this.selectedProject = project;
    }
  }

  /**
   * Checks if a given project is currently selected.
   * @param project The project to check.
   * @returns True if the project is selected, false otherwise.
   */
  isSelectedProject(project: Project): boolean {
    // In the original code, it was checking by name, which could be problematic if names are not unique.
    // Changed to check by idProject for robustness, assuming idProject is the unique identifier.
    return this.selectedProject ? this.selectedProject.idProject === project.idProject : false;
  }

  /**
   * Navigates to the page for adding new data.
   * This corresponds to the 'choose data screen'.
   */
  addData(): void {
    this.router.navigate(['manage-data/add']);
  }

  /**
   * Deletes the selected project.
   * Requires a project to be selected.
   * @param idProject The ID of the project to delete.
   */
  deleteData(idProject: number | undefined): void {
    if (idProject) {
      this.projectService.deleteProject(idProject)
        .pipe(takeUntil(this.destroy$))
        .subscribe({
          next: () => {
            this.loadProjects(); // Reload the list after deletion
            this.selectedProject = null; // Deselect after deletion
          },
          error: (error) => {
            console.error('Error deleting project:', error);
            this.appState = AppState.Error;
            // Consider adding user-facing error message here
          }
        });
    }
  }

  /**
   * Navigates to the update page for the given project.
   * @param idProject The ID of the project to update.
   */
  updateData(idProject: number | undefined): void {
    if (idProject) {
      this.router.navigate(['manage-data/project/update/', idProject]);
    }
  }

  /**
   * Navigates to the view page for the given project.
   * @param idProject The ID of the project to view.
   */
  viewData(idProject: number | undefined): void {
    if (idProject) {
      this.router.navigate(['manage-data/project/view/', idProject]);
    }
  }
}
