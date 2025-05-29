import { TestBed } from '@angular/core/testing';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ColorService } from './color.service';
import { environment } from '../../environments/environment';
import { Color } from '../models/color.model';
import { provideHttpClient } from '@angular/common/http';

describe('ColorService', () => {
  let service: ColorService;
  let httpMock: HttpTestingController;
  const baseUrl = `${environment.apiBase}/colors`;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        ColorService,
        provideHttpClient(),
        provideHttpClientTesting()
      ]
    });

    service = TestBed.inject(ColorService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should get all colors', () => {
    const dummyColors: Color[] = [
      {idColor: 1, name: 'Red'},
      {idColor: 2, name: 'Blue'}
    ];

    service.getColors().subscribe(colors => {
      expect(colors.length).toBe(2);
      expect(colors).toEqual(dummyColors);
    });

    const req = httpMock.expectOne(baseUrl + '/all');
    expect(req.request.method).toBe('GET');
    req.flush(dummyColors);
  });
});
