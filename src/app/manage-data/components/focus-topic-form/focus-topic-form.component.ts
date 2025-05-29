import { Component, HostListener, inject, OnInit, OnDestroy } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { FocusTopicService } from '../../../services/focus-topic.service';
import { ActionField } from '../../../models/action-field.model';
import { ActionFieldService } from '../../../services/action-field.service';
import { MatFormFieldModule } from "@angular/material/form-field";
import { MatSelectModule } from "@angular/material/select";
import { MatInputModule } from "@angular/material/input";
import { MatCheckboxModule } from "@angular/material/checkbox";
import { MatButtonModule } from "@angular/material/button";
import { MatGridListModule } from "@angular/material/grid-list";
import { AppState } from '../../../models/app-state.model';
import { ActivatedRoute, Router } from '@angular/router';
import { FocusTopic } from '../../../models/focus-topic.model';
import { Subject, takeUntil } from 'rxjs';
import { CommonModule, NgIf } from '@angular/common';
import { ErrorDisplayComponent } from '../../../shared/components/error-display/error-display.component';

/**
 * Focus Topic Form Component
 *
 * This component provides a form for managing focus topics.
 * It allows users to add new focus topics, view existing ones,
 * and update existing focus topics.
 */
@Component({
  selector: 'app-focus-topic-form',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    MatFormFieldModule,
    MatInputModule,
    MatCheckboxModule,
    MatButtonModule,
    MatGridListModule,
    MatSelectModule,
    CommonModule,
    NgIf,
    ErrorDisplayComponent
  ],
  templateUrl: './focus-topic-form.component.html',
  styleUrls: ['./focus-topic-form.component.scss'],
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
  errorMessage = 'Error loading Focus Topic';

  actionFields: ActionField[] = [];

  /**
   * Initializes the component.
   * Loads referenced (action fields).
   * Sets up mode (add/edit/view), loads existing focus topic data if in edit/view mode,
   * or initializes an empty form for add mode.
   */
  ngOnInit(): void {
    this.appState = AppState.Loading;
    const focusTopicIdParam = this.route.snapshot.paramMap.get('id');
    this.isViewMode = this.route.snapshot.url.toString().includes("view");
    this.isEditMode = !!focusTopicIdParam;

    // Load referenced (action fields)
    this.actionFieldService.getActionFields()
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (actionFields: ActionField[]) => {
          this.actionFields = actionFields;

          // Load focus topic data
          if (this.isEditMode) {
            this.focusTopicId = Number(focusTopicIdParam);
            this.formTitle = this.isViewMode ? 'View Focus Topic' : 'Update Focus Topic';
            this.loadFocusTopic(this.focusTopicId);
          } else {
            this.initializeForm();
          }

          this.appState = AppState.Ready;
        },
        error: (error) => {
          this.handleLoadingError(error, 'reference data');
        }
      });
  }

  /**
   * Loads the focus topic data and initializes the form.
   * @param id The ID of the focus topic to load.
   */
  private loadFocusTopic(id: number) {
    this.focusTopicService.getFocusTopic(id).subscribe({
      next: (focusTopic: FocusTopic) => {
        this.initializeForm(focusTopic);
      },
      error: (error) => {
        this.errorMessage = 'Error loading focus topic';
        console.error(this.errorMessage, error);
        this.appState = AppState.Error;
      }
    });
  }

  /**
   * Cleans up subscriptions when the component is destroyed.
   */
  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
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
   * Handles errors that occur during data loading.
   * @param error The error object.
   * @param dataType A string describing the type of data that failed to load.
   */
  private handleLoadingError(error: unknown, dataType: string): void {
    this.errorMessage = `Error loading ${dataType}`;
    console.error(this.errorMessage, error);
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
      this.appState = AppState.Error;
      return;
    }

    // Prepare base data
    const baseFocusTopicData = {
      name: formValues.name,
      actionField: selectedActionField
    };

    if (this.isEditMode && this.focusTopicId) {
      const focusTopicData: FocusTopic = {
        ...baseFocusTopicData,
        idFocusTopic: this.focusTopicId
      };

      // Update focus topic
      this.focusTopicService.updateFocusTopic(focusTopicData)
        .pipe(takeUntil(this.destroy$))
        .subscribe({
          next: updatedFocusTopic => {
            console.log('Focus topic updated successfully', updatedFocusTopic);
            this.router.navigate(['/manage-data']);
          },
          error: (error) => {
            this.errorMessage = 'Error updating focus topic';
            console.error(this.errorMessage, error);
            this.appState = AppState.Error;
          }
        });
    } else {
      const focusTopicData: Omit<FocusTopic, 'idFocusTopic'> & { idFocusTopic?: number } = baseFocusTopicData;

      // Create focus topic
      this.focusTopicService.addFocusTopic(focusTopicData as FocusTopic)
        .pipe(takeUntil(this.destroy$))
        .subscribe({
          next: (newFocusTopic: FocusTopic) => {
            console.log('Focus topic created successfully', newFocusTopic);
            this.focusTopicForm.reset();
            this.router.navigate(['/manage-data']);
          },
          error: (error) => {
            this.errorMessage = 'Error creating focus topic';
            console.error(this.errorMessage, error);
            this.appState = AppState.Error;
          }
        });
    }
  }

  /**
   * Navigates back when the Escape key is pressed.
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
    if (this.isEditMode) {
      this.router.navigate(['/manage-data']);
    } else {
      this.router.navigate(['/manage-data/add']);
    }
  }
}
