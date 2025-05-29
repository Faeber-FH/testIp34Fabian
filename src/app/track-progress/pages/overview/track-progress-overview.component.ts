import { Component, inject, OnInit, OnDestroy } from '@angular/core';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common'; // CommonModule for @if, etc.
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { MatRadioModule } from '@angular/material/radio';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';

import { ProjectService } from '../../../services/project.service';
import { Project } from '../../../models/project.model';
import { AppState } from '../../../models/app-state.model';
import { ErrorDisplayComponent } from '../../../shared/components/error-display/error-display.component';

/**
 * TrackProgressOverviewComponent displays a list of projects to track their progress.
 * It allows filtering, selecting, and navigating to view or update project progress.
 */
@Component({
  selector: 'app-track-progress-overview',
  standalone: true,
  imports: [
    CommonModule,
    MatTableModule,
    MatFormFieldModule,
    MatInputModule,
    MatRadioModule,
    MatButtonModule,
    ErrorDisplayComponent
  ],
  templateUrl: './track-progress-overview.component.html',
  styleUrls: ['./track-progress-overview.component.scss']
})
export class TrackProgressOverviewComponent implements OnInit, OnDestroy {
  private readonly projectService = inject(ProjectService);
  private readonly router = inject(Router);
  private readonly destroy$ = new Subject<void>();

  protected readonly AppState = AppState;

  projects = new MatTableDataSource<Project>();
  displayedColumns: string[] = ['select', 'name', 'parentName', 'points'];
  appState: AppState = AppState.Initializing;
  selectedProject: Project | null = null;
  errorMessage = 'Error loading projects';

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
   * Loads all projects from the service and sets up filtering.
   */
  private loadProjects(): void {
    this.appState = AppState.Loading;
    this.projectService.getProjects()
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (data: Project[]) => {
          this.projects.data = data;

          // project filtering
          this.projects.filterPredicate = (row: Project, filter: string) => {
            const f = filter.trim().toLowerCase();
            const focusTopicName = row.focusTopic?.name?.toLowerCase() || '';
            return row.name.toLowerCase().includes(f)
              || focusTopicName.includes(f)
              || row.points.toString().includes(f);
          };

          this.appState = AppState.Ready;
        },
        error: (error) => {
          this.errorMessage = 'Error loading projects';
          console.error(this.errorMessage, error);
          this.appState = AppState.Error;
        }
      });
  }

  /**
   * Applies a filter to the project list based on the input event.
   * @param event The input event from the search field.
   */
  applyFilter(event: Event): void {
    const filterValue = (event.target as HTMLInputElement).value;
    this.projects.filter = filterValue.trim().toLowerCase();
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
   * Checks if a given project is currently selected by its ID.
   * @param project The project to check.
   * @returns True if the project is selected, false otherwise.
   */
  isSelectedProject(project: Project): boolean {
    return this.selectedProject ? this.selectedProject.idProject === project.idProject : false;
  }

  /**
   * Navigates to the update page for the selected project's progress.
   * @param idProject The ID of the project to update progress for.
   */
  updateData(idProject: number | undefined): void {
    if (idProject) {
      this.router.navigate(['track-progress/update/', idProject]);
    }
  }

  /**
   * Navigates to the view page for the selected project's progress.
   * @param idProject The ID of the project to view progress for.
   */
  viewData(idProject: number | undefined): void {
    if (idProject) {
      this.router.navigate(['track-progress/view/', idProject]);
    }
  }
}
