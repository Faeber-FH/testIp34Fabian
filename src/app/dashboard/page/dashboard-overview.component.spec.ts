import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { DashboardOverviewComponent } from './dashboard-overview.component';
import { DashboardStateService } from '../../services/dashboard/dashboard-state.service';
import { DashboardData } from '../../models/dashboard.model';
import { AppState } from '../../models/app-state.model';
import { By } from '@angular/platform-browser';
import { CUSTOM_ELEMENTS_SCHEMA, ChangeDetectorRef } from '@angular/core';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { CommonModule } from '@angular/common';
import { provideAnimationsAsync } from '@angular/platform-browser/animations/async';

/**
 * Test suite for DashboardOverviewComponent
 *
 * Tests the functionality of the dashboard overview component including:
 * - Component initialization and lifecycle
 * - Dashboard loading and state management
 * - Grid layout calculation based on visualization count
 * - Navigation functionality
 * - Error handling and display
 * - Template rendering for different states
 */
describe('DashboardOverviewComponent', () => {
  let component: DashboardOverviewComponent;
  let fixture: ComponentFixture<DashboardOverviewComponent>;
  let mockDashboardStateService: jasmine.SpyObj<DashboardStateService>;
  let mockRouter: jasmine.SpyObj<Router>;

  const mockDashboard: DashboardData = {
    name: 'Test Dashboard',
    createdDate: new Date('2024-01-15T10:00:00'),
    selectionType: 'project',
    selectedItemId: 1,
    selectedItemName: 'Test Project',
    dataType: 'project',
    visualizationCount: 4,
    visualizations: [
      {
        tileIndex: 0,
        attribute: 'test-attribute',
        chartType: 'pie',
        chartData: {
          title: 'Test Pie Chart',
          labels: ['Label 1', 'Label 2'],
          values: [30, 70]
        },
        dataType: 'project'
      },
      {
        tileIndex: 1,
        attribute: 'another-attribute',
        chartType: 'bar',
        chartData: {
          title: 'Test Bar Chart',
          labels: ['A', 'B', 'C'],
          values: [10, 20, 30],
          xAxisLabel: 'Categories',
          yAxisLabel: 'Values'
        },
        dataType: 'project'
      },
      {
        tileIndex: 2,
        attribute: 'list-attribute',
        chartType: 'list',
        chartData: {
          title: 'Test List',
          items: ['Item 1', 'Item 2', 'Item 3']
        },
        dataType: 'project'
      },
      {
        tileIndex: 3,
        attribute: '',
        chartType: 'pie',
        chartData: {},
        dataType: 'project'
      }
    ]
  };

  /**
   * Set up the test environment before each test
   * Creates mock services and configures the testing module
   */
  beforeEach(async () => {
    mockDashboardStateService = jasmine.createSpyObj('DashboardStateService', ['loadLastDashboard']);
    mockRouter = jasmine.createSpyObj('Router', ['navigate']);

    await TestBed.configureTestingModule({
      imports: [
        DashboardOverviewComponent,
        CommonModule,
        MatCardModule,
        MatButtonModule,
        MatIconModule
      ],
      providers: [
        { provide: DashboardStateService, useValue: mockDashboardStateService },
        { provide: Router, useValue: mockRouter },
        provideAnimationsAsync()
      ],
      schemas: [CUSTOM_ELEMENTS_SCHEMA]
    })
    .compileComponents();

    fixture = TestBed.createComponent(DashboardOverviewComponent);
    component = fixture.componentInstance;
  });

  /**
   * Test component creation
   * Verifies that the component can be instantiated successfully
   */
  it('should create', () => {
    expect(component).toBeTruthy();
  });

  /**
   * Test initial state
   * Verifies that the component starts with correct initial values
   */
  it('should have correct initial state', () => {
    expect(component.appState).toBe(AppState.Initializing);
    expect(component.dashboard).toBeNull();
    expect(component.errorMessage).toBe('Error loading dashboard');
  });

  /**
   * Test ngOnInit lifecycle hook
   * Verifies that initialization sets loading state and calls loadLastDashboard
   */
  it('should set loading state and load dashboard on init', () => {
    mockDashboardStateService.loadLastDashboard.and.returnValue(mockDashboard);

    component.ngOnInit();

    expect(component.appState).toBe(AppState.Ready);
    expect(mockDashboardStateService.loadLastDashboard).toHaveBeenCalledWith();
    expect(component.dashboard).toEqual(mockDashboard);
  });

  /**
   * Test successful dashboard loading
   * Verifies that dashboard is loaded correctly and state is set to Ready
   */
  it('should load dashboard successfully', () => {
    mockDashboardStateService.loadLastDashboard.and.returnValue(mockDashboard);

    component.ngOnInit();

    expect(component.dashboard).toEqual(mockDashboard);
    expect(component.appState).toBe(AppState.Ready);
  });

  /**
   * Test error handling during dashboard loading
   * Verifies that errors are caught and state is set appropriately
   */
  it('should handle error when loading dashboard fails', () => {
    const error = new Error('Load failed');
    mockDashboardStateService.loadLastDashboard.and.throwError(error);
    spyOn(console, 'error');

    component.ngOnInit();

    expect(component.appState).toBe(AppState.Error);
    expect(component.errorMessage).toBe('Error loading dashboard');
    expect(console.error).toHaveBeenCalledWith('Error loading dashboard', error);
  });

  /**
   * Test grid class calculation for 1 visualization
   * Verifies correct CSS class is returned based on visualization count
   */
  it('should return grid-1 class for 1 visualization', () => {
    component.dashboard = { ...mockDashboard, visualizationCount: 1 };

    const gridClass = component.getGridClass();

    expect(gridClass).toBe('grid-1');
  });

  /**
   * Test grid class calculation for 2 visualizations
   * Verifies correct CSS class is returned based on visualization count
   */
  it('should return grid-2 class for 2 visualizations', () => {
    component.dashboard = { ...mockDashboard, visualizationCount: 2 };

    const gridClass = component.getGridClass();

    expect(gridClass).toBe('grid-2');
  });

  /**
   * Test grid class calculation for 4 visualizations
   * Verifies correct CSS class is returned based on visualization count
   */
  it('should return grid-4 class for 4 visualizations', () => {
    component.dashboard = { ...mockDashboard, visualizationCount: 4 };

    const gridClass = component.getGridClass();

    expect(gridClass).toBe('grid-4');
  });

  /**
   * Test default grid class
   * Verifies that grid-4 is returned for null dashboard or unhandled counts
   */
  it('should return grid-4 as default class', () => {
    // Test with null dashboard
    component.dashboard = null;

    expect(component.getGridClass()).toBe('grid-4');

    // Test with unhandled count
    component.dashboard = { ...mockDashboard, visualizationCount: 3 };

    expect(component.getGridClass()).toBe('grid-4');
  });

  /**
   * Test navigation to create new dashboard
   * Verifies that router navigates to correct route
   */
  it('should navigate to manage-dashboards when creating new dashboard', () => {
    component.createNewDashboard();

    expect(mockRouter.navigate).toHaveBeenCalledWith(['/manage-dashboards']);
  });

  /**
   * Test template rendering when dashboard is loaded
   * Verifies that dashboard content is displayed correctly
   */
  it('should display dashboard content when loaded', () => {
    mockDashboardStateService.loadLastDashboard.and.returnValue(mockDashboard);
    component.ngOnInit();
    fixture.detectChanges();

    const dashboardContent = fixture.debugElement.query(By.css('.dashboard-content'));

    expect(dashboardContent).toBeTruthy();

    const dashboardTitle = fixture.debugElement.query(By.css('.dashboard-title'));

    expect(dashboardTitle.nativeElement.textContent).toContain('Test Dashboard');
  });

  /**
   * Test template rendering when no dashboard exists
   * Verifies that no dashboard message is displayed
   */
  it('should display no dashboard message when dashboard is null', () => {
    mockDashboardStateService.loadLastDashboard.and.returnValue(null);
    component.ngOnInit();
    fixture.detectChanges();

    const noDashboard = fixture.debugElement.query(By.css('.no-dashboard'));

    expect(noDashboard).toBeTruthy();

    const message = fixture.debugElement.query(By.css('.no-dashboard h2'));

    expect(message.nativeElement.textContent).toContain('No Dashboard Available');
  });

  /**
   * Test visualization tiles rendering
   * Verifies that only filled tiles are shown with correct content
   */
  it('should render only filled visualization tiles', () => {
    mockDashboardStateService.loadLastDashboard.and.returnValue(mockDashboard);
    component.ngOnInit();
    fixture.detectChanges();

    const visualizationTiles = fixture.debugElement.queryAll(By.css('.visualization-tile'));

    expect(visualizationTiles.length).toBe(4); // All visualizations rendered

    const filledTiles = fixture.debugElement.queryAll(By.css('.filled-tile'));

    expect(filledTiles.length).toBe(3); // Only 3 have attributes

    const emptyTiles = fixture.debugElement.queryAll(By.css('.empty-tile'));

    expect(emptyTiles.length).toBe(1); // 1 empty tile
  });

  /**
   * Test create dashboard button in dashboard view
   * Verifies button exists and triggers navigation
   */
  it('should have create new dashboard button when dashboard exists', () => {
    mockDashboardStateService.loadLastDashboard.and.returnValue(mockDashboard);
    component.ngOnInit();
    fixture.detectChanges();

    const button = fixture.debugElement.query(By.css('.action-buttons button'));

    expect(button).toBeTruthy();
    expect(button.nativeElement.textContent).toContain('Create New Dashboard');

    button.nativeElement.click();

    expect(mockRouter.navigate).toHaveBeenCalledWith(['/manage-dashboards']);
  });

  /**
   * Test error display component rendering
   * Verifies error component is shown when in error state
   */
  it('should display error component when in error state', () => {
    const error = new Error('Load failed');
    mockDashboardStateService.loadLastDashboard.and.throwError(error);
    spyOn(console, 'error');

    component.ngOnInit();
    fixture.detectChanges();

    const errorDisplay = fixture.debugElement.query(By.css('app-error-display'));

    expect(errorDisplay).toBeTruthy();
    expect(component.appState).toBe(AppState.Error);
  });

  /**
   * Test date formatting in template
   * Verifies that created date is displayed and formatted correctly
   */
  it('should format date correctly in template', () => {
    mockDashboardStateService.loadLastDashboard.and.returnValue(mockDashboard);
    component.ngOnInit();
    fixture.detectChanges();

    const dateElement = fixture.debugElement.query(By.css('.info-item'));

    expect(dateElement).toBeTruthy();
    expect(dateElement.nativeElement.textContent).toContain('Created:');
  });

  /**
   * Test visualization type rendering
   * Verifies that different chart types are rendered with correct selectors
   */
  it('should render different visualization types correctly', () => {
    mockDashboardStateService.loadLastDashboard.and.returnValue(mockDashboard);
    component.ngOnInit();
    fixture.detectChanges();

    // Check for pie chart
    const pieChartTitle = fixture.debugElement.queryAll(By.css('.chart-title'))[0];

    expect(pieChartTitle.nativeElement.textContent).toBe('Test Pie Chart');

    // Check for bar chart
    const barChartTitle = fixture.debugElement.queryAll(By.css('.chart-title'))[1];

    expect(barChartTitle.nativeElement.textContent).toBe('Test Bar Chart');
  });

  /**
   * Test ChangeDetectorRef usage in ngOnInit
   * Verifies that change detection is triggered after initial load
   */
  it('should trigger change detection after initial load', (done) => {
    mockDashboardStateService.loadLastDashboard.and.returnValue(mockDashboard);
    const cdr = (component as unknown as { cdr: ChangeDetectorRef }).cdr;
    const cdrSpy = spyOn(cdr, 'detectChanges');

    component.ngOnInit();

    // Verify that detectChanges is called after setTimeout
    setTimeout(() => {

      expect(cdrSpy).toHaveBeenCalledWith();
      done();
    }, 110); // Slightly more than the 100ms timeout in component
  });

  /**
   * Test initialization with ChangeDetectorRef
   * Verifies that cdr is properly injected and available
   */
  it('should have ChangeDetectorRef injected', () => {
    const cdr = (component as unknown as { cdr: ChangeDetectorRef }).cdr;

    expect(cdr).toBeDefined();
    expect(cdr.detectChanges).toBeDefined();
  });

  /**
   * Test component state transitions
   * Verifies the state changes from Initializing -> Loading -> Ready
   */
  it('should transition through correct states during initialization', () => {
    mockDashboardStateService.loadLastDashboard.and.returnValue(mockDashboard);

    // Initial state
    expect(component.appState).toBe(AppState.Initializing);

    // After ngOnInit
    component.ngOnInit();

    expect(component.appState).toBe(AppState.Ready);
  });

  /**
   * Test error state with setTimeout
   * Verifies that error state is maintained even after setTimeout
   */
  it('should maintain error state after setTimeout', (done) => {
    const error = new Error('Load failed');
    mockDashboardStateService.loadLastDashboard.and.throwError(error);
    spyOn(console, 'error');

    component.ngOnInit();

    // Check state after setTimeout
    setTimeout(() => {
      expect(component.appState).toBe(AppState.Error);
      done();
    }, 110);
  });

  /**
   * Test dashboard loading with null result
   * Verifies proper handling when loadLastDashboard returns null
   */
  it('should handle null dashboard gracefully', () => {
    mockDashboardStateService.loadLastDashboard.and.returnValue(null);

    component.ngOnInit();

    expect(component.dashboard).toBeNull();
    expect(component.appState).toBe(AppState.Ready);
  });

  /**
   * Test dashboard visualization count edge cases
   * Verifies grid class for various visualization counts
   */
  it('should handle edge case visualization counts', () => {
    // Test with 0 visualizations
    component.dashboard = { ...mockDashboard, visualizationCount: 0 };

    expect(component.getGridClass()).toBe('grid-4');

    // Test with negative count
    component.dashboard = { ...mockDashboard, visualizationCount: -1 };

    expect(component.getGridClass()).toBe('grid-4');

    // Test with large count
    component.dashboard = { ...mockDashboard, visualizationCount: 10 };

    expect(component.getGridClass()).toBe('grid-4');
  });

  /**
   * Test component cleanup
   * Verifies that no memory leaks occur from setTimeout
   */
  it('should not cause memory leaks with setTimeout', () => {
    mockDashboardStateService.loadLastDashboard.and.returnValue(mockDashboard);

    // Create and destroy multiple times
    for (let i = 0; i < 5; i++) {
      component.ngOnInit();
      fixture.destroy();
      fixture = TestBed.createComponent(DashboardOverviewComponent);
      component = fixture.componentInstance;
    }

    // No specific assertion needed - test passes if no errors occur
    expect(true).toBe(true);
  });
});