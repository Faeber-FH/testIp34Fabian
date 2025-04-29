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
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';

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
  styleUrls: ['./project-form.component.scss']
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

  protected readonly AppState = AppState;

  private router = inject(Router);

  private fb: FormBuilder = inject(FormBuilder);

  projectForm!: FormGroup;

  appState = AppState.Initializing;

  states: State[] = [];
  phases: Phase[] = [];
  focusTopics: FocusTopic[] = [];
  programs: Program[] = [];
  classEntities: ClassEntity[] = [];
  providers: Provider[] = [];
  projectTypes: ProjectType[] = [];
  colors: Color[] = [];
  scheduleTypes: ScheduleType[] = [];

  selectedState!: State;
  selectedPhase!: Phase;
  selectedFocusTopic!: FocusTopic;
  selectedProgram!: Program;
  selectedClassEntity!: ClassEntity;
  selectedProvider!: Provider;
  selectedProjectType!: ProjectType;
  selectedColor!: Color;
  selectedScheduleType!: ScheduleType;

  ngOnInit() {
    this.appState = AppState.Loading;

    this.getStates();
    this.getPhases();
    this.getFocusTopics();
    this.getPrograms();
    this.getClassEntities();
    this.getProviders();
    this.getProjectTypes();
    this.getColors();
    this.getScheduleTypes();

    this.projectForm = this.fb.group({
      idProject: [null],
      id: ['', Validators.required],
      name: ['', Validators.required],
      owner: ['', Validators.required],
      startDate: ['', Validators.required],
      endDate: ['', Validators.required],
      strategic: [false],
      effortDay: [0, Validators.required],
      dayCost: [0, Validators.required],
      budget: [0, Validators.required],
      points: [0],
      progress: [0],
      state: [this.selectedState, Validators.required],
      phase: [this.selectedPhase, Validators.required],
      focusTopic: [this.selectedFocusTopic, Validators.required],
      program: [this.selectedProgram],
      projectClass: [this.selectedClassEntity],
      provider: [this.selectedProvider],
      projectType: [this.selectedProjectType],
      color: [this.selectedColor],
      scheduleType: [this.selectedScheduleType],
    });
  }

  private getStates() {
    this.stateService.getStates().subscribe({
      next: (data: State[]) => {
        this.states = data;
        if (data.length > 0) {
          this.selectedState = data[0];
        }
      }, error: error => {
        this.appState = AppState.Error;
        throw error;
      }
    });
  }

  private getPhases() {
    this.phaseService.getPhases().subscribe({
      next: (data: Phase[]) => {
        this.phases = data;
        if (data.length > 0) {
          this.selectedPhase = data[0];
        }
      }, error: error => {
        this.appState = AppState.Error;
        throw error;
      }
    });
  }

  private getFocusTopics() {
    this.focusTopicService.getFocusTopics().subscribe({
      next: (data: FocusTopic[]) => {
        this.focusTopics = data;
        if (data.length > 0) {
          this.selectedFocusTopic = data[0];
        }
      }, error: error => {
        this.appState = AppState.Error;
        throw error;
      }
    });
  }

  private getPrograms() {
    this.programService.getPrograms().subscribe({
      next: (data: Program[]) => {
        this.programs = data;
        if (data.length > 0) {
          this.selectedProgram = data[0];
        }
      }, error: error => {
        this.appState = AppState.Error;
        throw error;
      }
    });
  }

  private getClassEntities() {
    this.classEntityService.getClassEntities().subscribe({
      next: (data: ClassEntity[]) => {
        this.classEntities = data;
        if (data.length > 0) {
          this.selectedClassEntity = data[0];
        }
      }, error: error => {
        this.appState = AppState.Error;
        throw error;
      }
    });
  }

  private getProviders() {
    this.providerService.getProviders().subscribe({
      next: (data: Provider[]) => {
        this.providers = data;
        if (data.length > 0) {
          this.selectedProvider = data[0];
        }
      }, error: error => {
        this.appState = AppState.Error;
        throw error;
      }
    });
  }

  private getProjectTypes() {
    this.projectTypeService.getProjectTypes().subscribe({
      next: (data: ProjectType[]) => {
        this.projectTypes = data;
        if (data.length > 0) {
          this.selectedProjectType = data[0];
        }
      }, error: error => {
        this.appState = AppState.Error;
        throw error;
      }
    });
  }

  private getColors() {
    this.colorService.getColors().subscribe({
      next: (data: Color[]) => {
        this.colors = data;
        if (data.length > 0) {
          this.selectedColor = data[0];
        }
      }, error: error => {
        this.appState = AppState.Error;
        throw error;
      }
    });
  }

  private getScheduleTypes() {
    this.scheduleTypeService.getScheduleTypes().subscribe({
      next: (data: ScheduleType[]) => {
        this.scheduleTypes = data;
        if (data.length > 0) {
          this.selectedScheduleType = data[0];
        }
        this.appState = AppState.Ready;
      }, error: error => {
        this.appState = AppState.Error;
        throw error;
      }
    });
  }

  onSubmit() {
    if (this.projectForm.valid) {
      const newProject: Project = this.projectForm.value;
      const date = new Date();

      const pad = (n: number) => n.toString().padStart(2, '0');
      newProject.created = `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}` +
        `T${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`;

      this.projectService.addProject(newProject).subscribe({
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

  onCancel() {
    this.router.navigate(['/manage-data']);
  }
}
