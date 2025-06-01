import { ComponentFixture, TestBed, fakeAsync, tick } from '@angular/core/testing';
import { TrackProgressOverviewComponent } from './track-progress-overview.component';
import { ProjectService } from '../../../services/project.service';
import { of, throwError } from 'rxjs';
import { Router } from '@angular/router';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';
import { AppState } from '../../../models/app-state.model';
import { Project } from '../../../models/project.model';
import { FocusTopic } from '../../../models/focus-topic.model';
import { State } from '../../../models/state.model';
import { Phase } from '../../../models/phase.model';

/**
 * Test suite for the TrackProgressOverviewComponent.
 * Tests the project progress tracking overview functionality including loading, filtering, and navigation.
 */
describe('TrackProgressOverviewComponent', () => {
  let component: TrackProgressOverviewComponent;
  let fixture: ComponentFixture<TrackProgressOverviewComponent>;
  let mockProjectService: jasmine.SpyObj<ProjectService>;
  let routerSpy: jasmine.SpyObj<Router>;

  const mockProjects: Project[] = [
    {
      idProject: 1,
      name: 'Project Alpha',
      owner: 'John Doe',
      created: '',
      id: '',
      startDate: '',
      endDate: '',
      strategic: false,
      effortDay: 10,
      dayCost: 100,
      budget: 1000,
      points: 5,
      progress: 60,
      state: { idState: 1, name: 'In Progress' } as State,
      phase: { idPhase: 1, name: 'Execution' } as Phase,
      focusTopic: { idFocusTopic: 1, name: 'Topic A' } as FocusTopic
    } as Project,
    {
      idProject: 2,
      name: 'Project Beta',
      owner: 'Jane Smith',
      created: '',
      id: '',
      startDate: '',
      endDate: '',
      strategic: false,
      effortDay: 20,
      dayCost: 200,
      budget: 2000,
      points: 8,
      progress: 80,
      state: { idState: 2, name: 'Completed' } as State,
      phase: { idPhase: 2, name: 'Closure' } as Phase,
      focusTopic: { idFocusTopic: 2, name: 'Topic B' } as FocusTopic
    } as Project
  ];

  /**
   * Sets up the testing module configuration before each test suite.
   * Configures mock services and dependencies for testing the track progress overview component.
   */
  beforeEach(async () => {
    const serviceSpy = jasmine.createSpyObj('ProjectService', ['getProjects']);
    const routerMock = jasmine.createSpyObj('Router', ['navigate']);

    await TestBed.configureTestingModule({
      imports: [
        NoopAnimationsModule,
        TrackProgressOverviewComponent
      ],
      providers: [
        { provide: ProjectService, useValue: serviceSpy },
        { provide: Router, useValue: routerMock }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(TrackProgressOverviewComponent);
    component = fixture.componentInstance;
    mockProjectService = TestBed.inject(ProjectService) as jasmine.SpyObj<ProjectService>;
    routerSpy = TestBed.inject(Router) as jasmine.SpyObj<Router>;
  });

  /**
   * Tests that the component is created successfully.
   * Verifies the component instance is truthy and properly initialized.
   */
  it('should create the component', () => {
    expect(component).toBeTruthy();
  });

  /**
   * Tests that projects are loaded on initialization and app state is set to Ready.
   * Verifies the component loads project data successfully and updates the state.
   */
  it('should load projects on init and set AppState to Ready', fakeAsync(() => {
    mockProjectService.getProjects.and.returnValue(of(mockProjects));

    component.ngOnInit();
    tick();

    expect(component.projects.data.length).toBe(2);
    expect(component.appState).toBe(AppState.Ready);
    expect(component.projects.data[0].name).toBe('Project Alpha');
    expect(component.projects.data[1].name).toBe('Project Beta');
  }));

  /**
   * Tests that the component handles errors during project loading correctly.
   * Verifies error state is set when project loading fails.
   */
  it('should handle error during project loading', fakeAsync(() => {
    mockProjectService.getProjects.and.returnValue(throwError(() => new Error('load error')));

    component.ngOnInit();
    tick();

    expect(component.appState).toBe(AppState.Error);
    expect(component.errorMessage).toBe('Error loading projects');
  }));

  /**
   * Tests that projects are filtered correctly based on search input.
   * Verifies the filter functionality works for project names.
   */
  it('should filter projects based on input', fakeAsync(() => {
    mockProjectService.getProjects.and.returnValue(of(mockProjects));
    component.ngOnInit();
    tick();

    const mockEvent = { target: { value: 'Alpha' } } as unknown as Event;
    component.applyFilter(mockEvent);

    expect(component.projects.filteredData.length).toBe(1);
    expect(component.projects.filteredData[0].name).toBe('Project Alpha');
  }));

  /**
   * Tests that project selection and deselection works correctly.
   * Verifies selecting a project sets it as selected, and selecting again deselects it.
   */
  it('should select and deselect a project', () => {
    const proj = mockProjects[0];

    component.select(proj);
    expect(component.selectedProject).toBe(proj);

    component.select(proj);
    expect(component.selectedProject).toBeNull();
  });

  /**
   * Tests that the component correctly detects which project is selected.
   * Verifies the isSelectedProject method returns correct boolean values.
   */
  it('should detect selected project correctly', () => {
    const proj = mockProjects[0];
    component.selectedProject = proj;

    expect(component.isSelectedProject(proj)).toBeTrue();
    expect(component.isSelectedProject(mockProjects[1])).toBeFalse();
  });

  /**
   * Tests that navigation to update page works correctly.
   * Verifies the router navigates to the correct update path with project ID.
   */
  it('should navigate to update page on updateData call', () => {
    const proj = mockProjects[0];
    component.updateData(proj.idProject);

    expect(routerSpy.navigate).toHaveBeenCalledWith(['track-progress/update/', proj.idProject]);
  });

  /**
   * Tests that navigation to view page works correctly.
   * Verifies the router navigates to the correct view path with project ID.
   */
  it('should navigate to view page on viewData call', () => {
    const proj = mockProjects[0];
    component.viewData(proj.idProject);

    expect(routerSpy.navigate).toHaveBeenCalledWith(['track-progress/view/', proj.idProject]);
  });

  /**
   * Tests that the component initializes with correct default values.
   * Verifies initial state of properties and data structures.
   */
  it('should initialize with correct default values', () => {
    expect(component.appState).toBe(AppState.Initializing);
    expect(component.selectedProject).toBeNull();
    expect(component.projects.data.length).toBe(0);
    expect(component.displayedColumns).toEqual(['select', 'name', 'parentName', 'points']);
    expect(component.errorMessage).toBe('Error loading projects');
  });

  /**
   * Tests that filter works with focus topic names.
   * Verifies the custom filter predicate includes focus topic filtering.
   */
  it('should filter projects by focus topic name', fakeAsync(() => {
    mockProjectService.getProjects.and.returnValue(of(mockProjects));
    component.ngOnInit();
    tick();

    const mockEvent = { target: { value: 'Topic A' } } as unknown as Event;
    component.applyFilter(mockEvent);

    expect(component.projects.filteredData.length).toBe(1);
    expect(component.projects.filteredData[0].focusTopic?.name).toBe('Topic A');
  }));

  /**
   * Tests that filter works with project points.
   * Verifies the custom filter predicate includes points filtering.
   */
  it('should filter projects by points', fakeAsync(() => {
    mockProjectService.getProjects.and.returnValue(of(mockProjects));
    component.ngOnInit();
    tick();

    const mockEvent = { target: { value: '5' } } as unknown as Event;
    component.applyFilter(mockEvent);

    expect(component.projects.filteredData.length).toBe(1);
    expect(component.projects.filteredData[0].points).toBe(5);
  }));

  /**
   * Tests that updateData does nothing when called with undefined ID.
   * Verifies navigation is not triggered for invalid project IDs.
   */
  it('should not navigate when updateData called with undefined ID', () => {
    component.updateData(undefined);
    expect(routerSpy.navigate).not.toHaveBeenCalled();
  });

  /**
   * Tests that viewData does nothing when called with undefined ID.
   * Verifies navigation is not triggered for invalid project IDs.
   */
  it('should not navigate when viewData called with undefined ID', () => {
    component.viewData(undefined);
    expect(routerSpy.navigate).not.toHaveBeenCalled();
  });
});
