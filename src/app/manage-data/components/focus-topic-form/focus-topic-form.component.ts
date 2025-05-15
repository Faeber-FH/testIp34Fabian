import {Component, HostListener, inject, OnInit} from '@angular/core';
import {FormBuilder, FormGroup, ReactiveFormsModule, Validators} from '@angular/forms';
import {FocusTopicService} from '../../services/focus-topic.service';
import {ActionField} from '../../models/action-field.model';
import {ActionFieldService} from '../../services/action-field.service';
import {MatFormFieldModule} from "@angular/material/form-field";
import {MatSelectModule} from "@angular/material/select";
import {MatInputModule} from "@angular/material/input";
import {MatCheckboxModule} from "@angular/material/checkbox";
import {MatButtonModule} from "@angular/material/button";
import {MatGridListModule} from "@angular/material/grid-list";
import {AppState} from '../../models/app-state.model';
import {ActivatedRoute, Router} from '@angular/router';
import {FocusTopic} from '../../models/focus-topic.model';
import {catchError, EMPTY, forkJoin} from 'rxjs';
import {CommonModule} from '@angular/common';

@Component({
  selector: 'app-focus-topic-form',
  templateUrl: './focus-topic-form.component.html',
  styleUrls: ['./focus-topic-form.component.scss'],
  imports: [
    ReactiveFormsModule,
    MatFormFieldModule,
    MatInputModule,
    MatCheckboxModule,
    MatButtonModule,
    MatGridListModule,
    MatSelectModule,
    CommonModule
  ],
  standalone: true,

})

export class FocusTopicFormComponent implements OnInit {
  private readonly focusTopicService = inject(FocusTopicService);
  private readonly actionFieldService = inject(ActionFieldService);
  private readonly route = inject(ActivatedRoute);
  private router = inject(Router);
  private fb: FormBuilder = inject(FormBuilder);

  protected readonly AppState = AppState;
  focusTopicForm!: FormGroup;
  appState = AppState.Initializing;
  isEditMode = false;
  isViewMode = false;
  focusTopicId: number | null = null;
  formTitle = 'Add Focus Topic';

  actionFields: ActionField[] = [];

  ngOnInit() {
    this.appState = AppState.Loading;

    const focusTopicIdParam = this.route.snapshot.paramMap.get('id');
    this.isViewMode = this.route.snapshot.url.toString().includes("view");
    this.isEditMode = !!focusTopicIdParam;

    if (this.isEditMode) {
      this.focusTopicId = Number(focusTopicIdParam);
      this.formTitle = this.isViewMode ? 'View Focus Topic' : 'Update Focus Topic';
      this.loadFocusTopic(this.focusTopicId);
      console.log(this.appState);
      console.log(this.focusTopicForm);
    } else {
      this.initializeForm();
      this.loadReferenceData();
    }
  }

  private loadFocusTopic(id: number) {
    this.focusTopicService.getFocusTopic(id).subscribe({
      next: (focusTopic: FocusTopic) => {
        this.initializeForm(focusTopic);
        this.loadReferenceData();
      },
      error: error => {
        console.error('Error loading focus topic', error);
        this.appState = AppState.Error;
      }
    });
  }

  private initializeForm(focusTopic?: FocusTopic) {
    this.focusTopicForm = this.fb.group({
      idFocusTopic: [{ value: focusTopic?.idFocusTopic || null, disabled: this.isViewMode }],
      name: [{ value: focusTopic?.name || '', disabled: this.isViewMode }, Validators.required],
      actionField: [{ value: focusTopic?.actionField?.idActionField || null, disabled: this.isViewMode }, Validators.required],
    });
  }

  private loadReferenceData() {
    forkJoin({
      actionFields: this.actionFieldService.getActionFields(),
    }).pipe(
      catchError(error => {
        this.handleError(error);
        return EMPTY;
      })
    ).subscribe(results => {
      this.actionFields = results.actionFields;
      this.appState = AppState.Ready;
    });
  }

  private handleError = (error: unknown) => {
    console.error('Error loading data', error);
    this.appState = AppState.Error;
  }

  onSubmit() {
    if (this.focusTopicForm.valid) {
      const focusTopicData: FocusTopic = this.focusTopicForm.value;

      focusTopicData.actionField = this.actionFields[this.focusTopicForm.get('actionField')?.value - 1] ?? this.actionFields[0];

      if (this.isEditMode) {
        this.focusTopicService.updateFocusTopic(focusTopicData).subscribe({
          next: focusTopic => {
            console.log('Focus topic updated successfully', focusTopic);
            this.router.navigate(['/manage-data'])
          },
          error: error => {
            console.error('Error updating focus topic', error);
          }
        });
      } else {
        this.focusTopicService.addFocusTopic(focusTopicData).subscribe({
          next: focusTopic => {
            console.log('Project created successfully', focusTopic);
            this.focusTopicForm.reset();
            this.router.navigate(['/manage-data'])
          },
          error: error => {
            console.error('Error creating focus topic', error);
          }
        });
      }
    }
  }

  @HostListener('document:keydown.escape', ['$event'])
  onEscapePressed() {
    this.onCancel();
  }

  onCancel() {
    if (this.isEditMode) {
      this.router.navigate(['/manage-data']);
    } else {
      this.router.navigate(['/manage-data/add']);
    }
  }
}
