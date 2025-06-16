import { TestBed, ComponentFixture, fakeAsync, tick } from '@angular/core/testing';
import { ReactiveFormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { of, throwError } from 'rxjs';
import { ManageDashboardsOverviewComponent } from './manage-dashboards-overview.component';
import { ActionFieldService } from '../../../services/action-field/action-field.service';
import { FocusTopicService } from '../../../services/focus-topic/focus-topic.service';
import { ProgramService } from '../../../services/program/program.service';
import { ProjectService } from '../../../services/project/project.service';
import { WorkItemService } from '../../../services/work-item/work-item.service';
import { DashboardService } from '../../../services/dashboard/dashboard.service';
import { DashboardStateService } from '../../../services/dashboard/dashboard-state.service';
import { ActionField } from '../../../models/action-field.model';
import { FocusTopic } from '../../../models/focus-topic.model';
import { Program } from '../../../models/program.model';
import { Project } from '../../../models/project.model';
import { WorkItem, WorkItemType } from '../../../models/work-item.model';
import { DashboardData } from '../../../models/dashboard.model';
import { AppState } from '../../../models/app-state.model';

/**
 * Test suite for ManageDashboardsOverviewComponent
 *
 * Tests the functionality of the manage dashboards overview component including:
 * - Component initialization and form setup
 * - Data loading for different selection types (Program, ActionField, FocusTopic)
 * - Navigation between screens (selection, dashboard, visualization)
 * - Form validation and value changes
 * - Dashboard creation and saving
 * - Error handling for data loading failures
 * - Visualization management
 */
describe('ManageDashboardsOverviewComponent', () => {
  let component: ManageDashboardsOverviewComponent;
  let fixture: ComponentFixture<ManageDashboardsOverviewComponent>;
  let mockActionFieldService: jasmine.SpyObj<ActionFieldService>;
  let mockFocusTopicService: jasmine.SpyObj<FocusTopicService>;
  let mockProgramService: jasmine.SpyObj<ProgramService>;
  let mockProjectService: jasmine.SpyObj<ProjectService>;
  let mockWorkItemService: jasmine.SpyObj<WorkItemService>;
  let mockDashboardService: jasmine.SpyObj<DashboardService>;
  let mockDashboardStateService: jasmine.SpyObj<DashboardStateService>;
  let mockRouter: jasmine.SpyObj<Router>;

  const mockPrograms: Program[] = [
    { idProgram: 1, name: 'Program 1' },
    { idProgram: 2, name: 'Program 2' }
  ];

  const mockActionFields: ActionField[] = [
    { idActionField: 1, name: 'Action Field 1', goal: 'Goal 1' },
    { idActionField: 2, name: 'Action Field 2', goal: 'Goal 2' }
  ];

  const mockFocusTopics: FocusTopic[] = [
    { idFocusTopic: 1, name: 'Focus Topic 1', actionField: mockActionFields[0] },
    { idFocusTopic: 2, name: 'Focus Topic 2', actionField: mockActionFields[1] }
  ];

  const mockProjects: Project[] = [
    {
      idProject: 1,
      id: 'PROJ001',
      name: 'Project 1',
      owner: 'Owner 1',
      created: '2024-01-01',
      startDate: '2024-01-01',
      endDate: '2024-12-31',
      strategic: true,
      effortDay: 10,
      dayCost: 500,
      budget: 1000,
      points: 100,
      progress: 50,
      state: { idState: 1, name: 'Active' },
      phase: { idPhase: 1, name: 'Planning' },
      focusTopic: mockFocusTopics[0],
      program: mockPrograms[0]
    },
    {
      idProject: 2,
      id: 'PROJ002',
      name: 'Project 2',
      owner: 'Owner 2',
      created: '2024-01-01',
      startDate: '2024-01-01',
      endDate: '2024-12-31',
      strategic: false,
      effortDay: 20,
      dayCost: 600,
      budget: 2000,
      points: 200,
      progress: 75,
      state: { idState: 2, name: 'In Progress' },
      phase: { idPhase: 2, name: 'Implementation' },
      focusTopic: mockFocusTopics[1],
      program: mockPrograms[1]
    }
  ];

  const mockWorkItems: WorkItem[] = [
    {
      idWorkItem: 1,
      identifier: 'WI-001',
      name: 'Task 1',
      description: 'Description 1',
      owner: 'Owner 1',
      progress: 50,
      points: 10,
      state: { idState: 1, name: 'Active' },
      focusTopic: mockFocusTopics[0],
      category: { idCategory: 1, name: 'Task' }
    },
    {
      idWorkItem: 2,
      identifier: 'WI-002',
      name: 'Initiative 1',
      description: 'Description 2',
      owner: 'Owner 2',
      progress: 75,
      points: 20,
      state: { idState: 2, name: 'In Progress' },
      focusTopic: mockFocusTopics[0],
      category: { idCategory: 2, name: 'Initiative' }
    }
  ];

  /**
   * Set up the test environment before each test
   * Creates mock services and configures the testing module
   */
  beforeEach(async () => {
    mockActionFieldService = jasmine.createSpyObj('ActionFieldService', ['getActionFields']);
    mockFocusTopicService = jasmine.createSpyObj('FocusTopicService', ['getFocusTopics']);
    mockProgramService = jasmine.createSpyObj('ProgramService', ['getPrograms']);
    mockProjectService = jasmine.createSpyObj('ProjectService', ['getProjects']);
    mockWorkItemService = jasmine.createSpyObj('WorkItemService', ['getWorkItems']);
    mockDashboardService = jasmine.createSpyObj('DashboardService', ['loadDashboardsFromLocalStorage', 'saveDashboard']);
    mockDashboardStateService = jasmine.createSpyObj('DashboardStateService', [
      'setCurrentDashboard',
      'initializeVisualizations',
      'addVisualizationToTile',
      'clearDashboard',
      'saveLastDashboard'
    ]);
    mockRouter = jasmine.createSpyObj('Router', ['navigate']);

    // Set up default mock return values
    mockActionFieldService.getActionFields.and.returnValue(of(mockActionFields));
    mockFocusTopicService.getFocusTopics.and.returnValue(of(mockFocusTopics));
    mockProgramService.getPrograms.and.returnValue(of(mockPrograms));
    mockProjectService.getProjects.and.returnValue(of(mockProjects));
    mockWorkItemService.getWorkItems.and.returnValue(of(mockWorkItems));

    await TestBed.configureTestingModule({
      imports: [
        ReactiveFormsModule,
        BrowserAnimationsModule,
        ManageDashboardsOverviewComponent
      ],
      providers: [
        { provide: ActionFieldService, useValue: mockActionFieldService },
        { provide: FocusTopicService, useValue: mockFocusTopicService },
        { provide: ProgramService, useValue: mockProgramService },
        { provide: ProjectService, useValue: mockProjectService },
        { provide: WorkItemService, useValue: mockWorkItemService },
        { provide: DashboardService, useValue: mockDashboardService },
        { provide: DashboardStateService, useValue: mockDashboardStateService },
        { provide: Router, useValue: mockRouter }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(ManageDashboardsOverviewComponent);
    component = fixture.componentInstance;
  });

  /**
   * Test component creation
   * Verifies that the component can be instantiated successfully
   */
  it('should create', () => {
    expect(component).toBeTruthy();
  });

  /**
   * Test component initialization
   * Verifies that the component initializes with correct default values and form structure
   */
  it('should initialize with correct default values', () => {
    component.ngOnInit();

    expect(component.appState).toBe(AppState.Ready);
    expect(component.currentScreen).toBe('selection');
    expect(component.visualizationForm).toBeDefined();
    expect(component.visualizationForm.get('selectionType')?.value).toBeNull();
    expect(component.visualizationForm.get('selectedItem')?.value).toBeNull();
    expect(component.visualizationForm.get('dataType')?.value).toBeNull();
    expect(component.visualizationForm.get('visualizationCount')?.value).toBeNull();
    expect(mockDashboardService.loadDashboardsFromLocalStorage).toHaveBeenCalledWith();
  });

  /**
   * Test form validation
   * Verifies that the form requires necessary fields to be valid
   */
  it('should validate form correctly', () => {
    component.ngOnInit();

    expect(component.visualizationForm.valid).toBeFalsy();

    component.visualizationForm.patchValue({
      selectionType: 'program',
      selectedItem: 1,
      visualizationCount: 4
    });

    expect(component.visualizationForm.valid).toBeTruthy();
  });

  /**
   * Test loading programs
   * Verifies that the service correctly loads programs when program selection type is chosen
   */
  it('should load programs when selection type is program', fakeAsync(() => {
    mockProgramService.getPrograms.and.returnValue(of(mockPrograms));
    component.ngOnInit();

    component.loadDataForSelectionType('program');
    tick();

    expect(component.isLoadingData).toBeFalsy();
    expect(component.programs).toEqual(mockPrograms);
    expect(component.appState).toBe(AppState.Ready);
    expect(mockProgramService.getPrograms).toHaveBeenCalledWith();
  }));

  /**
   * Test loading action fields
   * Verifies that the service correctly loads action fields when action field selection type is chosen
   */
  it('should load action fields when selection type is actionField', fakeAsync(() => {
    mockActionFieldService.getActionFields.and.returnValue(of(mockActionFields));
    component.ngOnInit();

    component.loadDataForSelectionType('actionField');
    tick();

    expect(component.isLoadingData).toBeFalsy();
    expect(component.actionFields).toEqual(mockActionFields);
    expect(component.appState).toBe(AppState.Ready);
    expect(mockActionFieldService.getActionFields).toHaveBeenCalledWith();
  }));

  /**
   * Test loading focus topics
   * Verifies that the service correctly loads focus topics when focus topic selection type is chosen
   */
  it('should load focus topics when selection type is focusTopic', fakeAsync(() => {
    mockFocusTopicService.getFocusTopics.and.returnValue(of(mockFocusTopics));
    component.ngOnInit();

    component.loadDataForSelectionType('focusTopic');
    tick();

    expect(component.isLoadingData).toBeFalsy();
    expect(component.focusTopics).toEqual(mockFocusTopics);
    expect(component.appState).toBe(AppState.Ready);
    expect(mockFocusTopicService.getFocusTopics).toHaveBeenCalledWith();
  }));

  /**
   * Test error handling for program loading
   * Verifies that the component handles errors correctly when loading programs fails
   */
  it('should handle error when loading programs fails', fakeAsync(() => {
    mockProgramService.getPrograms.and.returnValue(throwError(() => new Error('Load failed')));
    component.ngOnInit();

    component.loadDataForSelectionType('program');
    tick();

    expect(component.isLoadingData).toBeFalsy();
    expect(component.appState).toBe(AppState.Error);
    expect(component.programs).toEqual([]);
  }));

  /**
   * Test form value changes
   * Verifies that changing selection type triggers appropriate data loading
   */
  it('should trigger data loading when selection type changes', fakeAsync(() => {
    mockProgramService.getPrograms.and.returnValue(of(mockPrograms));
    component.ngOnInit();

    component.visualizationForm.patchValue({ selectionType: 'program' });
    tick();

    expect(component.selectedSelectionType).toBe('program');
    expect(mockProgramService.getPrograms).toHaveBeenCalledWith();
  }));

  /**
   * Test data type validation for focus topics
   * Verifies that data type field becomes required when focus topic is selected
   */
  it('should make dataType required when focusTopic is selected', fakeAsync(() => {
    component.ngOnInit();

    component.visualizationForm.patchValue({ selectionType: 'focusTopic' });
    tick();

    const dataTypeControl = component.visualizationForm.get('dataType');
    
    expect(dataTypeControl?.hasError('required')).toBeTruthy();
  }));

  /**
   * Test creating dashboard with program selection
   * Verifies that dashboard is created correctly when program is selected
   */
  it('should create dashboard when Add Visualization is clicked with program', () => {
    mockProjectService.getProjects.and.returnValue(of(mockProjects));
    component.ngOnInit();
    
    component.programs = mockPrograms;
    component.visualizationForm.patchValue({
      selectionType: 'program',
      selectedItem: 1,
      visualizationCount: 4
    });

    component.onAddVisualization();

    expect(component.selectedProgram).toEqual(mockPrograms[0]);
    expect(component.currentScreen).toBe('dashboard');
    expect(component.currentDashboardData).toBeDefined();
    expect(component.currentDashboardData?.selectionType).toBe('program');
    expect(component.currentDashboardData?.selectedItemId).toBe(1);
    expect(mockDashboardStateService.setCurrentDashboard).toHaveBeenCalledWith(jasmine.any(Object));
    expect(mockDashboardStateService.initializeVisualizations).toHaveBeenCalledWith(4, 'project');
  });

  /**
   * Test navigation to visualization screen
   * Verifies that selecting a tile navigates to visualization screen
   */
  it('should navigate to visualization screen when tile is selected', () => {
    mockProjectService.getProjects.and.returnValue(of(mockProjects));
    component.ngOnInit();
    
    component.visualizationForm.patchValue({
      selectionType: 'program',
      selectedItem: 1,
      visualizationCount: 4
    });

    component.onSelectVisualizationTile(0);

    expect(component.selectedTileIndex).toBe(0);
    expect(component.isAddingVisualization).toBeTruthy();
    expect(component.currentScreen).toBe('visualization');
    expect(mockProjectService.getProjects).toHaveBeenCalledWith();
  });

  /**
   * Test loading projects for program
   * Verifies that projects are filtered correctly by program
   */
  it('should load projects filtered by program', fakeAsync(() => {
    mockProjectService.getProjects.and.returnValue(of(mockProjects));
    component.ngOnInit();
    
    component.visualizationForm.patchValue({
      selectionType: 'program',
      selectedItem: 1
    });

    component.onSelectVisualizationTile(0);
    tick();

    expect(component.filteredProjects.length).toBe(1);
    expect(component.filteredProjects[0].program?.idProgram).toBe(1);
  }));

  /**
   * Test loading work items for focus topic
   * Verifies that work items are filtered correctly by focus topic and category
   */
  it('should load work items filtered by focus topic and category', fakeAsync(() => {
    mockWorkItemService.getWorkItems.and.returnValue(of(mockWorkItems));
    component.ngOnInit();
    
    component.visualizationForm.patchValue({
      selectionType: 'focusTopic',
      selectedItem: 1,
      dataType: 'task'
    });

    component.onSelectVisualizationTile(0);
    tick();

    expect(component.filteredWorkItems.length).toBe(1);
    expect(component.filteredWorkItems[0].category?.name).toBe('Task');
  }));

  /**
   * Test saving dashboard
   * Verifies that dashboard is saved and navigation occurs
   */
  it('should save dashboard and navigate', () => {
    component.ngOnInit();
    
    const dashboardData: DashboardData = {
      name: 'Test Dashboard',
      selectionType: 'program',
      selectedItemId: 1,
      selectedItemName: 'Program 1',
      visualizationCount: 4,
      visualizations: [],
      createdDate: new Date()
    };

    component.onSaveDashboard(dashboardData);

    expect(mockDashboardService.saveDashboard).toHaveBeenCalledWith(dashboardData);
    expect(mockDashboardStateService.saveLastDashboard).toHaveBeenCalledWith(dashboardData);
    expect(mockRouter.navigate).toHaveBeenCalledWith(['/dashboard']);
  });

  /**
   * Test canceling from visualization screen
   * Verifies that canceling returns to dashboard when adding visualization
   */
  it('should return to dashboard when canceling from visualization screen', () => {
    component.ngOnInit();
    component.isAddingVisualization = true;
    component.currentDashboardData = {
      name: 'Test',
      selectionType: 'program',
      selectedItemId: 1,
      selectedItemName: 'Program 1',
      visualizationCount: 4,
      visualizations: [],
      createdDate: new Date()
    };
    component.currentScreen = 'visualization';

    component.onCancelVisualization();

    expect(component.currentScreen).toBe('dashboard');
    expect(component.isAddingVisualization).toBeFalsy();
    expect(component.selectedTileIndex).toBeNull();
  });

  /**
   * Test getting visualization title
   * Verifies that correct title is generated based on selection
   */
  it('should get correct visualization title for program', () => {
    component.ngOnInit();
    component.selectedProgram = mockPrograms[0];
    component.visualizationForm.patchValue({ selectionType: 'program' });

    const title = component.getVisualizationTitle();

    expect(title).toBe('Program: Program 1');
  });

  /**
   * Test getting dropdown count
   * Verifies that correct dropdown count is returned based on selection type
   */
  it('should get correct dropdown count', () => {
    component.ngOnInit();

    component.visualizationForm.patchValue({ selectionType: 'program' });

    expect(component.getDropdownCount()).toBe(2);

    component.visualizationForm.patchValue({ selectionType: 'focusTopic' });

    expect(component.getDropdownCount()).toBe(3);
  });

  /**
   * Test component cleanup
   * Verifies that subscriptions are properly cleaned up on destroy
   */
  it('should clean up subscriptions on destroy', () => {
    component.ngOnInit();
    spyOn(component['destroy$'], 'next');
    spyOn(component['destroy$'], 'complete');

    component.ngOnDestroy();

    expect(component['destroy$'].next).toHaveBeenCalledWith();
    expect(component['destroy$'].complete).toHaveBeenCalledWith();
  });

  /**
   * Test adding visualization to tile
   * Verifies that visualization is added correctly to selected tile
   */
  it('should add visualization to tile', () => {
    component.ngOnInit();
    component.selectedTileIndex = 1;
    component.isAddingVisualization = true;

    const visualizationData = {
      attribute: 'status',
      chartType: 'pie' as const,
      chartData: {
        labels: ['Open', 'Closed'],
        values: [5, 3]
      }
    };

    component.onAddVisualizationToTile(visualizationData);

    expect(mockDashboardStateService.addVisualizationToTile).toHaveBeenCalledWith(jasmine.anything());
    expect(component.currentScreen).toBe('dashboard');
    expect(component.isAddingVisualization).toBeFalsy();
    expect(component.selectedTileIndex).toBeNull();
  });

  /**
   * Test resetting selections
   * Verifies that all selections are properly reset
   */
  it('should reset all selections when returning to selection screen', () => {
    component.ngOnInit();
    component.selectedProgram = mockPrograms[0];
    component.selectedActionField = mockActionFields[0];
    component.selectedFocusTopic = mockFocusTopics[0];
    component.filteredProjects = mockProjects;
    component.filteredWorkItems = mockWorkItems;
    component.currentScreen = 'dashboard';

    component.onCancelDashboard();

    expect(component.currentScreen).toBe('selection');
    expect(component.selectedProgram).toBeNull();
    expect(component.selectedActionField).toBeNull();
    expect(component.selectedFocusTopic).toBeNull();
    expect(component.filteredProjects).toEqual([]);
    expect(component.filteredWorkItems).toEqual([]);
    expect(mockDashboardStateService.clearDashboard).toHaveBeenCalledWith();
  });

  /**
   * Test loading data for dashboard
   * Verifies that correct data is loaded when creating dashboard
   */
  it('should load data for dashboard when creating dashboard', () => {
    mockProjectService.getProjects.and.returnValue(of(mockProjects));
    component.ngOnInit();
    component.programs = mockPrograms;
    
    component.visualizationForm.patchValue({
      selectionType: 'program',
      selectedItem: 1,
      visualizationCount: 4
    });

    component.onAddVisualization();

    expect(component.currentDashboardData).toBeDefined();
    expect(component.currentDashboardData?.selectionType).toBe('program');
    expect(component.currentDashboardData?.selectedItemId).toBe(1);
    expect(component.currentDashboardData?.visualizationCount).toBe(4);
    expect(mockProjectService.getProjects).toHaveBeenCalledWith();
  });

  /**
   * Test loading projects for action field
   * Verifies that projects are filtered correctly by action field
   */
  it('should load projects filtered by action field', fakeAsync(() => {
    mockProjectService.getProjects.and.returnValue(of(mockProjects));
    component.ngOnInit();
    
    component.visualizationForm.patchValue({
      selectionType: 'actionField',
      selectedItem: 1
    });

    component.onSelectVisualizationTile(0);
    tick();

    expect(component.filteredProjects.length).toBe(1);
    expect(component.filteredProjects.every(p => p.focusTopic?.actionField?.idActionField === 1)).toBeTruthy();
  }));

  /**
   * Test error handling for action field loading
   * Verifies that the component handles errors correctly when loading action fields fails
   */
  it('should handle error when loading action fields fails', fakeAsync(() => {
    mockActionFieldService.getActionFields.and.returnValue(throwError(() => new Error('Load failed')));
    component.ngOnInit();

    component.loadDataForSelectionType('actionField');
    tick();

    expect(component.isLoadingData).toBeFalsy();
    expect(component.appState).toBe(AppState.Error);
    expect(component.actionFields).toEqual([]);
  }));

  /**
   * Test error handling for focus topic loading
   * Verifies that the component handles errors correctly when loading focus topics fails
   */
  it('should handle error when loading focus topics fails', fakeAsync(() => {
    mockFocusTopicService.getFocusTopics.and.returnValue(throwError(() => new Error('Load failed')));
    component.ngOnInit();

    component.loadDataForSelectionType('focusTopic');
    tick();

    expect(component.isLoadingData).toBeFalsy();
    expect(component.appState).toBe(AppState.Error);
    expect(component.focusTopics).toEqual([]);
  }));

  /**
   * Test error handling for project loading in visualization
   * Verifies that the component handles errors correctly when loading projects fails
   */
  it('should handle error when loading projects for visualization fails', fakeAsync(() => {
    mockProjectService.getProjects.and.returnValue(throwError(() => new Error('Load failed')));
    component.ngOnInit();
    
    component.visualizationForm.patchValue({
      selectionType: 'program',
      selectedItem: 1
    });

    component.onSelectVisualizationTile(0);
    tick();

    expect(component.isLoadingProjects).toBeFalsy();
    expect(component.filteredProjects).toEqual([]);
  }));

  /**
   * Test error handling for work item loading
   * Verifies that the component handles errors correctly when loading work items fails
   */
  it('should handle error when loading work items fails', fakeAsync(() => {
    mockWorkItemService.getWorkItems.and.returnValue(throwError(() => new Error('Load failed')));
    component.ngOnInit();
    
    component.visualizationForm.patchValue({
      selectionType: 'focusTopic',
      selectedItem: 1,
      dataType: 'task'
    });

    component.onSelectVisualizationTile(0);
    tick();

    expect(component.isLoadingWorkItems).toBeFalsy();
    expect(component.filteredWorkItems).toEqual([]);
  }));

  /**
   * Test getting visualization title for action field
   * Verifies that correct title is generated for action field selection
   */
  it('should get correct visualization title for action field', () => {
    component.ngOnInit();
    component.selectedActionField = mockActionFields[0];
    component.visualizationForm.patchValue({ selectionType: 'actionField' });

    const title = component.getVisualizationTitle();

    expect(title).toBe('Action Field: Action Field 1');
  });

  /**
   * Test getting visualization title for focus topic with data type
   * Verifies that correct title is generated for focus topic with data type
   */
  it('should get correct visualization title for focus topic with data type', () => {
    component.ngOnInit();
    component.selectedFocusTopic = mockFocusTopics[0];
    component.selectedDataType = 'task';
    component.visualizationForm.patchValue({ selectionType: 'focusTopic' });

    const title = component.getVisualizationTitle();

    expect(title).toBe('Focus Topic 1 - Tasks');
  });

  /**
   * Test clearing data when selection type changes
   * Verifies that previous data is cleared when changing selection type
   */
  it('should clear previous data when selection type changes', fakeAsync(() => {
    mockProgramService.getPrograms.and.returnValue(of(mockPrograms));
    mockActionFieldService.getActionFields.and.returnValue(of(mockActionFields));
    
    component.ngOnInit();
    
    // First load programs
    component.visualizationForm.patchValue({ selectionType: 'program' });
    tick();

    expect(component.programs.length).toBeGreaterThan(0);
    
    // Then switch to action fields
    component.visualizationForm.patchValue({ selectionType: 'actionField' });
    tick();
    
    expect(component.programs).toEqual([]);
    expect(component.actionFields.length).toBeGreaterThan(0);
  }));

  /**
   * Test form validators update for focus topic
   * Verifies that dataType validator is added when focus topic is selected
   */
  it('should update form validators when selecting focus topic', fakeAsync(() => {
    component.ngOnInit();
    
    // Initially dataType should not be required
    const dataTypeControl = component.visualizationForm.get('dataType');

    expect(dataTypeControl?.hasError('required')).toBeFalsy();
    
    // Select focus topic
    component.visualizationForm.patchValue({ selectionType: 'focusTopic' });
    tick();
    
    // Now dataType should be required
    expect(dataTypeControl?.hasError('required')).toBeTruthy();
    
    // Add value to dataType
    component.visualizationForm.patchValue({ dataType: 'project' });

    expect(dataTypeControl?.hasError('required')).toBeFalsy();
  }));

  /**
   * Test canceling from visualization screen without adding
   * Verifies that canceling returns to selection screen when not adding to existing dashboard
   */
  it('should return to selection screen when canceling from visualization without adding', () => {
    component.ngOnInit();
    component.isAddingVisualization = false;
    component.currentScreen = 'visualization';

    component.onCancelVisualization();

    expect(component.currentScreen).toBe('selection');
    expect(component.selectedProgram).toBeNull();
    expect(component.selectedActionField).toBeNull();
    expect(component.selectedFocusTopic).toBeNull();
  });

  /**
   * Test getting selected item name
   * Verifies that correct item name is returned based on selection type
   */
  it('should get correct selected item name', () => {
    component.ngOnInit();
    
    // Test program
    component.selectedProgram = mockPrograms[0];
    component.visualizationForm.patchValue({ selectionType: 'program' });

    expect(component.getSelectedItemName()).toBe('Program 1');
    
    // Test action field
    component.selectedActionField = mockActionFields[0];
    component.visualizationForm.patchValue({ selectionType: 'actionField' });

    expect(component.getSelectedItemName()).toBe('Action Field 1');
    
    // Test focus topic
    component.selectedFocusTopic = mockFocusTopics[0];
    component.visualizationForm.patchValue({ selectionType: 'focusTopic' });

    expect(component.getSelectedItemName()).toBe('Focus Topic 1');
  });

  /**
   * Test mapping work item types to categories with default case
   * Verifies that work item types are correctly mapped to category names including unknown types
   */
  it('should handle unknown work item type in mapWorkItemTypeToCategory', () => {
    const result = component['mapWorkItemTypeToCategory']('unknown-type' as WorkItemType);

    expect(result).toBe('');
  });

  /**
   * Test mapping initiative work item type to category
   * Verifies that initiative work item type is correctly mapped
   */
  it('should map initiative work item type to category correctly', () => {
    const result = component['mapWorkItemTypeToCategory']('initiative');

    expect(result).toBe('Initiative');
  });

  /**
   * Test mapping work item types to categories
   * Verifies that work item types are correctly mapped to category names
   */
  it('should correctly filter work items by category', fakeAsync(() => {
    const allWorkItems: WorkItem[] = [
      ...mockWorkItems,
      {
        idWorkItem: 3,
        identifier: 'WI-003',
        name: 'Deferred Topic 1',
        description: 'Description 3',
        owner: 'Owner 3',
        progress: 25,
        points: 15,
        state: { idState: 1, name: 'Active' },
        focusTopic: mockFocusTopics[0],
        category: { idCategory: 3, name: 'Deferred Topic' }
      }
    ];
    
    mockWorkItemService.getWorkItems.and.returnValue(of(allWorkItems));
    component.ngOnInit();
    
    component.visualizationForm.patchValue({
      selectionType: 'focusTopic',
      selectedItem: 1,
      dataType: 'deferred-topic'
    });

    component.onSelectVisualizationTile(0);
    tick();

    expect(component.filteredWorkItems.length).toBe(1);
    expect(component.filteredWorkItems[0].category?.name).toBe('Deferred Topic');
  }));

  /**
   * Test getting data type label
   * Verifies that correct label is returned for selected data type
   */
  it('should get correct data type label', () => {
    component.ngOnInit();
    
    component.selectedDataType = 'task';

    expect(component.getDataTypeLabel()).toBe('Task');
    
    component.selectedDataType = 'deferred-topic';

    expect(component.getDataTypeLabel()).toBe('Deferred Topic');
    
    component.selectedDataType = 'initiative';

    expect(component.getDataTypeLabel()).toBe('Initiative');
    
    component.selectedDataType = null;

    expect(component.getDataTypeLabel()).toBe('');
  });

  /**
   * Test dashboard data initialization
   * Verifies that dashboard data is correctly initialized with all required fields
   */
  it('should initialize dashboard data with correct fields', () => {
    component.ngOnInit();
    component.programs = mockPrograms;
    
    component.visualizationForm.patchValue({
      selectionType: 'program',
      selectedItem: 1,
      visualizationCount: 2
    });

    component.onAddVisualization();

    expect(component.currentDashboardData).toBeDefined();
    expect(component.currentDashboardData?.name).toBe('');
    expect(component.currentDashboardData?.selectionType).toBe('program');
    expect(component.currentDashboardData?.selectedItemId).toBe(1);
    expect(component.currentDashboardData?.selectedItemName).toBe('Program 1');
    expect(component.currentDashboardData?.dataType).toBeNull();
    expect(component.currentDashboardData?.visualizationCount).toBe(2);
    expect(component.currentDashboardData?.visualizations).toEqual([]);
    expect(component.currentDashboardData?.createdDate).toBeDefined();
  });

  /**
   * Test onAddVisualization with actionField selection type
   * Verifies that actionField is correctly set when adding visualization
   */
  it('should set selectedActionField correctly in onAddVisualization', () => {
    component.ngOnInit();
    component.actionFields = mockActionFields;
    
    component.visualizationForm.patchValue({
      selectionType: 'actionField',
      selectedItem: 2,
      visualizationCount: 4
    });

    component.onAddVisualization();

    expect(component.selectedActionField).toBe(mockActionFields[1]);
    expect(component.currentDashboardData).toBeDefined();
    expect(component.currentDashboardData?.selectionType).toBe('actionField');
    expect(component.currentDashboardData?.selectedItemId).toBe(2);
    expect(component.currentDashboardData?.selectedItemName).toBe('Action Field 2');
    expect(component.currentScreen).toBe('dashboard');
  });

  /**
   * Test onAddVisualization with focusTopic selection type
   * Verifies that focusTopic is correctly set when adding visualization
   */
  it('should set selectedFocusTopic and dataType correctly in onAddVisualization', () => {
    component.ngOnInit();
    component.focusTopics = mockFocusTopics;
    
    component.visualizationForm.patchValue({
      selectionType: 'focusTopic',
      selectedItem: 1,
      dataType: 'task',
      visualizationCount: 4
    });

    component.onAddVisualization();

    expect(component.selectedFocusTopic).toBe(mockFocusTopics[0]);
    expect(component.selectedDataType).toBe('task');
    expect(component.currentDashboardData).toBeDefined();
    expect(component.currentDashboardData?.selectionType).toBe('focusTopic');
    expect(component.currentDashboardData?.selectedItemId).toBe(1);
    expect(component.currentDashboardData?.selectedItemName).toBe('Focus Topic 1');
    expect(component.currentDashboardData?.dataType).toBe('task');
    expect(component.currentScreen).toBe('dashboard');
  });

  /**
   * Test error handling for all data loading methods
   * Verifies that errors are properly handled when loading data fails
   */
  it('should handle error when loading projects for program fails', fakeAsync(() => {
    mockProjectService.getProjects.and.returnValue(throwError(() => new Error('Load failed')));
    component.ngOnInit();
    
    component['loadProjectsForProgram'](1);
    tick();

    expect(component.isLoadingProjects).toBeFalsy();
    expect(component.filteredProjects).toEqual([]);
  }));

  /**
   * Test error handling when loading projects for action field fails
   * Verifies that the component handles errors correctly
   */
  it('should handle error when loading projects for action field fails', fakeAsync(() => {
    mockProjectService.getProjects.and.returnValue(throwError(() => new Error('Load failed')));
    component.ngOnInit();
    
    component['loadProjectsForActionField'](1);
    tick();

    expect(component.isLoadingProjects).toBeFalsy();
    expect(component.filteredProjects).toEqual([]);
  }));

  /**
   * Test error handling when loading projects for focus topic fails
   * Verifies that the component handles errors correctly
   */
  it('should handle error when loading projects for focus topic fails', fakeAsync(() => {
    mockProjectService.getProjects.and.returnValue(throwError(() => new Error('Load failed')));
    component.ngOnInit();
    
    component['loadProjectsForFocusTopic'](1);
    tick();

    expect(component.isLoadingProjects).toBeFalsy();
    expect(component.filteredProjects).toEqual([]);
  }));

  /**
   * Test getSelectedItemId method
   * Verifies that the method returns the correct selected item ID
   */
  it('should get selected item ID from form', () => {
    component.ngOnInit();
    
    // Test with value
    component.visualizationForm.patchValue({ selectedItem: 5 });

    expect(component.getSelectedItemId()).toBe(5);
    
    // Test with null value
    component.visualizationForm.patchValue({ selectedItem: null });

    expect(component.getSelectedItemId()).toBe(0);
  });

  /**
   * Test dataType getter with null selection type
   * Verifies that default data type is returned when selection type is null
   */
  it('should return default data type when selectedSelectionType is null', () => {
    component.ngOnInit();
    component.selectedSelectionType = null;

    expect(component.dataType).toBe('project');
  });

  /**
   * Test visualization title with default case
   * Verifies that empty string is returned for unknown selection type
   */
  it('should return empty string for unknown selection type in getVisualizationTitle', () => {
    component.ngOnInit();
    component.visualizationForm.patchValue({ selectionType: 'unknown' });

    expect(component.getVisualizationTitle()).toBe('');
  });

  /**
   * Test loadDataForDashboard with various selection types
   * Verifies that the correct load method is called based on selection type
   */
  it('should call appropriate load methods in loadDataForDashboard', () => {
    component.ngOnInit();
    
    // Spy on the private methods
    const compWithLoads = component as unknown as {
      loadProjectsForProgram: () => void;
      loadProjectsForActionField: () => void;
      loadProjectsForFocusTopic: () => void;
      loadWorkItemsForFocusTopic: () => void;
    };
    spyOn(compWithLoads, 'loadProjectsForProgram');
    spyOn(compWithLoads, 'loadProjectsForActionField');
    spyOn(compWithLoads, 'loadProjectsForFocusTopic');
    spyOn(compWithLoads, 'loadWorkItemsForFocusTopic');

    // Test program selection
    component['loadDataForDashboard']('program', 1);

    expect((compWithLoads.loadProjectsForProgram as jasmine.Spy)).toHaveBeenCalledWith(1);

    // Test action field selection
    component['loadDataForDashboard']('actionField', 2);

    expect((compWithLoads.loadProjectsForActionField as jasmine.Spy)).toHaveBeenCalledWith(2);

    // Test focus topic with project data type
    component['loadDataForDashboard']('focusTopic', 3, 'project');
    
    expect((compWithLoads.loadProjectsForFocusTopic as jasmine.Spy)).toHaveBeenCalledWith(3);

    // Test focus topic with work item data type
    component['loadDataForDashboard']('focusTopic', 4, 'task');

    expect((compWithLoads.loadWorkItemsForFocusTopic as jasmine.Spy)).toHaveBeenCalledWith(4, 'task');

    // Test focus topic with undefined data type (should not call anything)
    component['loadDataForDashboard']('focusTopic', 5);
    
    expect((compWithLoads.loadProjectsForFocusTopic as jasmine.Spy)).toHaveBeenCalledTimes(1); // Still 1 from previous call
    expect((compWithLoads.loadWorkItemsForFocusTopic as jasmine.Spy)).toHaveBeenCalledTimes(1); // Still 1 from previous call

    // Test unknown selection type (should not call anything)
    component['loadDataForDashboard']('unknown', 6);

    expect((compWithLoads.loadProjectsForProgram as jasmine.Spy)).toHaveBeenCalledTimes(1);
    expect((compWithLoads.loadProjectsForActionField as jasmine.Spy)).toHaveBeenCalledTimes(1);
  });

  /**
   * Test onAddVisualization with unknown selection type
   * Verifies that default case in switch statement is handled
   */
  it('should handle unknown selection type in onAddVisualization', () => {
    component.ngOnInit();
    component.programs = mockPrograms;
    component.actionFields = mockActionFields;
    component.focusTopics = mockFocusTopics;
    
    component.visualizationForm.patchValue({
      selectionType: 'unknown',
      selectedItem: 1,
      visualizationCount: 4
    });

    component.onAddVisualization();

    // Should still create dashboard data and navigate
    expect(component.currentDashboardData).toBeDefined();
    expect(component.currentScreen).toBe('dashboard');
    expect(component.selectedProgram).toBeNull();
    expect(component.selectedActionField).toBeNull();
    expect(component.selectedFocusTopic).toBeNull();
  });

  /**
   * Test onSelectVisualizationTile with unknown selection type
   * Verifies that default case in switch statement is handled
   */
  it('should handle unknown selection type in onSelectVisualizationTile', () => {
    component.ngOnInit();
    
    component.visualizationForm.patchValue({
      selectionType: 'unknown',
      selectedItem: 1
    });

    // Spy on the load methods to ensure none are called
    const compWithLoads = component as unknown as {
      loadProjectsForProgram: () => void;
      loadProjectsForActionField: () => void;
      loadProjectsForFocusTopic: () => void;
      loadWorkItemsForFocusTopic: () => void;
    };
    spyOn(compWithLoads, 'loadProjectsForProgram');
    spyOn(compWithLoads, 'loadProjectsForActionField');
    spyOn(compWithLoads, 'loadProjectsForFocusTopic');
    spyOn(compWithLoads, 'loadWorkItemsForFocusTopic');

    component.onSelectVisualizationTile(0);

    // Should still update state
    expect(component.selectedTileIndex).toBe(0);
    expect(component.isAddingVisualization).toBeTruthy();
    expect(component.currentScreen).toBe('visualization');
    
    // But no load methods should be called
    expect(compWithLoads.loadProjectsForProgram).not.toHaveBeenCalled();
    expect(compWithLoads.loadProjectsForActionField).not.toHaveBeenCalled();
    expect(compWithLoads.loadProjectsForFocusTopic).not.toHaveBeenCalled();
    expect(compWithLoads.loadWorkItemsForFocusTopic).not.toHaveBeenCalled();
  });

  /**
   * Test onSelectVisualizationTile with focusTopic and project dataType
   * Verifies that loadProjectsForFocusTopic is called when selecting a focus topic with project data type
   */
  it('should load projects for focus topic when selecting visualization tile', fakeAsync(() => {
    const focusTopicProjects: Project[] = [
      { ...mockProjects[0], focusTopic: mockFocusTopics[0] }
    ];
    mockProjectService.getProjects.and.returnValue(of(focusTopicProjects));
    
    component.ngOnInit();
    
    component.visualizationForm.patchValue({
      selectionType: 'focusTopic',
      selectedItem: 1,
      dataType: 'project'
    });

    component.onSelectVisualizationTile(0);
    tick();

    expect(component.selectedTileIndex).toBe(0);
    expect(component.isAddingVisualization).toBeTruthy();
    expect(component.currentScreen).toBe('visualization');
    expect(mockProjectService.getProjects).toHaveBeenCalledWith();
    expect(component.filteredProjects.length).toBe(1);
    expect(component.filteredProjects[0].focusTopic?.idFocusTopic).toBe(1);
    expect(component.isLoadingProjects).toBeFalsy();
  }));

  /**
   * Test adding visualization when selectedTileIndex is null
   * Verifies that nothing happens when tile index is not set
   */
  it('should not add visualization when selectedTileIndex is null', () => {
    component.ngOnInit();
    component.selectedTileIndex = null;

    const visualizationData = {
      attribute: 'status',
      chartType: 'pie' as const,
      chartData: {
        labels: ['Open', 'Closed'],
        values: [5, 3]
      }
    };

    component.onAddVisualizationToTile(visualizationData);

    expect(mockDashboardStateService.addVisualizationToTile).not.toHaveBeenCalled();
    expect(component.currentScreen).toBe('selection'); // Should remain at selection
  });

  /**
   * Test onAddVisualization when selected item is not found
   * Verifies that the method handles missing items gracefully
   */
  it('should handle when selected item is not found in onAddVisualization', () => {
    component.ngOnInit();
    component.programs = mockPrograms;
    
    component.visualizationForm.patchValue({
      selectionType: 'program',
      selectedItem: 999, // Non-existent ID
      visualizationCount: 4
    });

    component.onAddVisualization();

    expect(component.selectedProgram).toBeNull();
    expect(component.currentDashboardData).toBeDefined();
    expect(component.currentScreen).toBe('dashboard');
  });

  /**
   * Test visualization data type determination
   * Verifies that correct data type is determined for visualization
   */
  it('should determine correct data type for visualization', () => {
    component.ngOnInit();
    
    // Test program selection
    component.visualizationForm.patchValue({ selectionType: 'program' });

    expect(component.dataType).toBe('project');
    
    // Test action field selection
    component.visualizationForm.patchValue({ selectionType: 'actionField' });

    expect(component.dataType).toBe('project');
    
    // Test focus topic with project data type
    component.visualizationForm.patchValue({ selectionType: 'focusTopic' });
    component.selectedDataType = 'project';

    expect(component.dataType).toBe('project');
    
    // Test focus topic with work item data type
    component.selectedDataType = 'task';

    expect(component.dataType).toBe('workItem');
  });

  /**
   * Test error handling when loading projects for program fails in onSelectVisualizationTile
   * Verifies that errors are properly handled when loading fails
   */
  it('should handle error when loading projects for program fails in onSelectVisualizationTile', fakeAsync(() => {
    mockProjectService.getProjects.and.returnValue(throwError(() => new Error('Load failed')));
    component.ngOnInit();
    
    component.visualizationForm.patchValue({
      selectionType: 'program',
      selectedItem: 1
    });

    component.onSelectVisualizationTile(0);
    tick();

    expect(component.isLoadingProjects).toBeFalsy();
    expect(component.filteredProjects).toEqual([]);
  }));

  /**
   * Test error handling when loading projects for action field fails in onSelectVisualizationTile
   * Verifies that errors are properly handled when loading fails
   */
  it('should handle error when loading projects for action field fails in onSelectVisualizationTile', fakeAsync(() => {
    mockProjectService.getProjects.and.returnValue(throwError(() => new Error('Load failed')));
    component.ngOnInit();
    
    component.visualizationForm.patchValue({
      selectionType: 'actionField',
      selectedItem: 1
    });

    component.onSelectVisualizationTile(0);
    tick();

    expect(component.isLoadingProjects).toBeFalsy();
    expect(component.filteredProjects).toEqual([]);
  }));
});