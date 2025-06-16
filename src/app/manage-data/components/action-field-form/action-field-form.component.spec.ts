import { ComponentFixture, TestBed, fakeAsync, tick } from '@angular/core/testing';
import { ActionFieldFormComponent } from './action-field-form.component';
import { ReactiveFormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { of, throwError } from 'rxjs';
import { ActionFieldService } from '../../../services/action-field/action-field.service';
import { AppState } from '../../../models/app-state.model';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { ActionField } from '../../../models/action-field.model';

/**
 * Test suite for ActionFieldFormComponent
 *
 * Tests the functionality of the action field form component including:
 * - Form initialization in different modes (create, edit, view)
 * - Data loading and error handling
 * - Form submission for creating and updating action fields
 * - Navigation and lifecycle management
 */
describe('ActionFieldFormComponent', () => {
  let component: ActionFieldFormComponent;
  let fixture: ComponentFixture<ActionFieldFormComponent>;
  let mockActionFieldService: jasmine.SpyObj<ActionFieldService>;
  let mockRouter: jasmine.SpyObj<Router>;
  let mockActivatedRoute: Partial<ActivatedRoute>;

  /**
   * Set up the test environment before each test
   * Creates mock services and configures the testing module
   */
  beforeEach(async () => {
    mockActionFieldService = jasmine.createSpyObj('ActionFieldService', [
      'getActionField',
      'addActionField',
      'updateActionField'
    ]);

    mockRouter = jasmine.createSpyObj('Router', ['navigate']);

    mockActivatedRoute = {
      snapshot: {
        paramMap: {
          get: jasmine.createSpy('get').and.returnValue(null),
          has: jasmine.createSpy('has').and.returnValue(false),
          getAll: jasmine.createSpy('getAll').and.returnValue([]),
          keys: []
        },
        url: []
      }
    } as unknown as Partial<ActivatedRoute>;

    await TestBed.configureTestingModule({
      imports: [ReactiveFormsModule, ActionFieldFormComponent, BrowserAnimationsModule],
      providers: [
        { provide: ActionFieldService, useValue: mockActionFieldService },
        { provide: Router, useValue: mockRouter },
        { provide: ActivatedRoute, useValue: mockActivatedRoute }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(ActionFieldFormComponent);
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
   * Verifies the form is properly initialized when creating a new action field
   */
  it('should initialize form in create mode', () => {
    component.ngOnInit();

    expect(component.appState).toBe(AppState.Ready);
    expect(component.isEditMode).toBeFalse();
    expect(component.actionFieldForm).toBeDefined();
  });

  /**
   * Test loading action field data in edit mode
   * Verifies that existing action field data is loaded and populated in the form
   */
  it('should load action field in edit mode', fakeAsync(() => {
    const mockField: ActionField = { idActionField: 1, name: 'Test', goal: 'Do something' };
    (mockActivatedRoute.snapshot!.paramMap.get as jasmine.Spy).and.returnValue('1');
    mockActionFieldService.getActionField.and.returnValue(of(mockField));

    component.ngOnInit();
    tick();

    expect(component.isEditMode).toBeTrue();
    expect(mockActionFieldService.getActionField).toHaveBeenCalledWith(1);
    expect(component.actionFieldForm.value.name).toBe('Test');
  }));

  /**
   * Test error handling during action field loading
   * Verifies that errors are properly handled when loading fails
   */
  it('should handle error on loadActionField', fakeAsync(() => {
    (mockActivatedRoute.snapshot!.paramMap.get as jasmine.Spy).and.returnValue('1');
    mockActionFieldService.getActionField.and.returnValue(throwError(() => new Error('404')));

    component.ngOnInit();
    tick();

    expect(component.appState).toBe(AppState.Error);
  }));

  /**
   * Test form submission for creating new action field
   * Verifies that a new action field is created and navigation occurs
   */
  it('should submit form and create action field', fakeAsync(() => {
    component.ngOnInit();
    component.actionFieldForm.setValue({ idActionField: null, name: 'Test', goal: 'Goal' });
    const newActionField: ActionField = { idActionField: 1, name: 'Test', goal: 'Goal' };
    mockActionFieldService.addActionField.and.returnValue(of(newActionField));

    component.onSubmit();
    tick();

    expect(mockActionFieldService.addActionField).toHaveBeenCalledWith(jasmine.any(Object));
    const actualCall = mockActionFieldService.addActionField.calls.mostRecent().args[0];
    
    expect(actualCall.name).toBe('Test');
    expect(actualCall.goal).toBe('Goal');
    expect(actualCall.idActionField).toBeUndefined();
    expect(mockRouter.navigate).toHaveBeenCalledWith(['/manage-data']);
  }));

  /**
   * Test form submission for updating existing action field
   * Verifies that the action field is updated and navigation occurs
   */
  it('should submit form and update action field in edit mode', fakeAsync(() => {
    component.isEditMode = true;
    component.actionFieldId = 1;
    component.actionFieldForm = component['fb'].group({
      idActionField: [1],
      name: ['Updated'],
      goal: ['Updated Goal']
    });
    const updatedActionField: ActionField = { idActionField: 1, name: 'Updated', goal: 'Updated Goal' };
    mockActionFieldService.updateActionField.and.returnValue(of(updatedActionField));

    component.onSubmit();
    tick();

    expect(mockActionFieldService.updateActionField).toHaveBeenCalledWith(jasmine.anything());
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
    const mockField: ActionField = { idActionField: 1, name: 'View Test', goal: 'View Goal' };
    (mockActivatedRoute.snapshot!.paramMap.get as jasmine.Spy).and.returnValue('1');
    // Mock the url property with a toString method that returns a string containing 'view'
    Object.defineProperty(mockActivatedRoute.snapshot, 'url', {
      value: {
        toString: () => 'manage-data/action-field/view/1'
      },
      configurable: true
    });
    mockActionFieldService.getActionField.and.returnValue(of(mockField));

    component.ngOnInit();
    tick();

    expect(component.isViewMode).toBeTrue();
    expect(component.actionFieldForm.get('name')?.disabled).toBeTrue();
    expect(component.actionFieldForm.get('goal')?.disabled).toBeTrue();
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
   * Test error handling during action field update
   * Verifies that errors are properly handled when updating fails
   */
  it('should handle error when updating action field', fakeAsync(() => {
    component.isEditMode = true;
    component.actionFieldId = 1;
    component.actionFieldForm = component['fb'].group({
      idActionField: [1],
      name: ['Updated'],
      goal: ['Updated Goal']
    });
    const errorMessage = 'Update failed';
    mockActionFieldService.updateActionField.and.returnValue(throwError(() => new Error(errorMessage)));

    const consoleErrorSpy = spyOn(console, 'error');

    component.onSubmit();
    tick();

    expect(mockActionFieldService.updateActionField).toHaveBeenCalledWith(jasmine.anything());
    expect(component.appState).toBe(AppState.Error);
    expect(component.errorMessage).toBe('Error updating action field');
    expect(consoleErrorSpy).toHaveBeenCalledWith('Error updating action field', jasmine.any(Error));
  }));

  /**
   * Test error handling during action field creation
   * Verifies that errors are properly handled when creation fails
   */
  it('should handle error when creating action field', fakeAsync(() => {
    component.ngOnInit();
    component.actionFieldForm.setValue({ idActionField: null, name: 'Test', goal: 'Goal' });
    const errorMessage = 'Creation failed';
    mockActionFieldService.addActionField.and.returnValue(throwError(() => new Error(errorMessage)));

    const consoleErrorSpy = spyOn(console, 'error');

    component.onSubmit();
    tick();

    expect(mockActionFieldService.addActionField).toHaveBeenCalledWith(component.actionFieldForm.value);
    expect(component.appState).toBe(AppState.Error);
    expect(component.errorMessage).toBe('Error creating action field');
    expect(consoleErrorSpy).toHaveBeenCalledWith('Error creating action field', jasmine.any(Error));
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
