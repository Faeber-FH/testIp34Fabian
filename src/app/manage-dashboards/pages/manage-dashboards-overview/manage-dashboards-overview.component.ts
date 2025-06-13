import { Component, OnInit, OnDestroy, inject, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router } from '@angular/router';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { FocusTopic } from '../../../models/focus-topic.model';
import { FocusTopicService } from '../../../services/focus-topic/focus-topic.service';
import { Project } from '../../../models/project.model';
import { ProjectService } from '../../../services/project/project.service';
import { WorkItem, WorkItemType } from '../../../models/work-item.model';
import { WorkItemService } from '../../../services/work-item/work-item.service';
import { Program } from '../../../models/program.model';
import { ProgramService } from '../../../services/program/program.service';
import { ActionField } from '../../../models/action-field.model';
import { ActionFieldService } from '../../../services/action-field/action-field.service';
import { AppState } from '../../../models/app-state.model';
import { AddVisualizationComponent } from '../../components/add-visualization/add-visualization.component';
import { CreateDashboardComponent } from '../../components/create-dashboard/create-dashboard.component';
import { DashboardData, DashboardVisualization } from '../../../models/dashboard.model';
import { DashboardService } from '../../../services/dashboard/dashboard.service';
import { DashboardStateService } from '../../../services/dashboard/dashboard-state.service';

/**
 * Component for managing dashboards.
 * Allows users to create new dashboards and add visualizations to them.
 * Supports pie charts, bar charts, and string lists.
 */
@Component({
  selector: 'app-manage-dashboards-overview',
  templateUrl: './manage-dashboards-overview.component.html',
  styleUrls: ['./manage-dashboards-overview.component.scss'],
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    ReactiveFormsModule,
    MatFormFieldModule,
    MatSelectModule,
    MatButtonModule,
    MatIconModule,
    MatProgressSpinnerModule,
    AddVisualizationComponent,
    CreateDashboardComponent
  ]
})
export class ManageDashboardsOverviewComponent implements OnInit, OnDestroy {
  private readonly focusTopicService = inject(FocusTopicService);
  private readonly projectService = inject(ProjectService);
  private readonly workItemService = inject(WorkItemService);
  private readonly programService = inject(ProgramService);
  private readonly actionFieldService = inject(ActionFieldService);
  private readonly dashboardService = inject(DashboardService);
  private readonly dashboardStateService = inject(DashboardStateService);
  private readonly fb = inject(FormBuilder);
  private readonly router = inject(Router);
  private readonly destroy$ = new Subject<void>();

  @ViewChild('dashboardComponent') dashboardComponent?: CreateDashboardComponent;

  visualizationForm!: FormGroup;

  // Available selection types
  selectionTypes: { value: string; label: string }[] = [
    { value: 'program', label: 'Program' },
    { value: 'actionField', label: 'Action Field' },
    { value: 'focusTopic', label: 'Focus Topic' }
  ];

  // Data containers
  programs: Program[] = [];
  actionFields: ActionField[] = [];
  focusTopics: FocusTopic[] = [];

  dataTypes: { value: string; label: string }[] = [
    { value: 'project', label: 'Project' },
    { value: 'task', label: 'Task' },
    { value: 'deferred-topic', label: 'Deferred Topic' },
    { value: 'initiative', label: 'Initiative' }
  ];

  // Number of visualizations options
  visualizationCounts: { value: number; label: string }[] = [
    { value: 1, label: '1' },
    { value: 2, label: '2' },
    { value: 4, label: '4' }
  ];

  appState: AppState = AppState.Initializing;
  currentScreen: 'selection' | 'dashboard' | 'visualization' = 'selection';

  // Selected items
  selectedSelectionType: "program" | "actionField" | "focusTopic" | null = null;
  selectedProgram: Program | null = null;
  selectedActionField: ActionField | null = null;
  selectedFocusTopic: FocusTopic | null = null;
  selectedDataType: string | null = null;

  // Filtered data
  filteredProjects: Project[] = [];
  filteredWorkItems: WorkItem[] = [];

