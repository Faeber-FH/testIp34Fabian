import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ReactiveFormsModule } from '@angular/forms';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';
import { By } from '@angular/platform-browser';
import { signal } from '@angular/core';
import { CreateDashboardComponent } from './create-dashboard.component';
import { DashboardStateService } from '../../../services/dashboard/dashboard-state.service';
import { DashboardData, DashboardVisualization } from '../../../models/dashboard.model';
import { Project } from '../../../models/project.model';
import { WorkItem } from '../../../models/work-item.model';

/**
 * Test suite for CreateDashboardComponent
 *
 * Tests the functionality of the create dashboard component including:
 * - Component initialization and form setup
 * - Dashboard title generation based on selection type
 * - Tile selection and visualization management
 * - Form validation and save/cancel operations
 * - Integration with DashboardStateService
 * - Responsive grid layout based on visualization count
 * - Keyboard accessibility and DOM interactions
 * - Edge cases and error handling
 */
describe('CreateDashboardComponent', () => {
  let component: CreateDashboardComponent;
  let fixture: ComponentFixture<CreateDashboardComponent>;
  let dashboardStateService: jasmine.SpyObj<DashboardStateService>;
  const visualizationsSignal = signal<DashboardVisualization[]>([]);
  const currentDashboardSignal = signal<DashboardData | null>(null);

  // Mock data for testing
  const mockState = { idState: 1, name: 'Active' };
  const mockPhase = { idPhase: 1, name: 'Development' };
  const mockActionField = { idActionField: 1, name: 'IT Strategy', goal: 'Strategic alignment' };
  const mockFocusTopic = { idFocusTopic: 1, name: 'Digital Transformation', actionField: mockActionField };
  const mockCategory = { idCategory: 1, name: 'Enhancement' };

  const mockProjects: Project[] = [
    {
      idProject: 1,
      id: 'PROJ001',
      name: 'Project 1',
      owner: 'Test Owner',
      created: '2024-01-01',
      startDate: '2024-01-01',
      endDate: '2024-12-31',
      strategic: true,
      effortDay: 100,
      dayCost: 500,
      budget: 50000,
      points: 10,
      progress: 50,
      state: mockState,
      phase: mockPhase,
      focusTopic: mockFocusTopic
    },
    {
      idProject: 2,
      id: 'PROJ002',
      name: 'Project 2',
      owner: 'Test Owner 2',
      created: '2024-02-01',
      startDate: '2024-02-01',
      endDate: '2024-12-31',
      strategic: false,
      effortDay: 80,
      dayCost: 400,
      budget: 32000,
      points: 8,
      progress: 30,
      state: mockState,
      phase: mockPhase,
      focusTopic: mockFocusTopic
    }
  ];

  const mockWorkItems: WorkItem[] = [
    {
      idWorkItem: 1,
      identifier: 'WI-001',
      name: 'Work Item 1',
      description: 'Test work item 1',
      owner: 'Test Owner',
      progress: 60,
      points: 5,
      state: mockState,
      focusTopic: mockFocusTopic,
      category: mockCategory
    },
    {
      idWorkItem: 2,
      identifier: 'WI-002',
      name: 'Work Item 2',
      description: 'Test work item 2',
      owner: 'Test Owner 2',
      progress: 40,
      points: 3,
      state: mockState,
      focusTopic: mockFocusTopic,
      category: mockCategory
    }
  ];

  const mockVisualizations: DashboardVisualization[] = [
    { 
      tileIndex: 0,
      attribute: '', 
      chartType: 'pie', 
      chartData: { title: '', values: [], labels: [] },
      dataType: 'project'
    },
    { 
      tileIndex: 1,
      attribute: '', 
      chartType: 'bar', 
      chartData: { title: '', values: [], labels: [] },
      dataType: 'project'
    }
  ];

  const mockDashboard: DashboardData = {
    name: 'Test Dashboard',
    selectionType: 'program',
    selectedItemId: 1,
    selectedItemName: 'Program 1',
    visualizationCount: 2,
    visualizations: mockVisualizations,
    createdDate: new Date()
  };

  /**
   * Set up the test environment before each test
   * Creates mock services and configures the testing module
   */
  beforeEach(async () => {
    visualizationsSignal.set(mockVisualizations);
    currentDashboardSignal.set(null);

    const dashboardStateServiceSpy = jasmine.createSpyObj('DashboardStateService', 
      ['updateDashboardName', 'removeVisualizationFromTile'],
      {
        visualizations: visualizationsSignal,
        currentDashboard: currentDashboardSignal
      }
    );

    await TestBed.configureTestingModule({
      imports: [
        CreateDashboardComponent,
        ReactiveFormsModule,
        NoopAnimationsModule
      ],
      providers: [
        { provide: DashboardStateService, useValue: dashboardStateServiceSpy }
      ]
    }).compileComponents();

    dashboardStateService = TestBed.inject(DashboardStateService) as jasmine.SpyObj<DashboardStateService>;
    fixture = TestBed.createComponent(CreateDashboardComponent);
    component = fixture.componentInstance;

    // Set required inputs
    component.selectionType = 'program';
    component.selectedItemId = 1;
    component.selectedItemName = 'Program 1';
    component.visualizationCount = 2;
    component.projects = mockProjects;
    component.workItems = mockWorkItems;

    fixture.detectChanges();
  });

  /**
   * Clean up after each test
   */
  afterEach(() => {
    // Signals don't need to be completed like observables
  });

  /**
   * Test component creation
   * Verifies that the component can be instantiated successfully
   */
  it('should create', () => {
    expect(component).toBeTruthy();
  });

  /**
   * Test form initialization
   * Verifies that the dashboard form is properly initialized with validators
   */
  it('should initialize dashboard form with validators', () => {
    expect(component.dashboardForm).toBeDefined();
    expect(component.dashboardForm.get('dashboardName')).toBeDefined();
    
    const nameControl = component.dashboardForm.get('dashboardName');

    expect(nameControl?.hasError('required')).toBeTruthy();
    
    nameControl?.setValue('T');

    expect(nameControl?.hasError('minlength')).toBeTruthy();
    
    nameControl?.setValue('Test Dashboard');

    expect(nameControl?.valid).toBeTruthy();
  });

  /**
   * Test dashboard title generation for different selection types
   * Verifies that the title is correctly generated based on the selection type
   */
  it('should generate correct dashboard title based on selection type', () => {
    // Test program selection
    component.selectionType = 'program';
    component.selectedItemName = 'Test Program';
    component.ngOnInit();

    expect(component.dashboardTitle).toBe('Dashboard for Program: Test Program');

    // Test action field selection
    component.selectionType = 'actionField';
    component.selectedItemName = 'Test Action Field';
    component.ngOnInit();

    expect(component.dashboardTitle).toBe('Dashboard for Action Field: Test Action Field');

    // Test focus topic selection
    component.selectionType = 'focusTopic';
    component.selectedItemName = 'Test Focus Topic';
    component.ngOnInit();

    expect(component.dashboardTitle).toBe('Dashboard for Focus Topic: Test Focus Topic');

    // Test default selection
    component.selectionType = 'unknown';
    component.selectedItemName = 'Test Item';
    component.ngOnInit();

    expect(component.dashboardTitle).toBe('Dashboard for Selection: Test Item');
  });

  /**
   * Test visualization subscription
   * Verifies that the component correctly subscribes to visualization updates
   */
  it('should subscribe to visualizations from state service', () => {
    const newVisualizations: DashboardVisualization[] = [
      {
        tileIndex: 0,
        attribute: 'status',
        chartType: 'pie',
        chartData: { title: 'Status Chart', values: [10, 20], labels: ['Active', 'Inactive'] },
        dataType: 'project'
      }
    ];

    visualizationsSignal.set(newVisualizations);
    fixture.detectChanges();

    expect(component.visualizations).toEqual(newVisualizations);
  });

  /**
   * Test dashboard name update in state service
   * Verifies that dashboard name changes are propagated to the state service
   */
  it('should update dashboard name in state service when form value changes', () => {
    const newName = 'Updated Dashboard Name';
    component.dashboardForm.get('dashboardName')?.setValue(newName);

    expect(dashboardStateService.updateDashboardName).toHaveBeenCalledWith(newName);
  });

  /**
   * Test tile selection functionality
   * Verifies that clicking on empty tiles emits the correct event
   */
  it('should emit selectVisualizationTile event when empty tile is clicked', () => {
    spyOn(component.selectVisualizationTile, 'emit');
    
    // Ensure the tile has empty attribute
    component.visualizations[0].attribute = '';
    
    component.onSelectTile(0);
    
    expect(component.selectedTileIndex).toBe(0);
    expect(component.selectVisualizationTile.emit).toHaveBeenCalledWith(0);
  });

  /**
   * Test that filled tiles cannot be selected
   * Verifies that clicking on filled tiles does not emit selection event
   */
  it('should not emit event when clicking on filled tile', () => {
    spyOn(component.selectVisualizationTile, 'emit');
    
    component.visualizations[0].attribute = 'status';
    component.onSelectTile(0);
    
    expect(component.selectedTileIndex).toBeNull();
    expect(component.selectVisualizationTile.emit).not.toHaveBeenCalledWith();
  });

  /**
   * Test allTilesFilled getter
   * Verifies correct detection of when all visualization tiles are filled
   */
  it('should correctly determine if all tiles are filled', () => {
    // Ensure visualizations have empty attributes
    component.visualizations = [
      { 
        tileIndex: 0,
        attribute: '', 
        chartType: 'pie', 
        chartData: { title: '', values: [], labels: [] },
        dataType: 'project'
      },
      { 
        tileIndex: 1,
        attribute: '', 
        chartType: 'bar', 
        chartData: { title: '', values: [], labels: [] },
        dataType: 'project'
      }
    ];
    
    // Initially no tiles are filled (empty string attributes)
    expect(component.allTilesFilled).toBeFalsy();

    // Fill one tile
    component.visualizations[0].attribute = 'status';

    expect(component.allTilesFilled).toBeFalsy();

    // Fill all tiles
    component.visualizations[1].attribute = 'priority';

    expect(component.allTilesFilled).toBeTruthy();
  });

  /**
   * Test canSave getter
   * Verifies that save button is enabled only when form is valid and all tiles are filled
   */
  it('should enable save only when form is valid and all tiles are filled', () => {
    // Ensure visualizations start with empty attributes
    visualizationsSignal.set([
      { 
        tileIndex: 0,
        attribute: '', 
        chartType: 'pie', 
        chartData: { title: '', values: [], labels: [] },
        dataType: 'project'
      },
      { 
        tileIndex: 1,
        attribute: '', 
        chartType: 'bar', 
        chartData: { title: '', values: [], labels: [] },
        dataType: 'project'
      }
    ]);
    fixture.detectChanges();
    
    // Initially form is invalid and tiles have empty attributes
    expect(component.canSave).toBeFalsy();

    // Valid form but empty tiles
    component.dashboardForm.get('dashboardName')?.setValue('Valid Dashboard Name');
    fixture.detectChanges();

    expect(component.canSave).toBeFalsy();

    // Valid form and all tiles filled
    component.visualizations[0].attribute = 'status';
    component.visualizations[1].attribute = 'priority';
    fixture.detectChanges();

    expect(component.canSave).toBeTruthy();
  });

  /**
   * Test cancel functionality
   * Verifies that cancel event is emitted when cancel button is clicked
   */
  it('should emit cancelDashboard event when cancel is clicked', () => {
    spyOn(component.cancelDashboard, 'emit');
    
    component.onCancel();
    
    expect(component.cancelDashboard.emit).toHaveBeenCalledWith();
  });

  /**
   * Test save functionality
   * Verifies that dashboard is saved with correct data when save is clicked
   */
  it('should save dashboard when form is valid and all tiles are filled', () => {
    spyOn(component.saveDashboard, 'emit');
    
    // Mock the currentDashboard signal to return mockDashboard
    Object.defineProperty(dashboardStateService, 'currentDashboard', {
      value: jasmine.createSpy('currentDashboard').and.returnValue(mockDashboard)
    });
    
    // Set up valid form and filled tiles
    component.dashboardForm.get('dashboardName')?.setValue('Test Dashboard');
    component.visualizations[0].attribute = 'status';
    component.visualizations[1].attribute = 'priority';
    
    component.onSave();
    
    expect(dashboardStateService.updateDashboardName).toHaveBeenCalledWith('Test Dashboard');
    expect(component.saveDashboard.emit).toHaveBeenCalledWith(mockDashboard);
  });

  /**
   * Test that save does not occur when form is invalid
   * Verifies that save is prevented when validation fails
   */
  it('should not save dashboard when form is invalid', () => {
    spyOn(component.saveDashboard, 'emit');
    
    // Invalid form
    component.dashboardForm.get('dashboardName')?.setValue('');
    
    component.onSave();
    
    expect(component.saveDashboard.emit).not.toHaveBeenCalledWith();
  });

  /**
   * Test grid class generation
   * Verifies correct CSS class is returned based on visualization count
   */
  it('should return correct grid class based on visualization count', () => {
    component.visualizationCount = 1;

    expect(component.getGridClass()).toBe('grid-1');

    component.visualizationCount = 2;

    expect(component.getGridClass()).toBe('grid-2');

    component.visualizationCount = 4;

    expect(component.getGridClass()).toBe('grid-4');

    // Default case
    component.visualizationCount = 3;

    expect(component.getGridClass()).toBe('grid-4');
  });

  /**
   * Test remove visualization functionality
   * Verifies that visualizations can be removed from tiles
   */
  it('should call state service to remove visualization', () => {
    const tileIndex = 1;
    
    component.removeVisualization(tileIndex);
    
    expect(dashboardStateService.removeVisualizationFromTile).toHaveBeenCalledWith(tileIndex);
  });

  /**
   * Test form preservation from state service
   * Verifies that dashboard name is preserved when loaded from state
   */
  it('should preserve form state from dashboard state service', () => {
    const savedDashboard: DashboardData = {
      ...mockDashboard,
      name: 'Preserved Dashboard Name'
    };

    currentDashboardSignal.set(savedDashboard);
    fixture.detectChanges();

    expect(component.dashboardForm.get('dashboardName')?.value).toBe('Preserved Dashboard Name');
  });

  /**
   * Test component cleanup
   * Verifies that cleanup is properly handled on destroy
   */
  it('should handle component destroy', () => {
    spyOn(component['destroy$'], 'next');
    spyOn(component['destroy$'], 'complete');

    component.ngOnDestroy();

    expect(component['destroy$'].next).toHaveBeenCalledWith();
    expect(component['destroy$'].complete).toHaveBeenCalledWith();
  });

  /**
   * Test DOM rendering of empty tiles
   * Verifies that empty tiles show the correct UI elements
   */
  it('should render empty tiles correctly', () => {
    // Ensure visualizations have empty attributes
    component.visualizations = [
      { 
        tileIndex: 0,
        attribute: '', 
        chartType: 'pie', 
        chartData: { title: '', values: [], labels: [] },
        dataType: 'project'
      },
      { 
        tileIndex: 1,
        attribute: '', 
        chartType: 'bar', 
        chartData: { title: '', values: [], labels: [] },
        dataType: 'project'
      }
    ];
    fixture.detectChanges();
    
    const tiles = fixture.debugElement.queryAll(By.css('.visualization-tile'));

    expect(tiles.length).toBe(2);

    const emptyTile = tiles[0].query(By.css('.empty-tile'));

    expect(emptyTile).toBeTruthy();
    
    const chooseButton = emptyTile?.query(By.css('.choose-button'));

    expect(chooseButton?.nativeElement.textContent.trim()).toBe('Choose Visualization');
  });

  /**
   * Test DOM rendering of filled tiles
   * Verifies that filled tiles display visualizations correctly
   */
  it('should render filled tiles with visualizations', () => {
    component.visualizations[0] = {
      tileIndex: 0,
      attribute: 'status',
      chartType: 'pie',
      chartData: { 
        title: 'Status Distribution', 
        values: [10, 20], 
        labels: ['Active', 'Inactive'] 
      },
      dataType: 'project'
    };
    fixture.detectChanges();

    const tiles = fixture.debugElement.queryAll(By.css('.visualization-tile'));
    const filledTile = tiles[0].query(By.css('.filled-tile'));

    expect(filledTile).toBeTruthy();

    const removeButton = filledTile.query(By.css('.remove-button'));

    expect(removeButton).toBeTruthy();

    const chartTitle = filledTile.query(By.css('.chart-title'));

    expect(chartTitle.nativeElement.textContent).toBe('Status Distribution');
  });

  /**
   * Test keyboard accessibility for tile selection
   * Verifies that tiles can be selected using keyboard (Enter key)
   */
  it('should handle keyboard navigation for tile selection', () => {
    spyOn(component.selectVisualizationTile, 'emit');
    
    // Ensure empty tiles
    component.visualizations[0].attribute = '';
    fixture.detectChanges();
    
    const tiles = fixture.debugElement.queryAll(By.css('.visualization-tile'));
    const tileElement = tiles[0];
    
    // The HTML template uses (keydown.enter) which Angular handles
    tileElement.triggerEventHandler('keydown.enter', null);
    
    expect(component.selectVisualizationTile.emit).toHaveBeenCalledWith(0);
  });

  /**
   * Test form validation messages
   * Verifies that appropriate error messages are displayed
   */
  it('should display validation errors for dashboard name', () => {
    const nameControl = component.dashboardForm.get('dashboardName');
    
    // Required error
    nameControl?.setValue('');
    nameControl?.markAsTouched();
    nameControl?.markAsDirty();
    fixture.detectChanges();
    
    const matFormField = fixture.debugElement.query(By.css('mat-form-field'));
    const errorText = matFormField?.nativeElement.textContent;
    
    expect(errorText).toContain('Dashboard title is required');
    
    // Min length error - note the template says "at least 3 characters" but validator is minLength(2)
    nameControl?.setValue('A');
    fixture.detectChanges();
    
    const errorText2 = matFormField?.nativeElement.textContent;

    expect(errorText2).toContain('Dashboard title must be at least 3 characters long');
  });

  /**
   * Test grid layout responsiveness
   * Verifies that grid classes change based on visualization count
   */
  it('should apply correct grid class for different visualization counts', () => {
    // Test with 1 visualization
    component.visualizationCount = 1;
    component.visualizations = [mockVisualizations[0]];
    fixture.detectChanges();
    
    let gridElement = fixture.debugElement.query(By.css('.visualization-grid'));

    expect(gridElement.nativeElement.classList.contains('grid-1')).toBeTruthy();
    
    // Test with 2 visualizations
    component.visualizationCount = 2;
    component.visualizations = mockVisualizations;
    fixture.detectChanges();
    
    gridElement = fixture.debugElement.query(By.css('.visualization-grid'));

    expect(gridElement.nativeElement.classList.contains('grid-2')).toBeTruthy();
    
    // Test with 4 visualizations
    component.visualizationCount = 4;
    component.visualizations = [...mockVisualizations, ...mockVisualizations];
    fixture.detectChanges();
    
    gridElement = fixture.debugElement.query(By.css('.visualization-grid'));

    expect(gridElement.nativeElement.classList.contains('grid-4')).toBeTruthy();
  });

  /**
   * Test info message visibility
   * Verifies that info message appears when tiles are not filled
   */
  it('should show info message when not all tiles are filled', () => {
    // Ensure tiles are empty
    component.visualizations = [
      { 
        tileIndex: 0,
        attribute: '', 
        chartType: 'pie', 
        chartData: { title: '', values: [], labels: [] },
        dataType: 'project'
      },
      { 
        tileIndex: 1,
        attribute: '', 
        chartType: 'bar', 
        chartData: { title: '', values: [], labels: [] },
        dataType: 'project'
      }
    ];
    fixture.detectChanges();
    
    // Initially tiles are empty
    let infoMessage = fixture.debugElement.query(By.css('.info-message'));

    expect(infoMessage).toBeTruthy();
    expect(infoMessage?.nativeElement.textContent).toContain('Please fill all visualization tiles before saving');
    
    // Fill all tiles
    component.visualizations[0].attribute = 'status';
    component.visualizations[1].attribute = 'priority';
    fixture.detectChanges();
    
    infoMessage = fixture.debugElement.query(By.css('.info-message'));

    expect(infoMessage).toBeFalsy();
  });

  /**
   * Test remove button functionality
   * Verifies that clicking remove button calls the service method
   */
  it('should call removeVisualizationFromTile when remove button is clicked', () => {
    // Fill a tile
    component.visualizations[0] = {
      tileIndex: 0,
      attribute: 'status',
      chartType: 'pie',
      chartData: { title: 'Status Chart', values: [10, 20], labels: ['Active', 'Inactive'] },
      dataType: 'project'
    };
    fixture.detectChanges();
    
    const removeButton = fixture.debugElement.query(By.css('.remove-button'));
    removeButton.triggerEventHandler('click', { stopPropagation: jasmine.createSpy('stopPropagation') });
    
    expect(dashboardStateService.removeVisualizationFromTile).toHaveBeenCalledWith(0);
  });

  /**
   * Test different visualization types rendering
   * Verifies that pie charts, bar charts, and string lists render correctly
   */
  it('should render different visualization types correctly', () => {
    // Test pie chart
    component.visualizations[0] = {
      tileIndex: 0,
      attribute: 'status',
      chartType: 'pie',
      chartData: { title: 'Status Distribution', values: [10, 20], labels: ['Active', 'Inactive'] },
      dataType: 'project'
    };
    
    // Test bar chart
    component.visualizations[1] = {
      tileIndex: 1,
      attribute: 'priority',
      chartType: 'bar',
      chartData: { 
        title: 'Priority Distribution', 
        values: [5, 10, 15], 
        labels: ['High', 'Medium', 'Low'],
        xAxisLabel: 'Priority',
        yAxisLabel: 'Count'
      },
      dataType: 'project'
    };
    
    fixture.detectChanges();
    
    // Verify pie chart
    const pieChart = fixture.debugElement.query(By.css('app-pie-chart'));

    expect(pieChart).toBeTruthy();
    
    // Verify bar chart
    const barChart = fixture.debugElement.query(By.css('app-bar-chart'));

    expect(barChart).toBeTruthy();
  });

  /**
   * Test string list visualization
   * Verifies that string list visualization renders correctly
   */
  it('should render string list visualization', () => {
    component.visualizations[0] = {
      tileIndex: 0,
      attribute: 'names',
      chartType: 'list',
      chartData: { 
        title: 'Project Names', 
        items: ['Project Alpha', 'Project Beta', 'Project Gamma'] 
      },
      dataType: 'project'
    };
    
    fixture.detectChanges();
    
    const stringList = fixture.debugElement.query(By.css('app-string-list'));
    
    expect(stringList).toBeTruthy();
  });

  /**
   * Test empty dashboard state initialization
   * Verifies component handles null dashboard state correctly
   */
  it('should handle null dashboard state gracefully', () => {
    currentDashboardSignal.set(null);
    fixture.detectChanges();
    
    expect(component.dashboardForm.get('dashboardName')?.value).toBe('');
  });

  /**
   * Test edge case with no visualizations
   * Verifies component handles empty visualizations array
   */
  it('should handle empty visualizations array', () => {
    visualizationsSignal.set([]);
    fixture.detectChanges();
    
    expect(component.visualizations.length).toBe(0);
    expect(component.allTilesFilled).toBeTruthy(); // Empty array means all (zero) tiles are filled
  });

  /**
   * Test save button disabled state
   * Verifies save button is properly disabled/enabled
   */
  it('should properly enable/disable save button based on form state', () => {
    // Ensure empty tiles initially
    component.visualizations = [
      { 
        tileIndex: 0,
        attribute: '', 
        chartType: 'pie', 
        chartData: { title: '', values: [], labels: [] },
        dataType: 'project'
      },
      { 
        tileIndex: 1,
        attribute: '', 
        chartType: 'bar', 
        chartData: { title: '', values: [], labels: [] },
        dataType: 'project'
      }
    ];
    fixture.detectChanges();
    
    const saveButton = fixture.debugElement.query(By.css('.save-button'));
    
    // Initially disabled (form is invalid)
    expect(saveButton?.nativeElement.disabled).toBeTruthy();
    
    // Valid form but empty tiles - still disabled
    component.dashboardForm.get('dashboardName')?.setValue('Valid Dashboard');
    fixture.detectChanges();

    expect(saveButton?.nativeElement.disabled).toBeTruthy();
    
    // Valid form and filled tiles - enabled
    component.visualizations[0].attribute = 'status';
    component.visualizations[1].attribute = 'priority';
    fixture.detectChanges();
    
    expect(saveButton?.nativeElement.disabled).toBeFalsy();
  });

  /**
   * Test component inputs validation
   * Verifies required inputs are properly set
   */
  it('should validate required component inputs', () => {
    expect(component.selectionType).toBe('program');
    expect(component.selectedItemId).toBe(1);
    expect(component.selectedItemName).toBe('Program 1');
    expect(component.visualizationCount).toBe(2);
    expect(component.projects).toEqual(mockProjects);
    expect(component.workItems).toEqual(mockWorkItems);
  });
});