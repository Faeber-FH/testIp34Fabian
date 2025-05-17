import {Component, HostListener, inject, OnInit, OnDestroy} from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ProjectService } from '../../../services/project.service';
import { Project } from '../../../models/project.model';
import { MatInputModule } from '@angular/material/input';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatButtonModule } from '@angular/material/button';
import { MatGridListModule } from '@angular/material/grid-list';
import { State } from '../../../models/state.model';
import { AppState } from '../../../models/app-state.model';
import { StateService } from '../../../services/state.service';
import { MatSelectModule } from '@angular/material/select';
import { PhaseService } from '../../../services/phase.service';
import { Phase } from '../../../models/phase.model';
import { FocusTopicService } from '../../../services/focus-topic.service';
import { FocusTopic } from '../../../models/focus-topic.model';
import { ProgramService } from '../../../services/program.service';
import { Program } from '../../../models/program.model';
import { ClassEntityService } from '../../../services/class-entity.service';
import { ClassEntity } from '../../../models/class-entity.model';
import { ProviderService } from '../../../services/provider.service';
import { Provider } from '../../../models/provider.model';
import { ProjectTypeService } from '../../../services/project-type.service';
import { ProjectType } from '../../../models/project-type.model';
import { ColorService } from '../../../services/color.service';
import { Color } from '../../../models/color.model';
import { ScheduleTypeService } from '../../../services/schedule-type.service';
import { ScheduleType } from '../../../models/schedule-type.model';
import { ActivatedRoute, Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule, MAT_DATE_LOCALE, MAT_DATE_FORMATS, DateAdapter } from '@angular/material/core';
import { MomentDateAdapter } from '@angular/material-moment-adapter';
import { forkJoin, EMPTY, catchError, Subject, takeUntil } from 'rxjs';

const MY_DATE_FORMAT = {
  parse: {
    dateInput: 'DD.MM.YYYY',
  },
  display: {
    dateInput: 'DD.MM.YYYY',
    monthYearLabel: 'MMMM YYYY',
    dateA11yLabel: 'LL',
    monthYearA11yLabel: 'MMMM YYYY'
  }
};

@Component({
  selector: 'app-project-form',
  standalone: true,
  templateUrl: './project-form.component.html',
  imports: [
    ReactiveFormsModule,
    MatFormFieldModule,
    MatInputModule,
    MatCheckboxModule,
    MatButtonModule,
    MatGridListModule,
    CommonModule,
    MatDatepickerModule,
    MatNativeDateModule,
    MatSelectModule,
  ],
  styleUrls: ['./project-form.component.scss'],
  providers: [
    {
      provide: DateAdapter,
      useClass: MomentDateAdapter,
      deps: [MAT_DATE_LOCALE],
    },
    { provide: MAT_DATE_FORMATS, useValue: MY_DATE_FORMAT },
  ]
})
export class ProjectFormComponent implements OnInit, OnDestroy {
  private readonly projectService = inject(ProjectService);
  private readonly stateService = inject(StateService);
  private readonly phaseService = inject(PhaseService);
  private readonly focusTopicService = inject(FocusTopicService);
  private readonly programService = inject(ProgramService);
  private readonly classEntityService = inject(ClassEntityService);
  private readonly providerService = inject(ProviderService);
  private readonly projectTypeService = inject(ProjectTypeService);
  private readonly colorService = inject(ColorService);
  private readonly scheduleTypeService = inject(ScheduleTypeService);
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
  formTitle = 'Add Project';

  states: State[] = [];
  phases: Phase[] = [];
  focusTopics: FocusTopic[] = [];
  programs: Program[] = [];
  classEntities: ClassEntity[] = [];
  providers: Provider[] = [];
  projectTypes: ProjectType[] = [];
  colors: Color[] = [];
  scheduleTypes: ScheduleType[] = [];

  /**
   * Initializes the component: sets up mode (add/edit/view),
   * initializes the form, and loads data accordingly.
   */
  ngOnInit(): void {
    this.appState = AppState.Loading;
    this.initializeForm();

    const projectIdParam = this.route.snapshot.paramMap.get('id');
    this.isViewMode = this.route.snapshot.url.toString().includes("view");
    this.isEditMode = !!projectIdParam;

    if (this.isEditMode && projectIdParam) {
      this.projectId = Number(projectIdParam);
      this.formTitle = this.isViewMode ? 'View Project' : 'Update Project';
      this.loadProject(this.projectId);
    } else {
      this.formTitle = 'Add Project';
      this.loadReferenceData();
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
   * Loads an existing project's data, patches the form values,
   * and then triggers loading of reference data.
   * @param id The ID of the project to load.
   */
  private loadProject(id: number): void {
    this.projectService.getProject(id)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (project: Project) => {
          this.projectForm.patchValue(project);
          if (this.isViewMode) {
            this.projectForm.disable();
          }
          this.loadReferenceData();
        },
        error: (error) => this.handleLoadingError(error, 'project')
      });
  }

