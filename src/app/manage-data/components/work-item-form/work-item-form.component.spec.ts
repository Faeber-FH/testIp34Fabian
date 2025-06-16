import { ComponentFixture, TestBed, fakeAsync, tick } from '@angular/core/testing';
import { WorkItemFormComponent } from './work-item-form.component';
import { ReactiveFormsModule } from '@angular/forms';
import { ActivatedRoute, Router, convertToParamMap, UrlSegment, ParamMap } from '@angular/router';
import { of, throwError } from 'rxjs';
import { WorkItemService } from '../../../services/work-item/work-item.service';
import { FocusTopicService } from '../../../services/focus-topic/focus-topic.service';
import { StateService } from '../../../services/state/state.service';
import { CategoryService } from '../../../services/category/category.service';
import { AppState } from '../../../models/app-state.model';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { WorkItem } from '../../../models/work-item.model';
import { FocusTopic } from '../../../models/focus-topic.model';
import { State } from '../../../models/state.model';
import { Category } from '../../../models/category.model';

/**
 * Test suite for WorkItemFormComponent
 *
 * Tests the functionality of the work item form component including:
 * - Form initialization in different modes (create, edit, view)
 * - Reference data loading (focus topics, states, categories)
 * - Form submission for creating and updating work items
 * - Work item type determination from URL
 * - Error handling and navigation
 */
