import { TestBed } from '@angular/core/testing';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ProgramService } from './program.service';
import { environment } from '../../environments/environment';
import { Program } from '../models/program.model';
import { provideHttpClient } from '@angular/common/http';

describe('ProgramService', () => {
  let service: ProgramService;
  let httpMock: HttpTestingController;
  const baseUrl = `${environment.apiBase}/programs`;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        ProgramService,
        provideHttpClient(),
        provideHttpClientTesting()
      ]
    });

    service = TestBed.inject(ProgramService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should get all programs', () => {
    const dummyPrograms: Program[] = [
      { idProgram: 1, name: 'Program1' },
      { idProgram: 2, name: 'Program2' }
    ];

    service.getPrograms().subscribe(programs => {
      expect(programs.length).toBe(2);
      expect(programs).toEqual(dummyPrograms);
    });

    const req = httpMock.expectOne(baseUrl + '/all');
    expect(req.request.method).toBe('GET');
    req.flush(dummyPrograms);
  });

  it('should get a program by id', () => {
    const dummyProgram: Program = { idProgram: 1, name: 'Program1' };

    service.getProgram(1).subscribe(program => {
      expect(program).toEqual(dummyProgram);
    });

    const req = httpMock.expectOne(baseUrl + '/get/1');
    expect(req.request.method).toBe('GET');
    req.flush(dummyProgram);
  });

  it('should add a program', () => {
    const newProgram: Program = { idProgram: 3, name: 'Program3' };

    service.addProgram(newProgram).subscribe(program => {
      expect(program).toEqual(newProgram);
    });

    const req = httpMock.expectOne(baseUrl + '/add');
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual(newProgram);
    req.flush(newProgram);
  });

  it('should delete a program', () => {
    const idToDelete = 3;

    service.deleteProgram(idToDelete).subscribe(response => {
      expect(response).toBeNull();
    });

    const req = httpMock.expectOne(baseUrl + '/delete');
    expect(req.request.method).toBe('DELETE');
    expect(req.request.body).toBe(idToDelete);
    req.flush(null);
  });

  it('should update a program', () => {
    const updatedProgram: Program = { idProgram: 2, name: 'UpdatedProgram' };

    service.updateProgram(updatedProgram).subscribe(program => {
      expect(program).toEqual(updatedProgram);
    });

    const req = httpMock.expectOne(baseUrl + '/update');
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual(updatedProgram);
    req.flush(updatedProgram);
  });
});