  /**
   * Initializes the project form with structure and default values/validators.
   * Disables fields based on current mode (edit/view).
   */
  private initializeForm(): void {
    this.projectForm = this.fb.group({
      idProject: [{ value: null, disabled: this.isViewMode || this.isEditMode }],
      created: [{ value: null, disabled: this.isViewMode || this.isEditMode }],
      id: [{ value: '', disabled: this.isViewMode }, Validators.required],
      name: [{ value: '', disabled: this.isViewMode }, Validators.required],
      owner: [{ value: '', disabled: this.isViewMode }, Validators.required],
      startDate: [{ value: null, disabled: this.isViewMode }, Validators.required],
      endDate: [{ value: null, disabled: this.isViewMode }, Validators.required],
      strategic: [{ value: false, disabled: this.isViewMode }],
      effortDay: [{ value: 0, disabled: this.isViewMode }, [Validators.required, Validators.min(0)]],
      dayCost: [{ value: 0, disabled: this.isViewMode }, [Validators.required, Validators.min(0)]],
      budget: [{ value: 0, disabled: this.isViewMode }, [Validators.required, Validators.min(0)]],
      points: [{ value: 0, disabled: this.isViewMode }, [Validators.min(0), Validators.max(30)]],
      progress: [{ value: 0, disabled: this.isViewMode }, [Validators.min(0), Validators.max(100)]],
      state: [{ value: null, disabled: this.isViewMode }, Validators.required],
      phase: [{ value: null, disabled: this.isViewMode }, Validators.required],
      focusTopic: [{ value: null, disabled: this.isViewMode }, Validators.required],
      program: [{ value: null, disabled: this.isViewMode }],
      projectClass: [{ value: null, disabled: this.isViewMode }],
      provider: [{ value: null, disabled: this.isViewMode }],
      projectType: [{ value: null, disabled: this.isViewMode }],
      color: [{ value: null, disabled: this.isViewMode }],
      scheduleType: [{ value: null, disabled: this.isViewMode }],
    });

    if (this.isViewMode) {
      this.projectForm.disable();
    }
  }

  /**
   * Loads all reference data (dropdown values) needed for the form.
   */
  private loadReferenceData(): void {
    this.appState = AppState.Loading;
    forkJoin({
      states: this.stateService.getStates(),
      phases: this.phaseService.getPhases(),
      focusTopics: this.focusTopicService.getFocusTopics(),
      programs: this.programService.getPrograms(),
      classEntities: this.classEntityService.getClassEntities(),
      providers: this.providerService.getProviders(),
      projectTypes: this.projectTypeService.getProjectTypes(),
      colors: this.colorService.getColors(),
      scheduleTypes: this.scheduleTypeService.getScheduleTypes()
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
      this.focusTopics = results.focusTopics;
      this.programs = results.programs;
      this.classEntities = results.classEntities;
      this.providers = results.providers;
      this.projectTypes = results.projectTypes;
      this.colors = results.colors;
      this.scheduleTypes = results.scheduleTypes;
      this.appState = AppState.Ready;
    });
  }

  /**
   * Centralized error handler for data loading operations.
   * @param error The error object from the failed observable.
   * @param dataType A string describing the type of data that failed to load (e.g., 'project', 'reference data').
   */
  private handleLoadingError(error: unknown, dataType: string): void {
    console.error(`Error loading ${dataType}`, error);
    this.appState = AppState.Error;
  }

  /**
   * Handles form submission. Validates form, prepares data, and calls add or update service.
   */
  onSubmit(): void {
    if (this.projectForm.invalid) {
      return;
    }

    const formValues = this.projectForm.getRawValue();

    const projectData: Partial<Project> = {
      ...formValues,
      state: this.states.find(s => s.idState === formValues.state) || null,
      phase: this.phases.find(p => p.idPhase === formValues.phase) || null,
      focusTopic: this.focusTopics.find(ft => ft.idFocusTopic === formValues.focusTopic) || null,
      program: formValues.program ? this.programs.find(p => p.idProgram === formValues.program) : null,
      projectClass: formValues.projectClass ? this.classEntities.find(c => c.idClass === formValues.projectClass) : null,
      provider: formValues.provider ? this.providers.find(p => p.idProvider === formValues.provider) : null,
      projectType: formValues.projectType ? this.projectTypes.find(pt => pt.idProjectType === formValues.projectType) : null,
      color: formValues.color ? this.colors.find(c => c.idColor === formValues.color) : null,
      scheduleType: formValues.scheduleType ? this.scheduleTypes.find(st => st.idScheduleType === formValues.scheduleType) : null,
    };

    if (formValues.startDate) {
      const startDate = new Date(formValues.startDate);
      projectData.startDate = new Date(Date.UTC(startDate.getFullYear(), startDate.getMonth(), startDate.getDate())).toISOString();
    }
    if (formValues.endDate) {
      const endDate = new Date(formValues.endDate);
      projectData.endDate = new Date(Date.UTC(endDate.getFullYear(), endDate.getMonth(), endDate.getDate())).toISOString();
    }

    if (this.isEditMode) {
      this.projectService.updateProject(projectData as Project)
        .pipe(takeUntil(this.destroy$))
        .subscribe({
          next: updatedProject => {
            console.log('Project updated successfully', updatedProject);
            this.router.navigate(['/manage-data']);
          },
          error: error => console.error('Error updating project', error)
        });
    } else {
      delete projectData.idProject;
      delete projectData.created;
      this.projectService.addProject(projectData as Project)
        .pipe(takeUntil(this.destroy$))
        .subscribe({
          next: newProject => {
            console.log('Project created successfully', newProject);
            this.projectForm.reset();
            this.router.navigate(['/manage-data']);
          },
          error: error => console.error('Error creating project', error)
        });
    }
  }

  /**
   * Handles the Escape key press to navigate away from the form.
   */
  @HostListener('document:keydown.escape', ['$event'])
  onEscapePressed(): void {
    this.onCancel();
  }

  /**
   * Navigates away from the form based on the current mode.
   */
  onCancel(): void {
    if (this.isEditMode || this.isViewMode) {
      this.router.navigate(['/manage-data']);
    } else {
      this.router.navigate(['/manage-data/add']);
    }
  }
}
