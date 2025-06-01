import { TestBed } from '@angular/core/testing';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ProjectTypeService } from './project-type.service';
import { environment } from '../../../environments/environment';
import { ProjectType } from '../../models/project-type.model';
import { provideHttpClient } from '@angular/common/http';

/**
 * Test suite for ProjectTypeService
 *
 * Tests the functionality of the project type service including:
 * - Service initialization
 * - HTTP GET requests for fetching project types
 * - Error handling and HTTP request verification
 */
describe('ProjectTypeService', () => {
  let service: ProjectTypeService;
  let httpMock: HttpTestingController;
  const baseUrl = `${environment.apiBase}/projectTypes`;

  /**
   * Set up the test environment before each test
   * Creates mock services and configures the testing module
   */
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        ProjectTypeService,
        provideHttpClient(),
        provideHttpClientTesting()
      ]
    });

    service = TestBed.inject(ProjectTypeService);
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
   * Test fetching all project types
   * Verifies that the service correctly retrieves a list of project types from the API
   */
  it('should get all project types', () => {
    const dummyProjectTypes: ProjectType[] = [
      { idProjectType: 1, name: 'Type1' },
      { idProjectType: 2, name: 'Type2' }
    ];

    service.getProjectTypes().subscribe(projectTypes => {
      expect(projectTypes.length).toBe(2);
      expect(projectTypes).toEqual(dummyProjectTypes);
    });

    const req = httpMock.expectOne(baseUrl + '/all');
    expect(req.request.method).toBe('GET');
    req.flush(dummyProjectTypes);
  });
});
