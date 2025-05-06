import {Component, inject, Input, OnInit} from '@angular/core';
import {FormBuilder, FormGroup, ReactiveFormsModule, Validators} from '@angular/forms';
import {FocusTopicService} from '../../services/focus-topic.service';
import {FocusTopic} from '../../models/focus-topic.model';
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

@Component({
  selector: 'app-focus-topic-form',
  templateUrl: './focus-topic-form.component.html',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    MatFormFieldModule,
    MatInputModule,
    MatCheckboxModule,
    MatButtonModule,
    MatGridListModule,
    MatSelectModule,
  ],
  styleUrls: ['./focus-topic-form.component.scss']
})
export class FocusTopicFormComponent implements OnInit {
  private fb: FormBuilder = inject(FormBuilder);
  private router = inject(Router);
  private readonly focusTopicService = inject(FocusTopicService);
  private readonly actionFieldService = inject(ActionFieldService);

  protected readonly AppState = AppState;

  focusTopicForm!: FormGroup;
  appState = AppState.Initializing;

  actionFields: ActionField[] = [];
  selectedActionField!: ActionField;

  ngOnInit() {
    this.appState = AppState.Loading;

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

    this.focusTopicForm = this.fb.group({
      name: ['', Validators.required],
      description: ['', Validators.required],
      parentActionField: [this.selectedActionField, Validators.required]
    });
  }

  onSubmit() {
    if (this.focusTopicForm.valid) {
      this.focusTopicService.addFocusTopic(this.focusTopicForm.value).subscribe(() => {
        this.router.navigate(['/focus-topics']);
      });
    }
  }
}
