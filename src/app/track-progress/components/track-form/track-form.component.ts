import {Component, HostListener, inject, OnInit, OnDestroy} from '@angular/core';
import {ProjectService} from '../../../services/project.service';
import {StateService} from '../../../services/state.service';
import {PhaseService} from '../../../services/phase.service';
import {ActivatedRoute, Router} from '@angular/router';
import {FormBuilder, FormGroup, ReactiveFormsModule, Validators} from '@angular/forms';
import {State} from '../../../models/state.model';
import {Phase} from '../../../models/phase.model';
import {Project} from '../../../models/project.model';
import {catchError, EMPTY, forkJoin, Subject, takeUntil} from 'rxjs';
import { AppState } from '../../../models/app-state.model';
import {MatGridListModule} from '@angular/material/grid-list';
import {MatFormFieldModule} from '@angular/material/form-field';
import {MatInputModule} from '@angular/material/input';
import {MatSelectModule} from '@angular/material/select';
import {MatButtonModule} from '@angular/material/button';
import {NgIf} from '@angular/common';
import { ErrorDisplayComponent } from '../../../shared/components/error-display/error-display.component';

@Component({
  selector: 'app-track-form',
  standalone: true,
  imports: [
    MatGridListModule,
    MatFormFieldModule,
    ReactiveFormsModule,
    MatInputModule,
    MatSelectModule,
    MatButtonModule,
    NgIf,
    ErrorDisplayComponent
  ],
  templateUrl: './track-form.component.html',
  styleUrl: './track-form.component.scss'
})
export class TrackFormComponent implements OnInit, OnDestroy {
  private readonly projectService = inject(ProjectService);
  private readonly stateService = inject(StateService);
  private readonly phaseService = inject(PhaseService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly fb: FormBuilder = inject(FormBuilder);
  private readonly destroy$ = new Subject<void>();

  protected readonly AppState = AppState;
  projectForm!: FormGroup;
  appState = AppState.Initializing;
  isEditMode = false;
  isViewMode = false;
  projectId: number | null = null;
  formTitle = '';
  errorMessage = 'Error loading project data';

  states: State[] = [];
  phases: Phase[] = [];

  /**
   * Initializes the component.
   * Sets up the form based on whether it's an edit/view or add scenario.
   * Loads necessary data.
   */
  ngOnInit(): void {
    this.appState = AppState.Loading;

    const projectIdParam = this.route.snapshot.paramMap.get('id');
    this.isViewMode = this.route.snapshot.url.toString().includes("view");
    this.isEditMode = !!projectIdParam;

    if (this.isEditMode) {
      this.projectId = Number(projectIdParam);
      this.formTitle = this.isViewMode ? 'View Progress' : 'Update Progress';
      this.loadProject(this.projectId);
    } else {
      this.handleLoadingError(new Error('No project ID provided'), 'project ID');
    }
  }

  /**
   * Cleans up subscriptions when the component is destroyed.
   */
  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  /**
   * Loads project data for editing or viewing.
   * @param id The ID of the project to load.
   */
  private loadProject(id: number): void {
    this.projectService.getProject(id)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (project: Project) => {
          this.initializeForm(project);
          this.loadReferenceData();
        },
        error: (error) => {
          this.handleLoadingError(error, 'project');
        }
      });
  }

  /**
   * Initializes the form with optional project data.
   * Disables fields if in view mode.
   * @param project Optional project data to populate the form.
   */
  private initializeForm(project?: Project): void {
    this.projectForm = this.fb.group({
      name: [{ value: project?.name ?? '', disabled: true }, Validators.required],
      progress: [{ value: project?.progress ?? 0, disabled: this.isViewMode }, [Validators.required, Validators.min(0), Validators.max(100)]],
      state: [{ value: project?.state?.idState ?? null, disabled: this.isViewMode }, Validators.required],
      phase: [{ value: project?.phase?.idPhase ?? null, disabled: this.isViewMode }, Validators.required],
    });

    if (this.isViewMode) {
      this.projectForm.disable();
    }
  }

  /**
   * Loads reference data (states, phases) for the form dropdowns.
   */
  private loadReferenceData(): void {
    forkJoin({
      states: this.stateService.getStates(),
      phases: this.phaseService.getPhases(),
    })
    .pipe(
      takeUntil(this.destroy$),
      catchError(error => {
        this.handleLoadingError(error, 'reference data');
        return EMPTY;
      })
    )
    .subscribe(results => {
      this.states = results.states;
      this.phases = results.phases;
      this.appState = AppState.Ready;
    });
  }

  /**
   * Centralized error handler for data loading operations.
   * @param error The error object.
   * @param dataType Description of the data type being loaded.
   */
  private handleLoadingError(error: unknown, dataType: string): void {
    this.errorMessage = `Error loading ${dataType}`;
    console.error(this.errorMessage, error);
    this.appState = AppState.Error;
  }

  /**
   * Handles form submission for updating project progress.
   * Constructs the payload and calls the service.
   */
  onSubmit(): void {
    if (this.projectForm.invalid || !this.projectId) {
      return;
    }

    const formValues = this.projectForm.getRawValue();

    const selectedState = this.states.find(s => s.idState === formValues.state);
    const selectedPhase = this.phases.find(p => p.idPhase === formValues.phase);

    if (!selectedState || !selectedPhase) {
      this.errorMessage = 'Selected state or phase not found. Cannot submit.';
      console.error(this.errorMessage);
      this.appState = AppState.Error;
      return;
    }

    const projectUpdatePayload: Partial<Project> = {
      idProject: this.projectId,
      progress: formValues.progress,
      state: selectedState,
      phase: selectedPhase,
    };

    this.projectService.updateProgress(projectUpdatePayload as Project)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (updatedProject: Project) => {
          console.log('Project progress updated successfully', updatedProject);
          this.router.navigate(['/track-progress']);
        },
        error: (error) => {
          this.errorMessage = 'Error updating project progress';
          console.error(this.errorMessage, error);
          this.appState = AppState.Error;
        }
      });
  }

  /**
   * Handles Escape key press for form cancellation.
   */
  @HostListener('document:keydown.escape', ['$event'])
  onEscapePressed(): void {
    this.onCancel();
  }

  /**
   * Navigates back to the track progress overview page.
   */
  onCancel(): void {
    this.router.navigate(['/track-progress']);
  }
}
