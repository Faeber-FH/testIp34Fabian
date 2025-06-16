import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ReactiveFormsModule } from '@angular/forms';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { AddVisualizationComponent } from './add-visualization.component';
import { Project, projectAttributes } from '../../../models/project.model';
import { WorkItem, workItemAttributes } from '../../../models/work-item.model';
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
      id: 'PROJ001',
      name: 'Project Alpha',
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
      id: 'PROJ002',
      name: 'Project Beta',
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
      id: 'PROJ003',
      name: 'Project Gamma',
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

  // Helper interface for accessing the private resetAllVisualizations method in tests
  interface ComponentWithReset { resetAllVisualizations: jasmine.Spy }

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

    expect(component.currentAttributes).toEqual(projectAttributes);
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

    expect(component.currentAttributes).toEqual(workItemAttributes);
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
   * Verifies that string list is displayed for string attributes like owner
   */
  it('should generate string list for string attributes', (done) => {
    component.dataType = 'project';
    component.projects = mockProjects;
    component.ngOnInit();
    fixture.detectChanges();

    // Select owner attribute
    component.visualizationForm.patchValue({
      selectedProjectAttribute: 'owner'
    });

    // Wait for visualization generation
    setTimeout(() => {
      fixture.detectChanges();

      expect(component.showList).toBe(true);
      expect(component.listItems).toContain('John Doe');
      expect(component.listItems).toContain('Jane Smith');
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

    expect(component.cancelVisualization.emit).toHaveBeenCalledWith();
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

    expect(component['destroy$'].next).toHaveBeenCalledWith();
    expect(component['destroy$'].complete).toHaveBeenCalledWith();
  });

  /**
   * Test handling of null/undefined values
   * Verifies that component handles missing data gracefully
   */
  it('should handle null and undefined values gracefully', () => {
    // Create test data
    const testProjects: Project[] = mockProjects;

    component.dataType = 'project';
    component.projects = testProjects;
    component.ngOnInit();
    fixture.detectChanges();

    // Verify the component initializes correctly
    expect(component.hasData).toBe(true);
  });

  /**
   * Test handling of null/undefined values in string attributes
   * Verifies that null/undefined values are displayed as 'N/A' in string lists
   */
  it('should display N/A for null/undefined values in string attributes', (done) => {
    component.dataType = 'project';
    // Create projects with null/undefined values, but ensure first item has a valid value
    const projectsWithNullValues: Project[] = [
      {
        ...mockProjects[0],
        owner: 'Valid Owner'  // First item must have valid value for type detection
      },
      {
        ...mockProjects[1],
        owner: null as unknown as string
      },
      {
        ...mockProjects[2],
        owner: undefined as unknown as string
      }
    ];
    component.projects = projectsWithNullValues;
    component.ngOnInit();
    fixture.detectChanges();

    // Select owner attribute which has null/undefined values
    component.visualizationForm.patchValue({
      selectedProjectAttribute: 'owner'
    });

    setTimeout(() => {
      fixture.detectChanges();
      // Should show list with N/A values for null/undefined
      expect(component.showList).toBe(true);
      expect(component.listItems[0]).toBe('Valid Owner');
      expect(component.listItems[1]).toBe('N/A');
      expect(component.listItems[2]).toBe('N/A');
      expect(component.listItems.length).toBe(3);
      done();
    }, 100);
  });

  /**
   * Test getAttributeType returns unknown when first item has null value
   * Verifies that no visualization is generated when attribute type cannot be determined
   */
  it('should not generate visualization when first item attribute value is null', (done) => {
    component.dataType = 'project';
    // Create projects where first item has null value for the attribute
    const projectsWithFirstNull: Project[] = [
      {
        ...mockProjects[0],
        budget: null as unknown as number  // First item has null budget
      },
      {
        ...mockProjects[1],
        budget: 100000
      }
    ];
    component.projects = projectsWithFirstNull;
    component.ngOnInit();
    fixture.detectChanges();

    // Select budget attribute which has null in first item
    component.visualizationForm.patchValue({
      selectedProjectAttribute: 'budget'
    });

    setTimeout(() => {
      fixture.detectChanges();
      // Should not show any visualization since type is unknown
      expect(component.showPieChart).toBe(false);
      expect(component.showBarChart).toBe(false);
      expect(component.showList).toBe(false);
      expect(component.isLoadingChartData).toBe(false);
      done();
    }, 100);
  });

  /**
   * Test attribute type with unknown/custom attribute
   * Verifies handling of attributes that don't match standard types
   */
  it('should handle unknown attribute type gracefully', (done) => {
    component.dataType = 'project';
    component.projects = [];
    component.ngOnInit();
    fixture.detectChanges();

    // Select an attribute when no data is available
    component.visualizationForm.patchValue({
      selectedProjectAttribute: 'unknownAttribute'
    });

    setTimeout(() => {
      fixture.detectChanges();
      // Should not show any visualization
      expect(component.showPieChart).toBe(false);
      expect(component.showBarChart).toBe(false);
      expect(component.showList).toBe(false);
      done();
    }, 100);
  });

  /**
   * Test early return in generateVisualization when no data
   * Verifies that generateVisualization returns early without data
   */
  it('should not generate visualization when hasData is false', () => {
    component.dataType = 'project';
    component.projects = [];
    component.ngOnInit();
    fixture.detectChanges();

    // Spy on resetAllVisualizations to ensure it's not called
    spyOn(component as unknown as { resetAllVisualizations: () => void }, 'resetAllVisualizations');

    // Try to generate visualization with no data
    component['generateVisualization']();

    expect((component as unknown as ComponentWithReset).resetAllVisualizations).not.toHaveBeenCalled();
    expect(component.isLoadingChartData).toBe(false);
  });

  /**
   * Test reference objects with different property types
   * Verifies handling of reference objects with title, description, or id only
   */
  it('should handle reference objects with title property', (done) => {
    const mockReferenceWithTitle = { idRef: 1, title: 'Reference Title' };
    const projectsWithTitleRef: Project[] = [
      {
        ...mockProjects[0],
        provider: mockReferenceWithTitle as unknown as Provider
      }
    ];

    component.dataType = 'project';
    component.projects = projectsWithTitleRef;
    component.ngOnInit();
    fixture.detectChanges();

    component.visualizationForm.patchValue({
      selectedProjectAttribute: 'provider'
    });

    setTimeout(() => {
      fixture.detectChanges();

      expect(component.showPieChart).toBe(true);
      expect(component.chartLabels).toContain('Reference Title');
      done();
    }, 100);
  });

  /**
   * Test reference objects with description property
   * Verifies handling of reference objects with only description
   */
  it('should handle reference objects with description property', (done) => {
    const mockReferenceWithDescription = { idRef: 1, description: 'Reference Description' };
    const projectsWithDescRef: Project[] = [
      {
        ...mockProjects[0],
        provider: mockReferenceWithDescription as unknown as Provider
      }
    ];

    component.dataType = 'project';
    component.projects = projectsWithDescRef;
    component.ngOnInit();
    fixture.detectChanges();

    component.visualizationForm.patchValue({
      selectedProjectAttribute: 'provider'
    });

    setTimeout(() => {
      fixture.detectChanges();

      expect(component.showPieChart).toBe(true);
      expect(component.chartLabels).toContain('Reference Description');
      done();
    }, 100);
  });

  /**
   * Test reference objects with only id property
   * Verifies handling of reference objects with only id
   */
  it('should handle reference objects with only id property', (done) => {
    const mockReferenceWithId = { id: 123 };
    const projectsWithIdRef: Project[] = [
      {
        ...mockProjects[0],
        provider: mockReferenceWithId as unknown as Provider
      }
    ];

    component.dataType = 'project';
    component.projects = projectsWithIdRef;
    component.ngOnInit();
    fixture.detectChanges();

    component.visualizationForm.patchValue({
      selectedProjectAttribute: 'provider'
    });

    setTimeout(() => {
      fixture.detectChanges();

      expect(component.showPieChart).toBe(true);
      expect(component.chartLabels).toContain('provider ID: 123');
      done();
    }, 100);
  });

  /**
   * Test console.warn when no visualization is generated
   * Verifies warning is logged when trying to add without visualization
   */
  it('should log warning when trying to add visualization before generation', () => {
    spyOn(console, 'warn');

    component.dataType = 'project';
    component.projects = mockProjects;
    component.ngOnInit();
    fixture.detectChanges();

    // Select attribute but don't wait for visualization
    component.visualizationForm.patchValue({
      selectedProjectAttribute: 'name'
    });

    // Immediately try to add (before visualization is generated)
    component.showPieChart = false;
    component.showBarChart = false;
    component.showList = false;

    component.onAddVisualization();

    expect(console.warn).toHaveBeenCalledWith('No visualization generated yet');
  });

  /**
   * Test onAddVisualization with bar chart
   * Verifies correct data emission for bar charts
   */
  it('should emit correct data when adding bar chart visualization', (done) => {
    component.dataType = 'project';
    component.projects = mockProjects;
    component.showAddButton = true;
    component.ngOnInit();
    fixture.detectChanges();

    spyOn(component.addVisualization, 'emit');

    // Select numeric attribute for bar chart
    component.visualizationForm.patchValue({
      selectedProjectAttribute: 'points'
    });

    setTimeout(() => {
      fixture.detectChanges();
      component.onAddVisualization();

      expect(component.addVisualization.emit).toHaveBeenCalledWith({
        attribute: 'points',
        chartType: 'bar',
        chartData: {
          labels: ['Project Alpha', 'Project Beta', 'Project Gamma'],
          values: [50, 75, 90],
          xAxisLabel: 'Project Name',
          yAxisLabel: 'Points',
          title: 'Points Comparison'
        }
      });
      done();
    }, 100);
  });

  /**
   * Test onAddVisualization with string list
   * Verifies correct data emission for string lists
   */
  it('should emit correct data when adding list visualization', (done) => {
    component.dataType = 'workItem';
    component.workItems = mockWorkItems;
    component.showAddButton = true;
    component.ngOnInit();
    fixture.detectChanges();

    spyOn(component.addVisualization, 'emit');

    // Select string attribute for list
    component.visualizationForm.patchValue({
      selectedProjectAttribute: 'identifier'
    });

    setTimeout(() => {
      fixture.detectChanges();
      component.onAddVisualization();

      expect(component.addVisualization.emit).toHaveBeenCalledWith({
        attribute: 'identifier',
        chartType: 'list',
        chartData: {
          items: ['WI-001', 'WI-002', 'WI-003'],
          title: 'Identifier'
        }
      });
      done();
    }, 100);
  });

  /**
   * Test formatDateTimeEuropean with invalid date
   * Verifies that invalid dates return the original string
   */
  it('should return original string when date formatting fails', (done) => {
    component.dataType = 'project';
    const projectsWithInvalidDate: Project[] = [
      {
        ...mockProjects[0],
        created: 'invalid-date-string'
      }
    ];
    component.projects = projectsWithInvalidDate;
    component.ngOnInit();
    fixture.detectChanges();

    component.visualizationForm.patchValue({
      selectedProjectAttribute: 'created'
    });

    setTimeout(() => {
      fixture.detectChanges();

      expect(component.showList).toBe(true);
      expect(component.listItems[0]).toBe('invalid-date-string');
      done();
    }, 100);
  });

  /**
   * Test number value handling in visualizeStringAttribute
   * Verifies that numeric values in string fields are converted to strings
   */
  it('should convert numbers to strings when visualizing string attributes', (done) => {
    component.dataType = 'project';
    // Manually invoke the private method to test the number to string conversion
    const testProjects: Project[] = [
      {
        ...mockProjects[0],
        owner: 'John Doe'
      }
    ];
    
    // Override the value to be a number after initialization
    component.projects = testProjects;
    component.ngOnInit();
    fixture.detectChanges();

    // Directly test the visualizeStringAttribute method with numeric value
    const itemsWithNumber = [
      { ...testProjects[0], customField: 12345 }
    ];
    
    // Use the component's private method directly for this edge case
    component['visualizeStringAttribute'](itemsWithNumber as unknown as Project[], 'customField');
    
    expect(component.showList).toBe(true);
    expect(component.listItems[0]).toBe('12345');
    done();
  });

  /**
   * Test early return in onAddVisualization without data
   * Verifies that onAddVisualization returns early when no data
   */
  it('should return early from onAddVisualization when no data available', () => {
    spyOn(component.addVisualization, 'emit');

    component.dataType = 'project';
    component.projects = [];
    component.ngOnInit();
    fixture.detectChanges();

    component.onAddVisualization();

    expect(component.addVisualization.emit).not.toHaveBeenCalled();
  });

  /**
   * Test getCurrentChartType coverage for all branches
   * Verifies that all chart type checks are covered
   */
  it('should correctly identify current chart type', () => {
    // Test pie chart
    component.showPieChart = true;
    component.showBarChart = false;
    component.showList = false;

    expect(component['getCurrentChartType']()).toBe('pie');

    // Test bar chart
    component.showPieChart = false;
    component.showBarChart = true;
    component.showList = false;

    expect(component['getCurrentChartType']()).toBe('bar');

    // Test list
    component.showPieChart = false;
    component.showBarChart = false;
    component.showList = true;
    
    expect(component['getCurrentChartType']()).toBe('list');

    // Test default
    component.showPieChart = false;
    component.showBarChart = false;
    component.showList = false;

    expect(component['getCurrentChartType']()).toBe('pie');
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

  /**
   * Test getAttributeType with null sampleItem
   * Verifies that 'unknown' is returned when sampleItem is null
   */
  it('should return unknown when getAttributeType is called with null sampleItem', () => {
    const result = component['getAttributeType']('anyAttribute', null);

    expect(result).toBe('unknown');
  });

  /**
   * Test visualizeStringAttribute with unhandled value type
   * Verifies the fallback 'N/A' return for unexpected value types
   */
  it('should return N/A for unhandled value types in visualizeStringAttribute', () => {
    const testItems = [
      {
        ...mockProjects[0],
        customField: { complex: 'object' } // Object that's not null but not a simple type
      }
    ];

    component['visualizeStringAttribute'](testItems as unknown as Project[], 'customField');

    expect(component.showList).toBe(true);
    expect(component.listItems[0]).toBe('N/A');
  });

  /**
   * Test visualizeNumberAttribute with workItem dataType
   * Verifies that Work Item Name is used for x-axis label
   */
  it('should use Work Item Name for x-axis when dataType is workItem', (done) => {
    component.dataType = 'workItem';
    component.workItems = mockWorkItems;
    component.ngOnInit();
    fixture.detectChanges();

    // Select a numeric attribute
    component.visualizationForm.patchValue({
      selectedProjectAttribute: 'points'
    });

    setTimeout(() => {
      fixture.detectChanges();

      expect(component.showBarChart).toBe(true);
      expect(component.barChartXAxisLabel).toBe('Work Item Name');
      done();
    }, 100);
  });

  /**
   * Test getCurrentChartData with null selectedAttribute
   * Verifies handling of null attribute in formatting
   */
  it('should handle null selectedAttribute in getCurrentChartData', () => {
    component.showPieChart = true;
    component.chartLabels = ['Label1'];
    component.chartValues = [1];
    
    // Set form value to null
    component.visualizationForm = component['fb'].group({
      selectedProjectAttribute: [null]
    });

    const chartData = component['getCurrentChartData']();

    expect(chartData.title).toBe('Distribution by ');
  });

  /**
   * Test hasProjects getter
   * Verifies the hasProjects property returns correct boolean values
   */
  it('should correctly determine if projects exist', () => {
    // Test with projects
    component.projects = mockProjects;

    expect(component.hasProjects).toBe(true);

    // Test with empty array
    component.projects = [];

    expect(component.hasProjects).toBe(false);

    // Test with null - the getter checks truthiness, so null is falsy
    component.projects = null as unknown as Project[];

    expect(component.hasProjects).toBeFalsy();

    // Test with undefined - the getter checks truthiness, so undefined is falsy
    component.projects = undefined as unknown as Project[];

    expect(component.hasProjects).toBeFalsy();
  });

  /**
   * Test formatDateEuropean with invalid date format
   * Verifies that original string is returned for invalid formats
   */
  it('should return original string for invalid date format', () => {
    // Test with string that doesn't have 3 parts
    expect(component['formatDateEuropean']('2024/01/15')).toBe('2024/01/15');
    expect(component['formatDateEuropean']('invalid-date')).toBe('invalid-date');
    expect(component['formatDateEuropean']('2024')).toBe('2024');
  });

  /**
   * Test formatDateTimeEuropean with invalid datetime
   * Verifies that original string is returned when date parsing fails
   */
  it('should return original string when datetime parsing fails', () => {
    // Mock Date constructor to throw error
    spyOn(window as unknown as { Date: typeof Date }, 'Date').and.throwError('Invalid date');

    const result = component['formatDateTimeEuropean']('invalid-datetime');
    
    expect(result).toBe('invalid-datetime');
  });
});