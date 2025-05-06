import { Component, inject, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Project } from "../../models/project.model";
import { MatFormFieldModule } from "@angular/material/form-field";
import { MatSelectModule } from "@angular/material/select";
import { MatInputModule } from "@angular/material/input";
import { MatCheckboxModule } from "@angular/material/checkbox";
import { MatButtonModule } from "@angular/material/button";
import { MatGridListModule } from "@angular/material/grid-list";
import { State } from "../../models/state.model";
import { Phase } from "../../models/phase.model";
import { FocusTopic } from "../../models/focus-topic.model";
import { Program } from "../../models/program.model";
import { ClassEntity } from "../../models/class-entity.model";
import { Provider } from "../../models/provider.model";
import { ProjectType } from "../../models/project-type.model";
import { Color } from "../../models/color.model";
import { ScheduleType } from "../../models/schedule-type.model";
import { AppState } from "../../models/app-state.model";
import { ProjectService } from "../../services/project.service";
import { StateService } from "../../services/state.service";
import { PhaseService } from "../../services/phase.service";
import { FocusTopicService } from "../../services/focus-topic.service";
import { ProgramService } from "../../services/program.service";
import { ClassEntityService } from "../../services/class-entity.service";
import { ProviderService } from "../../services/provider.service";
import { ProjectTypeService } from "../../services/project-type.service";
import { ColorService } from "../../services/color.service";
import { ScheduleTypeService } from "../../services/schedule-type.service";
import { Router } from "@angular/router";
import { CommonModule } from "@angular/common";
import { MatDatepickerModule } from "@angular/material/datepicker";
import { MatNativeDateModule } from "@angular/material/core";
import { ActivatedRoute } from '@angular/router';

@Component({
    selector: 'app-project-update-form',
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
    private readonly route = inject(ActivatedRoute);

    protected readonly AppState = AppState;
    protected readonly window = window;

    private router = inject(Router);

    private fb: FormBuilder = inject(FormBuilder);

    projectUpdateForm!: FormGroup;

    appState = AppState.Initializing;

    project!: Project;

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

        this.getProject();
    }

    private getProject() {
        const projectToEditId = this.route.snapshot.paramMap.get('id');
        if (projectToEditId) {
            this.projectService.getProject(Number(projectToEditId)).subscribe({
                next: (data: Project) => {
                    this.project = data;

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
                        state: [this.project.state?.idState, Validators.required],
                        phase: [this.project.phase?.idPhase, Validators.required],
                        focusTopic: [this.project.focusTopic?.idFocusTopic, Validators.required],
                        program: [this.project.program?.idProgram],
                        projectClass: [this.project.projectClass?.idClass],
                        provider: [this.project.provider?.idProvider],
                        projectType: [this.project.projectType?.idProjectType],
                        color: [this.project.color?.idColor],
                        scheduleType: [this.project.scheduleType?.idScheduleType],
                    });

                    this.getStates();
                }, error: error => {
                    this.appState = AppState.Error;
                    throw error;
                }
            });
        } else {
            console.error('Invalid project ID');
        }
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
            const updatedProject: Project = this.projectUpdateForm.value;

            updatedProject.color = this.colors[this.projectUpdateForm.get('color')?.value - 1];
            updatedProject.scheduleType = this.scheduleTypes[this.projectUpdateForm.get('scheduleType')?.value - 1];
            updatedProject.state = this.states[this.projectUpdateForm.get('state')?.value - 1] ?? this.states[0];
            updatedProject.phase = this.phases[this.projectUpdateForm.get('phase')?.value - 1] ?? this.phases[0];
            updatedProject.focusTopic = this.focusTopics[this.projectUpdateForm.get('focusTopic')?.value - 1] ?? this.focusTopics[0];
            updatedProject.program = this.programs[this.projectUpdateForm.get('program')?.value - 1];
            updatedProject.projectClass = this.classEntities[this.projectUpdateForm.get('projectClass')?.value - 1];
            updatedProject.provider = this.providers[this.projectUpdateForm.get('provider')?.value - 1];
            updatedProject.projectType = this.projectTypes[this.projectUpdateForm.get('projectType')?.value - 1];

            this.projectService.updateProject(updatedProject).subscribe({
                next: project => {
                    console.log('Project updated successfully', project);
                    this.router.navigate(['/manage-data'])
                },
                error: error => {
                    console.error('Error updating project', error);
                }
            });
        }
    }

    onCancel() {
        this.router.navigate(['/manage-data'])
    }
}
