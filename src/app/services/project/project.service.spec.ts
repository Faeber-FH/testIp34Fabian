import { TestBed } from '@angular/core/testing';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ProjectService } from './project.service';
import { environment } from '../../../environments/environment';
import { Project } from '../../models/project.model';
import { provideHttpClient } from '@angular/common/http';
import { State } from '../../models/state.model';
import { Phase } from '../../models/phase.model';
import { FocusTopic } from '../../models/focus-topic.model';

/**
 * Test suite for ProjectService
 *
 * Tests the functionality of the project service including:
 * - Service initialization
 * - CRUD operations (Create, Read, Update, Delete)
 * - Progress update functionality
 * - HTTP request/response handling
 * - Error handling and HTTP request verification
 */
describe('ProjectService', () => {
  let service: ProjectService;
  let httpMock: HttpTestingController;
  const baseUrl = `${environment.apiBase}/projects`;

  /**
   * Set up the test environment before each test
   * Creates mock services and configures the testing module
   */
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        ProjectService,
        provideHttpClient(),
        provideHttpClientTesting()
      ]
    });

    service = TestBed.inject(ProjectService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  /**
   * Clean up after each test
   * Verifies that no unmatched HTTP requests remain
   */
  afterEach(() => {
    httpMock.verify();
  });

  /**
   * Test service creation
   * Verifies that the service can be instantiated successfully
   */
  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  /**
   * Test fetching all projects
   * Verifies that the service correctly retrieves a list of projects from the API
   */
  it('should get all projects', () => {
    const dummyProjects: Project[] = [
      {
        idProject: 1,
        name: 'Project1',
        owner: 'Owner1',
        created: '2024-01-01',
        id: 'p1',
        startDate: '2024-01-10',
        endDate: '2024-12-31',
        strategic: true,
        effortDay: 5,
        dayCost: 100,
        budget: 1000,
        points: 10,
        progress: 50,
        state: {} as State,
        phase: {} as Phase,
        focusTopic: {} as FocusTopic
      },
      {
        idProject: 2,
        name: 'Project2',
        owner: 'Owner2',
        created: '2024-02-01',
        id: 'p2',
        startDate: '2024-02-10',
        endDate: '2024-11-30',
        strategic: false,
        effortDay: 3,
        dayCost: 150,
        budget: 2000,
        points: 20,
        progress: 75,
        state: {} as State,
        phase: {} as Phase,
        focusTopic: {} as FocusTopic
      }
    ];

    service.getProjects().subscribe(projects => {
      expect(projects.length).toBe(2);
      expect(projects).toEqual(dummyProjects);
    });

    const req = httpMock.expectOne(baseUrl);

    expect(req.request.method).toBe('GET');
    req.flush(dummyProjects);
  });

  /**
   * Test fetching a single project by ID
   * Verifies that the service correctly retrieves a specific project
   */
  it('should get a project by id', () => {
    const dummyProject: Project = {
      idProject: 1,
      name: 'Project1',
      owner: 'Owner1',
      created: '2024-01-01',
      id: 'p1',
      startDate: '2024-01-10',
      endDate: '2024-12-31',
      strategic: true,
      effortDay: 5,
      dayCost: 100,
      budget: 1000,
      points: 10,
      progress: 50,
      state: {} as State,
      phase: {} as Phase,
      focusTopic: {} as FocusTopic
    };

    service.getProject(1).subscribe(project => {
      expect(project).toEqual(dummyProject);
    });

    const req = httpMock.expectOne(baseUrl + '/1');

    expect(req.request.method).toBe('GET');
    req.flush(dummyProject);
  });

  /**
   * Test creating a new project
   * Verifies that the service correctly sends POST request to create a project
   */
  it('should add a project', () => {
    const newProject: Project = {
      idProject: 3,
      name: 'Project3',
      owner: 'Owner3',
      created: '2024-03-01',
      id: 'p3',
      startDate: '2024-03-10',
      endDate: '2024-10-31',
      strategic: false,
      effortDay: 4,
      dayCost: 120,
      budget: 1500,
      points: 15,
      progress: 20,
      state: {} as State,
      phase: {} as Phase,
      focusTopic: {} as FocusTopic
    };

    service.addProject(newProject).subscribe(project => {
      expect(project).toEqual(newProject);
    });

    const req = httpMock.expectOne(baseUrl);

    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual(newProject);
    req.flush(newProject);
  });

  /**
   * Test deleting a project
   * Verifies that the service correctly sends DELETE request to remove a project
   */
  it('should delete a project', () => {
    const idToDelete = 3;

    service.deleteProject(idToDelete).subscribe(response => {
      expect(response).toBeNull();
    });

    const req = httpMock.expectOne(baseUrl + '/' + idToDelete);

    expect(req.request.method).toBe('DELETE');
    expect(req.request.body).toBeNull();
    req.flush(null);
  });

  /**
   * Test updating an existing project
   * Verifies that the service correctly sends PUT request to update a project
   */
  it('should update a project', () => {
    const updatedProject: Project = {
      idProject: 2,
      name: 'UpdatedProject',
      owner: 'UpdatedOwner',
      created: '2024-02-01',
      id: 'p2',
      startDate: '2024-02-10',
      endDate: '2024-11-30',
      strategic: true,
      effortDay: 6,
      dayCost: 160,
      budget: 2500,
      points: 30,
      progress: 80,
      state: {} as State,
      phase: {} as Phase,
      focusTopic: {} as FocusTopic
    };

    service.updateProject(updatedProject).subscribe(project => {
      expect(project).toEqual(updatedProject);
    });

    const req = httpMock.expectOne(baseUrl + '/' + updatedProject.idProject);

    expect(req.request.method).toBe('PUT');
    expect(req.request.body).toEqual(updatedProject);
    req.flush(updatedProject);
  });

  /**
   * Test updating project progress
   * Verifies that the service correctly sends PUT request to update only project progress
   */
  it('should update project progress', () => {
    const projectWithUpdatedProgress: Project = {
      idProject: 2,
      name: 'Project2',
      owner: 'Owner2',
      created: '2024-02-01',
      id: 'p2',
      startDate: '2024-02-10',
      endDate: '2024-11-30',
      strategic: false,
      effortDay: 3,
      dayCost: 150,
      budget: 2000,
      points: 20,
      progress: 90,
      state: {} as State,
      phase: {} as Phase,
      focusTopic: {} as FocusTopic
    };

    service.updateProgress(projectWithUpdatedProgress).subscribe(project => {
      expect(project).toEqual(projectWithUpdatedProgress);
    });

    const req = httpMock.expectOne(baseUrl + '/progress/' + projectWithUpdatedProgress.idProject);
    
    expect(req.request.method).toBe('PUT');
    expect(req.request.body).toEqual(projectWithUpdatedProgress);
    req.flush(projectWithUpdatedProgress);
  });
});
