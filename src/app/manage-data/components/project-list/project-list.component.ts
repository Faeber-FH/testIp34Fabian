import { Component, EventEmitter, inject, OnInit, Output } from '@angular/core';
import { ProjectService } from '../../services/project.service';
import { Project } from '../../models/project.model';
import { MatTableModule } from '@angular/material/table';
import { MatRadioModule } from '@angular/material/radio';
import { MatButtonModule } from '@angular/material/button';
import { AppState } from '../../models/app-state.model';
import { Router } from '@angular/router';
import { ActionField } from '../../models/action-field.model';
import { FocusTopic } from '../../models/focus-topic.model';
import { Program } from '../../models/program.model';
import { WorkItem } from '../../models/work-item.model';
import { forkJoin } from 'rxjs';
import { ActionFieldService } from '../../services/action-field.service';
import { FocusTopicService } from '../../services/focus-topic.service';
import { ProgramService } from '../../services/program.service';
import { WorkItemService } from '../../services/work-item.service';
import { MatIconModule } from '@angular/material/icon';
import { MatTableDataSource } from '@angular/material/table';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { CommonModule } from '@angular/common';
import { MatSelectModule } from '@angular/material/select';

@Component({
  selector: 'app-project-list',
  standalone: true,
  imports: [MatTableModule, MatRadioModule, MatButtonModule, MatIconModule, MatFormFieldModule, MatInputModule, CommonModule, MatSelectModule],
  templateUrl: './project-list.component.html',
  styleUrls: ['./project-list.component.scss']
})
export class ProjectListComponent implements OnInit {
  private readonly projectService = inject(ProjectService);
  private readonly actionFieldService = inject(ActionFieldService);
  private readonly focusTopicService = inject(FocusTopicService);
  private readonly programService = inject(ProgramService);
  private readonly workItemService = inject(WorkItemService);

  protected readonly AppState = AppState;

  private router = inject(Router);
  allData = new MatTableDataSource<GenericData>([]);
  displayedColumns = ['name', 'type', 'parent', 'actions'];
  appState = AppState.Initializing;
  @Output() updateEvent = new EventEmitter<Project>();
  typeFilter: GenericDataType | '' = ''; //value of default option in dropdown
  searchFilter = '';
  GenericDataType = GenericDataType; // so that the html can acess it

  ngOnInit() {
    this.appState = AppState.Loading;
    this.loadAllData();
  }

  loadAllData() {
    forkJoin({
      projects: this.projectService.getProjects(),
      actionFields: this.actionFieldService.getActionFields(),
      focusTopics: this.focusTopicService.getFocusTopics(),
      programs: this.programService.getPrograms(),
      workItems: this.workItemService.getWorkItems(),
    }).subscribe({
      next: (result) => {
        const combinedData = [
          ...result.projects.map(item => ({
            id: item.idProject,
            name: item.name,
            parentName: item.program?.name ?? '',
            type: GenericDataType.Project,
            originalData: item
          })),
          ...result.actionFields.map(item => ({
            id: item.idActionField,
            name: item.name,
            parentName: "None",
            type: GenericDataType.ActionField,
            originalData: item
          })),
          ...result.focusTopics.map(item => ({
            id: item.idFocusTopic,
            name: item.name,
            parentName: item.actionField?.name ?? '',
            type: GenericDataType.FocusTopic,
            originalData: item
          })),
          ...result.programs.map(item => ({
            id: item.idProgram,
            name: item.name,
            parentName: "None",
            type: GenericDataType.Program,
            originalData: item
          })),
          ...result.workItems.map(item => ({
            id: item.idWorkItem,
            name: item.name,
            parentName: item.focusTopic?.name ?? '',
            type: item.category.name as GenericDataType,
            originalData: item
          })),
        ];

        this.allData.data = combinedData;
        this.allData.filterPredicate = (data: GenericData, filter: string) => {
          const [search, type] = filter.split('¬');
          const matchesSearch =
            data.name.toLowerCase().includes(search) ||
            data.type.toLowerCase().includes(search) ||
            (!!data.parentName && data.parentName.toLowerCase().includes(search));
          const matchesType = !type || data.type === type;
          return matchesSearch && matchesType;
        };

        this.appState = AppState.Ready;
      },
      error: (error) => {
        this.appState = AppState.Error;
        throw error;
      }
    });
  }

  onSearchFilterChange(event: Event) {
    const filterValue = (event.target as HTMLInputElement).value.trim().toLowerCase();
    this.searchFilter = filterValue;
    this.setCombinedFilter(filterValue, this.typeFilter);
  }

