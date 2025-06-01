import { TestBed } from '@angular/core/testing';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ColorService } from './color.service';
import { environment } from '../../../environments/environment';
import { Color } from '../../models/color.model';
import { provideHttpClient } from '@angular/common/http';

/**
 * Test suite for ColorService
 *
 * Tests the functionality of the color service including:
 * - Service initialization
 * - HTTP GET requests for fetching colors
 * - Error handling and HTTP request verification
 */
describe('ColorService', () => {
  let service: ColorService;
  let httpMock: HttpTestingController;
  const baseUrl = `${environment.apiBase}/colors`;

  /**
   * Set up the test environment before each test
   * Creates mock services and configures the testing module
   */
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        ColorService,
        provideHttpClient(),
        provideHttpClientTesting()
      ]
    });

    service = TestBed.inject(ColorService);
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
   * Test fetching all colors
   * Verifies that the service correctly retrieves a list of colors from the API
   */
  it('should get all colors', () => {
    const dummyColors: Color[] = [
      {idColor: 1, name: 'Red'},
      {idColor: 2, name: 'Blue'}
    ];

    service.getColors().subscribe(colors => {
      expect(colors.length).toBe(2);
      expect(colors).toEqual(dummyColors);
    });

    const req = httpMock.expectOne(baseUrl + '/all');
    expect(req.request.method).toBe('GET');
    req.flush(dummyColors);
  });
});
