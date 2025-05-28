import { ComponentFixture, TestBed, fakeAsync, tick } from '@angular/core/testing';
import { ProgramFormComponent } from './program-form.component';
import { ReactiveFormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { of, throwError } from 'rxjs';
import { ProgramService } from '../../services/program.service';
import { AppState } from '../../models/app-state.model';

describe('ProgramFormComponent', () => {
  let component: ProgramFormComponent;
  let fixture: ComponentFixture<ProgramFormComponent>;
  let mockProgramService: any;
  let mockRouter: any;
  let mockActivatedRoute: any;

  beforeEach(async () => {
    mockProgramService = {
      getProgram: jasmine.createSpy(),
      addProgram: jasmine.createSpy(),
      updateProgram: jasmine.createSpy()
    };

    mockRouter = {
      navigate: jasmine.createSpy()
    };

    mockActivatedRoute = {
      snapshot: {
        paramMap: {
          get: () => null
        },
        url: []
      }
    };

    await TestBed.configureTestingModule({
      imports: [ReactiveFormsModule, ProgramFormComponent],
      providers: [
        { provide: ProgramService, useValue: mockProgramService },
        { provide: Router, useValue: mockRouter },
        { provide: ActivatedRoute, useValue: mockActivatedRoute }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(ProgramFormComponent);
    component = fixture.componentInstance;
  });

  it('should create the component', () => {
    expect(component).toBeTruthy();
  });

  it('should initialize form in create mode', () => {
    component.ngOnInit();
    expect(component.appState).toBe(AppState.Ready);
    expect(component.isEditMode).toBeFalse();
    expect(component.programForm).toBeDefined();
  });

  it('should load program in edit mode', fakeAsync(() => {
    const mockProgram = { idProgram: 1, name: 'Test Program' };
    mockActivatedRoute.snapshot.paramMap.get = () => '1';
    mockProgramService.getProgram.and.returnValue(of(mockProgram));

    component.ngOnInit();
    tick();

    expect(component.isEditMode).toBeTrue();
    expect(mockProgramService.getProgram).toHaveBeenCalledWith(1);
    expect(component.programForm.value.name).toBe('Test Program');
  }));

  it('should handle error on loadProgram', fakeAsync(() => {
    mockActivatedRoute.snapshot.paramMap.get = () => '1';
    mockProgramService.getProgram.and.returnValue(throwError(() => new Error('404')));

    component.ngOnInit();
    tick();

    expect(component.appState).toBe(AppState.Error);
  }));

  it('should submit form and create program', fakeAsync(() => {
    component.ngOnInit();
    component.programForm.setValue({ idProgram: null, name: 'Test Program' });
    mockProgramService.addProgram.and.returnValue(of({}));

    component.onSubmit();
    tick();

    expect(mockProgramService.addProgram).toHaveBeenCalled();
    expect(mockRouter.navigate).toHaveBeenCalledWith(['/manage-data']);
  }));

  it('should submit form and update program in edit mode', fakeAsync(() => {
    component.isEditMode = true;
    component.programForm = component['fb'].group({
      idProgram: [1],
      name: ['Updated Program']
    });
    mockProgramService.updateProgram.and.returnValue(of({}));

    component.onSubmit();
    tick();

    expect(mockProgramService.updateProgram).toHaveBeenCalled();
    expect(mockRouter.navigate).toHaveBeenCalledWith(['/manage-data']);
  }));

  it('should navigate correctly on cancel in edit mode', () => {
    component.isEditMode = true;
    component.onCancel();
    expect(mockRouter.navigate).toHaveBeenCalledWith(['/manage-data']);
  });

  it('should navigate correctly on cancel in create mode', () => {
    component.isEditMode = false;
    component.onCancel();
    expect(mockRouter.navigate).toHaveBeenCalledWith(['/manage-data/add']);
  });

  it('should disable form controls in view mode', fakeAsync(() => {
    const mockProgram = { idProgram: 1, name: 'View Program' };
    mockActivatedRoute.snapshot.paramMap.get = () => '1';
    mockActivatedRoute.snapshot.url = [];
    mockActivatedRoute.snapshot.url.toString = () => 'view';
    mockProgramService.getProgram.and.returnValue(of(mockProgram));

    component.ngOnInit();
    tick();

    expect(component.isViewMode).toBeTrue();
    expect(component.programForm.get('name')?.disabled).toBeTrue();
  }));
});
