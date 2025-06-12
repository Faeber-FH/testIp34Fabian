import {Component, OnInit, inject, HostListener, OnDestroy} from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { AppState } from '../../../models/app-state.model';
import {ActivatedRoute, Router} from '@angular/router';
import {ActionFieldService} from '../../../services/action-field/action-field.service';
import {ActionField} from '../../../models/action-field.model';
import {NgIf} from '@angular/common';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { ErrorDisplayComponent } from '../../../error-handling/error-display/error-display.component';
import { noWhitespaceValidator } from '../../../../utils/no-whitespace-validator';

/**
 * Action Field Form Component
 *
 * This component provides a form for managing action fields.
 * It allows users to add new action fields, view existing ones,
 * and update existing action fields.
 */
@Component({
  selector: 'app-action-field-form',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatCardModule,
    MatIconModule,
    NgIf,
    ErrorDisplayComponent
  ],
  templateUrl: './action-field-form.component.html',
  styleUrls: ['./action-field-form.component.scss']
})
export class ActionFieldFormComponent implements OnInit, OnDestroy {
  private readonly actionFieldService = inject(ActionFieldService)
  private readonly route = inject(ActivatedRoute);
  private readonly fb = inject(FormBuilder);
  private readonly router = inject(Router);
  private readonly destroy$ = new Subject<void>();

  protected readonly AppState = AppState;
  actionFieldForm!: FormGroup;
  appState = AppState.Initializing;
  isEditMode = false;
  isViewMode = false;
  actionFieldId: number | null = null;
  formTitle = 'Add Action Field';
  errorMessage = 'Error loading Action Field';

  /**
   * Initializes the component, determines the mode (add, edit, view),
   * and loads data or initializes the form accordingly.
   */
  ngOnInit(): void {
    this.appState = AppState.Loading;

    const actionFieldIdParam = this.route.snapshot.paramMap.get('id');
    this.isViewMode = this.route.snapshot.url.toString().includes("view");
    this.isEditMode = !!actionFieldIdParam;

    if (this.isEditMode) {
      this.actionFieldId = Number(actionFieldIdParam);
      this.formTitle = this.isViewMode ? 'View Action Field' : 'Update Action Field';
      this.loadActionField(this.actionFieldId);
    } else {
      this.initializeForm();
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
   * Loads an action field's data from the service and initializes the form with it.
   * @param id The ID of the action field to load.
   */
  private loadActionField(id: number): void {
    this.actionFieldService.getActionField(id)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (actionField: ActionField) => {
          this.initializeForm(actionField);
        },
        error: (error) => {
          this.handleLoadingError(error, 'Error loading Action Field');
        }
      });
  }

  /**
   * Initializes the action field form with optional initial data.
   * Disables form controls if in view mode.
   * @param actionField Optional ActionField data to populate the form.
   */
  private initializeForm(actionField?: ActionField): void {
    this.actionFieldForm = this.fb.group({
      idActionField: [{value: actionField?.idActionField ?? null, disabled: true}],
      name: [{value: actionField?.name ?? '', disabled: this.isViewMode}, [Validators.required, noWhitespaceValidator]],
      goal: [{value: actionField?.goal ?? '', disabled: this.isViewMode}, [Validators.required, noWhitespaceValidator]]
    });
    this.appState = AppState.Ready;
  }

  /**
   * Handles errors that occur during data loading.
   * @param error The error object.
   * @param dataType A string describing the error.
   */
  private handleLoadingError(error: unknown, errorMessage: string): void {
    this.errorMessage = errorMessage;
    console.error(this.errorMessage, error);
    this.appState = AppState.Error;
  }

  /**
   * Handles form submission.
   * If the form is valid, it either adds a new action field or updates an existing one.
   */
  onSubmit(): void {
    if (this.actionFieldForm.valid) {
      const actionFieldData: ActionField = this.actionFieldForm.value;

      if (this.isEditMode && this.actionFieldId) {
        actionFieldData.idActionField = this.actionFieldId;
        this.actionFieldService.updateActionField(actionFieldData)
          .pipe(takeUntil(this.destroy$))
          .subscribe({
            next: updatedActionField => {
              console.log('Action field updated successfully', updatedActionField);
              this.router.navigate(['/manage-data']);
            },
            error: error => {
              this.handleLoadingError(error, 'Error updating action field');
            }
          });
      } else {
        this.actionFieldService.addActionField(actionFieldData)
          .pipe(takeUntil(this.destroy$))
          .subscribe({
            next: (newActionField: ActionField) => {
              console.log('Action field created successfully', newActionField);
              this.actionFieldForm.reset();
              this.router.navigate(['/manage-data']);
            },
            error: (error) => {
              this.handleLoadingError(error, 'Error creating action field');
            }
          });
      }
    }
  }

  /**
   * Handles the Escape key press to navigate back.
   */
  @HostListener('document:keydown.escape', ['$event'])
  onEscapePressed(): void {
    this.onCancel();
  }

  /**
   * Navigates away from the form.
   */
  onCancel(): void {
    if (this.isEditMode) {
      this.router.navigate(['/manage-data']);
    } else {
      this.router.navigate(['/manage-data/add']);
    }
  }
}
