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
import {Router} from '@angular/router';
import {WorkItem} from '../../models/work-item.model';
import {WorkItemService} from '../../services/work-item.service';
import {FocusTopic} from '../../models/focus-topic.model';
import {State} from '../../models/state.model';
import {StateService} from '../../services/state.service';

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
  ],
  standalone: true,

})
export class WorkItemFormComponent implements OnInit {
  private readonly workItemService = inject(WorkItemService);
  private readonly focusTopicService = inject(FocusTopicService);
  private readonly stateService = inject(StateService);

  protected readonly AppState = AppState;

  private fb: FormBuilder = inject(FormBuilder);
  private router = inject(Router);

  workItemForm!: FormGroup;

  appState = AppState.Initializing;

  states: State[] = [];
  focusTopics: FocusTopic[] = [];

  selectedState!: State;
  selectedFocusTopic!: FocusTopic;

  ngOnInit() {
    this.appState = AppState.Loading;

    this.getStates();
    this.getFocusTopics();

    this.workItemForm = this.fb.group({
      identifier: ['', Validators.required],
      name: ['', Validators.required],
      description: ['', Validators.required],
      owner: ['', Validators.required],
      progress:  [0],
      points:  [0],
      state: [this.selectedState, Validators.required],
      focusTopic: [this.selectedFocusTopic]
    });
  }

  private getStates() {
    this.stateService.getStates().subscribe({
      next: (data: State[]) => {
        this.states = data;
        if (data.length > 0) {
          this.selectedState = data[0];
        }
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
        this.appState = AppState.Ready;
      },
      error: error => {
        this.appState = AppState.Error;
        throw error;
      }
    });
  }

  onSubmit() {
    if (this.workItemForm.valid) {
      const newWorkItem: WorkItem = this.workItemForm.value;

      this.workItemService.addWorkItem(newWorkItem).subscribe({
        next: workItem => {
          console.log('Work Item created successfully', workItem);
          this.workItemForm.reset();
          this.router.navigate(['/manage-data'])
        },
        error: error => {
          console.error('Error creating Work Item', error);
        }
      });
    }
  }

  @HostListener('document:keydown.escape', ['$event'])
  onEscapePressed() {
    this.onCancel();
  }

  onCancel() {
    this.router.navigate(['/manage-data/add']);
  }
}