describe('WorkItemFormComponent', () => {
  let component: WorkItemFormComponent;
  let fixture: ComponentFixture<WorkItemFormComponent>;
  let mockWorkItemService: jasmine.SpyObj<WorkItemService>;
  let mockFocusTopicService: jasmine.SpyObj<FocusTopicService>;
  let mockStateService: jasmine.SpyObj<StateService>;
  let mockCategoryService: jasmine.SpyObj<CategoryService>;
  let mockRouter: jasmine.SpyObj<Router>;
  let mockActivatedRoute: Partial<ActivatedRoute>;

  /**
   * Set up the test environment before each test
   * Creates mock services and configures the testing module
   */
  beforeEach(async () => {
    mockWorkItemService = jasmine.createSpyObj('WorkItemService', [
      'getWorkItem',
      'addWorkItem',
      'updateWorkItem'
    ]);

    mockFocusTopicService = jasmine.createSpyObj('FocusTopicService', ['getFocusTopics']);
    mockStateService = jasmine.createSpyObj('StateService', ['getStates']);
    mockCategoryService = jasmine.createSpyObj('CategoryService', ['getCategories']);

    mockRouter = jasmine.createSpyObj('Router', ['navigate']);
    Object.defineProperty(mockRouter, 'url', { value: '/manage-data/task/add' });

    mockActivatedRoute = {
      snapshot: {
        paramMap: {
          get: jasmine.createSpy('get').and.returnValue(null),
          has: jasmine.createSpy('has').and.returnValue(false),
          getAll: jasmine.createSpy('getAll').and.returnValue([]),
          keys: []
        } as ParamMap,
        url: [] as UrlSegment[]
      }
    } as Partial<ActivatedRoute>;

    await TestBed.configureTestingModule({
      imports: [ReactiveFormsModule, WorkItemFormComponent, BrowserAnimationsModule],
      providers: [
        { provide: WorkItemService, useValue: mockWorkItemService },
        { provide: FocusTopicService, useValue: mockFocusTopicService },
        { provide: StateService, useValue: mockStateService },
        { provide: CategoryService, useValue: mockCategoryService },
        { provide: Router, useValue: mockRouter },
        { provide: ActivatedRoute, useValue: mockActivatedRoute }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(WorkItemFormComponent);
    component = fixture.componentInstance;
  });

  /**
   * Test component creation
   * Verifies that the component can be instantiated successfully
   */
  it('should create the component', () => {
    expect(component).toBeTruthy();
  });

  /**
   * Test form initialization in create mode
   * Verifies the form is properly initialized and reference data is loaded
   */
  it('should initialize form in create mode and load reference data', fakeAsync(() => {
    mockFocusTopicService.getFocusTopics.and.returnValue(of([{ idFocusTopic: 1, name: 'Topic A' } as FocusTopic]));
    mockStateService.getStates.and.returnValue(of([{ idState: 1, name: 'To Do' } as State]));
    mockCategoryService.getCategories.and.returnValue(of([{ idCategory: 1, name: 'Task' } as Category]));

    component.ngOnInit();
    tick();

    expect(component.isEditMode).toBeFalse();
    expect(component.appState).toBe(AppState.Ready);
    expect(component.focusTopics.length).toBe(1);
    expect(component.states.length).toBe(1);
    expect(component.categories.length).toBe(1);
    expect(component.workItemForm).toBeDefined();
  }));

  /**
   * Test loading work item data in edit mode
   * Verifies that existing work item data is loaded and form is populated
   */
  it('should initialize in edit mode and load work item', fakeAsync(() => {
    const mockWorkItem: WorkItem = {
      idWorkItem: 1,
      name: 'Item A',
      identifier: 'W001',
      description: 'Test Description',
      owner: 'Owner X',
      progress: 50,
      points: 5,
      focusTopic: { idFocusTopic: 1 } as FocusTopic,
      state: { idState: 2 } as State,
      category: { idCategory: 1 } as Category
    } as WorkItem;

    (mockActivatedRoute.snapshot!.paramMap.get as jasmine.Spy).and.returnValue('1');
    mockWorkItemService.getWorkItem.and.returnValue(of(mockWorkItem));
    mockFocusTopicService.getFocusTopics.and.returnValue(of([{ idFocusTopic: 1, name: 'Topic A' } as FocusTopic]));
    mockStateService.getStates.and.returnValue(of([{ idState: 2, name: 'In Progress' } as State]));
    mockCategoryService.getCategories.and.returnValue(of([{ idCategory: 1, name: 'Task' } as Category]));

    component.ngOnInit();
    tick();

    expect(component.isEditMode).toBeTrue();
    expect(component.workItemForm.value.name).toBe('Item A');
    expect(component.workItemForm.value.identifier).toBe('W001');
  }));

  /**
   * Test error handling during work item loading
   * Verifies that errors are properly handled when loading fails
   */
  it('should handle error on loading work item', fakeAsync(() => {
    (mockActivatedRoute.snapshot!.paramMap.get as jasmine.Spy).and.returnValue('1');
    mockWorkItemService.getWorkItem.and.returnValue(throwError(() => new Error('Load failed')));

    component.ngOnInit();
    tick();

    expect(component.appState).toBe(AppState.Error);
  }));

  /**
   * Test form submission for creating new work item
   * Verifies that a new work item is created with all reference data
   */
  it('should submit form and create work item', fakeAsync(() => {
    component.focusTopics = [{ idFocusTopic: 1, name: 'Test Topic', actionField: { idActionField: 1, name: 'TestActionField', goal: 'Do something' }} as FocusTopic];
    component.states = [{ idState: 1, name: 'To Do' } as State];
    component.categories = [{ idCategory: 1, name: 'Task' } as Category];

    // Mock reference data loading
    mockFocusTopicService.getFocusTopics.and.returnValue(of(component.focusTopics));
    mockStateService.getStates.and.returnValue(of(component.states));
    mockCategoryService.getCategories.and.returnValue(of(component.categories));

    component.ngOnInit();
    tick();

    component.workItemForm.setValue({
      idWorkItem: null,
      name: 'New Item',
      identifier: 'WI123',
      description: 'Desc',
      owner: 'Owner',
      progress: 10,
      points: 2,
      state: 1,
      focusTopic: 1,
      category: 1
    });

    const newWorkItem: WorkItem = { idWorkItem: 1, name: 'New Item' } as WorkItem;
    mockWorkItemService.addWorkItem.and.returnValue(of(newWorkItem));
    component.onSubmit();
    tick();

    expect(mockWorkItemService.addWorkItem).toHaveBeenCalledWith(jasmine.objectContaining({
      identifier: 'WI123',
      name: 'New Item',
      description: 'Desc',
      owner: 'Owner',
      progress: 10,
      points: 2,
      state: component.states[0],
      focusTopic: component.focusTopics[0],
      category: component.categories[0]
    }) as jasmine.Expected<WorkItem>);

    expect(mockRouter.navigate).toHaveBeenCalledWith(['/manage-data']);
  }));

  /**
   * Test form submission for updating existing work item
   * Verifies that the work item is updated with new data
   */
  it('should submit form and update work item in edit mode', fakeAsync(() => {
    component.isEditMode = true;
    component.workItemId = 1;
    component.focusTopics = [{ idFocusTopic: 1, name: 'Test Topic', actionField: { idActionField: 1, name: 'TestActionField', goal: 'Do something' }} as FocusTopic];
    component.states = [{ idState: 1, name: 'To Do' } as State];
    component.categories = [{ idCategory: 1, name: 'Task' } as Category];
    component.workItemForm = component['fb'].group({
      idWorkItem: [1],
      name: ['Updated'],
      identifier: ['WI999'],
      description: ['Updated desc'],
      owner: ['Owner Y'],
      progress: [90],
      points: [20],
      state: [1],
      focusTopic: [1],
      category: [1]
    });

    const updatedWorkItem: WorkItem = { idWorkItem: 1, name: 'Updated' } as WorkItem;
    mockWorkItemService.updateWorkItem.and.returnValue(of(updatedWorkItem));
    component.onSubmit();
    tick();

    expect(mockWorkItemService.updateWorkItem).toHaveBeenCalledWith(jasmine.objectContaining({
      identifier: 'WI999',
      name: 'Updated',
      description: 'Updated desc',
      owner: 'Owner Y',
      progress: 90,
      points: 20,
      state: component.states[0],
      focusTopic: component.focusTopics[0],
      category: component.categories[0],
      idWorkItem: 1
    }) as jasmine.Expected<WorkItem>);

    expect(mockRouter.navigate).toHaveBeenCalledWith(['/manage-data']);
  }));

  /**
   * Test cancel navigation in edit mode
   * Verifies correct navigation when canceling from edit mode
   */
  it('should navigate on cancel in edit mode', () => {
    component.isEditMode = true;
    component.onCancel();

    expect(mockRouter.navigate).toHaveBeenCalledWith(['/manage-data']);
  });

  /**
   * Test cancel navigation in create mode
   * Verifies correct navigation when canceling from create mode
   */
  it('should navigate on cancel in create mode', () => {
    component.isEditMode = false;
    component.onCancel();

    expect(mockRouter.navigate).toHaveBeenCalledWith(['/manage-data/add']);
  });

  /**
   * Test form control state in view mode
   * Verifies that form controls are properly disabled in read-only view mode
   */
  it('should disable fields in view mode', fakeAsync(() => {
    const mockWorkItem: WorkItem = {
      idWorkItem: 1,
      name: 'ReadOnly',
      identifier: 'READ',
      description: 'Readonly',
      owner: 'None',
      progress: 0,
      points: 0,
      focusTopic: { idFocusTopic: 1 } as FocusTopic,
      state: { idState: 1 } as State,
      category: { idCategory: 1 } as Category
    } as WorkItem;

    (mockActivatedRoute.snapshot!.paramMap.get as jasmine.Spy).and.returnValue('1');
    mockActivatedRoute.snapshot!.url = [{ path: 'view', parameters: {}, parameterMap: convertToParamMap({}) } as UrlSegment];
    mockWorkItemService.getWorkItem.and.returnValue(of(mockWorkItem));
    mockFocusTopicService.getFocusTopics.and.returnValue(of([{ idFocusTopic: 1, name: 'T1' } as FocusTopic]));
    mockStateService.getStates.and.returnValue(of([{ idState: 1, name: 'State A' } as State]));
    mockCategoryService.getCategories.and.returnValue(of([{ idCategory: 1, name: 'Task' } as Category]));

    component.ngOnInit();
    tick();

    expect(component.isViewMode).toBeTrue();
    expect(component.workItemForm.get('name')?.disabled).toBeTrue();
    expect(component.workItemForm.get('state')?.disabled).toBeTrue();
  }));

  /**
   * Test component cleanup on destroy
   * Verifies that subscriptions are properly cleaned up to prevent memory leaks
   */
  it('should unsubscribe on destroy', () => {
    const spy = spyOn(component['destroy$'], 'next');
    const completeSpy = spyOn(component['destroy$'], 'complete');

    component.ngOnDestroy();

    expect(spy).toHaveBeenCalledWith();
    expect(completeSpy).toHaveBeenCalledWith();
  });

  /**
   * Test error handling during reference data loading
   * Verifies that errors are properly handled when loading reference data fails
   */
  it('should handle error when loading reference data fails', fakeAsync(() => {
    mockFocusTopicService.getFocusTopics.and.returnValue(throwError(() => new Error('Failed to load focus topics')));
    mockStateService.getStates.and.returnValue(of([]));
    mockCategoryService.getCategories.and.returnValue(of([]));

    const consoleErrorSpy = spyOn(console, 'error');

    component.ngOnInit();
    tick();

    expect(component.appState).toBe(AppState.Error);
    expect(component.errorMessage).toBe('Error loading reference data');
    expect(consoleErrorSpy).toHaveBeenCalledWith('Error loading reference data', jasmine.any(Error));
  }));

  /**
   * Test form submission with invalid form
   * Verifies that submit does nothing when form is invalid
   */
  it('should not submit when form is invalid', fakeAsync(() => {
    mockFocusTopicService.getFocusTopics.and.returnValue(of([]));
    mockStateService.getStates.and.returnValue(of([]));
    mockCategoryService.getCategories.and.returnValue(of([]));

    component.ngOnInit();
    tick();

    // Make form invalid by clearing required fields
    component.workItemForm.patchValue({
      name: '',
      identifier: '',
      owner: '',
      state: null,
      focusTopic: null,
      category: null
    });
    component.workItemForm.updateValueAndValidity();

    const initialAppState = component.appState;

    component.onSubmit();
    tick();

    // Verify no service calls were made
    expect(mockWorkItemService.addWorkItem).not.toHaveBeenCalled();
    expect(mockWorkItemService.updateWorkItem).not.toHaveBeenCalled();
    expect(mockRouter.navigate).not.toHaveBeenCalled();
    expect(component.appState).toBe(initialAppState);
  }));

  /**
   * Test form submission with null work item data
   * Verifies early return when prepared work item data is null
   */
  it('should not submit when prepared work item is null', fakeAsync(() => {
    component.isEditMode = false;
    component.focusTopics = [];
    component.states = [];
    component.categories = [];

    // Create form with references that won't be found
    component.workItemForm = component['fb'].group({
      idWorkItem: [null],
      name: ['Test'],
      identifier: ['TEST'],
      description: ['Test'],
      owner: ['Owner'],
      progress: [0],
      points: [0],
      state: [999], // Non-existent ID
      focusTopic: [999], // Non-existent ID
      category: [999] // Non-existent ID
    });

    const consoleErrorSpy = spyOn(console, 'error');

    component.onSubmit();
    tick();

    expect(component.appState).toBe(AppState.Error);
    expect(component.errorMessage).toBe('Error loading work item preparation');
    expect(consoleErrorSpy).toHaveBeenCalledWith('Error loading work item preparation', jasmine.any(Error));
    expect(mockWorkItemService.addWorkItem).not.toHaveBeenCalled();
  }));

  /**
   * Test error handling during work item creation
   * Verifies that errors are properly handled when creation fails
   */
  it('should handle error when creating work item', fakeAsync(() => {
    component.isEditMode = false;
    component.focusTopics = [{ idFocusTopic: 1, name: 'Test Topic', actionField: { idActionField: 1, name: 'TestActionField', goal: 'Do something' }} as FocusTopic];
    component.states = [{ idState: 1, name: 'To Do' } as State];
    component.categories = [{ idCategory: 1, name: 'Task' } as Category];

    mockFocusTopicService.getFocusTopics.and.returnValue(of(component.focusTopics));
    mockStateService.getStates.and.returnValue(of(component.states));
    mockCategoryService.getCategories.and.returnValue(of(component.categories));

    component.ngOnInit();
    tick();

    component.workItemForm.setValue({
      idWorkItem: null,
      name: 'New Item',
      identifier: 'WI123',
      description: 'Desc',
      owner: 'Owner',
      progress: 10,
      points: 2,
      state: 1,
      focusTopic: 1,
      category: 1
    });

    const errorMessage = 'Creation failed';
    mockWorkItemService.addWorkItem.and.returnValue(throwError(() => new Error(errorMessage)));

    const consoleErrorSpy = spyOn(console, 'error');

    component.onSubmit();
    tick();

    expect(mockWorkItemService.addWorkItem).toHaveBeenCalledWith(jasmine.anything());
    expect(component.appState).toBe(AppState.Error);
    expect(component.errorMessage).toBe('Error loading creating work item');
    expect(consoleErrorSpy).toHaveBeenCalledWith('Error loading creating work item', jasmine.any(Error));
  }));

  /**
   * Test error handling during work item update
   * Verifies that errors are properly handled when updating fails
   */
  it('should handle error when updating work item', fakeAsync(() => {
    component.isEditMode = true;
    component.workItemId = 1;
    component.focusTopics = [{ idFocusTopic: 1, name: 'Test Topic', actionField: { idActionField: 1, name: 'TestActionField', goal: 'Do something' }} as FocusTopic];
    component.states = [{ idState: 1, name: 'To Do' } as State];
    component.categories = [{ idCategory: 1, name: 'Task' } as Category];
    component.workItemForm = component['fb'].group({
      idWorkItem: [1],
      name: ['Updated'],
      identifier: ['WI999'],
      description: ['Updated desc'],
      owner: ['Owner Y'],
      progress: [90],
      points: [20],
      state: [1],
      focusTopic: [1],
      category: [1]
    });

    const errorMessage = 'Update failed';
    mockWorkItemService.updateWorkItem.and.returnValue(throwError(() => new Error(errorMessage)));

    const consoleErrorSpy = spyOn(console, 'error');

    component.onSubmit();
    tick();

    expect(mockWorkItemService.updateWorkItem).toHaveBeenCalledWith(jasmine.anything());
    expect(component.appState).toBe(AppState.Error);
    expect(component.errorMessage).toBe('Error loading updating work item');
    expect(consoleErrorSpy).toHaveBeenCalledWith('Error loading updating work item', jasmine.any(Error));
  }));

  /**
   * Test escape key press handler
   * Verifies that pressing escape key triggers cancel action
   */
  it('should handle escape key press', () => {
    const cancelSpy = spyOn(component, 'onCancel');

    component.onEscapePressed();

    expect(cancelSpy).toHaveBeenCalledWith();
  });
});
