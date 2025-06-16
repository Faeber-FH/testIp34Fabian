import { ComponentFixture, TestBed, fakeAsync, tick } from '@angular/core/testing';
import { ManageDataOverviewComponent, GenericData, GenericDataType } from './manage-data-overview.component';
import { Router } from '@angular/router';
import { of, throwError } from 'rxjs';
import { ProjectService } from '../../../services/project/project.service';
import { ActionFieldService } from '../../../services/action-field/action-field.service';
import { FocusTopicService } from '../../../services/focus-topic/focus-topic.service';
import { ProgramService } from '../../../services/program/program.service';
import { WorkItemService } from '../../../services/work-item/work-item.service';
import { AppState } from '../../../models/app-state.model';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { Project } from '../../../models/project.model';
import { ActionField } from '../../../models/action-field.model';
import { Program } from '../../../models/program.model';
import { WorkItem } from '../../../models/work-item.model';
import { FocusTopic } from '../../../models/focus-topic.model';
import { Category } from '../../../models/category.model';

// Alias for union of all managed entity models used in generic tests
type ManagedEntity = ActionField | FocusTopic | Program | Project | WorkItem;

/**
 * Test suite for ManageDataOverviewComponent
 *
 * Tests the functionality of the data overview component including:
 * - Data loading from multiple services
 * - Filtering by search and type
 * - Navigation to add, edit, view, and delete data
 * - Error handling for data operations
 * - Component initialization and lifecycle
 */
