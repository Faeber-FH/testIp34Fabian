import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ReactiveFormsModule } from '@angular/forms';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { CreateDashboardComponent, DashboardVisualization, DashboardData } from './create-dashboard.component';
import { DashboardStateService } from '../../../services/dashboard/dashboard-state.service';
import { BehaviorSubject } from 'rxjs';

describe('CreateDashboardComponent', () => {
  let component: CreateDashboardComponent;
  let fixture: ComponentFixture<CreateDashboardComponent>;
  let dashboardStateService: jasmine.SpyObj<DashboardStateService>;
  let visualizationsSubject: BehaviorSubject<DashboardVisualization[]>;
  let currentDashboardSubject: BehaviorSubject<any>;

  beforeEach(async () => {
    // Create subjects for the mock service
    visualizationsSubject = new BehaviorSubject<DashboardVisualization[]>([]);
    currentDashboardSubject = new BehaviorSubject<any>(null);
    
    // Create spy object for DashboardStateService
    const dashboardStateServiceSpy = jasmine.createSpyObj('DashboardStateService', 
      ['updateDashboardName', 'initializeVisualizations', 'removeVisualizationFromTile'],
      {
        visualizations$: visualizationsSubject.asObservable(),
        currentDashboard$: currentDashboardSubject.asObservable(),
        currentDashboard: null
      }
    );

    await TestBed.configureTestingModule({
      imports: [CreateDashboardComponent, ReactiveFormsModule, BrowserAnimationsModule],
      providers: [
        { provide: DashboardStateService, useValue: dashboardStateServiceSpy }
      ]
    }).compileComponents();

    dashboardStateService = TestBed.inject(DashboardStateService) as jasmine.SpyObj<DashboardStateService>;
    fixture = TestBed.createComponent(CreateDashboardComponent);
    component = fixture.componentInstance;
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should initialize form on ngOnInit', () => {
    component.selectionType = 'program';
    component.selectedItemId = 1;
    component.selectedItemName = 'Test Program';
    component.visualizationCount = 4;
    
    component.ngOnInit();
    
    expect(component.dashboardForm).toBeDefined();
    expect(component.dashboardForm.get('dashboardName')).toBeDefined();
  });

  it('should generate correct dashboard title', () => {
    component.selectionType = 'focusTopic';
    component.selectedItemName = 'F1 - Test';
    component.visualizationCount = 4;
    
    component.ngOnInit();
    
    expect(component.dashboardTitle).toBe('Dashboard for Focus Topic: F1 - Test');
  });

  it('should initialize correct number of visualization tiles', () => {
    component.visualizationCount = 4;
    
    // Emit visualizations from the service
    const mockVisualizations: DashboardVisualization[] = Array(4).fill(null).map((_, index) => ({
      tileIndex: index,
      attribute: '',
      chartType: 'pie' as const,
      chartData: {},
      dataType: 'project' as const
    }));
    
    component.ngOnInit();
    visualizationsSubject.next(mockVisualizations);
    
    expect(component.visualizations.length).toBe(4);
    expect(component.visualizations.every(v => v.attribute === '')).toBe(true);
  });

  it('should emit selectVisualizationTile when tile is selected', () => {
    spyOn(component.selectVisualizationTile, 'emit');
    component.visualizationCount = 4;
    
    const mockVisualizations: DashboardVisualization[] = Array(4).fill(null).map((_, index) => ({
      tileIndex: index,
      attribute: '',
      chartType: 'pie' as const,
      chartData: {},
      dataType: 'project' as const
    }));
    
    component.ngOnInit();
    visualizationsSubject.next(mockVisualizations);
    
    component.onSelectTile(0);
    
    expect(component.selectVisualizationTile.emit).toHaveBeenCalledWith(0);
    expect(component.selectedTileIndex).toBe(0);
  });

  it('should not allow save when form is invalid', () => {
    component.ngOnInit();
    component.dashboardForm.patchValue({ dashboardName: '' });
    
    expect(component.canSave).toBe(false);
  });

  it('should not allow save when tiles are not filled', () => {
    component.visualizationCount = 2;
    
    const mockVisualizations: DashboardVisualization[] = Array(2).fill(null).map((_, index) => ({
      tileIndex: index,
      attribute: '',
      chartType: 'pie' as const,
      chartData: {},
      dataType: 'project' as const
    }));
    
    component.ngOnInit();
    visualizationsSubject.next(mockVisualizations);
    component.dashboardForm.patchValue({ dashboardName: 'Test Dashboard' });
    
    expect(component.canSave).toBe(false);
  });

  it('should allow save when form is valid and all tiles are filled', () => {
    component.visualizationCount = 1;
    
    const mockVisualizations: DashboardVisualization[] = [{
      tileIndex: 0,
      attribute: 'name',
      chartType: 'pie' as const,
      chartData: {},
      dataType: 'project' as const
    }];
    
    component.ngOnInit();
    visualizationsSubject.next(mockVisualizations);
    component.dashboardForm.patchValue({ dashboardName: 'Test Dashboard' });
    
    expect(component.canSave).toBe(true);
  });

  it('should emit cancelDashboard when cancel is clicked', () => {
    spyOn(component.cancelDashboard, 'emit');
    
    component.onCancel();
    
    expect(component.cancelDashboard.emit).toHaveBeenCalled();
  });

  it('should emit saveDashboard with correct data when save is clicked', () => {
    spyOn(component.saveDashboard, 'emit');
    component.selectionType = 'program';
    component.selectedItemId = 1;
    component.selectedItemName = 'Test Program';
    component.visualizationCount = 1;
    
    const mockVisualizations: DashboardVisualization[] = [{
      tileIndex: 0,
      attribute: 'name',
      chartType: 'pie' as const,
      chartData: {},
      dataType: 'project' as const
    }];
    
    // Set up the mock dashboard that the service should return
    const mockDashboard: DashboardData = {
      name: 'Test Dashboard',
      selectionType: 'program',
      selectedItemId: 1,
      selectedItemName: 'Test Program',
      visualizationCount: 1,
      visualizations: mockVisualizations,
      createdDate: new Date()
    };
    
    // Configure the spy to return the mock dashboard
    Object.defineProperty(dashboardStateService, 'currentDashboard', {
      get: jasmine.createSpy('currentDashboard').and.returnValue(mockDashboard)
    });
    
    component.ngOnInit();
    visualizationsSubject.next(mockVisualizations);
    
    component.dashboardForm.patchValue({ dashboardName: 'Test Dashboard' });
    
    component.onSave();
    
    expect(component.saveDashboard.emit).toHaveBeenCalledWith(jasmine.objectContaining({
      name: 'Test Dashboard',
      selectionType: 'program',
      selectedItemId: 1,
      selectedItemName: 'Test Program',
      visualizationCount: 1
    }));
  });

  it('should return correct grid class based on visualization count', () => {
    component.visualizationCount = 1;
    expect(component.getGridClass()).toBe('grid-1');
    
    component.visualizationCount = 2;
    expect(component.getGridClass()).toBe('grid-2');
    
    component.visualizationCount = 4;
    expect(component.getGridClass()).toBe('grid-4');
  });

  it('should remove visualization when removeVisualization is called', () => {
    component.visualizationCount = 2;
    
    const mockVisualizations: DashboardVisualization[] = [
      {
        tileIndex: 0,
        attribute: 'name',
        chartType: 'pie' as const,
        chartData: {},
        dataType: 'project' as const
      },
      {
        tileIndex: 1,
        attribute: '',
        chartType: 'pie' as const,
        chartData: {},
        dataType: 'project' as const
      }
    ];
    
    // Set up the spy to simulate the behavior of removeVisualizationFromTile
    dashboardStateService.removeVisualizationFromTile.and.callFake((tileIndex: number) => {
      const currentVisualizations = [...mockVisualizations];
      if (tileIndex >= 0 && tileIndex < currentVisualizations.length) {
        currentVisualizations[tileIndex] = {
          tileIndex: tileIndex,
          attribute: '',
          chartType: 'pie',
          chartData: {},
          dataType: currentVisualizations[tileIndex].dataType
        };
        visualizationsSubject.next(currentVisualizations);
      }
    });
    
    component.ngOnInit();
    visualizationsSubject.next(mockVisualizations);
    
    component.removeVisualization(0);
    
    expect(dashboardStateService.removeVisualizationFromTile).toHaveBeenCalledWith(0);
    expect(component.visualizations[0].attribute).toBe('');
  });
});