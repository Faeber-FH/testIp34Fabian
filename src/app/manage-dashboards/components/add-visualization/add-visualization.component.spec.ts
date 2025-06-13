import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ReactiveFormsModule } from '@angular/forms';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { AddVisualizationComponent } from './add-visualization.component';
import { Project } from '../../../models/project.model';
import { WorkItem } from '../../../models/work-item.model';
import { State } from '../../../models/state.model';
import { Phase } from '../../../models/phase.model';
import { Category } from '../../../models/category.model';
import { ClassEntity } from '../../../models/class-entity.model';
import { Provider } from '../../../models/provider.model';
import { ProjectType } from '../../../models/project-type.model';
import { Color } from '../../../models/color.model';
import { ScheduleType } from '../../../models/schedule-type.model';
import { FocusTopic } from '../../../models/focus-topic.model';
import { Program } from '../../../models/program.model';
import { ActionField } from '../../../models/action-field.model';
import { DebugElement } from '@angular/core';
import { By } from '@angular/platform-browser';

/**
 * Test suite for AddVisualizationComponent
 *
 * Tests the functionality of the add visualization component including:
 * - Component initialization and form setup
 * - Attribute selection and visualization generation
 * - Different chart type rendering (pie chart, bar chart, string list)
 * - Input/Output event handling
 * - Data filtering based on selection type
 * - Error states and edge cases
 */
