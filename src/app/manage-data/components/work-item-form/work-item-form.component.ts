import { Component, HostListener, inject, OnInit, OnDestroy } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { FocusTopicService } from '../../../services/focus-topic.service';
import { MatFormFieldModule } from "@angular/material/form-field";
import { MatSelectModule } from "@angular/material/select";
import { MatInputModule } from "@angular/material/input";
import { MatCheckboxModule } from "@angular/material/checkbox";
import { MatButtonModule } from "@angular/material/button";
import { MatGridListModule } from "@angular/material/grid-list";
import { AppState } from '../../../models/app-state.model';
import { ActivatedRoute, Router } from '@angular/router';
import { WorkItem } from '../../../models/work-item.model';
import { WorkItemService } from '../../../services/work-item.service';
import { FocusTopic } from '../../../models/focus-topic.model';
import { State } from '../../../models/state.model';
import { StateService } from '../../../services/state.service';
import { Category } from '../../../models/category.model';
import { CategoryService } from '../../../services/category.service';
import { CommonModule, NgIf } from '@angular/common';
import { catchError, EMPTY, forkJoin, Subject, takeUntil } from 'rxjs';
import { ErrorDisplayComponent } from '../../../shared/components/error-display/error-display.component';

/**
 * Component for managing work items.
 * Displays a form for adding, editing, or viewing work items.
 */
