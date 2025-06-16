import { TestBed } from '@angular/core/testing';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { WorkItemService } from './work-item.service';
import { environment } from '../../../environments/environment';
import { WorkItem } from '../../models/work-item.model';
import { provideHttpClient } from '@angular/common/http';

/**
 * Test suite for WorkItemService
 *
 * Tests the functionality of the work item service including:
 * - Service initialization
 * - CRUD operations (Create, Read, Update, Delete)
 * - HTTP request/response handling
 * - Error handling and HTTP request verification
 */
describe('WorkItemService', () => {
  let service: WorkItemService;
  let httpMock: HttpTestingController;
  const baseUrl = `${environment.apiBase}/workItems`;

  /**
   * Set up the test environment before each test
   * Creates mock services and configures the testing module
   */
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        WorkItemService,
        provideHttpClient(),
        provideHttpClientTesting()
      ]
    });

    service = TestBed.inject(WorkItemService);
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
   * Test fetching all work items
   * Verifies that the service correctly retrieves a list of work items from the API
   */
  it('should get all work items', () => {
    const dummyWorkItems: WorkItem[] = [
      {
        idWorkItem: 1,
        identifier: 'WI-001',
        name: 'WorkItem1',
        description: 'Description1',
        owner: 'Owner1',
        progress: 50,
        points: 10,
        state: { idState: 1, name: 'Open' },
        focusTopic: { idFocusTopic: 1, name: 'Topic1', actionField: { idActionField: 1, name: 'Field1', goal: 'Goal1' } },
        category: { idCategory: 1, name: 'Category1' }
      },
      {
        idWorkItem: 2,
        identifier: 'WI-002',
        name: 'WorkItem2',
        description: 'Description2',
        owner: 'Owner2',
        progress: 75,
        points: 20,
        state: { idState: 2, name: 'In Progress' },
        focusTopic: { idFocusTopic: 2, name: 'Topic2', actionField: { idActionField: 2, name: 'Field2', goal: 'Goal2' } },
        category: { idCategory: 2, name: 'Category2' }
      }
    ];

    service.getWorkItems().subscribe(workItems => {
      expect(workItems.length).toBe(2);
      expect(workItems).toEqual(dummyWorkItems);
    });

    const req = httpMock.expectOne(baseUrl);

    expect(req.request.method).toBe('GET');
    req.flush(dummyWorkItems);
  });

  /**
   * Test fetching a single work item by ID
   * Verifies that the service correctly retrieves a specific work item
   */
  it('should get a work item by id', () => {
    const dummyWorkItem: WorkItem = {
      idWorkItem: 1,
      identifier: 'WI-001',
      name: 'WorkItem1',
      description: 'Description1',
      owner: 'Owner1',
      progress: 50,
      points: 10,
      state: { idState: 1, name: 'Open' },
      focusTopic: { idFocusTopic: 1, name: 'Topic1', actionField: { idActionField: 1, name: 'Field1', goal: 'Goal1' } },
      category: { idCategory: 1, name: 'Category1' }
    };

    service.getWorkItem(1).subscribe(workItem => {
      expect(workItem).toEqual(dummyWorkItem);
    });

    const req = httpMock.expectOne(baseUrl + '/1');

    expect(req.request.method).toBe('GET');
    req.flush(dummyWorkItem);
  });

  /**
   * Test creating a new work item
   * Verifies that the service correctly sends POST request to create a work item
   */
  it('should add a work item', () => {
    const newWorkItem: WorkItem = {
      idWorkItem: 3,
      identifier: 'WI-003',
      name: 'WorkItem3',
      description: 'Description3',
      owner: 'Owner3',
      progress: 0,
      points: 15,
      state: { idState: 3, name: 'New' },
      focusTopic: { idFocusTopic: 3, name: 'Topic3', actionField: { idActionField: 3, name: 'Field3', goal: 'Goal3' } },
      category: { idCategory: 3, name: 'Category3' }
    };

    service.addWorkItem(newWorkItem).subscribe(workItem => {
      expect(workItem).toEqual(newWorkItem);
    });

    const req = httpMock.expectOne(baseUrl);

    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual(newWorkItem);
    req.flush(newWorkItem);
  });

  /**
   * Test deleting a work item
   * Verifies that the service correctly sends DELETE request to remove a work item
   */
  it('should delete a work item', () => {
    const idToDelete = 3;

    service.deleteWorkItem(idToDelete).subscribe(response => {
      expect(response).toBeNull();
    });

    const req = httpMock.expectOne(baseUrl + '/' + idToDelete);

    expect(req.request.method).toBe('DELETE');
    expect(req.request.body).toBeNull();
    req.flush(null);
  });

  /**
   * Test updating an existing work item
   * Verifies that the service correctly sends PUT request to update a work item
   */
  it('should update a work item', () => {
    const updatedWorkItem: WorkItem = {
      idWorkItem: 2,
      identifier: 'WI-002',
      name: 'UpdatedWorkItem',
      description: 'UpdatedDescription',
      owner: 'Owner2',
      progress: 100,
      points: 25,
      state: { idState: 2, name: 'In Progress' },
      focusTopic: { idFocusTopic: 2, name: 'Topic2', actionField: { idActionField: 2, name: 'Field2', goal: 'Goal2' } },
      category: { idCategory: 2, name: 'Category2' }
    };

    service.updateWorkItem(updatedWorkItem).subscribe(workItem => {
      expect(workItem).toEqual(updatedWorkItem);
    });

    const req = httpMock.expectOne(baseUrl + '/' + updatedWorkItem.idWorkItem);
    
    expect(req.request.method).toBe('PUT');
    expect(req.request.body).toEqual(updatedWorkItem);
    req.flush(updatedWorkItem);
  });
});
