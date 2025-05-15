import {Component, OnInit, inject, HostListener} from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { AppState } from '../../models/app-state.model';
import {ActivatedRoute, Router} from '@angular/router';
import {ActionFieldService} from '../../services/action-field.service';
import {ActionField} from '../../models/action-field.model';
import {NgIf} from '@angular/common';

@Component({
  selector: 'app-action-field-form',
  templateUrl: './action-field-form.component.html',
  styleUrls: ['./action-field-form.component.scss'],
  imports: [
    ReactiveFormsModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    NgIf
  ],
  standalone: true
})

export class ActionFieldFormComponent implements OnInit {
  private readonly actionFieldService = inject(ActionFieldService)
  private readonly route = inject(ActivatedRoute);
  private fb = inject(FormBuilder);
  private router = inject(Router);

  protected readonly AppState = AppState;
  actionFieldForm!: FormGroup;
  appState = AppState.Initializing;
  isEditMode = false;
  isViewMode = false;
  actionFieldId: number | null = null;
  formTitle = 'Add Action Field'


  ngOnInit(): void {
    this.appState = AppState.Ready;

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

  private loadActionField(id: number) {
    this.actionFieldService.getActionField(id).subscribe({
      next: (actionField: ActionField) => {
        this.initializeForm(actionField);
      },
      error: error => {
        console.error('Error loading Action Field', error);
        this.appState = AppState.Error;
      }
    });
  }

  private initializeForm(actionField?: ActionField) {
    this.actionFieldForm = this.fb.group({
      idActionField: [{value: actionField?.idActionField || null, disabled: this.isViewMode}],
      name: [{value: actionField?.name || '', disabled: this.isViewMode}, Validators.required],
      goal: [{value: actionField?.goal || '', disabled: this.isViewMode}, Validators.required]
    });
  }

  onSubmit() {
    if (this.actionFieldForm.valid) {
      const actionFieldData: ActionField = this.actionFieldForm.value;

      if (this.isEditMode) {
        this.actionFieldService.updateActionField(actionFieldData).subscribe({
          next: actionField => {
            console.log('Action field updated successfully', actionField);
            this.router.navigate(['/manage-data'])
          },
          error: error => {
            console.error('Error updating action field', error);
          }
        });
      } else {
        this.actionFieldService.addActionField(actionFieldData).subscribe({
          next: project => {
            console.log('Action field created successfully', project);
            this.actionFieldForm.reset();
            this.router.navigate(['/manage-data'])
          },
          error: error => {
            console.error('Error creating action field', error);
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