  onTypeFilterChange(type: GenericDataType | '') {
    this.typeFilter = type;
    this.setCombinedFilter(this.searchFilter, type);
  }

  private setCombinedFilter(search: string, type: GenericDataType | '') {
    this.allData.filter = `${search}¬${type}`; //the "¬" is an arbitrary, not much used sign to separte the two values
  }

  addData() {
    this.router.navigate(['manage-data/add/']);
  }

  deleteData(item: GenericData) {
    if (!item) {
      console.error('No item selected for deletion');
      return;
    }
    if (!confirm("Are you sure you want to delete the " + item.type + " called '" + item.name + "'")) {
      return;
    }
    switch (item.type) {
      case GenericDataType.ActionField:
        this.actionFieldService.deleteActionField(item.id).subscribe({
          next: () => {
            this.ngOnInit(); // Load the updated list again
          },
          error: (error) => {
            this.appState = AppState.Error;
            throw error;
          }
        });
        break;
      case GenericDataType.FocusTopic:
        this.focusTopicService.deleteFocusTopic(item.id).subscribe({
          next: () => {
            this.ngOnInit(); // Load the updated list again
          },
          error: (error) => {
            this.appState = AppState.Error;
            throw error;
          }
        });
        break;
      case GenericDataType.Program:
        this.programService.deleteProgram(item.id).subscribe({
          next: () => {
            this.ngOnInit(); // Load the updated list again
          },
          error: (error) => {
            this.appState = AppState.Error;
            throw error;
          }
        });
        break;
      case GenericDataType.Task || GenericDataType.DeferredTopic || GenericDataType.Initiative:
        this.workItemService.deleteWorkItem(item.id).subscribe({
          next: () => {
            this.ngOnInit(); // Load the updated list again
          },
          error: (error) => {
            this.appState = AppState.Error;
            throw error;
          }
        });
        break;
      case GenericDataType.Project:
        this.projectService.deleteProject(item.id).subscribe({
          next: () => {
            this.ngOnInit(); // Load the updated list again
          },
          error: (error) => {
            this.appState = AppState.Error;
            throw error;
          }
        });
        break;
      default:
        console.error(`Delete not implemented for type: ${item.type}`);
        break;
    }
  }

  updateData(item: GenericData) {
    if (!item) {
      console.error('No item selected for update');
      return;
    }
    switch (item.type) {
      case GenericDataType.ActionField:
        this.router.navigate(['manage-data/action-field/update/', item.id]);
        break;
      case GenericDataType.FocusTopic:
        this.router.navigate(['manage-data/focus-topic/update/', item.id]);
        break;
      case GenericDataType.Program:
        this.router.navigate(['manage-data/program/update/', item.id]);
        break;
      case GenericDataType.Task:
        this.router.navigate(['manage-data/task/update/', item.id]);
        break;
      case GenericDataType.DeferredTopic:
        this.router.navigate(['manage-data/deferred-topic/update/', item.id]);
        break;
      case GenericDataType.Initiative:
        this.router.navigate(['manage-data/initiative/update/', item.id]);
        break;
      case GenericDataType.Project:
        this.router.navigate(['manage-data/project/update/', item.id]);
        break;
      default:
        console.error(`Update not implemented for type: ${item.type}`);
        break;
    }
  }

  viewData(item: GenericData) {
    switch (item.type) {
      case GenericDataType.ActionField:
        this.router.navigate(['manage-data/action-field/view/', item.id]);
        break;
      case GenericDataType.FocusTopic:
        this.router.navigate(['manage-data/focus-topic/view/', item.id]);
        break;
      case GenericDataType.Program:
        this.router.navigate(['manage-data/program/view/', item.id]);
        break;
      case GenericDataType.Task:
        this.router.navigate(['manage-data/task/view/', item.id]);
        break;
      case GenericDataType.DeferredTopic:
        this.router.navigate(['manage-data/deferred-topic/view/', item.id]);
        break;
      case GenericDataType.Initiative:
        this.router.navigate(['manage-data/initiative/view/', item.id]);
        break;
      case GenericDataType.Project:
        this.router.navigate(['manage-data/project/view/', item.id]);
        break;
      default:
        console.error(`View not implemented for type: ${item.type}`);
        break;
    }
  }
}

export interface GenericData {
  id: number;
  name: string;
  parentName?: string;
  type: GenericDataType;
  originalData: ActionField | FocusTopic | Program | Project | WorkItem;
}

export enum GenericDataType {
  ActionField = 'ActionField',
  FocusTopic = 'FocusTopic',
  Program = 'Program',
  Project = 'Project',
  Task = 'Task',
  DeferredTopic = 'Deferred Topic',
  Initiative = 'Initiative'
}
