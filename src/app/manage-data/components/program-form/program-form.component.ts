import {Component, OnInit, inject, HostListener} from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { AppState } from '../../models/app-state.model';
import {ActivatedRoute, Router} from '@angular/router';
import {Program} from '../../models/program.model';
import {ProgramService} from '../../services/program.service';
import {NgIf} from '@angular/common';

@Component({
  selector: 'app-program-form',
  templateUrl: './program-form.component.html',
  styleUrls: ['./program-form.component.scss'],
  imports: [
    ReactiveFormsModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    NgIf
  ],
  standalone: true
})

export class ProgramFormComponent implements OnInit {
  private readonly programService = inject(ProgramService)
  private readonly route = inject(ActivatedRoute);
  private fb = inject(FormBuilder);
  private router = inject(Router);

  protected readonly AppState = AppState;
  programForm!: FormGroup;
  appState = AppState.Initializing;

  isEditMode = false;
  isViewMode = false;
  programId: number | null = null;
  formTitle = 'Add Program';

  ngOnInit(): void {
    this.appState = AppState.Ready;

    const programIdParam = this.route.snapshot.paramMap.get('id');
    this.isViewMode = this.route.snapshot.url.toString().includes("view");
    this.isEditMode = !!programIdParam;

    if (this.isEditMode) {
      this.programId = Number(programIdParam);
      this.formTitle = this.isViewMode ? 'View Program' : 'Update Program';
      this.loadProgram(this.programId);
    } else {
      this.initializeForm();
    }
  }

  private loadProgram(id: number) {
    this.programService.getProgram(id).subscribe({
      next: (program: Program) => {
        this.initializeForm(program);
      },
      error: error => {
        console.error('Error loading program', error);
        this.appState = AppState.Error;
      }
    });
  }

  private initializeForm(program?: Program) {
    this.programForm = this.fb.group({
      idProgram: [{ value: program?.idProgram || null, disabled: this.isViewMode }],
      name: [{ value: program?.name || '', disabled: this.isViewMode }, Validators.required],
    });
  }

  onSubmit() {
    if (this.programForm.valid) {
      const programData: Program = this.programForm.value;

      if (this.isEditMode) {
        this.programService.updateProgram(programData).subscribe({
          next: project => {
            console.log('Program updated successfully', project);
            this.router.navigate(['/manage-data'])
          },
          error: error => {
            console.error('Error updating program', error);
          }
        });
      } else {
        this.programService.addProgram(programData).subscribe({
          next: program => {
            console.log('Program created successfully', program);
            this.programForm.reset();
            this.router.navigate(['/manage-data'])
          },
          error: error => {
            console.error('Error creating program', error);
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
