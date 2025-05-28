import { ComponentFixture, TestBed, fakeAsync, tick } from '@angular/core/testing';
import { FocusTopicFormComponent } from './focus-topic-form.component';
import { ReactiveFormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { of, throwError } from 'rxjs';
import { FocusTopicService } from '../../services/focus-topic.service';
import { ActionFieldService } from '../../services/action-field.service';
import { AppState } from '../../models/app-state.model';

describe('FocusTopicFormComponent', () => {
  let component: FocusTopicFormComponent;
  let fixture: ComponentFixture<FocusTopicFormComponent>;
  let mockFocusTopicService: any;
  let mockActionFieldService: any;
  let mockRouter: any;
  let mockActivatedRoute: any;

  beforeEach(async () => {
    mockFocusTopicService = {
      getFocusTopic: jasmine.createSpy(),
      addFocusTopic: jasmine.createSpy(),
      updateFocusTopic: jasmine.createSpy()
    };

    mockActionFieldService = {
      getActionFields: jasmine.createSpy().and.returnValue(of([]))
    };

    mockRouter = {
      navigate: jasmine.createSpy()
    };

    mockActivatedRoute = {
      snapshot: {
        paramMap: {
          get: () => null
        },
        url: {
          toString: () => ''
        }
      }
    };

    await TestBed.configureTestingModule({
      imports: [ReactiveFormsModule, FocusTopicFormComponent],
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

  it('should create the component', () => {
    expect(component).toBeTruthy();
  });

  it('should initialize form in create mode', fakeAsync(() => {
    component.ngOnInit();
    tick();
    expect(component.appState).toBe(AppState.Ready);
    expect(component.isEditMode).toBeFalse();
    expect(component.focusTopicForm).toBeDefined();
  }));

  it('should load focus topic in edit mode', fakeAsync(() => {
    const mockTopic = { idFocusTopic: 1, name: 'Test Topic', actionField: { idActionField: 1 } };
    mockActivatedRoute.snapshot.paramMap.get = () => '1';
    mockFocusTopicService.getFocusTopic.and.returnValue(of(mockTopic));

    component.ngOnInit();
    tick();

    expect(component.isEditMode).toBeTrue();
    expect(mockFocusTopicService.getFocusTopic).toHaveBeenCalledWith(1);
    expect(component.focusTopicForm.value.name).toBe('Test Topic');
  }));

  it('should handle error on loadFocusTopic', fakeAsync(() => {
    mockActivatedRoute.snapshot.paramMap.get = () => '1';
    mockFocusTopicService.getFocusTopic.and.returnValue(throwError(() => new Error('404')));

    component.ngOnInit();
    tick();

    expect(component.appState).toBe(AppState.Error);
  }));

  it('should submit form and create focus topic', fakeAsync(() => {
    component.ngOnInit();
    tick();
    component.actionFields = [{ idActionField: 1, name: 'TestActionField', goal: 'Do something' }];

    component.focusTopicForm.setValue({ idFocusTopic: null, name: 'Test', actionField: 1 });
    mockFocusTopicService.addFocusTopic.and.returnValue(of({}));

    component.onSubmit();
    tick();

    expect(mockFocusTopicService.addFocusTopic).toHaveBeenCalled();
    expect(mockRouter.navigate).toHaveBeenCalledWith(['/manage-data']);
  }));

  it('should submit form and update focus topic in edit mode', fakeAsync(() => {
    component.isEditMode = true;
    component.actionFields = [{ idActionField: 1, name: 'TestActionField', goal: 'Do something' }];
    component.focusTopicForm = component['fb'].group({
      idFocusTopic: [1],
      name: ['Updated Topic'],
      actionField: [1]
    });
    mockFocusTopicService.updateFocusTopic.and.returnValue(of({}));

    component.onSubmit();
    tick();

    expect(mockFocusTopicService.updateFocusTopic).toHaveBeenCalled();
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
    const mockTopic = { idFocusTopic: 1, name: 'View Test', actionField: { idActionField: 1 } };
    mockActivatedRoute.snapshot.paramMap.get = () => '1';
    mockActivatedRoute.snapshot.url.toString = () => 'view';
    mockFocusTopicService.getFocusTopic.and.returnValue(of(mockTopic));

    component.ngOnInit();
    tick();

    expect(component.isViewMode).toBeTrue();
    expect(component.focusTopicForm.get('name')?.disabled).toBeTrue();
    expect(component.focusTopicForm.get('actionField')?.disabled).toBeTrue();
  }));
});