  // Loading states
  isLoadingData = false;
  isLoadingProjects = false;
  isLoadingWorkItems = false;

  // Dashboard related
  selectedTileIndex: number | null = null;
  currentDashboardData: DashboardData | null = null;
  isAddingVisualization = false;
  pendingVisualization: DashboardVisualization | null = null;

  /**
   * Initializes the component, form, and loads initial data.
   */
  ngOnInit(): void {
    this.appState = AppState.Loading;
    this.visualizationForm = this.fb.group({
      selectionType: [null, Validators.required],
      selectedItem: [null, Validators.required],
      dataType: [null],
      visualizationCount: [4, Validators.required]
    });

    this.setupFormListeners();

    // Load dashboards from localStorage
    this.dashboardService.loadDashboardsFromLocalStorage();

    this.appState = AppState.Ready;
  }

  /**
   * Loads data based on selection type.
   * @param selectionType - The type of data to load.
   */
  loadDataForSelectionType(selectionType: string): void {
    // Clear existing data to prevent showing stale data
    this.programs = [];
    this.actionFields = [];
    this.focusTopics = [];

    this.isLoadingData = true;

    switch (selectionType) {
      case 'program':
        this.loadPrograms();
        break;
      case 'actionField':
        this.loadActionFields();
        break;
      case 'focusTopic':
        this.loadFocusTopics();
        break;
    }
  }

