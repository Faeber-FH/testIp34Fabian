import { ComponentFixture, TestBed, fakeAsync, tick } from '@angular/core/testing';
import { WorkItemFormComponent } from './work-item-form.component';
import { ReactiveFormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { of, throwError } from 'rxjs';
import { WorkItemService } from '../../services/work-item.service';
import { FocusTopicService } from '../../services/focus-topic.service';
import { StateService } from '../../services/state.service';
import { AppState } from '../../models/app-state.model';

describe('WorkItemFormComponent', () => {
  let component: WorkItemFormComponent;
  let fixture: ComponentFixture<WorkItemFormComponent>;
  let mockWorkItemService: any;
  let mockFocusTopicService: any;
  let mockStateService: any;
  let mockRouter: any;
  let mockActivatedRoute: any;

  beforeEach(async () => {
    mockWorkItemService = {
      getWorkItem: jasmine.createSpy(),
      addWorkItem: jasmine.createSpy(),
      updateWorkItem: jasmine.createSpy()
    };

    mockFocusTopicService = {
      getFocusTopics: jasmine.createSpy()
    };

    mockStateService = {
      getStates: jasmine.createSpy()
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
      imports: [ReactiveFormsModule, WorkItemFormComponent],
      providers: [
        { provide: WorkItemService, useValue: mockWorkItemService },
        { provide: FocusTopicService, useValue: mockFocusTopicService },
        { provide: StateService, useValue: mockStateService },
        { provide: Router, useValue: mockRouter },
        { provide: ActivatedRoute, useValue: mockActivatedRoute }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(WorkItemFormComponent);
    component = fixture.componentInstance;
  });

  it('should create the component', () => {
    expect(component).toBeTruthy();
  });

  it('should initialize form in create mode and load reference data', fakeAsync(() => {
    mockFocusTopicService.getFocusTopics.and.returnValue(of([{ idFocusTopic: 1, name: 'Topic A' }]));
    mockStateService.getStates.and.returnValue(of([{ idState: 1, name: 'To Do' }]));

    component.ngOnInit();
    tick();

    expect(component.isEditMode).toBeFalse();
    expect(component.appState).toBe(AppState.Ready);
    expect(component.focusTopics.length).toBe(1);
    expect(component.states.length).toBe(1);
    expect(component.workItemForm).toBeDefined();
  }));

  it('should initialize in edit mode and load work item', fakeAsync(() => {
    const mockWorkItem = {
      idWorkItem: 1,
      name: 'Item A',
      identifier: 'W001',
      description: 'Test Description',
      owner: 'Owner X',
      progress: 50,
      points: 5,
      focusTopic: { idFocusTopic: 1 },
      state: { idState: 2 }
    };

    mockActivatedRoute.snapshot.paramMap.get = () => '1';
    mockWorkItemService.getWorkItem.and.returnValue(of(mockWorkItem));
    mockFocusTopicService.getFocusTopics.and.returnValue(of([{ idFocusTopic: 1, name: 'Topic A' }]));
    mockStateService.getStates.and.returnValue(of([{ idState: 2, name: 'In Progress' }]));

    component.ngOnInit();
    tick();

    expect(component.isEditMode).toBeTrue();
    expect(component.workItemForm.value.name).toBe('Item A');
    expect(component.workItemForm.value.identifier).toBe('W001');
  }));

  it('should handle error on loading work item', fakeAsync(() => {
    mockActivatedRoute.snapshot.paramMap.get = () => '1';
    mockWorkItemService.getWorkItem.and.returnValue(throwError(() => new Error('Load failed')));

    component.ngOnInit();
    tick();

    expect(component.appState).toBe(AppState.Error);
  }));

  it('should submit form and create work item', fakeAsync(() => {
    component.focusTopics = [{ idFocusTopic: 1, name: 'Test Topic', actionField: { idActionField: 1, name: 'TestActionField', goal: 'Do something' }}];
    component.states = [{ idState: 1, name: 'To Do' }];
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
      focusTopic: 1
    });

    mockWorkItemService.addWorkItem.and.returnValue(of({}));
    component.onSubmit();
    tick();

    expect(mockWorkItemService.addWorkItem).toHaveBeenCalled();
    expect(mockRouter.navigate).toHaveBeenCalledWith(['/manage-data']);
  }));

  it('should submit form and update work item in edit mode', fakeAsync(() => {
    component.isEditMode = true;
    component.focusTopics = [{ idFocusTopic: 1, name: 'Test Topic', actionField: { idActionField: 1, name: 'TestActionField', goal: 'Do something' }}];
    component.states = [{ idState: 1, name: 'To Do' }];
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
    });

    mockWorkItemService.updateWorkItem.and.returnValue(of({}));
    component.onSubmit();
    tick();

    expect(mockWorkItemService.updateWorkItem).toHaveBeenCalled();
    expect(mockRouter.navigate).toHaveBeenCalledWith(['/manage-data']);
  }));

  it('should navigate on cancel in edit mode', () => {
    component.isEditMode = true;
    component.onCancel();
    expect(mockRouter.navigate).toHaveBeenCalledWith(['/manage-data']);
  });

  it('should navigate on cancel in create mode', () => {
    component.isEditMode = false;
    component.onCancel();
    expect(mockRouter.navigate).toHaveBeenCalledWith(['/manage-data/add']);
  });

  it('should disable fields in view mode', fakeAsync(() => {
    const mockWorkItem = {
      idWorkItem: 1,
      name: 'ReadOnly',
      identifier: 'READ',
      description: 'Readonly',
      owner: 'None',
      progress: 0,
      points: 0,
      focusTopic: { idFocusTopic: 1 },
      state: { idState: 1 }
    };

    mockActivatedRoute.snapshot.paramMap.get = () => '1';
    mockActivatedRoute.snapshot.url = [];
    mockActivatedRoute.snapshot.url.toString = () => 'view';
    mockWorkItemService.getWorkItem.and.returnValue(of(mockWorkItem));
    mockFocusTopicService.getFocusTopics.and.returnValue(of([{ idFocusTopic: 1, name: 'T1' }]));
    mockStateService.getStates.and.returnValue(of([{ idState: 1, name: 'State A' }]));

    component.ngOnInit();
    tick();

    expect(component.isViewMode).toBeTrue();
    expect(component.workItemForm.get('name')?.disabled).toBeTrue();
    expect(component.workItemForm.get('state')?.disabled).toBeTrue();
  }));
});
