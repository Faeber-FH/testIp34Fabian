import { TestBed } from '@angular/core/testing';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { PhaseService } from './phase.service';
import { environment } from '../../../environments/environment';
import { Phase } from '../../models/phase.model';
import { provideHttpClient } from '@angular/common/http';

/**
 * Test suite for PhaseService
 *
 * Tests the functionality of the phase service including:
 * - Service initialization
 * - HTTP GET requests for fetching phases
 * - Error handling and HTTP request verification
 */
describe('PhaseService', () => {
  let service: PhaseService;
  let httpMock: HttpTestingController;
  const baseUrl = `${environment.apiBase}/phases`;

  /**
   * Set up the test environment before each test
   * Creates mock services and configures the testing module
   */
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        PhaseService,
        provideHttpClient(),
        provideHttpClientTesting()
      ]
    });

    service = TestBed.inject(PhaseService);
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
   * Test fetching all phases
   * Verifies that the service correctly retrieves a list of phases from the API
   */
  it('should get all phases', () => {
    const dummyPhases: Phase[] = [
      { idPhase: 1, name: 'Initiation' },
      { idPhase: 2, name: 'Execution' }
    ];

    service.getPhases().subscribe(phases => {
      expect(phases.length).toBe(2);
      expect(phases).toEqual(dummyPhases);
    });

    const req = httpMock.expectOne(baseUrl + '/all');
    expect(req.request.method).toBe('GET');
    req.flush(dummyPhases);
  });
});
