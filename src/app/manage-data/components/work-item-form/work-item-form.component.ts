import {Component, HostListener, inject, OnInit, OnDestroy} from '@angular/core';
import {FormBuilder, FormGroup, ReactiveFormsModule, Validators} from '@angular/forms';
import {FocusTopicService} from '../../../services/focus-topic.service';
import {MatFormFieldModule} from "@angular/material/form-field";
import {MatSelectModule} from "@angular/material/select";
import {MatInputModule} from "@angular/material/input";
import {MatCheckboxModule} from "@angular/material/checkbox";
import {MatButtonModule} from "@angular/material/button";
import {MatGridListModule} from "@angular/material/grid-list";
import {AppState} from '../../models/app-state.model';
import {ActivatedRoute, Router} from '@angular/router';
import {WorkItem} from '../../models/work-item.model';
import {WorkItemService} from '../../../services/work-item.service';
import {FocusTopic} from '../../models/focus-topic.model';
import {State} from '../../models/state.model';
import {StateService} from '../../../services/state.service';
import {Category} from '../../models/category.model';
import {CategoryService} from '../../../services/category.service';
import {CommonModule} from '@angular/common';
import {catchError, EMPTY, forkJoin, Subject, takeUntil} from 'rxjs';

@Component({
  selector: 'app-work-item-form',
  templateUrl: './work-item-form.component.html',
  styleUrls: ['./work-item-form.component.scss'],
  imports: [
    ReactiveFormsModule,
    MatFormFieldModule,
    MatInputModule,
    MatCheckboxModule,
    MatButtonModule,
    MatGridListModule,
    MatSelectModule,
    CommonModule,
  ],
  standalone: true,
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

    this.initializeForm(); // Initialize form structure first

    if (this.isEditMode && workItemIdParam) {
      this.workItemId = Number(workItemIdParam);
      this.formTitle = this.isViewMode ? 'View Work Item' : 'Update Work Item';
      this.loadWorkItem(this.workItemId); // This will patch the form and then load reference data
    } else {
      this.formTitle = 'Add Work Item';
      this.loadReferenceData(); // Load reference data for a new item form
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
   * Loads an existing work item's data, patches the form, and loads reference data.
   * @param id The ID of the work item to load.
   */
  private loadWorkItem(id: number): void {
    this.workItemService.getWorkItem(id)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (workItem: WorkItem) => {
          this.workItemForm.patchValue({
            idWorkItem: workItem.idWorkItem,
            identifier: workItem.identifier,
            name: workItem.name,
            description: workItem.description,
            owner: workItem.owner,
            progress: workItem.progress,
            points: workItem.points,
            state: workItem.state?.idState ?? null,
            focusTopic: workItem.focusTopic?.idFocusTopic ?? null,
            category: workItem.category?.idCategory ?? null
          });
          if (this.isViewMode) {
            this.workItemForm.disable();
          }
          this.loadReferenceData();
        },
        error: (error) => this.handleLoadingError(error, 'work item')
      });
  }

  /**
   * Initializes the work item form.
   */
  private initializeForm(): void {
    this.workItemForm = this.fb.group({
      idWorkItem: [{ value: null, disabled: this.isViewMode || this.isEditMode }],
      identifier: [{ value: '', disabled: this.isViewMode }, Validators.required],
      name: [{ value: '', disabled: this.isViewMode }, Validators.required],
      description: [{ value: '', disabled: this.isViewMode }, Validators.required],
      owner: [{ value: '', disabled: this.isViewMode }, Validators.required],
      progress: [{ value: 0, disabled: this.isViewMode }, [Validators.min(0), Validators.max(100)]],
      points: [{ value: 0, disabled: this.isViewMode }, [Validators.min(0), Validators.max(30)]],
      state: [{ value: null, disabled: this.isViewMode }, Validators.required],
      focusTopic: [{ value: null, disabled: this.isViewMode }, Validators.required],
      category: [{ value: null, disabled: this.isViewMode }, Validators.required]
    });
    if (this.isViewMode) {
      this.workItemForm.disable();
    }
  }

  /**
   * Loads reference data (focus topics, states, categories) for form selectors.
   */
  private loadReferenceData(): void {
    this.appState = AppState.Loading;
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
    console.error(`Error loading ${dataType}`, error);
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
      console.error('Selected Focus Topic, State, or Category not found. Issue with reference data or form values.');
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

    if (this.isEditMode && this.workItemId !== null) {
      const payload: WorkItem = {
        ...workItemData,
        idWorkItem: this.workItemId,
      };
      this.workItemService.updateWorkItem(payload)
        .pipe(takeUntil(this.destroy$))
        .subscribe({
          next: updatedWorkItem => {
            console.log('Work item updated successfully', updatedWorkItem);
            this.router.navigate(['/manage-data']);
          },
          error: error => console.error('Error updating work item', error)
        });
    } else {
      this.workItemService.addWorkItem(workItemData as WorkItem)
        .pipe(takeUntil(this.destroy$))
        .subscribe({
          next: newWorkItem => {
            console.log('Work item created successfully', newWorkItem);
            this.workItemForm.reset();
            this.router.navigate(['/manage-data']);
          },
          error: error => console.error('Error creating work item', error)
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
    if (this.isEditMode || this.isViewMode) {
      this.router.navigate(['/manage-data']);
    } else {
      this.router.navigate(['/manage-data/add']);
    }
  }
}
