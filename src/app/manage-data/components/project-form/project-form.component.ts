import { Component } from '@angular/core';
import {FormBuilder, FormGroup, ReactiveFormsModule, Validators} from '@angular/forms';
import { ProjectService } from '../../services/project.service';
import { Project } from '../../models/project.model';
import { MatInputModule } from '@angular/material/input';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatButtonModule} from '@angular/material/button';
import { MatGridListModule } from '@angular/material/grid-list';


@Component({
  selector: 'app-project-form',
  templateUrl: './project-form.component.html',
  imports: [
    ReactiveFormsModule,
    MatFormFieldModule,
    MatInputModule,
    MatCheckboxModule,
    MatButtonModule,
    MatGridListModule
  ],
  styleUrls: ['./project-form.component.scss']
})
export class ProjectFormComponent {
  projectForm: FormGroup;

  constructor(
    private fb: FormBuilder,
    private projectService: ProjectService
  ) {
    this.projectForm = this.fb.group({
      idProject: [0, Validators.required],
      name: ['', Validators.required],
      owner: ['', Validators.required],
      startDate: ['', Validators.required],
      endDate: ['', Validators.required],
      strategic: [false],
      effortDay: [0, Validators.required],
      dayCost: [0, Validators.required],
      budget: [0, Validators.required],
      points: [0],
      progress: [0],
      stateId: [0, Validators.required],
      phaseId: [0, Validators.required],
      focusTopicId: [0],
      programId: [0],
      classId: [0],
      providerId: [0],
      projectTypeId: [0],
      colorId: [0],
      scheduleTypeId: [0],
    });
  }

  onSubmit() {
    if (this.projectForm.valid) {
      const newProject: Project = this.projectForm.value;
      this.projectService.addProject(newProject).subscribe({
        next: project => {
          console.log('Project created successfully', project);
          this.projectForm.reset();
        },
        error: error => {
          console.error('Error creating project', error);
        }
      });
    }
  }
}
