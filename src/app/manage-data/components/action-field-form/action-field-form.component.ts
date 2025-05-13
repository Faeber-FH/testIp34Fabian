import {Component, OnInit, inject, HostListener} from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { AppState } from '../../models/app-state.model';
import { Router } from '@angular/router';
import {ActionFieldService} from '../../services/action-field.service';
import {ActionField} from '../../models/action-field.model';

@Component({
  selector: 'app-action-field-form',
  templateUrl: './action-field-form.component.html',
  styleUrls: ['./action-field-form.component.scss'],
  imports: [
    ReactiveFormsModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule
  ],
  standalone: true
})
export class ActionFieldFormComponent implements OnInit {
  private readonly actionFieldService = inject(ActionFieldService)

  protected readonly AppState = AppState;

  actionFieldForm!: FormGroup;

  appState = AppState.Initializing;

  private fb = inject(FormBuilder);
  private router = inject(Router);

  ngOnInit(): void {
    this.appState = AppState.Ready;
    this.actionFieldForm = this.fb.group({
      name: ['', Validators.required],
      description: ['', Validators.required],
      goal: ['', Validators.required],
    });
  }

  onSubmit() {
    if (this.actionFieldForm.valid) {
      const newActionField: ActionField = this.actionFieldForm.value;

      this.actionFieldService.addActionField(newActionField).subscribe( {
        next: actionField => {
          console.log('Action Field created successfully', actionField);
          this.actionFieldForm.reset();
          this.router.navigate(['/manage-data'])
        },
        error: error => {
          console.log('Error creating Action Field', error);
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
