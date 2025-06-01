import { ComponentFixture, TestBed, fakeAsync, tick } from '@angular/core/testing';
import { ProgramFormComponent } from './program-form.component';
import { ReactiveFormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { of, throwError } from 'rxjs';
import { ProgramService } from '../../../services/program/program.service';
import { AppState } from '../../../models/app-state.model';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { Program } from '../../../models/program.model';

/**
 * Test suite for ProgramFormComponent
 *
 * Tests the functionality of the program form component including:
 * - Form initialization in different modes (create, edit, view)
 * - Data loading and error handling
 * - Form submission for creating and updating programs
 * - Navigation and lifecycle management
 */
describe('ProgramFormComponent', () => {
  let component: ProgramFormComponent;
  let fixture: ComponentFixture<ProgramFormComponent>;
  let mockProgramService: jasmine.SpyObj<ProgramService>;
  let mockRouter: jasmine.SpyObj<Router>;
  let mockActivatedRoute: Partial<ActivatedRoute>;

  /**
   * Set up the test environment before each test
   * Creates mock services and configures the testing module
   */
  beforeEach(async () => {
    mockProgramService = jasmine.createSpyObj('ProgramService', [
      'getProgram',
      'addProgram',
      'updateProgram'
    ]);

    mockRouter = jasmine.createSpyObj('Router', ['navigate']);

    mockActivatedRoute = {
      snapshot: {
        paramMap: {
          get: jasmine.createSpy('get').and.returnValue(null),
          has: jasmine.createSpy('has').and.returnValue(false),
          getAll: jasmine.createSpy('getAll').and.returnValue([]),
          keys: []
        },
        url: []
      }
    } as unknown as Partial<ActivatedRoute>;

    await TestBed.configureTestingModule({
      imports: [ReactiveFormsModule, ProgramFormComponent, BrowserAnimationsModule],
      providers: [
        { provide: ProgramService, useValue: mockProgramService },
        { provide: Router, useValue: mockRouter },
        { provide: ActivatedRoute, useValue: mockActivatedRoute }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(ProgramFormComponent);
    component = fixture.componentInstance;
  });

  /**
   * Test component creation
   * Verifies that the component can be instantiated successfully
   */
  it('should create the component', () => {
    expect(component).toBeTruthy();
  });

  /**
   * Test form initialization in create mode
   * Verifies the form is properly initialized when creating a new program
   */
  it('should initialize form in create mode', () => {
    component.ngOnInit();
    expect(component.appState).toBe(AppState.Ready);
    expect(component.isEditMode).toBeFalse();
    expect(component.programForm).toBeDefined();
  });

  /**
   * Test loading program data in edit mode
   * Verifies that existing program data is loaded and populated in the form
   */
  it('should load program in edit mode', fakeAsync(() => {
    const mockProgram: Program = { idProgram: 1, name: 'Test Program' };
    (mockActivatedRoute.snapshot!.paramMap.get as jasmine.Spy).and.returnValue('1');
    mockProgramService.getProgram.and.returnValue(of(mockProgram));

    component.ngOnInit();
    tick();

    expect(component.isEditMode).toBeTrue();
    expect(mockProgramService.getProgram).toHaveBeenCalledWith(1);
    expect(component.programForm.value.name).toBe('Test Program');
  }));

  /**
   * Test error handling during program loading
   * Verifies that errors are properly handled when loading fails
   */
  it('should handle error on loadProgram', fakeAsync(() => {
    (mockActivatedRoute.snapshot!.paramMap.get as jasmine.Spy).and.returnValue('1');
    mockProgramService.getProgram.and.returnValue(throwError(() => new Error('404')));

    component.ngOnInit();
    tick();

    expect(component.appState).toBe(AppState.Error);
  }));

  /**
   * Test form submission for creating new program
   * Verifies that a new program is created and navigation occurs
   */
  it('should submit form and create program', fakeAsync(() => {
    component.ngOnInit();
    component.programForm.setValue({ idProgram: null, name: 'Test Program' });
    const newProgram: Program = { idProgram: 1, name: 'Test Program' };
    mockProgramService.addProgram.and.returnValue(of(newProgram));

    component.onSubmit();
    tick();

    expect(mockProgramService.addProgram).toHaveBeenCalled();
    expect(mockRouter.navigate).toHaveBeenCalledWith(['/manage-data']);
  }));

  /**
   * Test form submission for updating existing program
   * Verifies that the program is updated and navigation occurs
   */
  it('should submit form and update program in edit mode', fakeAsync(() => {
    component.isEditMode = true;
    component.programId = 1;
    component.programForm = component['fb'].group({
      idProgram: [1],
      name: ['Updated Program']
    });
    const updatedProgram: Program = { idProgram: 1, name: 'Updated Program' };
    mockProgramService.updateProgram.and.returnValue(of(updatedProgram));

    component.onSubmit();
    tick();

    expect(mockProgramService.updateProgram).toHaveBeenCalled();
    expect(mockRouter.navigate).toHaveBeenCalledWith(['/manage-data']);
  }));

  /**
   * Test cancel navigation in edit mode
   * Verifies correct navigation when canceling from edit mode
   */
  it('should navigate correctly on cancel in edit mode', () => {
    component.isEditMode = true;
    component.onCancel();
    expect(mockRouter.navigate).toHaveBeenCalledWith(['/manage-data']);
  });

  /**
   * Test cancel navigation in create mode
   * Verifies correct navigation when canceling from create mode
   */
  it('should navigate correctly on cancel in create mode', () => {
    component.isEditMode = false;
    component.onCancel();
    expect(mockRouter.navigate).toHaveBeenCalledWith(['/manage-data/add']);
  });

  /**
   * Test form control state in view mode
   * Verifies that form controls are properly disabled in read-only view mode
   */
  it('should disable form controls in view mode', fakeAsync(() => {
    const mockProgram: Program = { idProgram: 1, name: 'View Program' };
    (mockActivatedRoute.snapshot!.paramMap.get as jasmine.Spy).and.returnValue('1');
    // Mock the url property with a toString method that returns a string containing 'view'
    Object.defineProperty(mockActivatedRoute.snapshot, 'url', {
      value: {
        toString: () => 'manage-data/program/view/1'
      },
      configurable: true
    });
    mockProgramService.getProgram.and.returnValue(of(mockProgram));

    component.ngOnInit();
    tick();

    expect(component.isViewMode).toBeTrue();
    expect(component.programForm.get('name')?.disabled).toBeTrue();
  }));

  /**
   * Test component cleanup on destroy
   * Verifies that subscriptions are properly cleaned up to prevent memory leaks
   */
  it('should unsubscribe on destroy', () => {
    const spy = spyOn(component['destroy$'], 'next');
    const completeSpy = spyOn(component['destroy$'], 'complete');

    component.ngOnDestroy();

    expect(spy).toHaveBeenCalled();
    expect(completeSpy).toHaveBeenCalled();
  });
});
