import {Component, OnInit, inject, HostListener} from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { AppState } from '../../models/app-state.model';
import { Router } from '@angular/router';
import {Program} from '../../models/program.model';
import {ProgramService} from '../../services/program.service';

@Component({
  selector: 'app-program-form',
  templateUrl: './program-form.component.html',
  styleUrls: ['./program-form.component.scss'],
  imports: [
    ReactiveFormsModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule
  ],
  standalone: true
})
export class ProgramFormComponent implements OnInit {
  private readonly programService = inject(ProgramService)

  protected readonly AppState = AppState;

  programForm!: FormGroup;

  appState = AppState.Initializing;

  private fb = inject(FormBuilder);
  private router = inject(Router);

  ngOnInit(): void {
    this.appState = AppState.Ready;
    this.programForm = this.fb.group({
      name: ['', Validators.required],
      description: ['', Validators.required],
    });
  }

  onSubmit() {
    if (this.programForm.valid) {
      const newProgram: Program = this.programForm.value;

      this.programService.addProgram(newProgram).subscribe( {
        next: program => {
          console.log('Program created successfully', program);
          this.programForm.reset();
          this.router.navigate(['/manage-data'])
        },
        error: error => {
          console.log('Error creating Program', error);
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
