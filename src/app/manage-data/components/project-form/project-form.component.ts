import { Component, inject, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ProjectService } from '../../services/project.service';
import { Project } from '../../models/project.model';
import { MatInputModule } from '@angular/material/input';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatButtonModule } from '@angular/material/button';
import { MatGridListModule } from '@angular/material/grid-list';
import { State } from '../../models/state.model';
import { AppState } from '../../models/app-state.model';
import { StateService } from '../../services/state.service';
import { MatSelectModule } from '@angular/material/select';
import { PhaseService } from '../../services/phase.service';
import { Phase } from '../../models/phase.model';
import { FocusTopicService } from '../../services/focus-topic.service';
import { FocusTopic } from '../../models/focus-topic.model';
import { ProgramService } from '../../services/program.service';
import { Program } from '../../models/program.model';
import { ClassEntityService } from '../../services/class-entity.service';
import { ClassEntity } from '../../models/class-entity.model';
import { ProviderService } from '../../services/provider.service';
import { Provider } from '../../models/provider.model';
import { ProjectTypeService } from '../../services/project-type.service';
import { ProjectType } from '../../models/project-type.model';
import { ColorService } from '../../services/color.service';
import { Color } from '../../models/color.model';
import { ScheduleTypeService } from '../../services/schedule-type.service';
import { ScheduleType } from '../../models/schedule-type.model';
import { ActivatedRoute, Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule, MAT_DATE_LOCALE, MAT_DATE_FORMATS, DateAdapter } from '@angular/material/core';
import { MomentDateAdapter } from '@angular/material-moment-adapter';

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

export class ProjectFormComponent implements OnInit {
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
  private router = inject(Router);
  private fb: FormBuilder = inject(FormBuilder);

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

  ngOnInit() {
    this.appState = AppState.Loading;

    const projectIdParam = this.route.snapshot.paramMap.get('id');
    this.isViewMode = this.route.snapshot.url.toString().includes("view");
    this.isEditMode = !!projectIdParam;

    if (this.isEditMode) {
      this.projectId = Number(projectIdParam);
      this.formTitle = this.isViewMode ? 'View Project' : 'Update Project';
      this.loadProject(this.projectId);
    } else {
      this.initializeForm();
      this.loadReferenceData();
    }
  }

  private loadProject(id: number) {
    this.projectService.getProject(id).subscribe({
      next: (project: Project) => {
        this.initializeForm(project);
        this.loadReferenceData();
      },
      error: error => {
        console.error('Error loading project', error);
        this.appState = AppState.Error;
      }
    });
  }

  private initializeForm(project?: Project) {
    this.projectForm = this.fb.group({
      idProject: [{ value: project?.idProject || null, disabled: this.isViewMode }],
      created: [{ value: project?.created || null, disabled: this.isViewMode }],
      id: [{ value: project?.id || '', disabled: this.isViewMode }, Validators.required],
      name: [{ value: project?.name || '', disabled: this.isViewMode }, Validators.required],
      owner: [{ value: project?.owner || '', disabled: this.isViewMode }, Validators.required],
      startDate: [{ value: project?.startDate || '', disabled: this.isViewMode }, Validators.required],
      endDate: [{ value: project?.endDate || '', disabled: this.isViewMode }, Validators.required],
      strategic: [{ value: project?.strategic || false, disabled: this.isViewMode }],
      effortDay: [{ value: project?.effortDay || 0, disabled: this.isViewMode }, Validators.required],
      dayCost: [{ value: project?.dayCost || 0, disabled: this.isViewMode }, Validators.required],
      budget: [{ value: project?.budget || 0, disabled: this.isViewMode }, Validators.required],
      points: [{ value: project?.points || 0, disabled: this.isViewMode }],
      progress: [{ value: project?.progress || 0, disabled: this.isViewMode }],
      state: [{ value: project?.state?.idState || null, disabled: this.isViewMode }, Validators.required],
      phase: [{ value: project?.phase?.idPhase || null, disabled: this.isViewMode }, Validators.required],
      focusTopic: [{ value: project?.focusTopic?.idFocusTopic || null, disabled: this.isViewMode }, Validators.required],
      program: [{ value: project?.program?.idProgram || null, disabled: this.isViewMode }],
      projectClass: [{ value: project?.projectClass?.idClass || null, disabled: this.isViewMode }],
      provider: [{ value: project?.provider?.idProvider || null, disabled: this.isViewMode }],
      projectType: [{ value: project?.projectType?.idProjectType || null, disabled: this.isViewMode }],
      color: [{ value: project?.color?.idColor || null, disabled: this.isViewMode }],
      scheduleType: [{ value: project?.scheduleType?.idScheduleType || null, disabled: this.isViewMode }],
    });
  }

