import {Component, HostListener, inject, OnInit} from '@angular/core';
import {ProjectService} from '../../../manage-data/services/project.service';
import {StateService} from '../../../manage-data/services/state.service';
import {PhaseService} from '../../../manage-data/services/phase.service';
import {ActivatedRoute, Router} from '@angular/router';
import {FormBuilder, FormGroup, ReactiveFormsModule, Validators} from '@angular/forms';
import {State} from '../../../manage-data/models/state.model';
import {Phase} from '../../../manage-data/models/phase.model';
import {Project} from '../../../manage-data/models/project.model';
import {catchError, EMPTY, forkJoin} from 'rxjs';
import { AppState } from '../../../manage-data/models/app-state.model';
import {MatGridListModule} from '@angular/material/grid-list';
import {MatFormFieldModule} from '@angular/material/form-field';
import {MatInputModule} from '@angular/material/input';
import {MatSelectModule} from '@angular/material/select';
import {MatButtonModule} from '@angular/material/button';
import {NgIf} from '@angular/common';

@Component({
  selector: 'app-track-form',
  imports: [
    MatGridListModule,
    MatFormFieldModule,
    ReactiveFormsModule,
    MatInputModule,
    MatSelectModule,
    MatButtonModule,
    NgIf
  ],
  templateUrl: './track-form.component.html',
  styleUrl: './track-form.component.scss'
})
export class TrackFormComponent implements OnInit {
  private readonly projectService = inject(ProjectService);
  private readonly stateService = inject(StateService);
  private readonly phaseService = inject(PhaseService);
  private readonly route = inject(ActivatedRoute);
  private router = inject(Router);
  private fb: FormBuilder = inject(FormBuilder);

  protected readonly AppState = AppState;
  projectForm!: FormGroup;
  appState = AppState.Initializing;
  isEditMode = false;
  isViewMode = false;
  projectId: number | null = null;
  formTitle = '';

  states: State[] = [];
  phases: Phase[] = [];

  ngOnInit() {
    this.appState = AppState.Loading;

    const projectIdParam = this.route.snapshot.paramMap.get('id');
    this.isViewMode = this.route.snapshot.url.toString().includes("view");
    this.isEditMode = !!projectIdParam;

    if (this.isEditMode) {
      this.projectId = Number(projectIdParam);
      this.formTitle = this.isViewMode ? 'View Progress' : 'Update Progress';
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
      name: [{ value: project?.name || '', disabled: true }, Validators.required],
      progress: [{ value: project?.progress || 0, disabled: this.isViewMode }],
      state: [{ value: project?.state?.idState || null, disabled: this.isViewMode }, Validators.required],
      phase: [{ value: project?.phase?.idPhase || null, disabled: this.isViewMode }, Validators.required],
    });
  }

  private loadReferenceData() {
    forkJoin({
      states: this.stateService.getStates(),
      phases: this.phaseService.getPhases(),
    }).pipe(
      catchError(error => {
        this.handleError(error);
        return EMPTY;
      })
    ).subscribe(results => {
      this.states = results.states;
      this.phases = results.phases;
      this.appState = AppState.Ready;
    });
  }

  private handleError = (error: unknown) => {
    console.error('Error loading data', error);
    this.appState = AppState.Error;
  }


  onSubmit() {
    if (this.projectForm.valid) {
      const projectData: Project = this.projectForm.value;

      projectData.state = this.states[this.projectForm.get('state')?.value - 1] ?? this.states[0];
      projectData.phase = this.phases[this.projectForm.get('phase')?.value - 1] ?? this.phases[0];

      this.projectService.updateProgress(projectData).subscribe({
        next: project => {
          console.log('Project updated successfully', project);
          this.router.navigate(['/track-progress']);
        },
        error: error => {
          console.error('Error updating project', error);
        }
      });
    }
  }

  @HostListener('document:keydown.escape', ['$event'])
  onEscapePressed() {
    this.onCancel();
  }

  onCancel() {
    this.router.navigate(['/track-progress']);
  }
}
