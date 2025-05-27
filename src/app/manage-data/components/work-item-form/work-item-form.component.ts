import {Component, HostListener, inject, OnInit} from '@angular/core';
import {FormBuilder, FormGroup, ReactiveFormsModule, Validators} from '@angular/forms';
import {FocusTopicService} from '../../services/focus-topic.service';
import {MatFormFieldModule} from "@angular/material/form-field";
import {MatSelectModule} from "@angular/material/select";
import {MatInputModule} from "@angular/material/input";
import {MatCheckboxModule} from "@angular/material/checkbox";
import {MatButtonModule} from "@angular/material/button";
import {MatGridListModule} from "@angular/material/grid-list";
import {AppState} from '../../models/app-state.model';
import {ActivatedRoute, Router} from '@angular/router';
import {WorkItem} from '../../models/work-item.model';
import {WorkItemService, WorkItemType} from '../../services/work-item.service';
import {FocusTopic} from '../../models/focus-topic.model';
import {State} from '../../models/state.model';
import {StateService} from '../../services/state.service';
import {CommonModule} from '@angular/common';
import {catchError, EMPTY, forkJoin} from 'rxjs';
import {Category} from '../../models/category.model';
import {CategoryService} from '../../services/category.service';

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

export class WorkItemFormComponent implements OnInit {
  private readonly workItemService = inject(WorkItemService);
  private readonly focusTopicService = inject(FocusTopicService);
  private readonly stateService = inject(StateService);
  private readonly categoryService = inject(CategoryService);
  private readonly route = inject(ActivatedRoute);
  private router = inject(Router);
  private fb: FormBuilder = inject(FormBuilder);
  selectedType!: WorkItemType;

  protected readonly AppState = AppState;
  workItemForm!: FormGroup;
  appState = AppState.Initializing;
  isEditMode = false;
  isViewMode = false;
  workItemId: number | null = null;
  formType!: string;
  formTitle!: string;

  focusTopics: FocusTopic[] = [];
  states: State[] = [];
  categories: Category[] = [];

  private readTypeFromUrl(url: string) {
    if (url.includes('task')) {
      this.formType = 'Task';
      return 'task' as WorkItemType;
    } else if (url.includes('deferred-topic')) {
      this.formType = 'Deferred Topic';
      return 'deferred-topic' as WorkItemType;
    } else if (url.includes('initiative')) {
      this.formType = 'Initiative';
      return 'initiative' as WorkItemType;
    } else {
      throw new Error(`Unrecognized Work Item Type in URL: "${url}"`);
    }
  }

  ngOnInit() {
    this.appState = AppState.Loading;

    this.selectedType = this.readTypeFromUrl(this.router.url);

    const workItemIdParam = this.route.snapshot.paramMap.get('id');
    this.isViewMode = this.route.snapshot.url.toString().includes("view");
    this.isEditMode = !!workItemIdParam;

    if (this.isEditMode) {
      this.workItemId = Number(workItemIdParam);
      this.formTitle = this.isViewMode ? `View ${this.formType}` : `Update ${this.formType}`;
      this.loadProject(this.workItemId);
    } else {
      this.formTitle = `Add ${this.formType}`;
      this.initializeForm();
      this.loadReferenceData();
    }
  }

  private loadProject(id: number) {
    this.workItemService.getWorkItem(id).subscribe({
      next: (workItem: WorkItem) => {
        this.initializeForm(workItem);
        this.loadReferenceData();
      },
      error: error => {
        console.error('Error loading work item', error);
        this.appState = AppState.Error;
      }
    });
  }

  private initializeForm(workItem?: WorkItem) {
    this.workItemForm = this.fb.group({
      idWorkItem: [{ value: workItem?.idWorkItem || null, disabled: this.isViewMode }],
      identifier: [{ value: workItem?.identifier || '', disabled: this.isViewMode }, Validators.required],
      name: [{ value: workItem?.name || '', disabled: this.isViewMode }, Validators.required],
      owner: [{ value: workItem?.owner || '', disabled: this.isViewMode }, Validators.required],
      progress: [{ value: workItem?.progress || 0, disabled: this.isViewMode }],
      points: [{ value: workItem?.points || 0, disabled: this.isViewMode }],
      state: [{ value: workItem?.state?.idState || null, disabled: this.isViewMode }, Validators.required],
      focusTopic: [{ value: workItem?.focusTopic?.idFocusTopic || null, disabled: this.isViewMode }, Validators.required],
      category: [{ value: workItem?.category?.idCategory || null, disabled: this.isViewMode }]
    });
  }

  private loadReferenceData() {
    forkJoin({
      focusTopics: this.focusTopicService.getFocusTopics(),
      states: this.stateService.getStates(),
      categories: this.categoryService.getCategories(),
    }).pipe(
      catchError(error => {
        this.handleError(error);
        return EMPTY;
      })
    ).subscribe(results => {
      this.focusTopics = results.focusTopics;
      this.states = results.states;
      this.categories = results.categories;
      this.appState = AppState.Ready;

      if (!this.isEditMode) {
        const type = this.categories.find(cat => cat.name.toLowerCase().replace(" ", "-") == this.selectedType.toLowerCase())
        this.workItemForm.get('category')!.setValue(type?.idCategory);
      }
    });
  }

  private handleError = (error: unknown) => {
    console.error('Error loading data', error);
    this.appState = AppState.Error;
  }

  onSubmit() {
    if (this.workItemForm.valid) {
      const workItemData: WorkItem = this.workItemForm.value;

      workItemData.focusTopic = this.focusTopics[this.workItemForm.get('focusTopic')?.value - 1] ?? this.focusTopics[0];
      workItemData.state = this.states[this.workItemForm.get('state')?.value - 1] ?? this.states[0];
      workItemData.category = this.categories[this.workItemForm.get('category')?.value - 1] ?? this.categories[0];

      if (this.isEditMode) {
        this.workItemService.updateWorkItem(workItemData).subscribe({
          next: workItem => {
            console.log('Work item updated successfully', workItem);
            this.router.navigate(['/manage-data'])
          },
          error: error => {
            console.error('Error updating work item', error);
          }
        });
      } else {
        this.workItemService.addWorkItem(workItemData).subscribe({
          next: workItem => {
            console.log('Work item created successfully', workItem);
            this.workItemForm.reset();
            this.router.navigate(['/manage-data'])
          },
          error: error => {
            console.error('Error creating work item', error);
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
