import { TestBed } from '@angular/core/testing';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { FocusTopicService } from './focus-topic.service';
import { environment } from '../../../environments/environment';
import { FocusTopic } from '../../models/focus-topic.model';
import { provideHttpClient } from '@angular/common/http';

/**
 * Test suite for FocusTopicService
 *
 * Tests the functionality of the focus topic service including:
 * - Service initialization
 * - CRUD operations (Create, Read, Update, Delete)
 * - HTTP request/response handling
 * - Error handling and HTTP request verification
 */
describe('FocusTopicService', () => {
  let service: FocusTopicService;
  let httpMock: HttpTestingController;
  const baseUrl = `${environment.apiBase}/focusTopics`;

  /**
   * Set up the test environment before each test
   * Creates mock services and configures the testing module
   */
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        FocusTopicService,
        provideHttpClient(),
        provideHttpClientTesting()
      ]
    });

    service = TestBed.inject(FocusTopicService);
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
   * Test fetching all focus topics
   * Verifies that the service correctly retrieves a list of focus topics from the API
   */
  it('should get all focus topics', () => {
    const dummyFocusTopics: FocusTopic[] = [
      { idFocusTopic: 1, name: 'Focus1', actionField: { idActionField: 1, name: 'Field1', goal: 'Goal1' } },
      { idFocusTopic: 2, name: 'Focus2', actionField: { idActionField: 2, name: 'Field2', goal: 'Goal2' } }
    ];

    service.getFocusTopics().subscribe(focusTopics => {
      expect(focusTopics.length).toBe(2);
      expect(focusTopics).toEqual(dummyFocusTopics);
    });

    const req = httpMock.expectOne(baseUrl);

    expect(req.request.method).toBe('GET');
    req.flush(dummyFocusTopics);
  });

  /**
   * Test fetching a single focus topic by ID
   * Verifies that the service correctly retrieves a specific focus topic
   */
  it('should get a focus topic by id', () => {
    const dummyFocusTopic: FocusTopic = {
      idFocusTopic: 1,
      name: 'Focus1',
      actionField: { idActionField: 1, name: 'Field1', goal: 'Goal1' }
    };

    service.getFocusTopic(1).subscribe(focusTopic => {
      expect(focusTopic).toEqual(dummyFocusTopic);
    });

    const req = httpMock.expectOne(baseUrl + '/1');

    expect(req.request.method).toBe('GET');
    req.flush(dummyFocusTopic);
  });

  /**
   * Test creating a new focus topic
   * Verifies that the service correctly sends POST request to create a focus topic
   */
  it('should add a focus topic', () => {
    const newFocusTopic: FocusTopic = {
      idFocusTopic: 3,
      name: 'Focus3',
      actionField: { idActionField: 3, name: 'Field3', goal: 'Goal3' }
    };

    service.addFocusTopic(newFocusTopic).subscribe(focusTopic => {
      expect(focusTopic).toEqual(newFocusTopic);
    });

    const req = httpMock.expectOne(baseUrl);

    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual(newFocusTopic);
    req.flush(newFocusTopic);
  });

  /**
   * Test deleting a focus topic
   * Verifies that the service correctly sends DELETE request to remove a focus topic
   */
  it('should delete a focus topic', () => {
    const idToDelete = 3;

    service.deleteFocusTopic(idToDelete).subscribe(response => {
      expect(response).toBeNull();
    });

    const req = httpMock.expectOne(baseUrl + '/' + idToDelete);

    expect(req.request.method).toBe('DELETE');
    expect(req.request.body).toBeNull();
    req.flush(null);
  });

  /**
   * Test updating an existing focus topic
   * Verifies that the service correctly sends PUT request to update a focus topic
   */
  it('should update a focus topic', () => {
    const updatedFocusTopic: FocusTopic = {
      idFocusTopic: 2,
      name: 'UpdatedFocus',
      actionField: { idActionField: 2, name: 'Field2', goal: 'Goal2' }
    };

    service.updateFocusTopic(updatedFocusTopic).subscribe(focusTopic => {
      expect(focusTopic).toEqual(updatedFocusTopic);
    });

    const req = httpMock.expectOne(baseUrl + '/' + updatedFocusTopic.idFocusTopic);
    
    expect(req.request.method).toBe('PUT');
    expect(req.request.body).toEqual(updatedFocusTopic);
    req.flush(updatedFocusTopic);
  });
});
