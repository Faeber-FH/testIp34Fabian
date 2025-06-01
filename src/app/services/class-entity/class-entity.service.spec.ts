import { TestBed } from '@angular/core/testing';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ClassEntityService } from './class-entity.service';
import { environment } from '../../../environments/environment';
import { ClassEntity } from '../../models/class-entity.model';
import { provideHttpClient } from '@angular/common/http';

/**
 * Test suite for ClassEntityService
 *
 * Tests the functionality of the class entity service including:
 * - Service initialization
 * - HTTP GET requests for fetching class entities
 * - Error handling and HTTP request verification
 */
describe('ClassEntityService', () => {
  let service: ClassEntityService;
  let httpMock: HttpTestingController;
  const baseUrl = `${environment.apiBase}/classEntities`;

  /**
   * Set up the test environment before each test
   * Creates mock services and configures the testing module
   */
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        ClassEntityService,
        provideHttpClient(),
        provideHttpClientTesting()
      ]
    });

    service = TestBed.inject(ClassEntityService);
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
   * Test fetching all class entities
   * Verifies that the service correctly retrieves a list of class entities from the API
   */
  it('should get all class entities', () => {
    const dummyClassEntities: ClassEntity[] = [
      { idClass: 1, name: 'ClassEntity1' },
      { idClass: 2, name: 'ClassEntity2' }
    ];

    service.getClassEntities().subscribe(classEntities => {
      expect(classEntities.length).toBe(2);
      expect(classEntities).toEqual(dummyClassEntities);
    });

    const req = httpMock.expectOne(baseUrl + '/all');
    expect(req.request.method).toBe('GET');
    req.flush(dummyClassEntities);
  });
});
