import { ComponentFixture, TestBed, fakeAsync, tick } from '@angular/core/testing';
import { ActionFieldFormComponent } from './action-field-form.component';
import { ReactiveFormsModule } from '@angular/forms';
import { ActivatedRoute, convertToParamMap, Router } from '@angular/router';
import { of, throwError } from 'rxjs';
import { ActionFieldService } from '../../services/action-field.service';
import { ActionField } from '../../models/action-field.model';
import { AppState } from '../../models/app-state.model';

describe('ActionFieldFormComponent', () => {
  let component: ActionFieldFormComponent;
  let fixture: ComponentFixture<ActionFieldFormComponent>;
  let mockActionFieldService: jasmine.SpyObj<ActionFieldService>;
  let mockRouter: jasmine.SpyObj<Router>;

  beforeEach(async () => {
    mockActionFieldService = jasmine.createSpyObj('ActionFieldService', ['getActionField', 'updateActionField', 'addActionField']);
    mockRouter = jasmine.createSpyObj('Router', ['navigate']);

    await TestBed.configureTestingModule({
      imports: [ReactiveFormsModule, ActionFieldFormComponent],
      providers: [
        { provide: ActionFieldService, useValue: mockActionFieldService },
        { provide: Router, useValue: mockRouter },
        {
          provide: ActivatedRoute,
          useValue: {
            snapshot: {
              paramMap: convertToParamMap({ id: '1' }),
              url: [{ path: 'edit' }]
            }
          }
        }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(ActionFieldFormComponent);
    component = fixture.componentInstance;
  });

  it('should create the component', () => {
    expect(component).toBeTruthy();
  });

  it('should initialize the form in edit mode and load existing data', fakeAsync(() => {
    const mockData: ActionField = {
      idActionField: 1,
      name: 'Test Name',
      goal: 'Test Goal'
    };
    mockActionFieldService.getActionField.and.returnValue(of(mockData));

    component.ngOnInit();
    tick();

    expect(component.actionFieldForm).toBeDefined();
    expect(component.actionFieldForm.value.name).toBe('Test Name');
    expect(component.isEditMode).toBeTrue();
    expect(component.formTitle).toContain('Update');
  }));

  it('should handle error while loading action field', fakeAsync(() => {
    mockActionFieldService.getActionField.and.returnValue(throwError(() => new Error('Failed')));

    component.ngOnInit();
    tick();

    expect(component.appState).toBe(AppState.Error);
  }));

  it('should submit a valid form and call updateActionField', fakeAsync(() => {
    const mockData: ActionField = {
      idActionField: 1,
      name: 'Updated Name',
      goal: 'Updated Goal'
    };
    mockActionFieldService.getActionField.and.returnValue(of(mockData));
    mockActionFieldService.updateActionField.and.returnValue(of(mockData));

    component.ngOnInit();
    tick();

    component.actionFieldForm.setValue({
      idActionField: 1,
      name: 'Updated Name',
      goal: 'Updated Goal'
    });

    component.onSubmit();
    tick();

    expect(mockActionFieldService.updateActionField).toHaveBeenCalledWith(jasmine.objectContaining({
      name: 'Updated Name',
      goal: 'Updated Goal'
    }));
    expect(mockRouter.navigate).toHaveBeenCalledWith(['/manage-data']);
  }));

  it('should submit a valid form in add mode and call addActionField', fakeAsync(() => {
    // Simulate no ID in route to switch to add mode
    TestBed.overrideProvider(ActivatedRoute, {
      useValue: {
        snapshot: {
          paramMap: convertToParamMap({}),
          url: [{ path: 'add' }]
        }
      }
    });

    fixture = TestBed.createComponent(ActionFieldFormComponent);
    component = fixture.componentInstance;

    mockActionFieldService.addActionField.and.returnValue(of({ idActionField: 2, name: 'New', goal: 'New Goal' }));

    component.ngOnInit();
    tick();

    component.actionFieldForm.setValue({
      idActionField: null,
      name: 'New',
      goal: 'New Goal'
    });

    component.onSubmit();
    tick();

    expect(mockActionFieldService.addActionField).toHaveBeenCalled();
    expect(mockRouter.navigate).toHaveBeenCalledWith(['/manage-data']);
  }));

  it('should disable submit button when form is invalid', () => {
    fixture.detectChanges();

    component.actionFieldForm.controls['name'].setValue('');
    component.actionFieldForm.controls['goal'].setValue('');

    expect(component.actionFieldForm.invalid).toBeTrue();
  });

  it('should navigate on cancel in edit mode', () => {
    component.isEditMode = true;
    component.onCancel();

    expect(mockRouter.navigate).toHaveBeenCalledWith(['/manage-data']);
  });

  it('should navigate on cancel in add mode', () => {
    component.isEditMode = false;
    component.onCancel();

    expect(mockRouter.navigate).toHaveBeenCalledWith(['/manage-data/add']);
  });
});
