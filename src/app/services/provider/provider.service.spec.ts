import { TestBed } from '@angular/core/testing';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ProviderService } from './provider.service';
import { environment } from '../../../environments/environment';
import { Provider } from '../../models/provider.model';
import { provideHttpClient } from '@angular/common/http';

/**
 * Test suite for ProviderService
 *
 * Tests the functionality of the provider service including:
 * - Service initialization
 * - HTTP GET requests for fetching providers
 * - Error handling and HTTP request verification
 */
describe('ProviderService', () => {
  let service: ProviderService;
  let httpMock: HttpTestingController;
  const baseUrl = `${environment.apiBase}/providers`;

  /**
   * Set up the test environment before each test
   * Creates mock services and configures the testing module
   */
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        ProviderService,
        provideHttpClient(),
        provideHttpClientTesting()
      ]
    });

    service = TestBed.inject(ProviderService);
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
   * Test fetching all providers
   * Verifies that the service correctly retrieves a list of providers from the API
   */
  it('should get all providers', () => {
    const dummyProviders: Provider[] = [
      { idProvider: 1, name: 'Provider1' },
      { idProvider: 2, name: 'Provider2' }
    ];

    service.getProviders().subscribe(providers => {
      expect(providers.length).toBe(2);
      expect(providers).toEqual(dummyProviders);
    });

    const req = httpMock.expectOne(baseUrl + '/all');
    expect(req.request.method).toBe('GET');
    req.flush(dummyProviders);
  });
});
