import { TestBed } from '@angular/core/testing';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ActionFieldService } from './action-field.service';
import { environment } from '../../../environments/environment';
import { ActionField } from '../../models/action-field.model';
import { provideHttpClient } from '@angular/common/http';

/**
 * Test suite for ActionFieldService
 *
 * Tests the functionality of the action field service including:
 * - Service initialization
 * - CRUD operations (Create, Read, Update, Delete)
 * - HTTP request/response handling
 * - Error handling and HTTP request verification
 */
describe('ActionFieldService', () => {
  let service: ActionFieldService;
  let httpMock: HttpTestingController;
  const baseUrl = `${environment.apiBase}/actionFields`;

  /**
   * Set up the test environment before each test
   * Creates mock services and configures the testing module
   */
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        ActionFieldService,
        provideHttpClient(),
        provideHttpClientTesting()
      ]
    });

    service = TestBed.inject(ActionFieldService);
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
   * Test fetching all action fields
   * Verifies that the service correctly retrieves a list of action fields from the API
   */
  it('should get all action fields', () => {
    const dummyActionFields: ActionField[] = [
      {idActionField: 1, name: 'Field1', goal: 'Goal1'},
      {idActionField: 2, name: 'Field2', goal: 'Goal2'}
    ];

    service.getActionFields().subscribe(fields => {
      expect(fields.length).toBe(2);
      expect(fields).toEqual(dummyActionFields);
    });

    const req = httpMock.expectOne(baseUrl);

    expect(req.request.method).toBe('GET');
    req.flush(dummyActionFields);
  });

  /**
   * Test fetching a single action field by ID
   * Verifies that the service correctly retrieves a specific action field
   */
  it('should get an action field by id', () => {
    const dummyActionField: ActionField = {idActionField: 1, name: 'Field1', goal: 'Goal1'};

    service.getActionField(1).subscribe(field => {
      expect(field).toEqual(dummyActionField);
    });

    const req = httpMock.expectOne(baseUrl + '/1');

    expect(req.request.method).toBe('GET');
    req.flush(dummyActionField);
  });

  /**
   * Test creating a new action field
   * Verifies that the service correctly sends POST request to create an action field
   */
  it('should add an action field', () => {
    const newActionField: ActionField = {idActionField: 3, name: 'Field3', goal: 'Goal3'};

    service.addActionField(newActionField).subscribe(field => {
      expect(field).toEqual(newActionField);
    });

    const req = httpMock.expectOne(baseUrl);

    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual(newActionField);
    req.flush(newActionField);
  });

  /**
   * Test deleting an action field
   * Verifies that the service correctly sends DELETE request to remove an action field
   */
  it('should delete an action field', () => {
    const idToDelete = 3;

    service.deleteActionField(idToDelete).subscribe(response => {
      expect(response).toBeNull();
    });

    const req = httpMock.expectOne(baseUrl + '/' + idToDelete);

    expect(req.request.method).toBe('DELETE');
    expect(req.request.body).toBeNull();
    req.flush(null);
  });


  /**
   * Test updating an existing action field
   * Verifies that the service correctly sends PUT request to update an action field
   */
  it('should update an action field', () => {
    const updatedActionField: ActionField = {idActionField: 2, name: 'UpdatedName', goal: 'UpdatedGoal'};

    service.updateActionField(updatedActionField).subscribe(field => {
      expect(field).toEqual(updatedActionField);
    });

    const req = httpMock.expectOne(baseUrl + '/' + updatedActionField.idActionField);
    
    expect(req.request.method).toBe('PUT');
    expect(req.request.body).toEqual(updatedActionField);
    req.flush(updatedActionField);
  });
});
