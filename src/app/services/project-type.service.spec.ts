import { TestBed } from '@angular/core/testing';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ProjectTypeService } from './project-type.service';
import { environment } from '../../environments/environment';
import { ProjectType } from '../models/project-type.model';
import { provideHttpClient } from '@angular/common/http';

describe('ProjectTypeService', () => {
  let service: ProjectTypeService;
  let httpMock: HttpTestingController;
  const baseUrl = `${environment.apiBase}/projectTypes`;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        ProjectTypeService,
        provideHttpClient(),
        provideHttpClientTesting()
      ]
    });

    service = TestBed.inject(ProjectTypeService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should get all project types', () => {
    const dummyProjectTypes: ProjectType[] = [
      { idProjectType: 1, name: 'Type1' },
      { idProjectType: 2, name: 'Type2' }
    ];

    service.getProjectTypes().subscribe(projectTypes => {
      expect(projectTypes.length).toBe(2);
      expect(projectTypes).toEqual(dummyProjectTypes);
    });

    const req = httpMock.expectOne(baseUrl + '/all');
    expect(req.request.method).toBe('GET');
    req.flush(dummyProjectTypes);
  });
});
