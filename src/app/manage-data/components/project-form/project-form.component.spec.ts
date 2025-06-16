import { ComponentFixture, TestBed, fakeAsync, tick } from '@angular/core/testing';
import { ProjectFormComponent } from './project-form.component';
import { ReactiveFormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { of, throwError } from 'rxjs';
import { ProjectService } from '../../../services/project/project.service';
import { StateService } from '../../../services/state/state.service';
import { PhaseService } from '../../../services/phase/phase.service';
import { FocusTopicService } from '../../../services/focus-topic/focus-topic.service';
import { ProgramService } from '../../../services/program/program.service';
import { ClassEntityService } from '../../../services/class-entity/class-entity.service';
import { ProviderService } from '../../../services/provider/provider.service';
import { ProjectTypeService } from '../../../services/project-type/project-type.service';
import { ColorService } from '../../../services/color/color.service';
import { ScheduleTypeService } from '../../../services/schedule-type/schedule-type.service';
import { AppState } from '../../../models/app-state.model';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { Project } from '../../../models/project.model';
import { State } from '../../../models/state.model';
import { Phase } from '../../../models/phase.model';
import { FocusTopic } from '../../../models/focus-topic.model';

/**
 * Test suite for ProjectFormComponent
 *
 * Tests the functionality of the project form component including:
 * - Form initialization in different modes (create, edit, view)
 * - Reference data loading (states, phases, etc.)
 * - Form submission for creating and updating projects
 * - Error handling and navigation
 * - Form validation and data transformation
 */
describe('ProjectFormComponent', () => {
  let component: ProjectFormComponent;
  let fixture: ComponentFixture<ProjectFormComponent>;

  let mockProjectService: jasmine.SpyObj<ProjectService>;
  let mockStateService: jasmine.SpyObj<StateService>;
  let mockPhaseService: jasmine.SpyObj<PhaseService>;
  let mockFocusTopicService: jasmine.SpyObj<FocusTopicService>;
  let mockProgramService: jasmine.SpyObj<ProgramService>;
  let mockClassEntityService: jasmine.SpyObj<ClassEntityService>;
  let mockProviderService: jasmine.SpyObj<ProviderService>;
  let mockProjectTypeService: jasmine.SpyObj<ProjectTypeService>;
  let mockColorService: jasmine.SpyObj<ColorService>;
  let mockScheduleTypeService: jasmine.SpyObj<ScheduleTypeService>;
  let mockRouter: jasmine.SpyObj<Router>;
  let mockActivatedRoute: Partial<ActivatedRoute>;

  /**
   * Set up the test environment before each test
   * Creates mock services and configures the testing module
   */
  beforeEach(async () => {
    mockProjectService = jasmine.createSpyObj('ProjectService', ['getProject', 'addProject', 'updateProject']);
    mockStateService = jasmine.createSpyObj('StateService', ['getStates']);
    mockPhaseService = jasmine.createSpyObj('PhaseService', ['getPhases']);
    mockFocusTopicService = jasmine.createSpyObj('FocusTopicService', ['getFocusTopics']);
    mockProgramService = jasmine.createSpyObj('ProgramService', ['getPrograms']);
    mockClassEntityService = jasmine.createSpyObj('ClassEntityService', ['getClassEntities']);
    mockProviderService = jasmine.createSpyObj('ProviderService', ['getProviders']);
    mockProjectTypeService = jasmine.createSpyObj('ProjectTypeService', ['getProjectTypes']);
    mockColorService = jasmine.createSpyObj('ColorService', ['getColors']);
    mockScheduleTypeService = jasmine.createSpyObj('ScheduleTypeService', ['getScheduleTypes']);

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
      imports: [ReactiveFormsModule, ProjectFormComponent, BrowserAnimationsModule],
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

  /**
   * Test loading project data in edit mode
   * Verifies that existing project data is loaded and form is populated
   */
  it('should initialize in edit mode and load project data', fakeAsync(() => {
    const mockProject: Project = {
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
      scheduleType: { idScheduleType: 1 },
      created: '2023-01-01'
    } as Project;

    (mockActivatedRoute.snapshot!.paramMap.get as jasmine.Spy).and.returnValue('1');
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

  /**
   * Test error handling during project loading
   * Verifies that errors are properly handled when loading fails
   */
  it('should handle error when loading project fails', fakeAsync(() => {
    (mockActivatedRoute.snapshot!.paramMap.get as jasmine.Spy).and.returnValue('1');
    mockProjectService.getProject.and.returnValue(throwError(() => new Error('Load failed')));

    component.ngOnInit();
    tick();

    expect(component.appState).toBe(AppState.Error);
  }));

  /**
   * Test form submission for creating new project
   * Verifies that a new project is created with all reference data
   */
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

    const newProject: Project = { idProject: 1, name: 'New Project', created: '2023-01-01' } as Project;
    mockProjectService.addProject.and.returnValue(of(newProject));
    component.onSubmit();
    tick();

    expect(mockProjectService.addProject).toHaveBeenCalledWith(jasmine.objectContaining({
      id: 'PRJ123',
      name: 'New Project',
      owner: 'Owner',
      startDate: jasmine.any(String),
      endDate: jasmine.any(String),
      strategic: false,
      effortDay: 10,
      dayCost: 100,
      budget: 1000,
      points: 10,
      progress: 50,
      state: component.states[0],
      phase: component.phases[0],
      focusTopic: component.focusTopics[0],
      program: component.programs[0],
      projectClass: component.classEntities[0],
      provider: component.providers[0],
      projectType: component.projectTypes[0],
      color: component.colors[0],
      scheduleType: component.scheduleTypes[0]
    }));

    expect(mockRouter.navigate).toHaveBeenCalledWith(['/manage-data']);
  }));

  /**
   * Test form submission for updating existing project
   * Verifies that the project is updated with new data
   */
  it('should submit form and update project', fakeAsync(() => {
    component.isEditMode = true;
    component.projectId = 1;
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

    const updatedProject: Project = { idProject: 1, name: 'Updated Project', created: '2023-01-01' } as Project;
    mockProjectService.updateProject.and.returnValue(of(updatedProject));
    component.onSubmit();
    tick();

    expect(mockProjectService.updateProject).toHaveBeenCalledWith(jasmine.objectContaining({
      idProject: 1,
      created: '2023-01-01',
      id: 'PRJ456',
      name: 'Updated Project',
      owner: 'Owner',
      startDate: jasmine.any(String),
      endDate: jasmine.any(String),
      strategic: true,
      effortDay: 15,
      dayCost: 150,
      budget: 1500,
      points: 20,
      progress: 70,
      state: component.states[0],
      phase: component.phases[0],
      focusTopic: component.focusTopics[0],
      program: component.programs[0],
      projectClass: component.classEntities[0],
      provider: component.providers[0],
      projectType: component.projectTypes[0],
      color: component.colors[0],
      scheduleType: component.scheduleTypes[0]
    }));

    expect(mockRouter.navigate).toHaveBeenCalledWith(['/manage-data']);
  }));

  /**
   * Test cancel navigation in edit mode
   * Verifies correct navigation when canceling from edit mode
   */
  it('should navigate to manage-data on cancel in edit mode', () => {
    component.isEditMode = true;
    component.onCancel();

    expect(mockRouter.navigate).toHaveBeenCalledWith(['/manage-data']);
  });

  /**
   * Test cancel navigation in create mode
   * Verifies correct navigation when canceling from create mode
   */
  it('should navigate to add page on cancel in create mode', () => {
    component.isEditMode = false;
    component.onCancel();

    expect(mockRouter.navigate).toHaveBeenCalledWith(['/manage-data/add']);
  });

  /**
   * Test form control state in view mode
   * Verifies that form controls are properly disabled in read-only view mode
   */
  it('should disable form controls in view mode', fakeAsync(() => {
    const mockProject: Project = {
      idProject: 1,
      id: 'PRJ001',
      name: 'View Project',
      owner: 'Alice',
      startDate: '2023-01-01',
      endDate: '2023-12-31',
      strategic: true,
      effortDay: 10,
      dayCost: 100,
      budget: 1000,
      points: 10,
      progress: 50,
      state: { idState: 1 } as State,
      phase: { idPhase: 1 } as Phase,
      focusTopic: { idFocusTopic: 1 } as FocusTopic,
      created: '2023-01-01'
    } as Project;

    (mockActivatedRoute.snapshot!.paramMap.get as jasmine.Spy).and.returnValue('1');
    // Mock the url property with a toString method that returns a string containing 'view'
    Object.defineProperty(mockActivatedRoute.snapshot, 'url', {
      value: {
        toString: () => 'manage-data/project/view/1'
      },
      configurable: true
    });
    mockProjectService.getProject.and.returnValue(of(mockProject));

    // Mock reference data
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

    expect(component.isViewMode).toBeTrue();
    expect(component.projectForm.get('name')?.disabled).toBeTrue();
    expect(component.projectForm.get('owner')?.disabled).toBeTrue();
    expect(component.projectForm.get('startDate')?.disabled).toBeTrue();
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
   * Test error handling when loading reference data fails
   * Verifies that errors in loading reference data are properly handled
   */
  it('should handle error when loading reference data fails', fakeAsync(() => {
    mockStateService.getStates.and.returnValue(throwError(() => new Error('Failed to load states')));
    mockPhaseService.getPhases.and.returnValue(of([]));
    mockFocusTopicService.getFocusTopics.and.returnValue(of([]));
    mockProgramService.getPrograms.and.returnValue(of([]));
    mockClassEntityService.getClassEntities.and.returnValue(of([]));
    mockProviderService.getProviders.and.returnValue(of([]));
    mockProjectTypeService.getProjectTypes.and.returnValue(of([]));
    mockColorService.getColors.and.returnValue(of([]));
    mockScheduleTypeService.getScheduleTypes.and.returnValue(of([]));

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
    // Initialize component first to have access to form builder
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

    // Make form invalid by clearing required fields
    component.projectForm.patchValue({
      id: '',
      name: '',
      owner: '',
      startDate: null,
      endDate: null,
      state: null,
      phase: null,
      focusTopic: null
    });
    component.projectForm.updateValueAndValidity();

    const initialAppState = component.appState;

    component.onSubmit();
    tick();

    // Verify no service calls were made
    expect(mockProjectService.addProject).not.toHaveBeenCalled();
    expect(mockProjectService.updateProject).not.toHaveBeenCalled();
    expect(mockRouter.navigate).not.toHaveBeenCalled();
    expect(component.appState).toBe(initialAppState); // State should not change
  }));

  /**
   * Test reference data not found scenarios
   * Verifies that null fallbacks work when entity lookups fail
   */
  it('should handle missing reference data with null fallbacks', fakeAsync(() => {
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
      state: [999], // Non-existent ID
      phase: [999], // Non-existent ID
      focusTopic: [999], // Non-existent ID
      program: [999], // Non-existent ID
      projectClass: [999], // Non-existent ID
      provider: [999], // Non-existent ID
      projectType: [999], // Non-existent ID
      color: [999], // Non-existent ID
      scheduleType: [999] // Non-existent ID
    });

    // Empty arrays so all lookups will fail
    component.states = [];
    component.phases = [];
    component.focusTopics = [];
    component.programs = [];
    component.classEntities = [];
    component.providers = [];
    component.projectTypes = [];
    component.colors = [];
    component.scheduleTypes = [];

    const newProject: Project = { idProject: 1, name: 'New Project', created: '2023-01-01' } as Project;
    mockProjectService.addProject.and.returnValue(of(newProject));

    component.onSubmit();
    tick();

    // Verify that the service was called with null values for missing references
    expect(mockProjectService.addProject).toHaveBeenCalledWith(jasmine.anything());
    const callArgs = mockProjectService.addProject.calls.mostRecent().args[0];

    expect(callArgs.state).toBeNull();
    expect(callArgs.phase).toBeNull();
    expect(callArgs.focusTopic).toBeNull();
    // Optional fields are deleted when null, so they won't exist
    expect(callArgs.program).toBeUndefined();
    expect(callArgs.projectClass).toBeUndefined();
    expect(callArgs.provider).toBeUndefined();
    expect(callArgs.projectType).toBeUndefined();
    expect(callArgs.color).toBeUndefined();
    expect(callArgs.scheduleType).toBeUndefined();
  }));

  /**
   * Test error handling during project update
   * Verifies that errors are properly handled when updating fails
   */
  it('should handle error when updating project', fakeAsync(() => {
    component.isEditMode = true;
    component.projectId = 1;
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
      program: [null],
      projectClass: [null],
      provider: [null],
      projectType: [null],
      color: [null],
      scheduleType: [null]
    });

    component.states = [{ idState: 1, name: 'Open' }];
    component.phases = [{ idPhase: 1, name: 'Planning' }];
    component.focusTopics = [{ idFocusTopic: 1, name: 'Test Topic', actionField: { idActionField: 1, name: 'TestActionField', goal: 'Do something' } }];
    component.programs = [];
    component.classEntities = [];
    component.providers = [];
    component.projectTypes = [];
    component.colors = [];
    component.scheduleTypes = [];

    const errorMessage = 'Update failed';
    mockProjectService.updateProject.and.returnValue(throwError(() => new Error(errorMessage)));

    const consoleErrorSpy = spyOn(console, 'error');

    component.onSubmit();
    tick();

    expect(mockProjectService.updateProject).toHaveBeenCalledWith(jasmine.anything());
    expect(component.appState).toBe(AppState.Error);
    expect(component.errorMessage).toBe('Error updating project');
    expect(consoleErrorSpy).toHaveBeenCalledWith('Error updating project', jasmine.any(Error));
  }));

  /**
   * Test error handling during project creation
   * Verifies that errors are properly handled when creation fails
   */
  it('should handle error when creating project', fakeAsync(() => {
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
      program: [null],
      projectClass: [null],
      provider: [null],
      projectType: [null],
      color: [null],
      scheduleType: [null]
    });

    component.states = [{ idState: 1, name: 'Open' }];
    component.phases = [{ idPhase: 1, name: 'Planning' }];
    component.focusTopics = [{ idFocusTopic: 1, name: 'Test Topic', actionField: { idActionField: 1, name: 'TestActionField', goal: 'Do something' } }];
    component.programs = [];
    component.classEntities = [];
    component.providers = [];
    component.projectTypes = [];
    component.colors = [];
    component.scheduleTypes = [];

    const errorMessage = 'Creation failed';
    mockProjectService.addProject.and.returnValue(throwError(() => new Error(errorMessage)));

    const consoleErrorSpy = spyOn(console, 'error');

    component.onSubmit();
    tick();

    expect(mockProjectService.addProject).toHaveBeenCalledWith(jasmine.anything());
    expect(component.appState).toBe(AppState.Error);
    expect(component.errorMessage).toBe('Error creating project');
    expect(consoleErrorSpy).toHaveBeenCalledWith('Error creating project', jasmine.any(Error));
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
