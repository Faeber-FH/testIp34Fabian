import { TestBed } from '@angular/core/testing';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ClassEntityService } from './class-entity.service';
import { environment } from '../../environments/environment';
import { ClassEntity } from '../models/class-entity.model';
import { provideHttpClient } from '@angular/common/http';

describe('ClassEntityService', () => {
  let service: ClassEntityService;
  let httpMock: HttpTestingController;
  const baseUrl = `${environment.apiBase}/classEntities`;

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

  afterEach(() => {
    httpMock.verify();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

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
