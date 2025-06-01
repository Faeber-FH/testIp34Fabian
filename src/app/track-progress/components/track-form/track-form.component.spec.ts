import { ComponentFixture, TestBed, fakeAsync, tick } from '@angular/core/testing';
import { TrackFormComponent } from './track-form.component';
import { ReactiveFormsModule } from '@angular/forms';
import { ActivatedRoute, Router, ParamMap } from '@angular/router';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';
import { of, throwError } from 'rxjs';
import { ProjectService } from '../../../services/project/project.service';
import { StateService } from '../../../services/state/state.service';
import { PhaseService } from '../../../services/phase/phase.service';
import { AppState } from '../../../models/app-state.model';
import { Project } from '../../../models/project.model';
import { State } from '../../../models/state.model';
import { Phase } from '../../../models/phase.model';

/**
 * Test suite for the TrackFormComponent.
 * Tests the track progress form functionality including loading, editing, and submitting project progress data.
 */
describe('TrackFormComponent', () => {
  let component: TrackFormComponent;
  let fixture: ComponentFixture<TrackFormComponent>;

  let mockProjectService: jasmine.SpyObj<ProjectService>;
  let mockStateService: jasmine.SpyObj<StateService>;
  let mockPhaseService: jasmine.SpyObj<PhaseService>;
  let mockRouter: jasmine.SpyObj<Router>;
  let mockActivatedRoute: Partial<ActivatedRoute>;

  /**
   * Sets up the testing module configuration before each test suite.
   * Configures mock services and dependencies for testing the track form component.
   */
  beforeEach(async () => {
    mockProjectService = jasmine.createSpyObj('ProjectService', ['getProject', 'updateProgress']);
    mockStateService = jasmine.createSpyObj('StateService', ['getStates']);
    mockPhaseService = jasmine.createSpyObj('PhaseService', ['getPhases']);
    mockRouter = jasmine.createSpyObj('Router', ['navigate']);
    
    const mockParamMap: jasmine.SpyObj<ParamMap> = jasmine.createSpyObj('ParamMap', ['get', 'has', 'getAll'], {
      keys: []
    });
    mockParamMap.get.and.returnValue(null);
    mockParamMap.has.and.returnValue(false);
    mockParamMap.getAll.and.returnValue([]);
    
    mockActivatedRoute = {
      snapshot: {
        paramMap: mockParamMap,
        queryParamMap: mockParamMap,
        url: []
      } as any // eslint-disable-line @typescript-eslint/no-explicit-any
    };

    await TestBed.configureTestingModule({
      imports: [ReactiveFormsModule, NoopAnimationsModule, TrackFormComponent],
      providers: [
        { provide: ProjectService, useValue: mockProjectService },
        { provide: StateService, useValue: mockStateService },
        { provide: PhaseService, useValue: mockPhaseService },
        { provide: Router, useValue: mockRouter },
        { provide: ActivatedRoute, useValue: mockActivatedRoute }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(TrackFormComponent);
    component = fixture.componentInstance;
  });

  /**
   * Tests that the component is created successfully.
   * Verifies the component instance is truthy and properly initialized.
   */
  it('should create component', () => {
    expect(component).toBeTruthy();
  });

  /**
   * Tests that the component handles missing project ID correctly.
   * Verifies error state when no project ID is provided in the route.
   */
  it('should handle missing project ID and show error state', fakeAsync(() => {
    const paramMap = mockActivatedRoute.snapshot!.paramMap as jasmine.SpyObj<ParamMap>;
    paramMap.get.and.returnValue(null);

    component.ngOnInit();
    tick();

    expect(component.isEditMode).toBeFalse();
    expect(component.appState).toBe(AppState.Error);
    expect(component.errorMessage).toBe('Error loading project ID');
  }));

  /**
   * Tests that the component initializes in edit mode and loads project data.
   * Verifies form is populated with project data and reference data is loaded.
   */
  it('should initialize in edit mode and load project data', fakeAsync(() => {
    const mockProject: Project = {
      idProject: 1,
      name: 'Project Test',
      progress: 50,
      state: { idState: 1, name: 'In Progress' } as State,
      phase: { idPhase: 1, name: 'Execution' } as Phase,
    } as Project;

    const mockStates: State[] = [{ idState: 1, name: 'In Progress' } as State];
    const mockPhases: Phase[] = [{ idPhase: 1, name: 'Execution' } as Phase];

    const paramMap = mockActivatedRoute.snapshot!.paramMap as jasmine.SpyObj<ParamMap>;
    paramMap.get.and.returnValue('1');
    mockProjectService.getProject.and.returnValue(of(mockProject));
    mockStateService.getStates.and.returnValue(of(mockStates));
    mockPhaseService.getPhases.and.returnValue(of(mockPhases));

    component.ngOnInit();
    tick();

    expect(component.isEditMode).toBeTrue();
    expect(component.projectId).toBe(1);
    expect(component.projectForm.get('name')?.value).toBe('Project Test');
    expect(component.projectForm.get('progress')?.value).toBe(50);
    expect(component.appState).toBe(AppState.Ready);
  }));

  /**
   * Tests that the component handles project load failure correctly.
   * Verifies error state is set when project loading fails.
   */
  it('should handle project load failure', fakeAsync(() => {
    const paramMap = mockActivatedRoute.snapshot!.paramMap as jasmine.SpyObj<ParamMap>;
    paramMap.get.and.returnValue('1');
    mockProjectService.getProject.and.returnValue(throwError(() => new Error('Load failed')));

    component.ngOnInit();
    tick();

    expect(component.appState).toBe(AppState.Error);
    expect(component.errorMessage).toBe('Error loading project');
  }));

  /**
   * Tests that the component successfully submits and updates project progress.
   * Verifies form data is processed correctly and navigation occurs after successful update.
   */
  it('should submit and update project progress', fakeAsync(() => {
    const mockStates: State[] = [{ idState: 1, name: 'In Progress' } as State];
    const mockPhases: Phase[] = [{ idPhase: 1, name: 'Execution' } as Phase];
    const mockUpdatedProject: Project = { idProject: 1, name: 'Project A', progress: 75 } as Project;

    component.projectId = 1;
    component.states = mockStates;
    component.phases = mockPhases;
    
    // Initialize form using the same method as the component
    component['initializeForm']();
    component.projectForm.patchValue({
      name: 'Project A',
      progress: 75,
      state: 1,
      phase: 1
    });

    mockProjectService.updateProgress.and.returnValue(of(mockUpdatedProject));

    component.onSubmit();
    tick();

    expect(mockProjectService.updateProgress).toHaveBeenCalled();
    expect(mockRouter.navigate).toHaveBeenCalledWith(['/track-progress']);
  }));

  /**
   * Tests that the component navigates away when cancel is triggered.
   * Verifies navigation to the track progress overview page.
   */
  it('should navigate away on cancel', () => {
    component.onCancel();
    expect(mockRouter.navigate).toHaveBeenCalledWith(['/track-progress']);
  });

  /**
   * Tests that the component triggers cancel functionality on Escape key press.
   * Verifies the onCancel method is called when Escape is pressed.
   */
  it('should trigger cancel on Escape key press', () => {
    const spy = spyOn(component, 'onCancel');
    component.onEscapePressed();
    expect(spy).toHaveBeenCalled();
  });

  /**
   * Tests that the component detects view mode correctly from the route URL.
   * Verifies isViewMode flag is set when 'view' is in the URL.
   */
  it('should detect view mode from route URL', fakeAsync(() => {
    const mockProject: Project = { idProject: 1, name: 'Test Project', progress: 30 } as Project;
    
    const paramMap = mockActivatedRoute.snapshot!.paramMap as jasmine.SpyObj<ParamMap>;
    paramMap.get.and.returnValue('1');
    // Mock the url property with a toString method that returns a string containing 'view'
    Object.defineProperty(mockActivatedRoute.snapshot, 'url', {
      value: {
        toString: () => 'track-progress/view/1'
      },
      configurable: true
    });
    mockProjectService.getProject.and.returnValue(of(mockProject));
    mockStateService.getStates.and.returnValue(of([]));
    mockPhaseService.getPhases.and.returnValue(of([]));

    component.ngOnInit();
    tick();

    expect(component.isViewMode).toBeTrue();
    expect(component.formTitle).toBe('View Progress');
  }));

  /**
   * Tests that the component handles invalid form submission correctly.
   * Verifies no service call is made when form is invalid or projectId is missing.
   */
  it('should not submit when form is invalid or projectId is missing', () => {
    component.projectId = null;
    component['initializeForm']();
    
    component.onSubmit();
    
    expect(mockProjectService.updateProgress).not.toHaveBeenCalled();
    expect(mockRouter.navigate).not.toHaveBeenCalled();
  });
});
