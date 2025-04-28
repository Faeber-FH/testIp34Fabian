import {Component, inject, Input, OnInit} from '@angular/core';
import {FormBuilder, FormGroup, ReactiveFormsModule, Validators} from '@angular/forms';
import {Project} from "../../models/project.model";
import {MatFormFieldModule} from "@angular/material/form-field";
import {MatSelectModule} from "@angular/material/select";
import {MatInputModule} from "@angular/material/input";
import {MatCheckboxModule} from "@angular/material/checkbox";
import {MatButtonModule} from "@angular/material/button";
import {MatGridListModule} from "@angular/material/grid-list";
import {State} from "../../models/state.model";
import {Phase} from "../../models/phase.model";
import {FocusTopic} from "../../models/focus-topic.model";
import {Program} from "../../models/program.model";
import {ClassEntity} from "../../models/class-entity.model";
import {Provider} from "../../models/provider.model";
import {ProjectType} from "../../models/project-type.model";
import {Color} from "../../models/color.model";
import {ScheduleType} from "../../models/schedule-type.model";
import {AppState} from "../../models/app-state.model";
import {ProjectService} from "../../services/project.service";
import {StateService} from "../../services/state.service";
import {PhaseService} from "../../services/phase.service";
import {FocusTopicService} from "../../services/focus-topic.service";
import {ProgramService} from "../../services/program.service";
import {ClassEntityService} from "../../services/class-entity.service";
import {ProviderService} from "../../services/provider.service";
import {ProjectTypeService} from "../../services/project-type.service";
import {ColorService} from "../../services/color.service";
import {ScheduleTypeService} from "../../services/schedule-type.service";
import {Router} from "@angular/router";

@Component({
    selector: 'app-project-update-form',
    imports: [
        ReactiveFormsModule,
        MatFormFieldModule,
        MatInputModule,
        MatCheckboxModule,
        MatButtonModule,
        MatGridListModule,
        MatSelectModule,
    ],
    templateUrl: './project-update-form.component.html',
    styleUrl: './project-update-form.component.scss'
})
export class ProjectUpdateFormComponent implements OnInit {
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
    protected readonly window = window;

    private router = inject(Router);

    private fb: FormBuilder = inject(FormBuilder);

    projectUpdateForm!: FormGroup;

    appState = AppState.Initializing;

    @Input() project!: Project;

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

        console.log(this.project);

        this.getStates();

        this.projectUpdateForm = this.fb.group({
            idProject: [this.project.idProject],
            created: [this.project.created],
            id: [this.project.id, Validators.required],
            name: [this.project.name, Validators.required],
            owner: [this.project.owner, Validators.required],
            startDate: [this.project.startDate, Validators.required],
            endDate: [this.project.endDate, Validators.required],
            strategic: [this.project.strategic],
            effortDay: [this.project.effortDay, Validators.required],
            dayCost: [this.project.dayCost, Validators.required],
            budget: [this.project.budget, Validators.required],
            points: [this.project.points],
            progress: [this.project.progress],
            state: [this.project.state, Validators.required],
            phase: [this.project.phase, Validators.required],
            focusTopic: [this.project.focusTopic, Validators.required],
            program: [this.project.program],
            projectClass: [this.project.projectClass],
            provider: [this.project.provider],
            projectType: [this.project.projectType],
            color: [this.project.color],
            scheduleType: [this.project.scheduleType],
        });
    }

    private getStates() {
        this.stateService.getStates().subscribe({
            next: (data: State[]) => {
                this.states = data;
                if (data.length > 0) {
                    this.selectedState = data[0];
                }
                this.getPhases();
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
                this.getFocusTopics();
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
                this.getPrograms();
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
                this.getClassEntities();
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
                this.getProviders();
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
                this.getProjectTypes();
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
                this.getColors();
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
                this.getScheduleTypes();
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
        if (this.projectUpdateForm.valid) {
            const newProject: Project = this.projectUpdateForm.value;
            this.projectService.updateProject(newProject).subscribe({
                next: project => {
                    console.log('Project saved successfully', project);
                    this.router.navigate(['/manage-data'])
                    window.location.reload();
                },
                error: error => {
                    console.error('Error saving project', error);
                }
            });
        }
    }

    onCancel() {
        this.router.navigate(['/manage-data'])
        window.location.reload();
    }
}