  /**
   * Loads programs from the ProgramService.
   */
  private loadPrograms(): void {
    this.programService.getPrograms()
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (data: Program[]) => {
          this.programs = data;
          this.isLoadingData = false;
          this.appState = AppState.Ready;
        },
        error: () => {
          this.isLoadingData = false;
          this.appState = AppState.Error;
        }
      });
  }

  /**
   * Loads action fields from the ActionFieldService.
   */
  private loadActionFields(): void {
    this.actionFieldService.getActionFields()
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (data: ActionField[]) => {
          this.actionFields = data;
          this.isLoadingData = false;
          this.appState = AppState.Ready;
        },
        error: () => {
          this.isLoadingData = false;
          this.appState = AppState.Error;
        }
      });
  }

  /**
   * Loads focus topics from the FocusTopicService.
   */
  private loadFocusTopics(): void {
    this.focusTopicService.getFocusTopics()
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (data: FocusTopic[]) => {
          this.focusTopics = data;
          this.isLoadingData = false;
          this.appState = AppState.Ready;
        },
        error: () => {
          this.isLoadingData = false;
          this.appState = AppState.Error;
        }
      });
  }

  /**
   * Sets up form listeners for dynamic behavior.
   */
  private setupFormListeners(): void {
    // Listen to selection type changes
    this.visualizationForm.get('selectionType')?.valueChanges
      .pipe(takeUntil(this.destroy$))
      .subscribe((selectionType: "program" | "actionField" | "focusTopic" | null) => {
        this.selectedSelectionType = selectionType;

        // Clear selections without emitting events to prevent flicker
        this.visualizationForm.get('selectedItem')?.setValue(null, { emitEvent: false });
        this.visualizationForm.get('dataType')?.setValue(null, { emitEvent: false });

        // Update validators based on selection type
        if (selectionType === 'focusTopic') {
          this.visualizationForm.get('dataType')?.setValidators(Validators.required);
        } else {
          this.visualizationForm.get('dataType')?.clearValidators();
        }
        this.visualizationForm.get('dataType')?.updateValueAndValidity({ emitEvent: false });

        if (selectionType) {
          this.loadDataForSelectionType(selectionType);
        }
      });

    // Listen to selected item changes only for focus topic
    this.visualizationForm.get('selectedItem')?.valueChanges
      .pipe(takeUntil(this.destroy$))
      .subscribe((value) => {
        if (value && this.selectedSelectionType === 'focusTopic') {
          // Only clear data type for focus topic selection changes
          this.visualizationForm.get('dataType')?.setValue(null, { emitEvent: false });
        }
      });
  }

  /**
   * Handles the Add Visualization button click.
   */
  onAddVisualization(): void {
    const selectionType = this.visualizationForm.get('selectionType')?.value;
    const selectedItemId = this.visualizationForm.get('selectedItem')?.value;
    const dataType = this.visualizationForm.get('dataType')?.value;

    if (!selectionType || !selectedItemId) return;

    // First set the selected items
    switch (selectionType) {
      case 'program':
        this.selectedProgram = this.programs.find(p => p.idProgram === selectedItemId) || null;
        break;

      case 'actionField':
        this.selectedActionField = this.actionFields.find(af => af.idActionField === selectedItemId) || null;
        break;

      case 'focusTopic':
        this.selectedFocusTopic = this.focusTopics.find(ft => ft.idFocusTopic === selectedItemId) || null;
        this.selectedDataType = dataType;
        break;
    }

    // Initialize currentDashboardData to track we're in dashboard creation mode
    this.currentDashboardData = {
      name: '',
      selectionType: selectionType,
      selectedItemId: selectedItemId,
      selectedItemName: this.getSelectedItemName(),
      dataType: dataType,
      visualizationCount: this.visualizationForm.get('visualizationCount')?.value ?? 4,
      visualizations: [],
      createdDate: new Date()
    };

    // Set the dashboard in the state service
    this.dashboardStateService.setCurrentDashboard(this.currentDashboardData);

    // Initialize visualizations in the state service
    const dataTypeForVisualization = selectionType === 'focusTopic' && dataType !== 'project' ? 'workItem' : 'project';
    this.dashboardStateService.initializeVisualizations(
      this.currentDashboardData.visualizationCount,
      dataTypeForVisualization
    );

    // Load data for the dashboard
    this.loadDataForDashboard(selectionType, selectedItemId, dataType);

    // Navigate to dashboard screen
    this.currentScreen = 'dashboard';
  }

  /**
   * Handles the cancel event from the add visualization component.
   */
  onCancelVisualization(): void {
    if (this.isAddingVisualization && this.currentDashboardData) {
      // Return to dashboard screen when adding visualization
      this.currentScreen = 'dashboard';
      this.isAddingVisualization = false;
      this.selectedTileIndex = null;
    } else {
      // Return to selection screen
      this.currentScreen = 'selection';
      this.resetSelections();
    }
  }

  /**
   * Handles the cancel event from the dashboard component.
   */
  onCancelDashboard(): void {
    this.currentScreen = 'selection';
    this.resetSelections();
  }

  /**
   * Handles saving the dashboard.
   */
  onSaveDashboard(dashboardData: DashboardData): void {
    this.dashboardService.saveDashboard(dashboardData);
    this.dashboardStateService.saveLastDashboard(dashboardData);
    this.router.navigate(['/dashboard']);
  }

  /**
   * Handles tile selection for visualization.
   */
  onSelectVisualizationTile(tileIndex: number): void {
    this.selectedTileIndex = tileIndex;
    this.isAddingVisualization = true;
    this.currentScreen = 'visualization';

    // Load data based on current selection
    const selectionType = this.visualizationForm.get('selectionType')?.value;
    const selectedItemId = this.visualizationForm.get('selectedItem')?.value;
    const dataType = this.visualizationForm.get('dataType')?.value;

    switch (selectionType) {
      case 'program':
        this.loadProjectsForProgram(selectedItemId);
        break;

      case 'actionField':
        this.loadProjectsForActionField(selectedItemId);
        break;

      case 'focusTopic':
        if (dataType === 'project') {
          this.loadProjectsForFocusTopic(selectedItemId);
        } else {
          this.loadWorkItemsForFocusTopic(selectedItemId, dataType as WorkItemType);
        }
        break;
    }
  }

  /**
   * Resets all selections.
   */
  private resetSelections(): void {
    this.selectedProgram = null;
    this.selectedActionField = null;
    this.selectedFocusTopic = null;
    this.selectedDataType = null;
    this.filteredProjects = [];
    this.filteredWorkItems = [];
    this.isLoadingProjects = false;
    this.isLoadingWorkItems = false;
    this.selectedTileIndex = null;
    this.currentDashboardData = null;
    this.isAddingVisualization = false;
    this.pendingVisualization = null;

    // Clear the dashboard state
    this.dashboardStateService.clearDashboard();
  }

  /**
   * Loads projects for the selected focus topic.
   * @param focusTopicId - The ID of the selected focus topic.
   */
  private loadProjectsForFocusTopic(focusTopicId: number): void {
    this.isLoadingProjects = true;
    this.filteredProjects = [];

    this.projectService.getProjects().pipe(takeUntil(this.destroy$)).subscribe({
      next: (allProjects: Project[]) => {
        this.filteredProjects = allProjects.filter(p =>
          p.focusTopic && p.focusTopic.idFocusTopic === focusTopicId
        );
        this.isLoadingProjects = false;
      },
      error: () => {
        this.filteredProjects = [];
        this.isLoadingProjects = false;
      }
    });
  }

  /**
   * Loads work items for the selected focus topic and filters by category.
   * @param focusTopicId - The ID of the selected focus topic.
   * @param workItemType - The type of work item to filter by.
   */
  private loadWorkItemsForFocusTopic(focusTopicId: number, workItemType: WorkItemType): void {
    this.isLoadingWorkItems = true;
    this.filteredWorkItems = [];

    this.workItemService.getWorkItems().pipe(takeUntil(this.destroy$)).subscribe({
      next: (allWorkItems: WorkItem[]) => {
        // Filter by focus topic
        const focusTopicWorkItems = allWorkItems.filter(item =>
          item.focusTopic && item.focusTopic.idFocusTopic === focusTopicId
        );

        // Filter by category name based on work item type
        const categoryName = this.mapWorkItemTypeToCategory(workItemType);
        this.filteredWorkItems = focusTopicWorkItems.filter(item =>
          item.category && item.category.name.toLowerCase() === categoryName.toLowerCase()
        );

        this.isLoadingWorkItems = false;
      },
      error: () => {
        this.filteredWorkItems = [];
        this.isLoadingWorkItems = false;
      }
    });
  }

  /**
   * Maps work item type to category name.
   * @param workItemType - The work item type.
   * @returns The corresponding category name.
   */
  private mapWorkItemTypeToCategory(workItemType: WorkItemType): string {
    switch (workItemType) {
      case 'task':
        return 'Task';
      case 'deferred-topic':
        return 'Deferred Topic';
      case 'initiative':
        return 'Initiative';
      default:
        return '';
    }
  }

  /**
   * Gets a readable label for the selected data type.
   */
  getDataTypeLabel(): string {
    if (!this.selectedDataType) return '';
    const dataType = this.dataTypes.find(dt => dt.value === this.selectedDataType);
    return dataType ? dataType.label : '';
  }

  /**
   * Cleans up subscriptions when the component is destroyed.
   */
  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  /**
   * Loads projects for the selected program.
   * @param programId - The ID of the selected program.
   */
  private loadProjectsForProgram(programId: number): void {
    this.isLoadingProjects = true;
    this.filteredProjects = [];

    this.projectService.getProjects().pipe(takeUntil(this.destroy$)).subscribe({
      next: (allProjects: Project[]) => {
        this.filteredProjects = allProjects.filter(p =>
          p.program && p.program.idProgram === programId
        );
        this.isLoadingProjects = false;
      },
      error: () => {
        this.filteredProjects = [];
        this.isLoadingProjects = false;
      }
    });
  }

  /**
   * Loads projects for the selected action field.
   * @param actionFieldId - The ID of the selected action field.
   */
  private loadProjectsForActionField(actionFieldId: number): void {
    this.isLoadingProjects = true;
    this.filteredProjects = [];

    this.projectService.getProjects().pipe(takeUntil(this.destroy$)).subscribe({
      next: (allProjects: Project[]) => {
        // Filter projects that belong to focus topics associated with the action field
        this.filteredProjects = allProjects.filter(p =>
          p.focusTopic?.actionField?.idActionField === actionFieldId
        );
        this.isLoadingProjects = false;
      },
      error: () => {
        this.filteredProjects = [];
        this.isLoadingProjects = false;
      }
    });
  }


  /**
   * Gets the title for the visualization based on selection.
   */
  getVisualizationTitle(): string {
    const selectionType = this.visualizationForm.get('selectionType')?.value;

    switch (selectionType) {
      case 'program': {
        return `Program: ${this.selectedProgram?.name ?? ''}`;
      }

      case 'actionField': {
        return `Action Field: ${this.selectedActionField?.name ?? ''}`;
      }

      case 'focusTopic': {
        const focusTopicName = this.selectedFocusTopic?.name ?? '';
        const dataTypeLabel = this.getDataTypeLabel();
        return dataTypeLabel ? `${focusTopicName} - ${dataTypeLabel}s` : focusTopicName;
      }

      default:
        return '';
    }
  }

  /**
   * Gets the number of visible dropdowns to determine section numbering.
   */
  getDropdownCount(): number {
    const selectionType = this.visualizationForm.get('selectionType')?.value;
    if (!selectionType) return 1;
    if (selectionType === 'focusTopic' && this.visualizationForm.get('selectedItem')?.value) {
      return 3;
    }
    return 2;
  }

  /**
   * Gets the selected item name based on selection type.
   */
  getSelectedItemName(): string {
    const selectionType = this.visualizationForm.get('selectionType')?.value;

    switch (selectionType) {
      case 'program':
        return this.selectedProgram?.name ?? '';
      case 'actionField':
        return this.selectedActionField?.name ?? '';
      case 'focusTopic':
        return this.selectedFocusTopic?.name ?? '';
      default:
        return '';
    }
  }

  /**
   * Gets the selected item ID based on selection type.
   */
  getSelectedItemId(): number {
    const selectedItemId = this.visualizationForm.get('selectedItem')?.value;
    return selectedItemId ?? 0;
  }

  /**
   * Handles adding a visualization from the add-visualization component.
   */
  onAddVisualizationToTile(visualizationData: { attribute: string; chartType: 'pie' | 'bar' | 'list'; chartData: { labels?: string[]; values?: number[]; items?: string[]; xAxisLabel?: string; yAxisLabel?: string; title?: string } }): void {
    if (this.selectedTileIndex !== null) {
      // Create the visualization with the current tile index
      const visualization: DashboardVisualization = {
        tileIndex: this.selectedTileIndex,
        attribute: visualizationData.attribute,
        chartType: visualizationData.chartType,
        chartData: visualizationData.chartData,
        dataType: this.dataType === 'workItem' ? 'workItem' : 'project'
      };

      // Add visualization to the state service
      this.dashboardStateService.addVisualizationToTile(visualization);

      // Return to dashboard
      this.currentScreen = 'dashboard';
      this.isAddingVisualization = false;
      this.selectedTileIndex = null;
    }
  }

  /**
   * Gets the current data type.
   */
  get dataType(): 'project' | 'workItem' {
    return this.selectedSelectionType === 'focusTopic' && this.selectedDataType !== 'project' ? 'workItem' : 'project';
  }

  /**
   * Loads data for the dashboard based on selection type.
   */
  private loadDataForDashboard(selectionType: string, selectedItemId: number, dataType?: string): void {
    switch (selectionType) {
      case 'program':
        this.loadProjectsForProgram(selectedItemId);
        break;

      case 'actionField':
        this.loadProjectsForActionField(selectedItemId);
        break;

      case 'focusTopic':
        if (dataType === 'project') {
          this.loadProjectsForFocusTopic(selectedItemId);
        } else if (dataType) {
          this.loadWorkItemsForFocusTopic(selectedItemId, dataType as WorkItemType);
        }
        break;
    }
  }

  protected readonly AppState = AppState;
}
