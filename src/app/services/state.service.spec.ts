import { TestBed } from '@angular/core/testing';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { StateService } from './state.service';
import { environment } from '../../environments/environment';
import { State } from '../models/state.model';
import { provideHttpClient } from '@angular/common/http';

describe('StateService', () => {
  let service: StateService;
  let httpMock: HttpTestingController;
  const baseUrl = `${environment.apiBase}/states`;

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

  afterEach(() => {
    httpMock.verify();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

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
