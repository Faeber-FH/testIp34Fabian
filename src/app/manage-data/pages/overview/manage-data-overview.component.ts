import { Component, inject, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { ProjectService } from '../../../services/project/project.service';
import { Project } from '../../../models/project.model';
import { MatTableModule, MatTableDataSource } from '@angular/material/table';
import { MatRadioModule } from '@angular/material/radio';
import { MatButtonModule } from '@angular/material/button';
import { AppState } from '../../../models/app-state.model';
import { ActionField } from '../../../models/action-field.model';
import { FocusTopic } from '../../../models/focus-topic.model';
import { Program } from '../../../models/program.model';
import { WorkItem } from '../../../models/work-item.model';
import { forkJoin } from 'rxjs';
import { ActionFieldService } from '../../../services/action-field/action-field.service';
import { FocusTopicService } from '../../../services/focus-topic/focus-topic.service';
import { ProgramService } from '../../../services/program/program.service';
import { WorkItemService } from '../../../services/work-item/work-item.service';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { CommonModule, KeyValuePipe } from '@angular/common';
import { MatSelectModule } from '@angular/material/select';
import { ErrorDisplayComponent } from '../../../error-handling/error-display/error-display.component';
import { SearchFilterComponent } from '../../../commons/search-filter/search-filter.component';

/**
 * Component for displaying and managing all data entities.
 * Displays ActionFields, FocusTopics, Programs, Projects, and WorkItems.
 */
@Component({
  selector: 'app-manage-data-overview',
  standalone: true,
  imports: [
    MatTableModule,
    MatRadioModule,
    MatButtonModule,
    MatIconModule,
    MatFormFieldModule,
    MatInputModule,
    CommonModule,
    MatSelectModule,
    KeyValuePipe,
    ErrorDisplayComponent,
    SearchFilterComponent
  ],
  templateUrl: './manage-data-overview.component.html',
  styleUrls: ['./manage-data-overview.component.scss']
})
export class ManageDataOverviewComponent implements OnInit {
  private readonly projectService = inject(ProjectService);
  private readonly actionFieldService = inject(ActionFieldService);
  private readonly focusTopicService = inject(FocusTopicService);
  private readonly programService = inject(ProgramService);
  private readonly workItemService = inject(WorkItemService);
  private readonly router = inject(Router);

  protected readonly AppState = AppState;

  allData = new MatTableDataSource<GenericData>([]);
  displayedColumns = ['name', 'type', 'parent', 'actions'];
  appState = AppState.Initializing;
  typeFilter: GenericDataType | '' = '';
  searchFilter = '';
  GenericDataType = GenericDataType;
  errorMessage = 'Error loading data';

  /**
   * Initializes the component.
   * Sets the loading state and loads all data from various services.
   */
  ngOnInit() {
    this.appState = AppState.Loading;
    this.loadAllData();
  }

  /**
   * Loads all data entities from their respective services.
   * Combines the data into a unified structure for display in the table.
   */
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

        // Sort work items by category (Task, Deferred Topic, Initiative)
        const sortedData = [...combinedData].sort((a: GenericData, b: GenericData) => {
          // Check if both are work items
          const workItemTypes = [GenericDataType.Task, GenericDataType.DeferredTopic, GenericDataType.Initiative];
          const aIsWorkItem = workItemTypes.includes(a.type);
          const bIsWorkItem = workItemTypes.includes(b.type);

          // If both are work items, sort by type
          if (aIsWorkItem && bIsWorkItem) {
            const typeOrder = workItemTypes.indexOf(a.type) - workItemTypes.indexOf(b.type);
            if (typeOrder !== 0) return typeOrder;
          }

          // Otherwise keep original order
          return 0;
        });

        this.allData.data = sortedData;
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
        this.handleLoadingError(error, 'Error loading data');
      }
    });
  }

  /**
   * Handles search filter changes.
   * Updates the table filter based on the search input.
   * @param filterValue The search filter value from the search filter component.
   */
  onSearchFilterChange(filterValue: string) {
    const normalizedValue = filterValue.trim().toLowerCase();
    this.searchFilter = normalizedValue;
    this.setCombinedFilter(normalizedValue, this.typeFilter);
  }

  /**
   * Handles type filter changes.
   * Updates the table filter based on the selected type.
   * @param type The selected data type or empty string for all types.
   */
  onTypeFilterChange(type: GenericDataType | '') {
    this.typeFilter = type;
    this.setCombinedFilter(this.searchFilter, type);
  }

  /**
   * Sets the combined filter for the data table.
   * Uses '¬' as a separator to combine search and type filters.
   * @param search The search text filter.
   * @param type The type filter.
   */
  private setCombinedFilter(search: string, type: GenericDataType | '') {
    this.allData.filter = `${search}¬${type}`;
  }

  /**
   * Navigates to the add data screen.
   * Allows users to choose which type of data to add.
   */
  addData() {
    this.router.navigate(['manage-data/add/']);
  }

  /**
   * Deletes the selected data item.
   * Shows a confirmation dialog before deletion.
   * @param item The data item to delete.
   */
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
            this.ngOnInit();
          },
          error: (error) => {
            this.handleLoadingError(error, 'Error deleting action field');
          }
        });
        break;
      case GenericDataType.FocusTopic:
        this.focusTopicService.deleteFocusTopic(item.id).subscribe({
          next: () => {
            this.ngOnInit();
          },
          error: (error) => {
            this.handleLoadingError(error, 'Error deleting focus topic');
          }
        });
        break;
      case GenericDataType.Program:
        this.programService.deleteProgram(item.id).subscribe({
          next: () => {
            this.ngOnInit();
          },
          error: (error) => {
            this.handleLoadingError(error, 'Error deleting program');
          }
        });
        break;
      case GenericDataType.Task:
      case GenericDataType.DeferredTopic:
      case GenericDataType.Initiative:
        this.workItemService.deleteWorkItem(item.id).subscribe({
          next: () => {
            this.ngOnInit();
          },
          error: (error) => {
            this.handleLoadingError(error, 'Error deleting work item');
          }
        });
        break;
      case GenericDataType.Project:
        this.projectService.deleteProject(item.id).subscribe({
          next: () => {
            this.ngOnInit();
          },
          error: (error) => {
            this.handleLoadingError(error, 'Error deleting project');
          }
        });
        break;
      default:
        console.error(`Delete not implemented for type: ${item.type}`);
        break;
    }
  }

  /**
   * Navigates to the update form for the selected data item.
   * Routes to the appropriate form based on the item type.
   * @param item The data item to update.
   */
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

  /**
   * Navigates to the view form for the selected data item.
   * Routes to the appropriate form in view-only mode based on the item type.
   * @param item The data item to view.
   */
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

  /**
   * Handles errors that occur during data loading.
   * @param error The error object.
   * @param dataType A string describing the error.
   */
  private handleLoadingError(error: unknown, errorMessage: string): void {
    this.errorMessage = errorMessage;
    console.error(this.errorMessage, error);
    this.appState = AppState.Error;
  }
}

/**
 * Generic data interface for unified display of different entity types.
 */
export interface GenericData {
  id: number;
  name: string;
  parentName?: string;
  type: GenericDataType;
  originalData: ActionField | FocusTopic | Program | Project | WorkItem;
}

/**
 * Enumeration of all data types that can be managed in this view.
 */
export enum GenericDataType {
  ActionField = 'ActionField',
  FocusTopic = 'FocusTopic',
  Program = 'Program',
  Project = 'Project',
  Task = 'Task',
  DeferredTopic = 'Deferred Topic',
  Initiative = 'Initiative'
}
