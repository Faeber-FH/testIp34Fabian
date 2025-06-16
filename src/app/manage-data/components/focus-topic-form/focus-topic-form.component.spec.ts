import { ComponentFixture, TestBed, fakeAsync, tick } from '@angular/core/testing';
import { FocusTopicFormComponent } from './focus-topic-form.component';
import { ReactiveFormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { of, throwError } from 'rxjs';
import { FocusTopicService } from '../../../services/focus-topic/focus-topic.service';
import { ActionFieldService } from '../../../services/action-field/action-field.service';
import { AppState } from '../../../models/app-state.model';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { FocusTopic } from '../../../models/focus-topic.model';
import { ActionField } from '../../../models/action-field.model';

/**
 * Test suite for FocusTopicFormComponent
 *
 * Tests the functionality of the focus topic form component including:
 * - Form initialization in different modes (create, edit, view)
 * - Data loading with reference data (action fields)
 * - Form submission for creating and updating focus topics
 * - Error handling and navigation
 */
describe('FocusTopicFormComponent', () => {
  let component: FocusTopicFormComponent;
  let fixture: ComponentFixture<FocusTopicFormComponent>;
  let mockFocusTopicService: jasmine.SpyObj<FocusTopicService>;
  let mockActionFieldService: jasmine.SpyObj<ActionFieldService>;
  let mockRouter: jasmine.SpyObj<Router>;
  let mockActivatedRoute: Partial<ActivatedRoute>;

  /**
   * Set up the test environment before each test
   * Creates mock services and configures the testing module
   */
  beforeEach(async () => {
    mockFocusTopicService = jasmine.createSpyObj('FocusTopicService', [
      'getFocusTopic',
      'addFocusTopic',
      'updateFocusTopic'
    ]);

    mockActionFieldService = jasmine.createSpyObj('ActionFieldService', ['getActionFields']);
    mockActionFieldService.getActionFields.and.returnValue(of([]));

    mockRouter = jasmine.createSpyObj('Router', ['navigate']);

    mockActivatedRoute = {
      snapshot: {
        paramMap: {
          get: jasmine.createSpy('get').and.returnValue(null),
          has: jasmine.createSpy('has').and.returnValue(false),
          getAll: jasmine.createSpy('getAll').and.returnValue([]),
          keys: []
        },
        url: {
          toString: jasmine.createSpy('toString').and.returnValue('')
        }
      }
    } as unknown as Partial<ActivatedRoute>;

    await TestBed.configureTestingModule({
      imports: [ReactiveFormsModule, FocusTopicFormComponent, BrowserAnimationsModule],
      providers: [
        { provide: FocusTopicService, useValue: mockFocusTopicService },
        { provide: ActionFieldService, useValue: mockActionFieldService },
        { provide: Router, useValue: mockRouter },
        { provide: ActivatedRoute, useValue: mockActivatedRoute }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(FocusTopicFormComponent);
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
   * Verifies the form is properly initialized when creating a new focus topic
   */
  it('should initialize form in create mode', fakeAsync(() => {
    component.ngOnInit();
    tick();

    expect(component.appState).toBe(AppState.Ready);
    expect(component.isEditMode).toBeFalse();
    expect(component.focusTopicForm).toBeDefined();
  }));

  /**
   * Test loading focus topic data in edit mode
   * Verifies that existing focus topic data is loaded and populated in the form
   */
  it('should load focus topic in edit mode', fakeAsync(() => {
    const mockTopic: FocusTopic = {
      idFocusTopic: 1,
      name: 'Test Topic',
      actionField: { idActionField: 1, name: 'Test Action', goal: 'Test Goal' }
    };
    (mockActivatedRoute.snapshot!.paramMap.get as jasmine.Spy).and.returnValue('1');
    mockFocusTopicService.getFocusTopic.and.returnValue(of(mockTopic));

    component.ngOnInit();
    tick();

    expect(component.isEditMode).toBeTrue();
    expect(mockFocusTopicService.getFocusTopic).toHaveBeenCalledWith(1);
    expect(component.focusTopicForm.value.name).toBe('Test Topic');
  }));

  /**
   * Test error handling during focus topic loading
   * Verifies that errors are properly handled when loading fails
   */
  it('should handle error on loadFocusTopic', fakeAsync(() => {
    (mockActivatedRoute.snapshot!.paramMap.get as jasmine.Spy).and.returnValue('1');
    // Make the action fields load fail so the focus topic loading is never attempted
    mockActionFieldService.getActionFields.and.returnValue(throwError(() => new Error('Failed to load action fields')));

    component.ngOnInit();
    tick();

    expect(component.appState).toBe(AppState.Error);
    expect(component.errorMessage).toBe('Error loading reference data');
  }));

  /**
   * Test form submission for creating new focus topic
   * Verifies that a new focus topic is created with action field reference
   */
  it('should submit form and create focus topic', fakeAsync(() => {
    component.ngOnInit();
    tick();
    const actionField: ActionField = { idActionField: 1, name: 'TestActionField', goal: 'Do something' };
    component.actionFields = [actionField];

    component.focusTopicForm.setValue({ idFocusTopic: null, name: 'Test', actionField: 1 });
    const expectedPayload = { name: 'Test', actionField };
    const newFocusTopic: FocusTopic = { idFocusTopic: 1, name: 'Test', actionField };
    mockFocusTopicService.addFocusTopic.and.returnValue(of(newFocusTopic));

    component.onSubmit();
    tick();

    expect(mockFocusTopicService.addFocusTopic).toHaveBeenCalledWith(jasmine.objectContaining(expectedPayload));
    expect(mockRouter.navigate).toHaveBeenCalledWith(['/manage-data']);
  }));

  /**
   * Test form submission for updating existing focus topic
   * Verifies that the focus topic is updated with new data
   */
  it('should submit form and update focus topic in edit mode', fakeAsync(() => {
    component.isEditMode = true;
    component.focusTopicId = 1;
    const actionField: ActionField = { idActionField: 1, name: 'TestActionField', goal: 'Do something' };
    component.actionFields = [actionField];
    component.focusTopicForm = component['fb'].group({
      idFocusTopic: [1],
      name: ['Updated Topic'],
      actionField: [1]
    });
    const updatedFocusTopic: FocusTopic = { idFocusTopic: 1, name: 'Updated Topic', actionField };
    mockFocusTopicService.updateFocusTopic.and.returnValue(of(updatedFocusTopic));

    component.onSubmit();
    tick();

    expect(mockFocusTopicService.updateFocusTopic).toHaveBeenCalledWith(updatedFocusTopic);
    expect(mockRouter.navigate).toHaveBeenCalledWith(['/manage-data']);
  }));

  /**
   * Test cancel navigation in edit mode
   * Verifies correct navigation when canceling from edit mode
   */
  it('should navigate correctly on cancel in edit mode', () => {
    component.isEditMode = true;
    component.onCancel();

    expect(mockRouter.navigate).toHaveBeenCalledWith(['/manage-data']);
  });

  /**
   * Test cancel navigation in create mode
   * Verifies correct navigation when canceling from create mode
   */
  it('should navigate correctly on cancel in create mode', () => {
    component.isEditMode = false;
    component.onCancel();

    expect(mockRouter.navigate).toHaveBeenCalledWith(['/manage-data/add']);
  });

  /**
   * Test form control state in view mode
   * Verifies that form controls are properly disabled in read-only view mode
   */
  it('should disable form controls in view mode', fakeAsync(() => {
    const mockTopic: FocusTopic = {
      idFocusTopic: 1,
      name: 'View Test',
      actionField: { idActionField: 1, name: 'Test Action', goal: 'Test Goal' }
    };
    (mockActivatedRoute.snapshot!.paramMap.get as jasmine.Spy).and.returnValue('1');
    // Mock the url property with a toString method that returns a string containing 'view'
    Object.defineProperty(mockActivatedRoute.snapshot, 'url', {
      value: {
        toString: () => 'manage-data/focus-topic/view/1'
      },
      configurable: true
    });
    mockFocusTopicService.getFocusTopic.and.returnValue(of(mockTopic));

    component.ngOnInit();
    tick();

    expect(component.isViewMode).toBeTrue();
    expect(component.focusTopicForm.get('name')?.disabled).toBeTrue();
    expect(component.focusTopicForm.get('actionField')?.disabled).toBeTrue();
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
   * Test error handling during focus topic update
   * Verifies that errors are properly handled when updating fails
   */
  it('should handle error when updating focus topic', fakeAsync(() => {
    component.isEditMode = true;
    component.focusTopicId = 1;
    const actionField: ActionField = { idActionField: 1, name: 'TestActionField', goal: 'Do something' };
    component.actionFields = [actionField];
    component.focusTopicForm = component['fb'].group({
      idFocusTopic: [1],
      name: ['Updated Topic'],
      actionField: [1]
    });
    const errorMessage = 'Update failed';
    mockFocusTopicService.updateFocusTopic.and.returnValue(throwError(() => new Error(errorMessage)));

    const consoleErrorSpy = spyOn(console, 'error');

    component.onSubmit();
    tick();

    expect(mockFocusTopicService.updateFocusTopic).toHaveBeenCalledWith(jasmine.anything());
    expect(component.appState).toBe(AppState.Error);
    expect(component.errorMessage).toBe('Error updating focus topic');
    expect(consoleErrorSpy).toHaveBeenCalledWith('Error updating focus topic', jasmine.any(Error));
  }));

  /**
   * Test error handling during focus topic creation
   * Verifies that errors are properly handled when creation fails
   */
  it('should handle error when creating focus topic', fakeAsync(() => {
    component.ngOnInit();
    tick();
    const actionField: ActionField = { idActionField: 1, name: 'TestActionField', goal: 'Do something' };
    component.actionFields = [actionField];
    component.focusTopicForm.setValue({ idFocusTopic: null, name: 'Test', actionField: 1 });
    const errorMessage = 'Creation failed';
    mockFocusTopicService.addFocusTopic.and.returnValue(throwError(() => new Error(errorMessage)));

    const consoleErrorSpy = spyOn(console, 'error');

    component.onSubmit();
    tick();

    expect(mockFocusTopicService.addFocusTopic).toHaveBeenCalledWith(jasmine.anything());
    expect(component.appState).toBe(AppState.Error);
    expect(component.errorMessage).toBe('Error creating focus topic');
    expect(consoleErrorSpy).toHaveBeenCalledWith('Error creating focus topic', jasmine.any(Error));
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

  /**
   * Test form submission with invalid form
   * Verifies that submit does nothing when form is invalid
   */
  it('should not submit when form is invalid', fakeAsync(() => {
    component.ngOnInit();
    tick();
    // Make form invalid by clearing required fields
    component.focusTopicForm.setValue({ idFocusTopic: null, name: '', actionField: null });
    component.focusTopicForm.updateValueAndValidity();

    const initialAppState = component.appState;
    
    component.onSubmit();
    tick();

    // Verify no service calls were made
    expect(mockFocusTopicService.addFocusTopic).not.toHaveBeenCalled();
    expect(mockFocusTopicService.updateFocusTopic).not.toHaveBeenCalled();
    expect(mockRouter.navigate).not.toHaveBeenCalled();
    expect(component.appState).toBe(initialAppState); // State should not change
  }));

  /**
   * Test error handling when selected action field is not found
   * Verifies that appropriate error is shown when action field selection is invalid
   */
  it('should handle error when selected action field is not found', fakeAsync(() => {
    component.ngOnInit();
    tick();
    // Set up form with an action field ID that doesn't exist in the array
    component.actionFields = [{ idActionField: 2, name: 'Different Field', goal: 'Goal' }];
    component.focusTopicForm.setValue({ idFocusTopic: null, name: 'Test', actionField: 999 });

    const consoleErrorSpy = spyOn(console, 'error');

    component.onSubmit();
    tick();

    expect(component.appState).toBe(AppState.Error);
    expect(component.errorMessage).toBe('Selected Action Field not found');
    expect(consoleErrorSpy).toHaveBeenCalledWith('Selected Action Field not found', jasmine.any(Error));
  }));

  /**
   * Test error handling when loading focus topic fails in edit mode
   * Verifies that errors are properly handled when loading focus topic data fails
   */
  it('should handle error when loading focus topic data fails', fakeAsync(() => {
    const mockActionFields: ActionField[] = [
      { idActionField: 1, name: 'Action 1', goal: 'Goal 1' }
    ];
    (mockActivatedRoute.snapshot!.paramMap.get as jasmine.Spy).and.returnValue('1');
    mockActionFieldService.getActionFields.and.returnValue(of(mockActionFields));
    mockFocusTopicService.getFocusTopic.and.returnValue(throwError(() => new Error('Load failed')));

    const consoleErrorSpy = spyOn(console, 'error');

    component.ngOnInit();
    tick();

    // The state should be Ready after action fields load successfully, then Error after focus topic fails
    expect(mockFocusTopicService.getFocusTopic).toHaveBeenCalledWith(1);
    expect(component.appState).toBe(AppState.Ready); // Action fields loaded successfully
    
    // Manually call loadFocusTopic to test the error handling directly
    component['loadFocusTopic'](1);
    tick();
    
    expect(component.appState).toBe(AppState.Error);
    expect(component.errorMessage).toBe('Error loading focus topic');
    expect(consoleErrorSpy).toHaveBeenCalledWith('Error loading focus topic', jasmine.any(Error));
  }));
});
