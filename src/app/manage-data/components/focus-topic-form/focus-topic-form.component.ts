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
import {Router} from '@angular/router';
import {FocusTopic} from '../../models/focus-topic.model';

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
    MatSelectModule
  ],
  standalone: true,

})
export class FocusTopicFormComponent implements OnInit {
  private readonly focusTopicService = inject(FocusTopicService);
  private readonly actionFieldService = inject(ActionFieldService);

  protected readonly AppState = AppState;

  private fb: FormBuilder = inject(FormBuilder);
  private router = inject(Router);

  focusTopicForm!: FormGroup;

  appState = AppState.Initializing;

  actionFields: ActionField[] = [];

  selectedActionField!: ActionField;

  ngOnInit() {
    this.appState = AppState.Loading;

    this.getActionFields();

    this.focusTopicForm = this.fb.group({
      name: ['', Validators.required],
      description: ['', Validators.required],
      actionField: [this.selectedActionField]
    });
  }

  private getActionFields() {
    this.actionFieldService.getActionFields().subscribe({
      next: (data: ActionField[]) => {
        this.actionFields = data;
        if (data.length > 0) {
          this.selectedActionField = data[0];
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
    if (this.focusTopicForm.valid) {
      const newFocusTopic: FocusTopic = this.focusTopicForm.value;

      this.focusTopicService.addFocusTopic(newFocusTopic).subscribe({
        next: focusTopic => {
          console.log('Focus Topic created successfully', focusTopic);
          this.focusTopicForm.reset();
          this.router.navigate(['/manage-data'])
        },
          error: error => {
          console.error('Error creating Focus Topic', error);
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
