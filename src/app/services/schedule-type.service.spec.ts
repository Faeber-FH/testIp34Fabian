import { TestBed } from '@angular/core/testing';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ScheduleTypeService } from './schedule-type.service';
import { environment } from '../../environments/environment';
import { ScheduleType } from '../models/schedule-type.model';
import { provideHttpClient } from '@angular/common/http';

describe('ScheduleTypeService', () => {
  let service: ScheduleTypeService;
  let httpMock: HttpTestingController;
  const baseUrl = `${environment.apiBase}/scheduleTypes`;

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

  afterEach(() => {
    httpMock.verify();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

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
