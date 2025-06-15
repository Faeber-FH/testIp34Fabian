import { Component, OnInit, inject, HostListener, OnDestroy } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { AppState } from '../../../models/app-state.model';
import { ActivatedRoute, Router } from '@angular/router';
import { Program } from '../../../models/program.model';
import { ProgramService } from '../../../services/program/program.service';
import { NgIf } from '@angular/common';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { ErrorDisplayComponent } from '../../../error-handling/error-display/error-display.component';
import { noWhitespaceValidator } from '../../../../utils/no-whitespace-validator';

/**
 * Program Form Component
 *
 * This component provides a form for managing programs.
 * It allows users to add new programs, view existing ones,
 * and update existing programs.
 */
@Component({
  selector: 'app-program-form',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    NgIf,
    ErrorDisplayComponent
  ],
  templateUrl: './program-form.component.html',
  styleUrls: ['./program-form.component.scss']
})
export class ProgramFormComponent implements OnInit, OnDestroy {
  private readonly programService = inject(ProgramService);
  private readonly route = inject(ActivatedRoute);
  private readonly fb = inject(FormBuilder);
  private readonly router = inject(Router);
  private readonly destroy$ = new Subject<void>();

  protected readonly AppState = AppState;
  programForm!: FormGroup;
  appState = AppState.Initializing;
  isEditMode = false;
  isViewMode = false;
  programId: number | null = null;
  formTitle = 'Add Program';
  errorMessage = 'Error loading program';

  /**
   * Initializes the component.
   * Determines mode (add/edit/view), loads program data if applicable, and initializes the form.
   */
  ngOnInit(): void {
    this.appState = AppState.Loading;
    const programIdParam = this.route.snapshot.paramMap.get('id');
    this.isViewMode = this.route.snapshot.url.toString().includes("view");
    this.isEditMode = !!programIdParam;

    if (this.isEditMode) {
      this.programId = Number(programIdParam);
      this.formTitle = this.isViewMode ? 'View Program' : 'Update Program';
      this.loadProgram(this.programId);
    } else {
      this.initializeForm();
      this.appState = AppState.Ready;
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
   * Loads program data from the service and initializes the form.
   * @param id The ID of the program to load.
   */
  private loadProgram(id: number): void {
    this.programService.getProgram(id)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (program: Program) => {
          this.initializeForm(program);
          this.appState = AppState.Ready;
        },
        error: (error) => {
          this.errorMessage = 'Error loading program';
          console.error(this.errorMessage, error);
          this.appState = AppState.Error;
        }
      });
  }

  /**
   * Initializes the program form with optional initial data.
   * Disables form controls if in view mode or id field if in edit mode.
   * @param program Optional Program data to populate the form.
   */
  private initializeForm(program?: Program): void {
    this.programForm = this.fb.group({
      idProgram: [{ value: program?.idProgram ?? null, disabled: true }],
      name: [{ value: program?.name ?? '', disabled: this.isViewMode }, [Validators.required, noWhitespaceValidator]],
    });
  }

  /**
   * Handles form submission.
   * If the form is valid, it either adds a new program or updates an existing one.
   */
  onSubmit(): void {
    if (this.programForm.invalid) {
      return;
    }

    const formValues = this.programForm.getRawValue();

    if (this.isEditMode && this.programId !== null) {
      const programData: Program = {
        idProgram: this.programId,
        name: formValues.name
      };

      // update program
      this.programService.updateProgram(programData)
        .pipe(takeUntil(this.destroy$))
        .subscribe({
          next: (updatedProgram: Program) => {
            console.log('Program updated successfully', updatedProgram);
            this.router.navigate(['/manage-data']);
          },
          error: (error) => {
            this.errorMessage = 'Error updating program';
            console.error(this.errorMessage, error);
            this.appState = AppState.Error;
          }
        });
    } else {
      const programData: Omit<Program, 'idProgram'> & { idProgram?: number } = {
        name: formValues.name
      };

      // create program
      this.programService.addProgram(programData as Program)
        .pipe(takeUntil(this.destroy$))
        .subscribe({
          next: (newProgram: Program) => {
            console.log('Program created successfully', newProgram);
            this.programForm.reset();
            this.router.navigate(['/manage-data']);
          },
          error: (error) => {
            this.errorMessage = 'Error creating program';
            console.error(this.errorMessage, error);
            this.appState = AppState.Error;
          }
        });
    }
  }

  /**
   * Navigates back when the Escape key is pressed.
   */
  @HostListener('document:keydown.escape', ['$event'])
  onEscapePressed(): void {
    this.onCancel();
  }

  /**
   * Handles the cancel action.
   * Navigates to the appropriate page based on the current mode (edit, view, or add).
   */
  onCancel(): void {
    if (this.isEditMode) {
      this.router.navigate(['/manage-data']);
    } else {
      this.router.navigate(['/manage-data/add']);
    }
  }
}
