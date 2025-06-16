import { Component, inject, OnInit, OnDestroy } from '@angular/core';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { MatRadioModule } from '@angular/material/radio';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { MatIconModule } from '@angular/material/icon';

import { ProjectService } from '../../../services/project/project.service';
import { Project } from '../../../models/project.model';
import { AppState } from '../../../models/app-state.model';
import { ErrorDisplayComponent } from '../../../error-handling/error-display/error-display.component';
import { SearchFilterComponent } from '../../../commons/search-filter/search-filter.component';

/**
 * TrackProgressOverviewComponent displays a list of projects to track their progress.
 * It allows filtering and navigating to view or update project progress.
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
    ErrorDisplayComponent,
    MatIconModule,
    MatSelectModule,
    SearchFilterComponent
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
  displayedColumns: string[] = ['name', 'parentName', 'points', 'actions'];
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
   * Applies a filter to the project list based on the filter value.
   * @param filterValue The filter value from the search filter component.
   */
  applyFilter(filterValue: string): void {
    this.projects.filter = filterValue.trim().toLowerCase();
  }

  /**
   * Navigates to the update page for the project's progress.
   * @param project The the project to update progress for.
   */
  updateData(project: Project): void {
    this.router.navigate(['track-progress/update/', project.idProject]);
  }

  /**
   * Navigates to the view page for the project's progress.
   * @param idProject The project to view progress for.
   */
  viewData(project: Project): void {
    this.router.navigate(['track-progress/view/', project.idProject]);
  }
}
