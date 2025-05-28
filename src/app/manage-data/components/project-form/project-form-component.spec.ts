import { ComponentFixture, TestBed, fakeAsync, tick } from '@angular/core/testing';
import { ProjectFormComponent } from './project-form.component';
import { ReactiveFormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { of, throwError } from 'rxjs';
import { ProjectService } from '../../services/project.service';
import { StateService } from '../../services/state.service';
import { PhaseService } from '../../services/phase.service';
import { FocusTopicService } from '../../services/focus-topic.service';
import { ProgramService } from '../../services/program.service';
import { ClassEntityService } from '../../services/class-entity.service';
import { ProviderService } from '../../services/provider.service';
import { ProjectTypeService } from '../../services/project-type.service';
import { ColorService } from '../../services/color.service';
import { ScheduleTypeService } from '../../services/schedule-type.service';
import { AppState } from '../../models/app-state.model';

describe('ProjectFormComponent', () => {
  let component: ProjectFormComponent;
  let fixture: ComponentFixture<ProjectFormComponent>;

  let mockProjectService: any;
  let mockStateService: any;
  let mockPhaseService: any;
  let mockFocusTopicService: any;
  let mockProgramService: any;
  let mockClassEntityService: any;
  let mockProviderService: any;
  let mockProjectTypeService: any;
  let mockColorService: any;
  let mockScheduleTypeService: any;
  let mockRouter: any;
  let mockActivatedRoute: any;

  beforeEach(async () => {
    mockProjectService = { getProject: jasmine.createSpy(), addProject: jasmine.createSpy(), updateProject: jasmine.createSpy() };
    mockStateService = { getStates: jasmine.createSpy() };
    mockPhaseService = { getPhases: jasmine.createSpy() };
    mockFocusTopicService = { getFocusTopics: jasmine.createSpy() };
    mockProgramService = { getPrograms: jasmine.createSpy() };
    mockClassEntityService = { getClassEntities: jasmine.createSpy() };
    mockProviderService = { getProviders: jasmine.createSpy() };
    mockProjectTypeService = { getProjectTypes: jasmine.createSpy() };
    mockColorService = { getColors: jasmine.createSpy() };
    mockScheduleTypeService = { getScheduleTypes: jasmine.createSpy() };

    mockRouter = { navigate: jasmine.createSpy() };
    mockActivatedRoute = {
      snapshot: {
        paramMap: { get: () => null },
        url: []
      }
    };

    await TestBed.configureTestingModule({
      imports: [ReactiveFormsModule, ProjectFormComponent],
      providers: [
        { provide: ProjectService, useValue: mockProjectService },
        { provide: StateService, useValue: mockStateService },
        { provide: PhaseService, useValue: mockPhaseService },
        { provide: FocusTopicService, useValue: mockFocusTopicService },
        { provide: ProgramService, useValue: mockProgramService },
        { provide: ClassEntityService, useValue: mockClassEntityService },
        { provide: ProviderService, useValue: mockProviderService },
        { provide: ProjectTypeService, useValue: mockProjectTypeService },
        { provide: ColorService, useValue: mockColorService },
        { provide: ScheduleTypeService, useValue: mockScheduleTypeService },
        { provide: Router, useValue: mockRouter },
        { provide: ActivatedRoute, useValue: mockActivatedRoute }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(ProjectFormComponent);
    component = fixture.componentInstance;
  });

  it('should create the component', () => {
    expect(component).toBeTruthy();
  });

  it('should initialize in create mode and load reference data', fakeAsync(() => {
    mockStateService.getStates.and.returnValue(of([]));
    mockPhaseService.getPhases.and.returnValue(of([]));
    mockFocusTopicService.getFocusTopics.and.returnValue(of([]));
    mockProgramService.getPrograms.and.returnValue(of([]));
    mockClassEntityService.getClassEntities.and.returnValue(of([]));
    mockProviderService.getProviders.and.returnValue(of([]));
    mockProjectTypeService.getProjectTypes.and.returnValue(of([]));
    mockColorService.getColors.and.returnValue(of([]));
    mockScheduleTypeService.getScheduleTypes.and.returnValue(of([]));

    component.ngOnInit();
    tick();

    expect(component.isEditMode).toBeFalse();
    expect(component.appState).toBe(AppState.Ready);
    expect(component.projectForm).toBeDefined();
  }));

  it('should initialize in edit mode and load project data', fakeAsync(() => {
    const mockProject = {
      idProject: 1,
      id: 'PRJ001',
      name: 'Project Test',
      owner: 'Alice',
      startDate: '2023-01-01',
      endDate: '2023-12-31',
      strategic: true,
      effortDay: 10,
      dayCost: 100,
      budget: 1000,
      points: 10,
      progress: 50,
      state: { idState: 1 },
      phase: { idPhase: 1 },
      focusTopic: { idFocusTopic: 1 },
      program: { idProgram: 1 },
      projectClass: { idClass: 1 },
      provider: { idProvider: 1 },
      projectType: { idProjectType: 1 },
      color: { idColor: 1 },
      scheduleType: { idScheduleType: 1 }
    };

    mockActivatedRoute.snapshot.paramMap.get = () => '1';
    mockProjectService.getProject.and.returnValue(of(mockProject));
    mockStateService.getStates.and.returnValue(of([]));
    mockPhaseService.getPhases.and.returnValue(of([]));
    mockFocusTopicService.getFocusTopics.and.returnValue(of([]));
    mockProgramService.getPrograms.and.returnValue(of([]));
    mockClassEntityService.getClassEntities.and.returnValue(of([]));
    mockProviderService.getProviders.and.returnValue(of([]));
    mockProjectTypeService.getProjectTypes.and.returnValue(of([]));
    mockColorService.getColors.and.returnValue(of([]));
    mockScheduleTypeService.getScheduleTypes.and.returnValue(of([]));

    component.ngOnInit();
    tick();

    expect(component.isEditMode).toBeTrue();
    expect(component.projectForm.value.name).toBe('Project Test');
  }));

  it('should handle error when loading project fails', fakeAsync(() => {
    mockActivatedRoute.snapshot.paramMap.get = () => '1';
    mockProjectService.getProject.and.returnValue(throwError(() => new Error('Load failed')));

    component.ngOnInit();
    tick();

    expect(component.appState).toBe(AppState.Error);
  }));

  it('should submit form and create new project', fakeAsync(() => {
    component.isEditMode = false;
    component.projectForm = component['fb'].group({
      idProject: [null],
      created: [null],
      id: ['PRJ123'],
      name: ['New Project'],
      owner: ['Owner'],
      startDate: ['2023-01-01'],
      endDate: ['2023-12-31'],
      strategic: [false],
      effortDay: [10],
      dayCost: [100],
      budget: [1000],
      points: [10],
      progress: [50],
      state: [1],
      phase: [1],
      focusTopic: [1],
      program: [1],
      projectClass: [1],
      provider: [1],
      projectType: [1],
      color: [1],
      scheduleType: [1]
    });

    component.states = [{ idState: 1, name: 'Open' }];
    component.phases = [{ idPhase: 1, name: 'Planning' }];
    component.focusTopics = [{ idFocusTopic: 1, name: 'Test Topic', actionField: { idActionField: 1, name: 'TestActionField', goal: 'Do something' } }];
    component.programs = [{ idProgram: 1, name: 'Prog' }];
    component.classEntities = [{ idClass: 1, name: 'Class' }];
    component.providers = [{ idProvider: 1, name: 'Prov' }];
    component.projectTypes = [{ idProjectType: 1, name: 'PT' }];
    component.colors = [{ idColor: 1, name: 'Red' }];
    component.scheduleTypes = [{ idScheduleType: 1, name: 'ST' }];

    mockProjectService.addProject.and.returnValue(of({}));
    component.onSubmit();
    tick();

    expect(mockProjectService.addProject).toHaveBeenCalled();
    expect(mockRouter.navigate).toHaveBeenCalledWith(['/manage-data']);
  }));

  it('should submit form and update project', fakeAsync(() => {
    component.isEditMode = true;
    component.projectForm = component['fb'].group({
      idProject: [1],
      created: ['2023-01-01'],
      id: ['PRJ456'],
      name: ['Updated Project'],
      owner: ['Owner'],
      startDate: ['2023-01-01'],
      endDate: ['2023-12-31'],
      strategic: [true],
      effortDay: [15],
      dayCost: [150],
      budget: [1500],
      points: [20],
      progress: [70],
      state: [1],
      phase: [1],
      focusTopic: [1],
      program: [1],
      projectClass: [1],
      provider: [1],
      projectType: [1],
      color: [1],
      scheduleType: [1]
    });

    component.states = [{ idState: 1, name: 'Open' }];
    component.phases = [{ idPhase: 1, name: 'Planning' }];
    component.focusTopics = [{ idFocusTopic: 1, name: 'Test Topic', actionField: { idActionField: 1, name: 'TestActionField', goal: 'Do something' } }];
    component.programs = [{ idProgram: 1, name: 'Prog' }];
    component.classEntities = [{ idClass: 1, name: 'Class' }];
    component.providers = [{ idProvider: 1, name: 'Prov' }];
    component.projectTypes = [{ idProjectType: 1, name: 'PT' }];
    component.colors = [{ idColor: 1, name: 'Red' }];
    component.scheduleTypes = [{ idScheduleType: 1, name: 'ST' }];

    mockProjectService.updateProject.and.returnValue(of({}));
    component.onSubmit();
    tick();

    expect(mockProjectService.updateProject).toHaveBeenCalled();
    expect(mockRouter.navigate).toHaveBeenCalledWith(['/manage-data']);
  }));

  it('should navigate to manage-data on cancel in edit mode', () => {
    component.isEditMode = true;
    component.onCancel();
    expect(mockRouter.navigate).toHaveBeenCalledWith(['/manage-data']);
  });

  it('should navigate to add page on cancel in create mode', () => {
    component.isEditMode = false;
    component.onCancel();
    expect(mockRouter.navigate).toHaveBeenCalledWith(['/manage-data/add']);
  });
});
