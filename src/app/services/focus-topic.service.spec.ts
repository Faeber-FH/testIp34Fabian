import { TestBed } from '@angular/core/testing';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { FocusTopicService } from './focus-topic.service';
import { environment } from '../../environments/environment';
import { FocusTopic } from '../models/focus-topic.model';
import { provideHttpClient } from '@angular/common/http';

describe('FocusTopicService', () => {
  let service: FocusTopicService;
  let httpMock: HttpTestingController;
  const baseUrl = `${environment.apiBase}/focusTopics`;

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

  afterEach(() => {
    httpMock.verify();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should get all focus topics', () => {
    const dummyFocusTopics: FocusTopic[] = [
      { idFocusTopic: 1, name: 'Focus1', actionField: { idActionField: 1, name: 'Field1', goal: 'Goal1' } },
      { idFocusTopic: 2, name: 'Focus2', actionField: { idActionField: 2, name: 'Field2', goal: 'Goal2' } }
    ];

    service.getFocusTopics().subscribe(focusTopics => {
      expect(focusTopics.length).toBe(2);
      expect(focusTopics).toEqual(dummyFocusTopics);
    });

    const req = httpMock.expectOne(baseUrl + '/all');
    expect(req.request.method).toBe('GET');
    req.flush(dummyFocusTopics);
  });

  it('should get a focus topic by id', () => {
    const dummyFocusTopic: FocusTopic = {
      idFocusTopic: 1,
      name: 'Focus1',
      actionField: { idActionField: 1, name: 'Field1', goal: 'Goal1' }
    };

    service.getFocusTopic(1).subscribe(focusTopic => {
      expect(focusTopic).toEqual(dummyFocusTopic);
    });

    const req = httpMock.expectOne(baseUrl + '/get/1');
    expect(req.request.method).toBe('GET');
    req.flush(dummyFocusTopic);
  });

  it('should add a focus topic', () => {
    const newFocusTopic: FocusTopic = {
      idFocusTopic: 3,
      name: 'Focus3',
      actionField: { idActionField: 3, name: 'Field3', goal: 'Goal3' }
    };

    service.addFocusTopic(newFocusTopic).subscribe(focusTopic => {
      expect(focusTopic).toEqual(newFocusTopic);
    });

    const req = httpMock.expectOne(baseUrl + '/add');
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual(newFocusTopic);
    req.flush(newFocusTopic);
  });

  it('should delete a focus topic', () => {
    const idToDelete = 3;

    service.deleteFocusTopic(idToDelete).subscribe(response => {
      expect(response).toBeNull();
    });

    const req = httpMock.expectOne(baseUrl + '/delete');
    expect(req.request.method).toBe('DELETE');
    expect(req.request.body).toBe(idToDelete);
    req.flush(null);
  });

  it('should update a focus topic', () => {
    const updatedFocusTopic: FocusTopic = {
      idFocusTopic: 2,
      name: 'UpdatedFocus',
      actionField: { idActionField: 2, name: 'Field2', goal: 'Goal2' }
    };

    service.updateFocusTopic(updatedFocusTopic).subscribe(focusTopic => {
      expect(focusTopic).toEqual(updatedFocusTopic);
    });

    const req = httpMock.expectOne(baseUrl + '/update');
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual(updatedFocusTopic);
    req.flush(updatedFocusTopic);
  });
});
