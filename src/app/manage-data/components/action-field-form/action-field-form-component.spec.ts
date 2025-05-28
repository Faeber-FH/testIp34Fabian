import { ComponentFixture, TestBed, fakeAsync, tick } from '@angular/core/testing';
import { ActionFieldFormComponent } from './action-field-form.component';
import { ReactiveFormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { of, throwError } from 'rxjs';
import { ActionFieldService } from '../../services/action-field.service';
import { AppState } from '../../models/app-state.model';

describe('ActionFieldFormComponent', () => {
  let component: ActionFieldFormComponent;
  let fixture: ComponentFixture<ActionFieldFormComponent>;
  let mockActionFieldService: any;
  let mockRouter: any;
  let mockActivatedRoute: any;

  beforeEach(async () => {
    mockActionFieldService = {
      getActionField: jasmine.createSpy(),
      addActionField: jasmine.createSpy(),
      updateActionField: jasmine.createSpy()
    };

    mockRouter = {
      navigate: jasmine.createSpy()
    };

    mockActivatedRoute = {
      snapshot: {
        paramMap: {
          get: () => null
        },
        url: []
      }
    };

    await TestBed.configureTestingModule({
      imports: [ReactiveFormsModule, ActionFieldFormComponent],
      providers: [
        { provide: ActionFieldService, useValue: mockActionFieldService },
        { provide: Router, useValue: mockRouter },
        { provide: ActivatedRoute, useValue: mockActivatedRoute }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(ActionFieldFormComponent);
    component = fixture.componentInstance;
  });

  it('should create the component', () => {
    expect(component).toBeTruthy();
  });

  it('should initialize form in create mode', () => {
    component.ngOnInit();
    expect(component.appState).toBe(AppState.Ready);
    expect(component.isEditMode).toBeFalse();
    expect(component.actionFieldForm).toBeDefined();
  });

  it('should load action field in edit mode', fakeAsync(() => {
    const mockField = { idActionField: 1, name: 'Test', goal: 'Do something' };
    mockActivatedRoute.snapshot.paramMap.get = () => '1';
    mockActionFieldService.getActionField.and.returnValue(of(mockField));

    component.ngOnInit();
    tick();

    expect(component.isEditMode).toBeTrue();
    expect(mockActionFieldService.getActionField).toHaveBeenCalledWith(1);
    expect(component.actionFieldForm.value.name).toBe('Test');
  }));

  it('should handle error on loadActionField', fakeAsync(() => {
    mockActivatedRoute.snapshot.paramMap.get = () => '1';
    mockActionFieldService.getActionField.and.returnValue(throwError(() => new Error('404')));

    component.ngOnInit();
    tick();

    expect(component.appState).toBe(AppState.Error);
  }));

  it('should submit form and create action field', fakeAsync(() => {
    component.ngOnInit();
    component.actionFieldForm.setValue({ idActionField: null, name: 'Test', goal: 'Goal' });
    mockActionFieldService.addActionField.and.returnValue(of({}));

    component.onSubmit();
    tick();

    expect(mockActionFieldService.addActionField).toHaveBeenCalled();
    expect(mockRouter.navigate).toHaveBeenCalledWith(['/manage-data']);
  }));

  it('should submit form and update action field in edit mode', fakeAsync(() => {
    component.isEditMode = true;
    component.actionFieldForm = component['fb'].group({
      idActionField: [1],
      name: ['Updated'],
      goal: ['Updated Goal']
    });
    mockActionFieldService.updateActionField.and.returnValue(of({}));

    component.onSubmit();
    tick();

    expect(mockActionFieldService.updateActionField).toHaveBeenCalled();
    expect(mockRouter.navigate).toHaveBeenCalledWith(['/manage-data']);
  }));

  it('should navigate correctly on cancel in edit mode', () => {
    component.isEditMode = true;
    component.onCancel();
    expect(mockRouter.navigate).toHaveBeenCalledWith(['/manage-data']);
  });

  it('should navigate correctly on cancel in create mode', () => {
    component.isEditMode = false;
    component.onCancel();
    expect(mockRouter.navigate).toHaveBeenCalledWith(['/manage-data/add']);
  });

  it('should disable form controls in view mode', fakeAsync(() => {
    const mockField = { idActionField: 1, name: 'View Test', goal: 'View Goal' };
    mockActivatedRoute.snapshot.paramMap.get = () => '1';
    mockActivatedRoute.snapshot.url = [];
    mockActivatedRoute.snapshot.url.toString = () => 'view';
    mockActionFieldService.getActionField.and.returnValue(of(mockField));

    component.ngOnInit();
    tick();

    expect(component.isViewMode).toBeTrue();
    expect(component.actionFieldForm.get('name')?.disabled).toBeTrue();
    expect(component.actionFieldForm.get('goal')?.disabled).toBeTrue();
  }));
});