describe('AddVisualizationComponent', () => {
  let component: AddVisualizationComponent;
  let fixture: ComponentFixture<AddVisualizationComponent>;
  let compiled: DebugElement;

  /**
   * Mock model objects for testing
   */
  const mockActionField1: ActionField = { idActionField: 1, name: 'Technology', goal: 'Improve technology stack' };
  const mockActionField2: ActionField = { idActionField: 2, name: 'Innovation', goal: 'Drive innovation' };

  const mockFocusTopic1: FocusTopic = { idFocusTopic: 1, name: 'Digital Transformation', actionField: mockActionField1 };
  const mockFocusTopic2: FocusTopic = { idFocusTopic: 2, name: 'Cloud Migration', actionField: mockActionField2 };

  const mockProgram1: Program = { idProgram: 1, name: 'Innovation Program' };
  const mockProgram2: Program = { idProgram: 2, name: 'Efficiency Program' };

  const mockState1: State = { idState: 1, name: 'In Progress' };
  const mockState2: State = { idState: 2, name: 'Planning' };

  const mockPhase1: Phase = { idPhase: 1, name: 'Development' };
  const mockPhase2: Phase = { idPhase: 2, name: 'Design' };
  const mockPhase3: Phase = { idPhase: 3, name: 'Testing' };

  const mockClassEntity1: ClassEntity = { idClass: 1, name: 'A' };
  const mockClassEntity2: ClassEntity = { idClass: 2, name: 'B' };

  const mockProvider1: Provider = { idProvider: 1, name: 'Internal' };
  const mockProvider2: Provider = { idProvider: 2, name: 'External' };

  const mockProjectType1: ProjectType = { idProjectType: 1, name: 'Software' };
  const mockProjectType2: ProjectType = { idProjectType: 2, name: 'Infrastructure' };

  const mockColor1: Color = { idColor: 1, name: '#1976d2' };
  const mockColor2: Color = { idColor: 2, name: '#388e3c' };
  const mockColor3: Color = { idColor: 3, name: '#f57c00' };

  const mockScheduleType1: ScheduleType = { idScheduleType: 1, name: 'Fixed' };
  const mockScheduleType2: ScheduleType = { idScheduleType: 2, name: 'Agile' };

  const mockCategory1: Category = { idCategory: 1, name: 'Task' };
  const mockCategory2: Category = { idCategory: 2, name: 'Initiative' };
  const mockCategory3: Category = { idCategory: 3, name: 'Deferred Topic' };

  /**
   * Mock project data for testing
   */
  const mockProjects: Project[] = [
    {
      idProject: 1,
      name: 'Project Alpha',
      description: 'First test project',
      owner: 'John Doe',
      created: '2024-01-15T10:30:00Z',
      startDate: '2024-01-20',
      endDate: '2024-12-20',
      strategic: true,
      effortDay: 100,
      dayCost: 800,
      budget: 80000,
      points: 50,
      progress: 45,
      state: mockState1,
      phase: mockPhase1,
      focusTopic: mockFocusTopic1,
      program: mockProgram1,
      projectClass: mockClassEntity1,
      provider: mockProvider1,
      projectType: mockProjectType1,
      color: mockColor1,
      scheduleType: mockScheduleType1
    },
    {
      idProject: 2,
      name: 'Project Beta',
      description: 'Second test project',
      owner: 'Jane Smith',
      created: '2024-02-01T14:45:00Z',
      startDate: '2024-02-15',
      endDate: '2024-11-30',
      strategic: false,
      effortDay: 150,
      dayCost: 900,
      budget: 135000,
      points: 75,
      progress: 20,
      state: mockState2,
      phase: mockPhase2,
      focusTopic: mockFocusTopic1,
      program: mockProgram2,
      projectClass: mockClassEntity2,
      provider: mockProvider2,
      projectType: mockProjectType2,
      color: mockColor2,
      scheduleType: mockScheduleType2
    },
    {
      idProject: 3,
      name: 'Project Gamma',
      description: 'Third test project',
      owner: 'John Doe',
      created: '2024-03-10T09:15:00Z',
      startDate: '2024-03-15',
      endDate: '2024-10-15',
      strategic: true,
      effortDay: 200,
      dayCost: 850,
      budget: 170000,
      points: 90,
      progress: 60,
      state: mockState1,
      phase: mockPhase3,
      focusTopic: mockFocusTopic2,
      program: mockProgram1,
      projectClass: mockClassEntity1,
      provider: mockProvider1,
      projectType: mockProjectType1,
      color: mockColor3,
      scheduleType: mockScheduleType1
    }
  ];

  /**
   * Mock work item data for testing
   */
  const mockWorkItems: WorkItem[] = [
    {
      idWorkItem: 1,
      identifier: 'WI-001',
      name: 'Task Alpha',
      description: 'First work item',
      owner: 'John Doe',
      progress: 50,
      points: 8,
      state: mockState1,
      focusTopic: mockFocusTopic1,
      category: mockCategory1
    },
    {
      idWorkItem: 2,
      identifier: 'WI-002',
      name: 'Initiative Beta',
      description: 'Second work item',
      owner: 'Jane Smith',
      progress: 25,
      points: 13,
      state: mockState2,
      focusTopic: mockFocusTopic1,
      category: mockCategory2
    },
    {
      idWorkItem: 3,
      identifier: 'WI-003',
      name: 'Deferred Topic Gamma',
      description: 'Third work item',
      owner: 'Bob Wilson',
      progress: 75,
      points: 5,
      state: mockState1,
      focusTopic: mockFocusTopic2,
      category: mockCategory3
    }
  ];

  /**
   * Set up the test environment before each test
   * Creates the component and configures the testing module
   */
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        AddVisualizationComponent,
        ReactiveFormsModule,
        BrowserAnimationsModule
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(AddVisualizationComponent);
    component = fixture.componentInstance;
    compiled = fixture.debugElement;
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
   * Verifies that the visualization form is properly initialized on component init
   */
  it('should initialize form on ngOnInit', () => {
    component.ngOnInit();
    fixture.detectChanges();

    expect(component.visualizationForm).toBeDefined();
    expect(component.visualizationForm.get('selectedProjectAttribute')).toBeDefined();
    expect(component.visualizationForm.get('selectedProjectAttribute')?.value).toBeNull();
  });

  /**
   * Test project attributes display
   * Verifies that project attributes are correctly shown when dataType is 'project'
   */
  it('should display project attributes when dataType is project', () => {
    component.dataType = 'project';
    component.projects = mockProjects;
    component.ngOnInit();
    fixture.detectChanges();

    expect(component.currentAttributes).toEqual(component.projectAttributes);
    expect(component.currentAttributes).toContain('name');
    expect(component.currentAttributes).toContain('budget');
    expect(component.currentAttributes).toContain('focusTopic');
  });

  /**
   * Test work item attributes display
   * Verifies that work item attributes are correctly shown when dataType is 'workItem'
   */
  it('should display work item attributes when dataType is workItem', () => {
    component.dataType = 'workItem';
    component.workItems = mockWorkItems;
    component.ngOnInit();
    fixture.detectChanges();

    expect(component.currentAttributes).toEqual(component.workItemAttributes);
    expect(component.currentAttributes).toContain('identifier');
    expect(component.currentAttributes).toContain('category');
    expect(component.currentAttributes).not.toContain('budget');
  });

  /**
   * Test attribute filtering for focus topic selection
   * Verifies that focusTopic attribute is removed when selectionType is 'focusTopic'
   */
  it('should filter out focusTopic attribute when selectionType is focusTopic', () => {
    component.dataType = 'project';
    component.selectionType = 'focusTopic';
    component.projects = mockProjects;
    fixture.detectChanges();

    expect(component.currentAttributes).not.toContain('focusTopic');
    expect(component.currentAttributes).toContain('program');
    expect(component.currentAttributes).toContain('name');
  });

  /**
   * Test attribute filtering for program selection
   * Verifies that program attribute is removed when selectionType is 'program'
   */
  it('should filter out program attribute when selectionType is program', () => {
    component.dataType = 'project';
    component.selectionType = 'program';
    component.projects = mockProjects;
    fixture.detectChanges();

    expect(component.currentAttributes).not.toContain('program');
    expect(component.currentAttributes).toContain('focusTopic');
    expect(component.currentAttributes).toContain('name');
  });

  /**
   * Test pie chart generation for reference attributes
   * Verifies that pie chart is displayed for object reference attributes like focusTopic
   */
  it('should generate pie chart for reference attributes', (done) => {
    component.dataType = 'project';
    component.projects = mockProjects;
    component.ngOnInit();
    fixture.detectChanges();

    // Select focusTopic attribute
    component.visualizationForm.patchValue({
      selectedProjectAttribute: 'focusTopic'
    });

    // Wait for visualization generation
    setTimeout(() => {
      fixture.detectChanges();

      expect(component.showPieChart).toBe(true);
      expect(component.chartLabels).toContain('Digital Transformation');
      expect(component.chartLabels).toContain('Cloud Migration');
      expect(component.chartValues).toEqual([2, 1]); // 2 projects with Digital Transformation, 1 with Cloud Migration
      expect(component.isLoadingChartData).toBe(false);
      done();
    }, 100);
  });

  /**
   * Test bar chart generation for numeric attributes
   * Verifies that bar chart is displayed for numeric attributes like budget
   */
  it('should generate bar chart for numeric attributes', (done) => {
    component.dataType = 'project';
    component.projects = mockProjects;
    component.ngOnInit();
    fixture.detectChanges();

    // Select budget attribute
    component.visualizationForm.patchValue({
      selectedProjectAttribute: 'budget'
    });

    // Wait for visualization generation
    setTimeout(() => {
      fixture.detectChanges();

      expect(component.showBarChart).toBe(true);
      expect(component.barChartLabels).toEqual(['Project Alpha', 'Project Beta', 'Project Gamma']);
      expect(component.barChartValues).toEqual([80000, 135000, 170000]);
      expect(component.barChartXAxisLabel).toBe('Project Name');
      expect(component.barChartYAxisLabel).toBe('Budget');
      expect(component.isLoadingChartData).toBe(false);
      done();
    }, 100);
  });

  /**
   * Test string list generation for string attributes
   * Verifies that string list is displayed for string attributes like description
   */
  it('should generate string list for string attributes', (done) => {
    component.dataType = 'project';
    component.projects = mockProjects;
    component.ngOnInit();
    fixture.detectChanges();

    // Select description attribute
    component.visualizationForm.patchValue({
      selectedProjectAttribute: 'description'
    });

    // Wait for visualization generation
    setTimeout(() => {
      fixture.detectChanges();

      expect(component.showList).toBe(true);
      expect(component.listItems).toContain('First test project');
      expect(component.listItems).toContain('Second test project');
      expect(component.listItems).toContain('Third test project');
      expect(component.isLoadingChartData).toBe(false);
      done();
    }, 100);
  });

  /**
   * Test date formatting for date attributes
   * Verifies that dates are correctly formatted to European format
   */
  it('should format dates correctly in string list', (done) => {
    component.dataType = 'project';
    component.projects = mockProjects;
    component.ngOnInit();
    fixture.detectChanges();

    // Select startDate attribute
    component.visualizationForm.patchValue({
      selectedProjectAttribute: 'startDate'
    });

    // Wait for visualization generation
    setTimeout(() => {
      fixture.detectChanges();

      expect(component.showList).toBe(true);
      expect(component.listItems[0]).toBe('20.01.2024'); // European format
      expect(component.listItems[1]).toBe('15.02.2024');
      expect(component.listItems[2]).toBe('15.03.2024');
      done();
    }, 100);
  });

  /**
   * Test datetime formatting for created field
   * Verifies that datetime values are correctly formatted with time and timezone
   */
  it('should format datetime correctly in string list', (done) => {
    component.dataType = 'project';
    component.projects = mockProjects;
    component.ngOnInit();
    fixture.detectChanges();

    // Select created attribute
    component.visualizationForm.patchValue({
      selectedProjectAttribute: 'created'
    });

    // Wait for visualization generation
    setTimeout(() => {
      fixture.detectChanges();

      expect(component.showList).toBe(true);
      expect(component.listItems[0]).toMatch(/^\d{2}\.\d{2}\.\d{4} \d{2}:\d{2} MEZ$/);
      done();
    }, 100);
  });

  /**
   * Test boolean value formatting
   * Verifies that boolean values are displayed as Yes/No
   */
  it('should format boolean values as Yes/No', (done) => {
    component.dataType = 'project';
    component.projects = mockProjects;
    component.ngOnInit();
    fixture.detectChanges();

    // Select strategic attribute (boolean)
    component.visualizationForm.patchValue({
      selectedProjectAttribute: 'strategic'
    });

    // Wait for visualization generation
    setTimeout(() => {
      fixture.detectChanges();

      expect(component.showList).toBe(true);
      expect(component.listItems).toContain('Yes');
      expect(component.listItems).toContain('No');
      done();
    }, 100);
  });

  /**
   * Test visualization reset when attribute is deselected
   * Verifies that all visualizations are cleared when no attribute is selected
   */
  it('should reset visualizations when attribute is deselected', (done) => {
    component.dataType = 'project';
    component.projects = mockProjects;
    component.ngOnInit();
    fixture.detectChanges();

    // First select an attribute
    component.visualizationForm.patchValue({
      selectedProjectAttribute: 'budget'
    });

    setTimeout(() => {
      expect(component.showBarChart).toBe(true);

      // Then deselect
      component.visualizationForm.patchValue({
        selectedProjectAttribute: null
      });

      setTimeout(() => {
        fixture.detectChanges();

        expect(component.showBarChart).toBe(false);
        expect(component.showPieChart).toBe(false);
        expect(component.showList).toBe(false);
        expect(component.chartLabels).toEqual([]);
        expect(component.chartValues).toEqual([]);
        expect(component.listItems).toEqual([]);
        done();
      }, 100);
    }, 100);
  });

  /**
   * Test cancel event emission
   * Verifies that cancelVisualization event is emitted when cancel button is clicked
   */
  it('should emit cancelVisualization event when cancel is clicked', () => {
    spyOn(component.cancelVisualization, 'emit');

    component.onCancel();

    expect(component.cancelVisualization.emit).toHaveBeenCalled();
  });

  /**
   * Test add visualization event emission
   * Verifies that addVisualization event is emitted with correct data
   */
  it('should emit addVisualization event with correct data', (done) => {
    component.dataType = 'project';
    component.projects = mockProjects;
    component.showAddButton = true;
    component.ngOnInit();
    fixture.detectChanges();

    spyOn(component.addVisualization, 'emit');

    // Select an attribute to generate visualization
    component.visualizationForm.patchValue({
      selectedProjectAttribute: 'focusTopic'
    });

    // Wait for visualization generation
    setTimeout(() => {
      fixture.detectChanges();

      // Call add visualization
      component.onAddVisualization();

      expect(component.addVisualization.emit).toHaveBeenCalledWith({
        attribute: 'focusTopic',
        chartType: 'pie',
        chartData: {
          labels: ['Digital Transformation', 'Cloud Migration'],
          values: [2, 1],
          title: 'Distribution by Focus Topic'
        }
      });
      done();
    }, 100);
  });

  /**
   * Test no data message display
   * Verifies that appropriate message is shown when no data is available
   */
  it('should display no data message when projects array is empty', () => {
    component.dataType = 'project';
    component.projects = [];
    fixture.detectChanges();

    expect(component.hasData).toBe(false);

    const noDataElement = compiled.query(By.css('.no-data-card'));
    expect(noDataElement).toBeTruthy();
    expect(noDataElement.nativeElement.textContent).toContain('No Projects Available');
  });

  /**
   * Test work item category label
   * Verifies that correct labels are shown based on work item category
   */
  it('should display correct work item label based on title', () => {
    component.dataType = 'workItem';
    component.title = 'Task Visualization';

    expect(component.getWorkItemLabel()).toBe('Tasks');
    expect(component.getWorkItemLabelIndefinite()).toBe('a task');

    component.title = 'Deferred Topic Overview';
    expect(component.getWorkItemLabel()).toBe('Deferred Topics');
    expect(component.getWorkItemLabelIndefinite()).toBe('a deferred topic');

    component.title = 'Initiative Dashboard';
    expect(component.getWorkItemLabel()).toBe('Initiatives');
    expect(component.getWorkItemLabelIndefinite()).toBe('an initiative');
  });

  /**
   * Test attribute name formatting
   * Verifies that attribute names are properly formatted for display
   */
  it('should format attribute names correctly', () => {
    expect(component.formatAttributeName('focusTopic')).toBe('Focus Topic');
    expect(component.formatAttributeName('startDate')).toBe('Start Date');
    expect(component.formatAttributeName('projectClass')).toBe('Project Class');
    expect(component.formatAttributeName('name')).toBe('Name');
  });

  /**
   * Test add button visibility
   * Verifies that add button is only shown when showAddButton is true and attribute is selected
   */
  it('should show add button only when enabled and attribute is selected', () => {
    component.dataType = 'project';
    component.projects = mockProjects;
    component.showAddButton = true;
    component.ngOnInit();
    fixture.detectChanges();

    // Initially no button (no attribute selected)
    let addButton = compiled.query(By.css('.add-visualization-button'));
    expect(addButton).toBeFalsy();

    // Select attribute
    component.visualizationForm.patchValue({
      selectedProjectAttribute: 'name'
    });
    fixture.detectChanges();

    // Now button should be visible
    addButton = compiled.query(By.css('.add-visualization-button'));
    expect(addButton).toBeTruthy();
  });

  /**
   * Test loading state display
   * Verifies that loading spinner is shown during visualization generation
   */
  it('should show loading state while generating visualization', () => {
    component.dataType = 'project';
    component.projects = mockProjects;
    component.ngOnInit();
    fixture.detectChanges();

    // Set up the loading state and ensure attribute is selected to show visualization section
    component.visualizationForm.patchValue({
      selectedProjectAttribute: 'budget'
    });
    component.isLoadingChartData = true;
    fixture.detectChanges();

    const loadingElement = compiled.query(By.css('.loading-container'));
    expect(loadingElement).toBeTruthy();
    expect(loadingElement.nativeElement.textContent).toContain('Generating visualization...');
  });

  /**
   * Test component cleanup
   * Verifies that subscriptions are properly cleaned up on destroy
   */
  it('should cleanup subscriptions on destroy', () => {
    component.ngOnInit();

    spyOn(component['destroy$'], 'next');
    spyOn(component['destroy$'], 'complete');

    component.ngOnDestroy();

    expect(component['destroy$'].next).toHaveBeenCalled();
    expect(component['destroy$'].complete).toHaveBeenCalled();
  });

  /**
   * Test handling of null/undefined values
   * Verifies that component handles missing data gracefully
   */
  it('should handle null and undefined values gracefully', (done) => {
    const projectsWithNulls: Project[] = [
      { ...mockProjects[0], focusTopic: null as unknown as FocusTopic },
      { ...mockProjects[1], focusTopic: undefined as unknown as FocusTopic },
      mockProjects[2]
    ];

    component.dataType = 'project';
    component.projects = projectsWithNulls;
    component.ngOnInit();
    fixture.detectChanges();

    // Select focusTopic attribute
    component.visualizationForm.patchValue({
      selectedProjectAttribute: 'focusTopic'
    });

    // Wait for visualization generation
    setTimeout(() => {
      fixture.detectChanges();

      expect(component.showPieChart).toBe(true);
      expect(component.chartLabels).toContain('Undefined');
      expect(component.chartLabels).toContain('Cloud Migration');
      expect(component.chartValues).toEqual([2, 1]);
      done();
    }, 100);
  });

  /**
   * Test empty visualization state
   * Verifies message display when selected attribute has no data
   */
  it('should show empty state message when no data for selected attribute', () => {
    component.dataType = 'project';
    component.projects = mockProjects;
    component.ngOnInit();
    fixture.detectChanges();

    // Select an attribute first
    component.visualizationForm.patchValue({
      selectedProjectAttribute: 'name'
    });
    fixture.detectChanges();

    // Manually set empty visualization state to simulate no data scenario
    component.showPieChart = false;
    component.showBarChart = false;
    component.showList = false;
    component.isLoadingChartData = false;
    fixture.detectChanges();

    const noDataElements = compiled.queryAll(By.css('.no-data-card'));
    // Find the specific no-data card that contains "No Data Available"
    const noDataElement = noDataElements.find(el =>
      el.nativeElement.textContent.includes('No Data Available')
    );
    expect(noDataElement).toBeTruthy();
    expect(noDataElement!.nativeElement.textContent).toContain('No Data Available');
  });
});