  private loadReferenceData() {
    this.stateService.getStates().subscribe({
      next: (data: State[]) => {
        this.states = data;
        this.phaseService.getPhases().subscribe({
          next: (data: Phase[]) => {
            this.phases = data;
            this.focusTopicService.getFocusTopics().subscribe({
              next: (data: FocusTopic[]) => {
                this.focusTopics = data;
                this.programService.getPrograms().subscribe({
                  next: (data: Program[]) => {
                    this.programs = data;
                    this.classEntityService.getClassEntities().subscribe({
                      next: (data: ClassEntity[]) => {
                        this.classEntities = data;
                        this.providerService.getProviders().subscribe({
                          next: (data: Provider[]) => {
                            this.providers = data;
                            this.projectTypeService.getProjectTypes().subscribe({
                              next: (data: ProjectType[]) => {
                                this.projectTypes = data;
                                this.colorService.getColors().subscribe({
                                  next: (data: Color[]) => {
                                    this.colors = data;
                                    this.scheduleTypeService.getScheduleTypes().subscribe({
                                      next: (data: ScheduleType[]) => {
                                        this.scheduleTypes = data;
                                        this.appState = AppState.Ready;
                                      },
                                      error: this.handleError
                                    });
                                  },
                                  error: this.handleError
                                });
                              },
                              error: this.handleError
                            });
                          },
                          error: this.handleError
                        });
                      },
                      error: this.handleError
                    });
                  },
                  error: this.handleError
                });
              },
              error: this.handleError
            });
          },
          error: this.handleError
        });
      },
      error: this.handleError
    });
  }

  private handleError = (error: unknown) => {
    console.error('Error loading data', error);
    this.appState = AppState.Error;
  }


  onSubmit() {
    if (this.projectForm.valid) {
      const projectData: Project = this.projectForm.value;

      projectData.color = this.colors[this.projectForm.get('color')?.value - 1];
      projectData.scheduleType = this.scheduleTypes[this.projectForm.get('scheduleType')?.value - 1];
      projectData.state = this.states[this.projectForm.get('state')?.value - 1] ?? this.states[0];
      projectData.phase = this.phases[this.projectForm.get('phase')?.value - 1] ?? this.phases[0];
      projectData.focusTopic = this.focusTopics[this.projectForm.get('focusTopic')?.value - 1] ?? this.focusTopics[0];
      projectData.program = this.programs[this.projectForm.get('program')?.value - 1];
      projectData.projectClass = this.classEntities[this.projectForm.get('projectClass')?.value - 1];
      projectData.provider = this.providers[this.projectForm.get('provider')?.value - 1];
      projectData.projectType = this.projectTypes[this.projectForm.get('projectType')?.value - 1];

      const startDateLocal = new Date(projectData.startDate);
      startDateLocal.setMinutes(startDateLocal.getMinutes() - startDateLocal.getTimezoneOffset());
      projectData.startDate = startDateLocal.toISOString();

      const endDateLocal = new Date(projectData.endDate);
      endDateLocal.setMinutes(endDateLocal.getMinutes() - endDateLocal.getTimezoneOffset());
      projectData.endDate = endDateLocal.toISOString();

      if (this.isEditMode) {
        this.projectService.updateProject(projectData).subscribe({
          next: project => {
            console.log('Project updated successfully', project);
            this.router.navigate(['/manage-data'])
          },
          error: error => {
            console.error('Error updating project', error);
          }
        });
      } else {
        this.projectService.addProject(projectData).subscribe({
          next: project => {
            console.log('Project created successfully', project);
            this.projectForm.reset();
            this.router.navigate(['/manage-data'])
          },
          error: error => {
            console.error('Error creating project', error);
          }
        });
      }
    }
  }

  onCancel() {
    this.router.navigate(['/manage-data']);
  }
}