describe('ManageDataOverviewComponent', () => {
  let component: ManageDataOverviewComponent;
  let fixture: ComponentFixture<ManageDataOverviewComponent>;
  let mockProjectService: jasmine.SpyObj<ProjectService>;
  let mockActionFieldService: jasmine.SpyObj<ActionFieldService>;
  let mockFocusTopicService: jasmine.SpyObj<FocusTopicService>;
  let mockProgramService: jasmine.SpyObj<ProgramService>;
  let mockWorkItemService: jasmine.SpyObj<WorkItemService>;
  let mockRouter: jasmine.SpyObj<Router>;

  /**
   * Set up the test environment before each test
   * Creates mock services and configures the testing module
   */
  beforeEach(async () => {
    mockProjectService = jasmine.createSpyObj('ProjectService', ['getProjects', 'deleteProject']);
    mockActionFieldService = jasmine.createSpyObj('ActionFieldService', ['getActionFields', 'deleteActionField']);
    mockFocusTopicService = jasmine.createSpyObj('FocusTopicService', ['getFocusTopics', 'deleteFocusTopic']);
    mockProgramService = jasmine.createSpyObj('ProgramService', ['getPrograms', 'deleteProgram']);
    mockWorkItemService = jasmine.createSpyObj('WorkItemService', ['getWorkItems', 'deleteWorkItem']);
    mockRouter = jasmine.createSpyObj('Router', ['navigate']);

    await TestBed.configureTestingModule({
      imports: [ManageDataOverviewComponent, BrowserAnimationsModule],
      providers: [
        { provide: Router, useValue: mockRouter },
        { provide: ProjectService, useValue: mockProjectService },
        { provide: ActionFieldService, useValue: mockActionFieldService },
        { provide: FocusTopicService, useValue: mockFocusTopicService },
        { provide: ProgramService, useValue: mockProgramService },
        { provide: WorkItemService, useValue: mockWorkItemService },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(ManageDataOverviewComponent);
    component = fixture.componentInstance;

    // Set up default mock returns
    mockProjectService.getProjects.and.returnValue(of([]));
    mockActionFieldService.getActionFields.and.returnValue(of([]));
    mockFocusTopicService.getFocusTopics.and.returnValue(of([]));
    mockProgramService.getPrograms.and.returnValue(of([]));
    mockWorkItemService.getWorkItems.and.returnValue(of([]));
  });

  /**
   * Test component creation
   * Verifies that the component can be instantiated successfully
   */
  it('should create the component', () => {
    expect(component).toBeTruthy();
  });

  /**
   * Test component initialization and data loading
   * Verifies that all data is loaded and state is set to Ready
   */
  it('should load all data and set AppState.Ready when data is loaded', fakeAsync(() => {
    component.ngOnInit();
    tick();

    expect(mockProjectService.getProjects).toHaveBeenCalledWith();
    expect(mockActionFieldService.getActionFields).toHaveBeenCalledWith();
    expect(mockFocusTopicService.getFocusTopics).toHaveBeenCalledWith();
    expect(mockProgramService.getPrograms).toHaveBeenCalledWith();
    expect(mockWorkItemService.getWorkItems).toHaveBeenCalledWith();
    expect(component.appState).toBe(AppState.Ready);
  }));

  /**
   * Test navigation to add data screen
   * Verifies correct routing when adding new data
   */
  it('should navigate to addData screen', () => {
    component.addData();

    expect(mockRouter.navigate).toHaveBeenCalledWith(['manage-data/add/']);
  });

  /**
   * Test navigation to update data form
   * Verifies correct routing when updating existing data
   */
  it('should navigate to updateData with correct path for Program', () => {
    const item: GenericData = {
      id: 5,
      name: 'Test Program',
      type: GenericDataType.Program,
      originalData: { idProgram: 5, name: 'Test Program' } as Program
    };
    component.updateData(item);

    expect(mockRouter.navigate).toHaveBeenCalledWith(['manage-data/program/update/', item.id]);
  });

  /**
   * Test navigation to view data form
   * Verifies correct routing when viewing data in read-only mode
   */
  it('should navigate to viewData with correct path for Task', () => {
    const item: GenericData = {
      id: 10,
      name: 'Test Task',
      type: GenericDataType.Task,
      originalData: { idWorkItem: 10, name: 'Test Task', category: { name: 'Task' } } as WorkItem
    };
    component.viewData(item);

    expect(mockRouter.navigate).toHaveBeenCalledWith(['manage-data/task/view/', item.id]);
  });

  /**
   * Test delete functionality for Project
   * Verifies that the correct service method is called for project deletion
   */
  it('should call correct delete service for a Project', fakeAsync(() => {
    const item: GenericData = {
      id: 1,
      name: 'Test Project',
      type: GenericDataType.Project,
      originalData: { idProject: 1, name: 'Test Project' } as Project
    };
    mockProjectService.deleteProject.and.returnValue(of(undefined));
    spyOn(window, 'confirm').and.returnValue(true);

    component.deleteData(item);
    tick();

    expect(mockProjectService.deleteProject).toHaveBeenCalledWith(item.id);
  }));

  /**
   * Test error handling during deletion
   * Verifies that errors are properly handled when deletion fails
   */
  it('should handle error when deleteData fails', fakeAsync(() => {
    const item: GenericData = {
      id: 1,
      name: 'Test Project',
      type: GenericDataType.Project,
      originalData: { idProject: 1, name: 'Test Project' } as Project
    };
    mockProjectService.deleteProject.and.returnValue(throwError(() => new Error('Delete failed')));
    spyOn(window, 'confirm').and.returnValue(true);

    component.deleteData(item);
    tick();

    expect(component.appState).toBe(AppState.Error);
    expect(component.errorMessage).toBe('Error deleting project');
  }));

  /**
   * Test error handling during data loading
   * Verifies that errors are properly handled when loading fails
   */
  it('should handle error in loadAllData', fakeAsync(() => {
    mockProjectService.getProjects.and.returnValue(throwError(() => new Error('Load failed')));

    component.loadAllData();
    tick();

    expect(component.appState).toBe(AppState.Error);
    expect(component.errorMessage).toBe('Error loading data');
  }));

  /**
   * Test search filter functionality
   * Verifies that search filtering works correctly
   */
  it('should filter data by search input', () => {
    const filterValue = 'test search';
    component.onSearchFilterChange(filterValue);

    expect(component.searchFilter).toBe('test search');
    expect(component.allData.filter).toContain('test search');
  });

  /**
   * Test type filter functionality
   * Verifies that type filtering works correctly
   */
  it('should filter data by type', () => {
    component.onTypeFilterChange(GenericDataType.Project);

    expect(component.typeFilter).toBe(GenericDataType.Project);
    expect(component.allData.filter).toContain(GenericDataType.Project);
  });

  /**
   * Test data loading with sample data
   * Verifies that data is properly transformed and displayed
   */
  it('should load and transform data correctly', fakeAsync(() => {
    const mockProject: Project = {
      idProject: 1,
      name: 'Test Project',
      program: { idProgram: 1, name: 'Test Program' }
    } as Project;

    const mockActionField: ActionField = {
      idActionField: 1,
      name: 'Test ActionField',
      goal: 'Test Goal'
    } as ActionField;

    mockProjectService.getProjects.and.returnValue(of([mockProject]));
    mockActionFieldService.getActionFields.and.returnValue(of([mockActionField]));

    component.ngOnInit();
    tick();

    expect(component.allData.data.length).toBeGreaterThan(0);
    const projectData = component.allData.data.find(item => item.type === GenericDataType.Project);

    expect(projectData?.name).toBe('Test Project');
    expect(projectData?.parentName).toBe('Test Program');
  }));

  /**
   * Test data loading with all entity types
   * Verifies that focus topics, programs, and work items are properly transformed
   */
  it('should load and transform all entity types correctly', fakeAsync(() => {
    const mockActionField: ActionField = {
      idActionField: 1,
      name: 'Test ActionField',
      goal: 'Test Goal'
    } as ActionField;

    const mockFocusTopic: FocusTopic = {
      idFocusTopic: 1,
      name: 'Test FocusTopic',
      actionField: mockActionField
    } as FocusTopic;

    const mockProgram: Program = {
      idProgram: 1,
      name: 'Test Program'
    } as Program;

    const mockCategory: Category = {
      idCategory: 1,
      name: GenericDataType.Task
    } as Category;

    const mockWorkItem: WorkItem = {
      idWorkItem: 1,
      name: 'Test Task',
      category: mockCategory,
      focusTopic: mockFocusTopic
    } as WorkItem;

    mockProjectService.getProjects.and.returnValue(of([]));
    mockActionFieldService.getActionFields.and.returnValue(of([]));
    mockFocusTopicService.getFocusTopics.and.returnValue(of([mockFocusTopic]));
    mockProgramService.getPrograms.and.returnValue(of([mockProgram]));
    mockWorkItemService.getWorkItems.and.returnValue(of([mockWorkItem]));

    component.ngOnInit();
    tick();

    const focusTopicData = component.allData.data.find(item => item.type === GenericDataType.FocusTopic);

    expect(focusTopicData?.name).toBe('Test FocusTopic');
    expect(focusTopicData?.parentName).toBe('Test ActionField');

    const programData = component.allData.data.find(item => item.type === GenericDataType.Program);

    expect(programData?.name).toBe('Test Program');
    expect(programData?.parentName).toBe('None');

    const workItemData = component.allData.data.find(item => item.type === GenericDataType.Task);

    expect(workItemData?.name).toBe('Test Task');
    expect(workItemData?.parentName).toBe('Test FocusTopic');
  }));

  /**
   * Test data loading with null parent references
   * Verifies that missing parent references are handled correctly
   */
  it('should handle null parent references correctly', fakeAsync(() => {
    const mockProject = {
      idProject: 1,
      name: 'Test Project',
      program: null
    } as unknown as Project;

    const mockFocusTopic = {
      idFocusTopic: 1,
      name: 'Test FocusTopic',
      actionField: null
    } as unknown as FocusTopic;

    const mockWorkItem = {
      idWorkItem: 1,
      name: 'Test Work Item',
      category: { name: GenericDataType.Initiative } as Category,
      focusTopic: null
    } as unknown as WorkItem;

    mockProjectService.getProjects.and.returnValue(of([mockProject]));
    mockFocusTopicService.getFocusTopics.and.returnValue(of([mockFocusTopic]));
    mockWorkItemService.getWorkItems.and.returnValue(of([mockWorkItem]));

    component.ngOnInit();
    tick();

    const projectData = component.allData.data.find(item => item.type === GenericDataType.Project);

    expect(projectData?.parentName).toBe('');

    const focusTopicData = component.allData.data.find(item => item.type === GenericDataType.FocusTopic);

    expect(focusTopicData?.parentName).toBe('');

    const workItemData = component.allData.data.find(item => item.type === GenericDataType.Initiative);

    expect(workItemData?.parentName).toBe('');
  }));

  /**
   * Test work item sorting
   * Verifies that work items are sorted by category
   */
  it('should sort work items by category', fakeAsync(() => {
    const taskCategory = { name: GenericDataType.Task } as Category;
    const deferredCategory = { name: GenericDataType.DeferredTopic } as Category;
    const initiativeCategory = { name: GenericDataType.Initiative } as Category;

    const mockWorkItems: WorkItem[] = [
      { idWorkItem: 1, name: 'Initiative 1', category: initiativeCategory } as WorkItem,
      { idWorkItem: 2, name: 'Task 1', category: taskCategory } as WorkItem,
      { idWorkItem: 3, name: 'Deferred 1', category: deferredCategory } as WorkItem,
      { idWorkItem: 4, name: 'Task 2', category: taskCategory } as WorkItem
    ];

    mockWorkItemService.getWorkItems.and.returnValue(of(mockWorkItems));

    component.ngOnInit();
    tick();

    const workItems = component.allData.data.filter(item =>
      [GenericDataType.Task, GenericDataType.DeferredTopic, GenericDataType.Initiative].includes(item.type)
    );

    // Check that tasks come before deferred topics and initiatives
    const taskIndex = workItems.findIndex(item => item.name === 'Task 1');
    const deferredIndex = workItems.findIndex(item => item.name === 'Deferred 1');
    const initiativeIndex = workItems.findIndex(item => item.name === 'Initiative 1');

    expect(taskIndex).toBeLessThan(deferredIndex);
    expect(deferredIndex).toBeLessThan(initiativeIndex);
  }));

  /**
   * Test filter predicate functionality
   * Verifies that the custom filter predicate works correctly
   */
  it('should filter data correctly using filterPredicate', fakeAsync(() => {
    const mockData: GenericData[] = [
      {
        id: 1,
        name: 'Test Project',
        parentName: 'Test Program',
        type: GenericDataType.Project,
        originalData: {} as Project
      },
      {
        id: 2,
        name: 'Another Item',
        parentName: 'Parent Name',
        type: GenericDataType.ActionField,
        originalData: {} as ActionField
      }
    ];

    mockProjectService.getProjects.and.returnValue(of([]));
    component.ngOnInit();
    tick();

    const filterPredicate = component.allData.filterPredicate;
    if (filterPredicate) {
      // Test search by name
      expect(filterPredicate(mockData[0], 'test¬')).toBeTruthy();
      expect(filterPredicate(mockData[0], 'another¬')).toBeFalsy();

      // Test search by type
      expect(filterPredicate(mockData[0], 'project¬')).toBeTruthy();

      // Test search by parent name
      expect(filterPredicate(mockData[0], 'program¬')).toBeTruthy();

      // Test type filter
      expect(filterPredicate(mockData[0], '¬Project')).toBeTruthy();
      expect(filterPredicate(mockData[0], '¬ActionField')).toBeFalsy();

      // Test combined filters
      expect(filterPredicate(mockData[0], 'test¬Project')).toBeTruthy();
      expect(filterPredicate(mockData[0], 'test¬ActionField')).toBeFalsy();

      // Test with null parent name
      const itemWithoutParent = { ...mockData[1], parentName: undefined };

      expect(filterPredicate(itemWithoutParent, 'parent¬')).toBeFalsy();
    }
  }));

  /**
   * Test delete functionality for ActionField
   * Verifies that the correct service method is called for action field deletion
   */
  it('should call correct delete service for an ActionField', fakeAsync(() => {
    const item: GenericData = {
      id: 1,
      name: 'Test ActionField',
      type: GenericDataType.ActionField,
      originalData: { idActionField: 1, name: 'Test ActionField' } as ActionField
    };
    mockActionFieldService.deleteActionField.and.returnValue(of(undefined));
    spyOn(window, 'confirm').and.returnValue(true);

    component.deleteData(item);
    tick();

    expect(mockActionFieldService.deleteActionField).toHaveBeenCalledWith(item.id);
  }));

  /**
   * Test delete functionality for FocusTopic
   * Verifies that the correct service method is called for focus topic deletion
   */
  it('should call correct delete service for a FocusTopic', fakeAsync(() => {
    const item: GenericData = {
      id: 1,
      name: 'Test FocusTopic',
      type: GenericDataType.FocusTopic,
      originalData: { idFocusTopic: 1, name: 'Test FocusTopic' } as FocusTopic
    };
    mockFocusTopicService.deleteFocusTopic.and.returnValue(of(undefined));
    spyOn(window, 'confirm').and.returnValue(true);

    component.deleteData(item);
    tick();

    expect(mockFocusTopicService.deleteFocusTopic).toHaveBeenCalledWith(item.id);
  }));

  /**
   * Test delete functionality for Program
   * Verifies that the correct service method is called for program deletion
   */
  it('should call correct delete service for a Program', fakeAsync(() => {
    const item: GenericData = {
      id: 1,
      name: 'Test Program',
      type: GenericDataType.Program,
      originalData: { idProgram: 1, name: 'Test Program' } as Program
    };
    mockProgramService.deleteProgram.and.returnValue(of(undefined));
    spyOn(window, 'confirm').and.returnValue(true);

    component.deleteData(item);
    tick();

    expect(mockProgramService.deleteProgram).toHaveBeenCalledWith(item.id);
  }));

  /**
   * Test delete functionality for work items (Task, Deferred Topic, Initiative)
   * Verifies that the work item service is called for all work item types
   */
  it('should call workItemService.deleteWorkItem for Task, DeferredTopic, and Initiative', fakeAsync(() => {
    const workItemTypes = [GenericDataType.Task, GenericDataType.DeferredTopic, GenericDataType.Initiative];
    mockWorkItemService.deleteWorkItem.and.returnValue(of(undefined));
    spyOn(window, 'confirm').and.returnValue(true);

    workItemTypes.forEach(type => {
      const item: GenericData = {
        id: 1,
        name: `Test ${type}`,
        type: type,
        originalData: { idWorkItem: 1, name: `Test ${type}` } as WorkItem
      };

      component.deleteData(item);
      tick();

      expect(mockWorkItemService.deleteWorkItem).toHaveBeenCalledWith(item.id);
    });

    expect(mockWorkItemService.deleteWorkItem).toHaveBeenCalledTimes(3);
  }));

  /**
   * Test delete with null item
   * Verifies that deletion is handled gracefully when item is null
   */
  it('should handle null item in deleteData', () => {
    spyOn(console, 'error');
    component.deleteData(null as unknown as GenericData);

    expect(console.error).toHaveBeenCalledWith('No item selected for deletion');
  });

  /**
   * Test delete when user cancels confirmation
   * Verifies that deletion is cancelled when user clicks cancel
   */
  it('should not delete when user cancels confirmation', () => {
    const item: GenericData = {
      id: 1,
      name: 'Test Item',
      type: GenericDataType.Project,
      originalData: {} as Project
    };
    spyOn(window, 'confirm').and.returnValue(false);

    component.deleteData(item);

    expect(mockProjectService.deleteProject).not.toHaveBeenCalled();
  });

  /**
   * Test delete with unknown type
   * Verifies that an error is logged for unknown types
   */
  it('should log error for unknown delete type', () => {
    const item: GenericData = {
      id: 1,
      name: 'Test Unknown',
      type: 'UnknownType' as GenericDataType,
      originalData: {} as unknown as ManagedEntity
    };
    spyOn(window, 'confirm').and.returnValue(true);
    spyOn(console, 'error');

    component.deleteData(item);

    expect(console.error).toHaveBeenCalledWith('Delete not implemented for type: UnknownType');
  });

  /**
   * Test error handling during deletion for each entity type
   * Verifies that errors are properly handled when deletion fails
   */
  it('should handle deletion errors for all entity types', fakeAsync(() => {
    spyOn(window, 'confirm').and.returnValue(true);

    // Test ActionField deletion error
    const actionFieldItem: GenericData = {
      id: 1,
      name: 'Test ActionField',
      type: GenericDataType.ActionField,
      originalData: {} as ActionField
    };
    mockActionFieldService.deleteActionField.and.returnValue(throwError(() => new Error('Delete failed')));
    component.deleteData(actionFieldItem);
    tick();

    expect(component.appState).toBe(AppState.Error);
    expect(component.errorMessage).toBe('Error deleting action field');

    // Test FocusTopic deletion error
    const focusTopicItem: GenericData = {
      id: 1,
      name: 'Test FocusTopic',
      type: GenericDataType.FocusTopic,
      originalData: {} as FocusTopic
    };
    mockFocusTopicService.deleteFocusTopic.and.returnValue(throwError(() => new Error('Delete failed')));
    component.deleteData(focusTopicItem);
    tick();

    expect(component.errorMessage).toBe('Error deleting focus topic');

    // Test Program deletion error
    const programItem: GenericData = {
      id: 1,
      name: 'Test Program',
      type: GenericDataType.Program,
      originalData: {} as Program
    };
    mockProgramService.deleteProgram.and.returnValue(throwError(() => new Error('Delete failed')));
    component.deleteData(programItem);
    tick();

    expect(component.errorMessage).toBe('Error deleting program');

    // Test WorkItem deletion error
    const workItem: GenericData = {
      id: 1,
      name: 'Test Task',
      type: GenericDataType.Task,
      originalData: {} as WorkItem
    };
    mockWorkItemService.deleteWorkItem.and.returnValue(throwError(() => new Error('Delete failed')));
    component.deleteData(workItem);
    tick();

    expect(component.errorMessage).toBe('Error deleting work item');
  }));

  /**
   * Test update functionality for all entity types
   * Verifies correct routing when updating different entity types
   */
  it('should navigate to correct update routes for all entity types', () => {
    const testCases = [
      { type: GenericDataType.ActionField, expectedRoute: ['manage-data/action-field/update/', 1] },
      { type: GenericDataType.FocusTopic, expectedRoute: ['manage-data/focus-topic/update/', 1] },
      { type: GenericDataType.Task, expectedRoute: ['manage-data/task/update/', 1] },
      { type: GenericDataType.DeferredTopic, expectedRoute: ['manage-data/deferred-topic/update/', 1] },
      { type: GenericDataType.Initiative, expectedRoute: ['manage-data/initiative/update/', 1] },
      { type: GenericDataType.Project, expectedRoute: ['manage-data/project/update/', 1] }
    ];

    testCases.forEach(testCase => {
      const item: GenericData = {
        id: 1,
        name: `Test ${testCase.type}`,
        type: testCase.type,
        originalData: {} as unknown as ManagedEntity
      };
      component.updateData(item);

      expect(mockRouter.navigate).toHaveBeenCalledWith(testCase.expectedRoute);
    });
  });

  /**
   * Test update with null item
   * Verifies that update is handled gracefully when item is null
   */
  it('should handle null item in updateData', () => {
    spyOn(console, 'error');
    component.updateData(null as unknown as GenericData);

    expect(console.error).toHaveBeenCalledWith('No item selected for update');
  });

  /**
   * Test update with unknown type
   * Verifies that an error is logged for unknown types
   */
  it('should log error for unknown update type', () => {
    const item: GenericData = {
      id: 1,
      name: 'Test Unknown',
      type: 'UnknownType' as GenericDataType,
      originalData: {} as unknown as ManagedEntity
    };
    spyOn(console, 'error');

    component.updateData(item);

    expect(console.error).toHaveBeenCalledWith('Update not implemented for type: UnknownType');
  });

  /**
   * Test view functionality for all entity types
   * Verifies correct routing when viewing different entity types
   */
  it('should navigate to correct view routes for all entity types', () => {
    const testCases = [
      { type: GenericDataType.ActionField, expectedRoute: ['manage-data/action-field/view/', 1] },
      { type: GenericDataType.FocusTopic, expectedRoute: ['manage-data/focus-topic/view/', 1] },
      { type: GenericDataType.Program, expectedRoute: ['manage-data/program/view/', 1] },
      { type: GenericDataType.DeferredTopic, expectedRoute: ['manage-data/deferred-topic/view/', 1] },
      { type: GenericDataType.Initiative, expectedRoute: ['manage-data/initiative/view/', 1] },
      { type: GenericDataType.Project, expectedRoute: ['manage-data/project/view/', 1] }
    ];

    testCases.forEach(testCase => {
      const item: GenericData = {
        id: 1,
        name: `Test ${testCase.type}`,
        type: testCase.type,
        originalData: {} as unknown as ManagedEntity
      };
      component.viewData(item);

      expect(mockRouter.navigate).toHaveBeenCalledWith(testCase.expectedRoute);
    });
  });

  /**
   * Test view with unknown type
   * Verifies that an error is logged for unknown types
   */
  it('should log error for unknown view type', () => {
    const item: GenericData = {
      id: 1,
      name: 'Test Unknown',
      type: 'UnknownType' as GenericDataType,
      originalData: {} as unknown as ManagedEntity
    };
    spyOn(console, 'error');

    component.viewData(item);

    expect(console.error).toHaveBeenCalledWith('View not implemented for type: UnknownType');
  });
});
