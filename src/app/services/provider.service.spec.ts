import { TestBed } from '@angular/core/testing';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ProviderService } from './provider.service';
import { environment } from '../../environments/environment';
import { Provider } from '../models/provider.model';
import { provideHttpClient } from '@angular/common/http';

describe('ProviderService', () => {
  let service: ProviderService;
  let httpMock: HttpTestingController;
  const baseUrl = `${environment.apiBase}/providers`;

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

  afterEach(() => {
    httpMock.verify();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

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
