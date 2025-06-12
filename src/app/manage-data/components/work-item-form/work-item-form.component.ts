import { Component, HostListener, inject, OnInit, OnDestroy } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { FocusTopicService } from '../../../services/focus-topic/focus-topic.service';
import { MatFormFieldModule } from "@angular/material/form-field";
import { MatSelectModule } from "@angular/material/select";
import { MatInputModule } from "@angular/material/input";
import { MatCheckboxModule } from "@angular/material/checkbox";
import { MatButtonModule } from "@angular/material/button";
import { MatGridListModule } from "@angular/material/grid-list";
import { AppState } from '../../../models/app-state.model';
import { ActivatedRoute, Router } from '@angular/router';
import { WorkItem, WorkItemFormValues, WorkItemType } from '../../../models/work-item.model';
import { WorkItemService } from '../../../services/work-item/work-item.service';
import { FocusTopic } from '../../../models/focus-topic.model';
import { State } from '../../../models/state.model';
import { StateService } from '../../../services/state/state.service';
import { Category } from '../../../models/category.model';
import { CategoryService } from '../../../services/category/category.service';
import { CommonModule, NgIf } from '@angular/common';
import { catchError, EMPTY, forkJoin, Subject, takeUntil } from 'rxjs';
import { ErrorDisplayComponent } from '../../../error-handling/error-display/error-display.component';
import { noWhitespaceValidator } from '../../../../utils/no-whitespace-validator';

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
  private readonly fb = inject(FormBuilder);
  private readonly destroy$ = new Subject<void>();

  // Constants for work item type mapping
  private readonly WORK_ITEM_TYPE_MAP: Record<WorkItemType, { displayName: string; categoryName: string }> = {
    'task': { displayName: 'Task', categoryName: 'Task' },
    'deferred-topic': { displayName: 'Deferred Topic', categoryName: 'Deferred Topic' },
    'initiative': { displayName: 'Initiative', categoryName: 'Initiative' }
  };

  protected readonly AppState = AppState;
  workItemForm!: FormGroup;
  appState = AppState.Initializing;
  isEditMode = false;
  isViewMode = false;
  workItemId: number | null = null;
  selectedType!: WorkItemType;
  errorMessage = 'Error loading data';
  formTitle = '';
  formType = '';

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
    this.selectedType = this.readTypeFromUrl(this.router.url);

    const workItemIdParam = this.route.snapshot.paramMap.get('id');
    this.isViewMode = this.route.snapshot.url.some(segment => segment.path === 'view');
    this.isEditMode = !!workItemIdParam && !this.isViewMode;

    if (workItemIdParam) {
      this.workItemId = Number(workItemIdParam);
      this.loadWorkItem(this.workItemId);
    } else {
      this.initializeForm();
      this.loadReferenceData();
    }

    this.updateFormTitle();
  }

  /**
   * Cleans up subscriptions when the component is destroyed.
   */
  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  /**
   * Reads the work item type from the URL.
   * @param url The current URL.
   * @returns The work item type.
   */
    private readTypeFromUrl(url: string): WorkItemType {
      const urlSegments = url.split('/');
      const workItemTypeSegment = urlSegments.find(segment =>
        Object.keys(this.WORK_ITEM_TYPE_MAP).includes(segment)
      );

      if (!workItemTypeSegment) {
        const error = new Error(`Unrecognized Work Item Type in URL: "${url}"`);
        this.setErrorState('work item type', error);
        throw error;
      }

      const type = workItemTypeSegment as WorkItemType;
      this.formType = this.WORK_ITEM_TYPE_MAP[type].displayName;
      return type;
    }

  /**
   * Updates the form title based on current mode and type.
   */
  private updateFormTitle(): void {
    if (this.isViewMode) {
      this.formTitle = `View ${this.formType}`;
    } else if (this.isEditMode) {
      this.formTitle = `Update ${this.formType}`;
    } else {
      this.formTitle = `Add ${this.formType}`;
    }
  }

  /**
   * Loads an existing work item's data, initializes the form values, and loads reference data.
   * @param id The ID of the work item to load.
   */
  private loadWorkItem(id: number): void {
    this.workItemService.getWorkItem(id)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (workItem) => {
          this.initializeForm(workItem);
          this.loadReferenceData();
        },
        error: (error) => this.setErrorState('work item', error)
      });
  }

  /**
   * Initializes the work item form.
   * @param workItem Optional work item to pre-populate the form.
   */
  private initializeForm(workItem?: WorkItem): void {
    this.workItemForm = this.fb.group({
      idWorkItem: [{ value: workItem?.idWorkItem ?? null, disabled: true }],
      identifier: [{ value: workItem?.identifier ?? '', disabled: this.isViewMode }, [Validators.required, noWhitespaceValidator]],
      name: [{ value: workItem?.name ?? '', disabled: this.isViewMode }, [Validators.required, noWhitespaceValidator]],
      description: [{ value: workItem?.description ?? '', disabled: this.isViewMode }],
      owner: [{ value: workItem?.owner ?? '', disabled: this.isViewMode }, [Validators.required, noWhitespaceValidator]],
      progress: [{ value: workItem?.progress ?? 0, disabled: this.isViewMode }, [Validators.min(0), Validators.max(100)]],
      points: [{ value: workItem?.points ?? 0, disabled: this.isViewMode }, [Validators.min(0), Validators.max(30)]],
      state: [{ value: workItem?.state?.idState ?? null, disabled: this.isViewMode }, Validators.required],
      focusTopic: [{ value: workItem?.focusTopic?.idFocusTopic ?? null, disabled: this.isViewMode }, Validators.required],
      category: [{ value: workItem?.category?.idCategory ?? null, disabled: this.isViewMode }, Validators.required]
    });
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
        this.setErrorState('reference data', error);
        return EMPTY;
      })
    )
    .subscribe(results => {
      this.focusTopics = results.focusTopics;
      this.states = results.states;
      this.categories = results.categories;
      this.appState = AppState.Ready;

      if (!this.isEditMode && !this.isViewMode) {
        this.autoSelectCategory();
      }
    });
  }

  /**
   * Auto-selects the appropriate category based on the work item type.
   */
  private autoSelectCategory(): void {
    const categoryName = this.WORK_ITEM_TYPE_MAP[this.selectedType].categoryName;
    const matchingCategory = this.categories.find(cat => cat.name === categoryName);

    if (matchingCategory) {
      this.workItemForm.patchValue({ category: matchingCategory.idCategory });
    }
  }

  /**
   * Sets error state with consistent error handling.
   * @param dataType Description of data that failed.
   * @param error The error object.
   */
  private setErrorState(dataType: string, error: unknown): void {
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
    const workItemData = this.prepareWorkItemData(formValues as WorkItemFormValues);

    if (!workItemData) {
      return;
    }

    const operation$ = this.isEditMode && this.workItemId
      ? this.workItemService.updateWorkItem({ ...workItemData, idWorkItem: this.workItemId })
      : this.workItemService.addWorkItem(workItemData as WorkItem);

    const operationType = this.isEditMode ? 'updating' : 'creating';

    operation$
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: () => {
          console.log(`Work item ${operationType === 'updating' ? 'updated' : 'created'} successfully`);
          this.navigateToManageData();
        },
        error: (error) => this.setErrorState(`${operationType} work item`, error)
      });
  }

  /**
   * Prepares work item data from form values.
   * @param formValues The raw form values.
   * @returns The prepared work item data or null if validation fails.
   */
  private prepareWorkItemData(formValues: WorkItemFormValues): Omit<WorkItem, 'idWorkItem'> | null {
    const selectedFocusTopic = this.focusTopics.find(ft => ft.idFocusTopic === formValues.focusTopic);
    const selectedState = this.states.find(s => s.idState === formValues.state);
    const selectedCategory = this.categories.find(c => c.idCategory === formValues.category);

    if (!selectedFocusTopic || !selectedState || !selectedCategory) {
      this.setErrorState('work item preparation', new Error('Required reference data not found'));
      return null;
    }

    return {
      identifier: formValues.identifier,
      name: formValues.name,
      description: formValues.description || '',
      owner: formValues.owner,
      progress: formValues.progress,
      points: formValues.points,
      state: selectedState,
      focusTopic: selectedFocusTopic,
      category: selectedCategory
    };
  }

  /**
   * Navigates back to manage data overview.
   */
  private navigateToManageData(): void {
    this.router.navigate(['/manage-data']);
  }

  /**
   * Navigates back on 'Escape' key press.
   */
  @HostListener('document:keydown.escape')
  onEscapePressed(): void {
    this.onCancel();
  }

  /**
   * Handles cancel action, navigates based on mode.
   */
  onCancel(): void {
    if (this.isEditMode || this.isViewMode) {
      this.navigateToManageData();
    } else {
      this.router.navigate(['/manage-data/add']);
    }
  }
}
