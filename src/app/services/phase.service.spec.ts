import { TestBed } from '@angular/core/testing';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { PhaseService } from './phase.service';
import { environment } from '../../environments/environment';
import { Phase } from '../models/phase.model';
import { provideHttpClient } from '@angular/common/http';

describe('PhaseService', () => {
  let service: PhaseService;
  let httpMock: HttpTestingController;
  const baseUrl = `${environment.apiBase}/phases`;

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

  afterEach(() => {
    httpMock.verify();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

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