@Component({
  selector: 'app-work-item-form',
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
  templateUrl: './work-item-form.component.html',
  styleUrls: ['./work-item-form.component.scss']
})
export class WorkItemFormComponent implements OnInit, OnDestroy {
  private readonly workItemService = inject(WorkItemService);
  private readonly focusTopicService = inject(FocusTopicService);
  private readonly stateService = inject(StateService);
  private readonly categoryService = inject(CategoryService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly fb: FormBuilder = inject(FormBuilder);
  private readonly destroy$ = new Subject<void>();

  protected readonly AppState = AppState;
  workItemForm!: FormGroup;
  appState = AppState.Initializing;
  isEditMode = false;
  isViewMode = false;
  workItemId: number | null = null;
  formTitle = 'Add Work Item';
  errorMessage = 'Error loading work item';

  focusTopics: FocusTopic[] = [];
  states: State[] = [];
  categories: Category[] = [];

  /**
   * Initializes the component.
   * Sets up mode (add/edit/view), loads existing work item data if in edit/view mode,
   * or initializes an empty form for add mode. Also loads reference data.
   */
  ngOnInit(): void {
    this.appState = AppState.Loading;
    const workItemIdParam = this.route.snapshot.paramMap.get('id');
    this.isViewMode = this.route.snapshot.url.toString().includes("view");
    this.isEditMode = !!workItemIdParam;

    if (this.isEditMode) {
      this.workItemId = Number(workItemIdParam);
      this.formTitle = this.isViewMode ? 'View Work Item' : 'Update Work Item';
      this.loadWorkItem(this.workItemId);
    } else {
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
   * Loads an existing work item's data, initializes the form values, and loads reference data.
   * @param id The ID of the work item to load.
   */
  private loadWorkItem(id: number): void {
    this.workItemService.getWorkItem(id)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (workItem: WorkItem) => {
          this.initializeForm(workItem);
          this.loadReferenceData();
        },
        error: (error) => {
          this.handleLoadingError(error, 'work item');
        }
      });
  }

  /**
   * Initializes the work item form.
   */
  private initializeForm(workItem?: WorkItem): void {
    this.workItemForm = this.fb.group({
      idWorkItem: [{ value: workItem?.idWorkItem ?? null, disabled: this.isViewMode || this.isEditMode }],
      identifier: [{ value: workItem?.identifier ?? '', disabled: this.isViewMode }, Validators.required],
      name: [{ value: workItem?.name ?? '', disabled: this.isViewMode }, Validators.required],
      description: [{ value: workItem?.description ?? '', disabled: this.isViewMode }, Validators.required],
      owner: [{ value: workItem?.owner ?? '', disabled: this.isViewMode }, Validators.required],
      progress: [{ value: workItem?.progress ?? 0, disabled: this.isViewMode }, [Validators.min(0), Validators.max(100)]],
      points: [{ value: workItem?.points ?? 0, disabled: this.isViewMode }, [Validators.min(0), Validators.max(30)]],
      state: [{ value: workItem?.state?.idState ?? null, disabled: this.isViewMode }, Validators.required],
      focusTopic: [{ value: workItem?.focusTopic?.idFocusTopic ?? null, disabled: this.isViewMode }, Validators.required],
      category: [{ value: workItem?.category?.idCategory ?? null, disabled: this.isViewMode }, Validators.required]
    });
    if (this.isViewMode) {
      this.workItemForm.disable();
    }
  }

  /**
   * Loads reference data (focus topics, states, categories) for form selectors.
   */
  private loadReferenceData(): void {
    forkJoin({
      focusTopics: this.focusTopicService.getFocusTopics(),
      states: this.stateService.getStates(),
      categories: this.categoryService.getCategories()
    })
    .pipe(
      takeUntil(this.destroy$),
      catchError(error => {
        this.handleLoadingError(error, 'reference data');
        return EMPTY;
      })
    )
    .subscribe(results => {
      this.focusTopics = results.focusTopics;
      this.states = results.states;
      this.categories = results.categories;
      this.appState = AppState.Ready;
    });
  }

  /**
   * Centralized error handler for data loading.
   * @param error The error object.
   * @param dataType Description of data that failed to load.
   */
  private handleLoadingError(error: unknown, dataType: string): void {
    this.errorMessage = `Error loading ${dataType}`;
    console.error(this.errorMessage, error);
    this.appState = AppState.Error;
  }

  /**
   * Handles form submission.
   */
  onSubmit(): void {
    if (this.workItemForm.invalid) {
      return;
    }

    const formValues = this.workItemForm.getRawValue();
    const selectedFocusTopic = this.focusTopics.find(ft => ft.idFocusTopic === formValues.focusTopic);
    const selectedState = this.states.find(s => s.idState === formValues.state);
    const selectedCategory = this.categories.find(c => c.idCategory === formValues.category);

    if (!selectedFocusTopic || !selectedState || !selectedCategory) {
      this.errorMessage = 'Selected Focus Topic, State, or Category not found. Issue with reference data or form values.';
      console.error(this.errorMessage);
      this.appState = AppState.Error;
      return;
    }

    const workItemData: Omit<WorkItem, 'idWorkItem'> = {
      identifier: formValues.identifier,
      name: formValues.name,
      description: formValues.description,
      owner: formValues.owner,
      progress: formValues.progress,
      points: formValues.points,
      state: selectedState,
      focusTopic: selectedFocusTopic,
      category: selectedCategory
    };

    if (this.isEditMode && this.workItemId) {
      const payload: WorkItem = {
        ...workItemData,
        idWorkItem: this.workItemId,
      };

      // update work item
      this.workItemService.updateWorkItem(payload)
        .pipe(takeUntil(this.destroy$))
        .subscribe({
          next: (updatedWorkItem: WorkItem) => {
            console.log('Work item updated successfully', updatedWorkItem);
            this.router.navigate(['/manage-data']);
          },
          error: (error) => {
            this.errorMessage = 'Error updating work item';
            console.error(this.errorMessage, error);
            this.appState = AppState.Error;
          }
        });
    } else {

      // create work item
      this.workItemService.addWorkItem(workItemData as WorkItem)
        .pipe(takeUntil(this.destroy$))
        .subscribe({
          next: (newWorkItem: WorkItem) => {
            console.log('Work item created successfully', newWorkItem);
            this.workItemForm.reset();
            this.router.navigate(['/manage-data']);
          },
          error: (error) => {
            this.errorMessage = 'Error creating work item';
            console.error(this.errorMessage, error);
            this.appState = AppState.Error;
          }
        });
    }
  }

  /**
   * Navigates back on Escape key press.
   */
  @HostListener('document:keydown.escape', ['$event'])
  onEscapePressed(): void {
    this.onCancel();
  }

  /**
   * Handles cancel action, navigates based on mode.
   */
  onCancel(): void {
    if (this.isEditMode) {
      this.router.navigate(['/manage-data']);
    } else {
      this.router.navigate(['/manage-data/add']);
    }
  }
}
