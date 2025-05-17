import {Component, HostListener, inject, OnInit, OnDestroy} from '@angular/core';
import {FormBuilder, FormGroup, ReactiveFormsModule, Validators} from '@angular/forms';
import {FocusTopicService} from '../../../services/focus-topic.service';
import {ActionField} from '../../models/action-field.model';
import {ActionFieldService} from '../../../services/action-field.service';
import {MatFormFieldModule} from "@angular/material/form-field";
import {MatSelectModule} from "@angular/material/select";
import {MatInputModule} from "@angular/material/input";
import {MatCheckboxModule} from "@angular/material/checkbox";
import {MatButtonModule} from "@angular/material/button";
import {MatGridListModule} from "@angular/material/grid-list";
import {AppState} from '../../models/app-state.model';
import {ActivatedRoute, Router} from '@angular/router';
import {FocusTopic} from '../../models/focus-topic.model';
import {Subject, takeUntil} from 'rxjs';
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
export class FocusTopicFormComponent implements OnInit, OnDestroy {
  private readonly focusTopicService = inject(FocusTopicService);
  private readonly actionFieldService = inject(ActionFieldService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly fb: FormBuilder = inject(FormBuilder);
  private readonly destroy$ = new Subject<void>();

  protected readonly AppState = AppState;
  focusTopicForm!: FormGroup;
  appState = AppState.Initializing;
  isEditMode = false;
  isViewMode = false;
  focusTopicId: number | null = null;
  formTitle = 'Add Focus Topic';
  actionFields: ActionField[] = [];

  /**
   * Initializes the component.
   * Sets up mode (add/edit/view), loads existing focus topic data if in edit/view mode,
   * or initializes an empty form for add mode. Loads reference data (action fields).
   */
  ngOnInit(): void {
    this.appState = AppState.Loading;
    const focusTopicIdParam = this.route.snapshot.paramMap.get('id');
    this.isViewMode = this.route.snapshot.url.toString().includes("view");
    this.isEditMode = !!focusTopicIdParam;

    if (this.isEditMode && focusTopicIdParam) {
      this.focusTopicId = Number(focusTopicIdParam);
      this.formTitle = this.isViewMode ? 'View Focus Topic' : 'Update Focus Topic';
      // Initialize form structure first, then load data, then load reference data
      this.initializeForm(); // Initialize with empty structure
      this.loadFocusTopicAndReferenceData(this.focusTopicId);
    } else {
      this.formTitle = 'Add Focus Topic';
      this.initializeForm();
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
   * Loads the focus topic data and then loads reference data.
   * Used in edit/view mode.
   * @param id The ID of the focus topic to load.
   */
  private loadFocusTopicAndReferenceData(id: number): void {
    this.focusTopicService.getFocusTopic(id)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (focusTopic: FocusTopic) => {
          this.focusTopicForm.patchValue({
            idFocusTopic: focusTopic.idFocusTopic,
            name: focusTopic.name,
            actionField: focusTopic.actionField?.idActionField ?? null
          });
          if (this.isViewMode) {
            this.focusTopicForm.disable();
          }
          this.loadReferenceData(); // Load reference data after focus topic is loaded
        },
        error: (error) => this.handleLoadingError(error, 'focus topic')
      });
  }

  /**
   * Initializes the focus topic form with optional initial data.
   * Form controls are disabled if in view mode.
   * @param focusTopic Optional FocusTopic data to populate the form.
   */
  private initializeForm(focusTopic?: FocusTopic): void {
    this.focusTopicForm = this.fb.group({
      idFocusTopic: [{ value: focusTopic?.idFocusTopic ?? null, disabled: this.isViewMode || this.isEditMode }],
      name: [{ value: focusTopic?.name ?? '', disabled: this.isViewMode }, Validators.required],
      actionField: [{ value: focusTopic?.actionField?.idActionField ?? null, disabled: this.isViewMode }, Validators.required],
    });
    if (this.isViewMode) {
      this.focusTopicForm.disable();
    }
  }

  /**
   * Loads reference data required for the form (e.g., action fields).
   */
  private loadReferenceData(): void {
    this.actionFieldService.getActionFields()
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (actionFields) => {
          this.actionFields = actionFields;
          this.appState = AppState.Ready;
        },
        error: (error) => this.handleLoadingError(error, 'reference data')
      });
  }

  /**
   * Handles errors that occur during data loading.
   * @param error The error object.
   * @param dataType A string describing the type of data that failed to load (e.g., 'focus topic', 'reference data').
   */
  private handleLoadingError(error: unknown, dataType: string): void {
    console.error(`Error loading ${dataType}`, error);
    this.appState = AppState.Error;
  }

  /**
   * Handles form submission.
   * If the form is valid, it prepares the data and either adds a new focus topic or updates an existing one.
   */
  onSubmit(): void {
    if (this.focusTopicForm.invalid) {
      return;
    }

    const formValues = this.focusTopicForm.getRawValue();
    const selectedActionField = this.actionFields.find(af => af.idActionField === formValues.actionField);

    if (!selectedActionField) {
      console.error('Selected Action Field not found. This should not happen if data is loaded correctly.');
      this.appState = AppState.Error; // Or handle more gracefully
      return;
    }

    // Prepare base data, common to add and update
    const baseFocusTopicData = {
      name: formValues.name,
      actionField: selectedActionField
    };

    if (this.isEditMode && this.focusTopicId !== null) {
      const focusTopicData: FocusTopic = {
        ...baseFocusTopicData,
        idFocusTopic: this.focusTopicId // this.focusTopicId is guaranteed to be a number here
      };
      this.focusTopicService.updateFocusTopic(focusTopicData)
        .pipe(takeUntil(this.destroy$))
        .subscribe({
          next: updatedFocusTopic => {
            console.log('Focus topic updated successfully', updatedFocusTopic);
            this.router.navigate(['/manage-data']);
          },
          error: error => console.error('Error updating focus topic', error)
        });
    } else {
      // For adding, idFocusTopic is typically generated by the backend and should not be sent,
      // or the DTO model for creation might explicitly omit it.
      // Assuming the backend handles FocusTopic without idFocusTopic for creation.
      const focusTopicData: Omit<FocusTopic, 'idFocusTopic'> & { idFocusTopic?: number } = baseFocusTopicData;
      this.focusTopicService.addFocusTopic(focusTopicData as FocusTopic) // Cast to FocusTopic for the service call
        .pipe(takeUntil(this.destroy$))
        .subscribe({
          next: newFocusTopic => {
            console.log('Focus topic created successfully', newFocusTopic);
            this.focusTopicForm.reset();
            this.router.navigate(['/manage-data']);
          },
          error: error => console.error('Error creating focus topic', error)
        });
    }
  }

  /**
   * Navigates back or cancels the form operation when the Escape key is pressed.
   */
  @HostListener('document:keydown.escape', ['$event'])
  onEscapePressed(): void {
    this.onCancel();
  }

  /**
   * Handles the cancel action.
   * Navigates to the appropriate page based on the current mode (edit, view, or add).
   */
  onCancel(): void {
    if (this.isEditMode || this.isViewMode) {
      this.router.navigate(['/manage-data']);
    } else {
      this.router.navigate(['/manage-data/add']);
    }
  }
}
