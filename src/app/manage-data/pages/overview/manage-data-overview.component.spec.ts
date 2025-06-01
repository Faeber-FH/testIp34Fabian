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

    expect(mockProjectService.getProjects).toHaveBeenCalled();
    expect(mockActionFieldService.getActionFields).toHaveBeenCalled();
    expect(mockFocusTopicService.getFocusTopics).toHaveBeenCalled();
    expect(mockProgramService.getPrograms).toHaveBeenCalled();
    expect(mockWorkItemService.getWorkItems).toHaveBeenCalled();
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
    const event = { target: { value: 'test search' } } as unknown as Event;
    component.onSearchFilterChange(event);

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
});
