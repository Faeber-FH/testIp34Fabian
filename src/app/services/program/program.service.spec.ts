import { TestBed } from '@angular/core/testing';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ProgramService } from './program.service';
import { environment } from '../../../environments/environment';
import { Program } from '../../models/program.model';
import { provideHttpClient } from '@angular/common/http';

/**
 * Test suite for ProgramService
 *
 * Tests the functionality of the program service including:
 * - Service initialization
 * - CRUD operations (Create, Read, Update, Delete)
 * - HTTP request/response handling
 * - Error handling and HTTP request verification
 */
describe('ProgramService', () => {
  let service: ProgramService;
  let httpMock: HttpTestingController;
  const baseUrl = `${environment.apiBase}/programs`;

  /**
   * Set up the test environment before each test
   * Creates mock services and configures the testing module
   */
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
   * Test fetching all programs
   * Verifies that the service correctly retrieves a list of programs from the API
   */
  it('should get all programs', () => {
    const dummyPrograms: Program[] = [
      { idProgram: 1, name: 'Program1' },
      { idProgram: 2, name: 'Program2' }
    ];

    service.getPrograms().subscribe(programs => {
      expect(programs.length).toBe(2);
      expect(programs).toEqual(dummyPrograms);
    });

    const req = httpMock.expectOne(baseUrl);

    expect(req.request.method).toBe('GET');
    req.flush(dummyPrograms);
  });

  /**
   * Test fetching a single program by ID
   * Verifies that the service correctly retrieves a specific program
   */
  it('should get a program by id', () => {
    const dummyProgram: Program = { idProgram: 1, name: 'Program1' };

    service.getProgram(1).subscribe(program => {
      expect(program).toEqual(dummyProgram);
    });

    const req = httpMock.expectOne(baseUrl + '/1');

    expect(req.request.method).toBe('GET');
    req.flush(dummyProgram);
  });

  /**
   * Test creating a new program
   * Verifies that the service correctly sends POST request to create a program
   */
  it('should add a program', () => {
    const newProgram: Program = { idProgram: 3, name: 'Program3' };

    service.addProgram(newProgram).subscribe(program => {
      expect(program).toEqual(newProgram);
    });

    const req = httpMock.expectOne(baseUrl);

    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual(newProgram);
    req.flush(newProgram);
  });

  /**
   * Test deleting a program
   * Verifies that the service correctly sends DELETE request to remove a program
   */
  it('should delete a program', () => {
    const idToDelete = 3;

    service.deleteProgram(idToDelete).subscribe(response => {
      expect(response).toBeNull();
    });

    const req = httpMock.expectOne(baseUrl + '/' + idToDelete);

    expect(req.request.method).toBe('DELETE');
    expect(req.request.body).toBeNull();
    req.flush(null);
  });

  /**
   * Test updating an existing program
   * Verifies that the service correctly sends PUT request to update a program
   */
  it('should update a program', () => {
    const updatedProgram: Program = { idProgram: 2, name: 'UpdatedProgram' };

    service.updateProgram(updatedProgram).subscribe(program => {
      expect(program).toEqual(updatedProgram);
    });

    const req = httpMock.expectOne(baseUrl + '/' + updatedProgram.idProgram);
    
    expect(req.request.method).toBe('PUT');
    expect(req.request.body).toEqual(updatedProgram);
    req.flush(updatedProgram);
  });
});
