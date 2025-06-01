import { TestBed } from '@angular/core/testing';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ScheduleTypeService } from './schedule-type.service';
import { environment } from '../../../environments/environment';
import { ScheduleType } from '../../models/schedule-type.model';
import { provideHttpClient } from '@angular/common/http';

/**
 * Test suite for ScheduleTypeService
 *
 * Tests the functionality of the schedule type service including:
 * - Service initialization
 * - HTTP GET requests for fetching schedule types
 * - Error handling and HTTP request verification
 */
describe('ScheduleTypeService', () => {
  let service: ScheduleTypeService;
  let httpMock: HttpTestingController;
  const baseUrl = `${environment.apiBase}/scheduleTypes`;

  /**
   * Set up the test environment before each test
   * Creates mock services and configures the testing module
   */
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        ScheduleTypeService,
        provideHttpClient(),
        provideHttpClientTesting()
      ]
    });

    service = TestBed.inject(ScheduleTypeService);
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
   * Test fetching all schedule types
   * Verifies that the service correctly retrieves a list of schedule types from the API
   */
  it('should get all schedule types', () => {
    const dummyScheduleTypes: ScheduleType[] = [
      { idScheduleType: 1, name: 'ScheduleType1' },
      { idScheduleType: 2, name: 'ScheduleType2' }
    ];

    service.getScheduleTypes().subscribe(scheduleTypes => {
      expect(scheduleTypes.length).toBe(2);
      expect(scheduleTypes).toEqual(dummyScheduleTypes);
    });

    const req = httpMock.expectOne(baseUrl + '/all');
    expect(req.request.method).toBe('GET');
    req.flush(dummyScheduleTypes);
  });
});
