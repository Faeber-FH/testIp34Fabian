import { TestBed } from '@angular/core/testing';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ActionFieldService } from './action-field.service';
import { environment } from '../../environments/environment';
import { ActionField } from '../models/action-field.model';
import { provideHttpClient } from '@angular/common/http';

describe('ActionFieldService', () => {
  let service: ActionFieldService;
  let httpMock: HttpTestingController;
  const baseUrl = `${environment.apiBase}/actionFields`;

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

  afterEach(() => {
    httpMock.verify();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should get all action fields', () => {
    const dummyActionFields: ActionField[] = [
      {idActionField: 1, name: 'Field1', goal: 'Goal1'},
      {idActionField: 2, name: 'Field2', goal: 'Goal2'}
    ];

    service.getActionFields().subscribe(fields => {
      expect(fields.length).toBe(2);
      expect(fields).toEqual(dummyActionFields);
    });

    const req = httpMock.expectOne(baseUrl + '/all');
    expect(req.request.method).toBe('GET');
    req.flush(dummyActionFields);
  });

  it('should get an action field by id', () => {
    const dummyActionField: ActionField = {idActionField: 1, name: 'Field1', goal: 'Goal1'};

    service.getActionField(1).subscribe(field => {
      expect(field).toEqual(dummyActionField);
    });

    const req = httpMock.expectOne(baseUrl + '/get/1');
    expect(req.request.method).toBe('GET');
    req.flush(dummyActionField);
  });

  it('should add an action field', () => {
    const newActionField: ActionField = {idActionField: 3, name: 'Field3', goal: 'Goal3'};

    service.addActionField(newActionField).subscribe(field => {
      expect(field).toEqual(newActionField);
    });

    const req = httpMock.expectOne(baseUrl + '/add');
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual(newActionField);
    req.flush(newActionField);
  });

  it('should delete an action field', () => {
    const idToDelete = 3;

    service.deleteActionField(idToDelete).subscribe(response => {
      expect(response).toBeNull();
    });

    const req = httpMock.expectOne(baseUrl + '/delete');
    expect(req.request.method).toBe('DELETE');
    expect(req.request.body).toBe(idToDelete);
    req.flush(null);
  });


  it('should update an action field', () => {
    const updatedActionField: ActionField = {idActionField: 2, name: 'UpdatedName', goal: 'UpdatedGoal'};

    service.updateActionField(updatedActionField).subscribe(field => {
      expect(field).toEqual(updatedActionField);
    });

    const req = httpMock.expectOne(baseUrl + '/update');
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual(updatedActionField);
    req.flush(updatedActionField);
  });
});
