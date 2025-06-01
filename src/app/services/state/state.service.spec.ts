import { TestBed } from '@angular/core/testing';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { StateService } from './state.service';
import { environment } from '../../../environments/environment';
import { State } from '../../models/state.model';
import { provideHttpClient } from '@angular/common/http';

/**
 * Test suite for StateService
 *
 * Tests the functionality of the state service including:
 * - Service initialization
 * - HTTP GET requests for fetching states
 * - Error handling and HTTP request verification
 */
describe('StateService', () => {
  let service: StateService;
  let httpMock: HttpTestingController;
  const baseUrl = `${environment.apiBase}/states`;

  /**
   * Set up the test environment before each test
   * Creates mock services and configures the testing module
   */
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        StateService,
        provideHttpClient(),
        provideHttpClientTesting()
      ]
    });

    service = TestBed.inject(StateService);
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
   * Test fetching all states
   * Verifies that the service correctly retrieves a list of states from the API
   */
  it('should get all states', () => {
    const dummyStates: State[] = [
      { idState: 1, name: 'State1' },
      { idState: 2, name: 'State2' }
    ];

    service.getStates().subscribe(states => {
      expect(states.length).toBe(2);
      expect(states).toEqual(dummyStates);
    });

    const req = httpMock.expectOne(baseUrl + '/all');
    expect(req.request.method).toBe('GET');
    req.flush(dummyStates);
  });
});
