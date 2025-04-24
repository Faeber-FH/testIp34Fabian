import {Component, inject, OnInit} from '@angular/core';
import {ProjectService} from '../../services/project.service';
import {DatePipe, NgIf} from '@angular/common';
import {Project} from '../../models/project.model';
import {MatTableModule} from '@angular/material/table';
import {MatRadioModule} from '@angular/material/radio';
import {MatButtonModule} from '@angular/material/button';

@Component({
  selector: 'app-project-list',
  standalone: true,
  imports: [MatTableModule, MatRadioModule, MatButtonModule, DatePipe, NgIf],
  templateUrl: './project-list.component.html',
  styleUrls: ['./project-list.component.scss']
})
export class ProjectListComponent implements OnInit {
  projects: Project[] = [];
  selectedProject?: Project;
  displayedColumns = ['select', 'name', 'owner', 'created'];

  constructor(private projectService: ProjectService) {}

  ngOnInit() {
    this.projectService.getProjects()
      .subscribe(data => this.projects = data);
  }

  select(project: Project) {
    this.selectedProject = project;
  }
}
