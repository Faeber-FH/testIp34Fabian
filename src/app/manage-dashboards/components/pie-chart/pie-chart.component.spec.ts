import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SimpleChange, DebugElement, ElementRef } from '@angular/core';
import { PieChartComponent } from './pie-chart.component';
import { NgxChartsModule } from '@swimlane/ngx-charts';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { By } from '@angular/platform-browser';
import { standardColorScheme } from '../../../models/color-scheme.model';

/**
 * Test suite for PieChartComponent
 *
 * Tests the functionality of the pie chart component including:
 * - Component initialization
 * - Data transformation and formatting
 * - Input validation and error handling
 * - Event handling (select, activate, deactivate)
 * - Chart configuration and rendering
 * - Resize observer setup and handling
 * - Edge cases and error handling
 */
describe('PieChartComponent', () => {
  let component: PieChartComponent;
  let fixture: ComponentFixture<PieChartComponent>;
  let chartElement: DebugElement;

  /**
   * Set up the test environment before each test
   * Creates component instance and configures the testing module
   */
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        PieChartComponent,
        NgxChartsModule,
        BrowserAnimationsModule
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(PieChartComponent);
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
   * Test default values initialization
   * Verifies that all properties are initialized with correct default values
   */
  it('should initialize with default values', () => {
    expect(component.data).toEqual([]);
    expect(component.labels).toEqual([]);
    expect(component.chartData).toEqual([]);
    expect(component.gradient).toBe(false);
    expect(component.showLegend).toBe(false);
    expect(component.showLabels).toBe(true);
    expect(component.isDoughnut).toBe(false);
    expect(component.colorScheme).toEqual(standardColorScheme);
  });

  /**
   * Test data formatting with valid inputs
   * Verifies that data and labels are correctly transformed into chart data format
   */
  it('should format chart data correctly when data and labels are provided', () => {
    const testData = [10, 20, 30];
    const testLabels = ['Label1', 'Label2', 'Label3'];

    component.data = testData;
    component.labels = testLabels;
    component.ngOnChanges({
      data: new SimpleChange(null, testData, true),
      labels: new SimpleChange(null, testLabels, true)
    });

    expect(component.chartData.length).toBe(3);
    expect(component.chartData[0]).toEqual({ name: 'Label1', value: 10 });
    expect(component.chartData[1]).toEqual({ name: 'Label2', value: 20 });
    expect(component.chartData[2]).toEqual({ name: 'Label3', value: 30 });
  });

  /**
   * Test handling of mismatched data and labels arrays
   * Verifies that the component handles invalid input gracefully
   */
  it('should handle mismatched data and labels arrays', () => {
    const consoleSpy = spyOn(console, 'warn');
    const testData = [10, 20, 30];
    const testLabels = ['Label1', 'Label2'];

    component.data = testData;
    component.labels = testLabels;
    component.ngOnChanges({
      data: new SimpleChange(null, testData, true),
      labels: new SimpleChange(null, testLabels, true)
    });

    expect(component.chartData).toEqual([]);
    expect(consoleSpy).toHaveBeenCalledWith('PieChartComponent: Data and labels arrays must have the same length.');
  });

  /**
   * Test ngOnChanges hook with data changes
   * Verifies that the component updates when input data changes
   */
  it('should update chart data when data input changes', () => {
    const initialData = [10, 20];
    const initialLabels = ['A', 'B'];
    const newData = [30, 40, 50];
    const newLabels = ['X', 'Y', 'Z'];

    component.data = initialData;
    component.labels = initialLabels;
    component.ngOnChanges({
      data: new SimpleChange(null, initialData, true),
      labels: new SimpleChange(null, initialLabels, true)
    });

    expect(component.chartData.length).toBe(2);

    component.data = newData;
    component.labels = newLabels;
    component.ngOnChanges({
      data: new SimpleChange(initialData, newData, false),
      labels: new SimpleChange(initialLabels, newLabels, false)
    });

    expect(component.chartData.length).toBe(3);
    expect(component.chartData[0]).toEqual({ name: 'X', value: 30 });
  });

  /**
   * Test handling of empty data arrays
   * Verifies that the component handles empty inputs correctly
   */
  it('should handle empty data and labels arrays', () => {
    component.data = [];
    component.labels = [];
    component.ngOnChanges({
      data: new SimpleChange(null, [], true),
      labels: new SimpleChange(null, [], true)
    });

    expect(component.chartData).toEqual([]);
  });

  /**
   * Test onSelect event handler
   * Verifies that the select event is handled correctly
   */
  it('should handle onSelect event', () => {
    const consoleSpy = spyOn(console, 'log');
    const testData = { name: 'Test', value: 100 };

    component.onSelect(testData);

    expect(consoleSpy).toHaveBeenCalledWith('Item clicked', testData);
  });

  /**
   * Test onActivate event handler
   * Verifies that the activate event is handled correctly
   */
  it('should handle onActivate event', () => {
    const consoleSpy = spyOn(console, 'log');
    const testData = { name: 'Test', value: 100 };

    component.onActivate(testData);

    expect(consoleSpy).toHaveBeenCalledWith('Activate', testData);
  });

  /**
   * Test onDeactivate event handler
   * Verifies that the deactivate event is handled correctly
   */
  it('should handle onDeactivate event', () => {
    const consoleSpy = spyOn(console, 'log');
    const testData = { name: 'Test', value: 100 };

    component.onDeactivate(testData);

    expect(consoleSpy).toHaveBeenCalledWith('Deactivate', testData);
  });

  /**
   * Test chart rendering with valid data
   * Verifies that the ngx-charts-pie-chart component is rendered
   */
  it('should render pie chart element', () => {
    component.data = [50, 50];
    component.labels = ['Part 1', 'Part 2'];
    component.view = [600, 400]; // Set view to enable rendering
    component.ngOnChanges({
      data: new SimpleChange(null, component.data, true),
      labels: new SimpleChange(null, component.labels, true)
    });
    fixture.detectChanges();
    chartElement = fixture.debugElement.query(By.css('ngx-charts-pie-chart'));

    expect(chartElement).toBeTruthy();
  });

  /**
   * Test chart configuration binding
   * Verifies that chart properties are correctly bound to the template
   */
  it('should bind chart configuration properties correctly', () => {
    component.data = [25, 75];
    component.labels = ['Part A', 'Part B'];
    component.view = [600, 400]; // Set view to enable rendering
    component.ngOnChanges({
      data: new SimpleChange(null, component.data, true),
      labels: new SimpleChange(null, component.labels, true)
    });
    fixture.detectChanges();

    chartElement = fixture.debugElement.query(By.css('ngx-charts-pie-chart'));

    expect(chartElement).toBeTruthy();
    expect(chartElement.componentInstance.scheme).toEqual(component.colorScheme);
    expect(chartElement.componentInstance.gradient).toBe(component.gradient);
    expect(chartElement.componentInstance.legend).toBe(component.showLegend);
    expect(chartElement.componentInstance.labels).toBe(component.showLabels);
    expect(chartElement.componentInstance.doughnut).toBe(component.isDoughnut);

    // Verify that results are bound correctly
    expect(chartElement.componentInstance.results).toBeDefined();
    expect(chartElement.componentInstance.results.length).toBe(2);
  });

  /**
   * Test handling of null inputs
   * Verifies that the component handles null inputs gracefully
   */
  it('should handle null data and labels', () => {
    const consoleSpy = spyOn(console, 'warn');

    component.data = null!;
    component.labels = null!;
    component.ngOnChanges({
      data: new SimpleChange(null, null, true),
      labels: new SimpleChange(null, null, true)
    });

    expect(component.chartData).toEqual([]);
    expect(consoleSpy).toHaveBeenCalled();
  });

  /**
   * Test data transformation with large datasets
   * Verifies that the component handles large arrays correctly
   */
  it('should handle large datasets', () => {
    const largeData = Array.from({ length: 100 }, (_, i) => i + 1);
    const largeLabels = Array.from({ length: 100 }, (_, i) => `Label${i + 1}`);

    component.data = largeData;
    component.labels = largeLabels;
    component.ngOnChanges({
      data: new SimpleChange(null, largeData, true),
      labels: new SimpleChange(null, largeLabels, true)
    });

    expect(component.chartData.length).toBe(100);
    expect(component.chartData[0]).toEqual({ name: 'Label1', value: 1 });
    expect(component.chartData[99]).toEqual({ name: 'Label100', value: 100 });
  });

  /**
   * Test AfterViewInit lifecycle hook
   * Verifies that resize observer is set up and initial size is calculated
   */
  it('should set up resize observer and calculate initial size on afterViewInit', (done) => {
    const mockElement = {
      nativeElement: {
        getBoundingClientRect: () => ({ width: 700, height: 500 })
      }
    };
    component.chartContainer = mockElement as ElementRef;

    // Mock ResizeObserver
    const mockResizeObserver = jasmine.createSpy('ResizeObserver');
    mockResizeObserver.and.returnValue({
      observe: jasmine.createSpy('observe'),
      disconnect: jasmine.createSpy('disconnect')
    });
    (window as unknown as Record<string, unknown>)['ResizeObserver'] = mockResizeObserver;

    component.ngAfterViewInit();

    // Wait for setTimeout to complete
    setTimeout(() => {
      expect(mockResizeObserver).toHaveBeenCalled();
      expect(component.view).toEqual([700, 500]);
      done();
    }, 10);
  });

  /**
   * Test view dimensions initialization
   * Verifies that view property is initially undefined
   */
  it('should have undefined view dimensions initially', () => {
    expect(component.view).toBeUndefined();
  });

  /**
   * Test updateChartSize method
   * Verifies that chart size is calculated correctly based on container dimensions
   */
  it('should update chart size based on container dimensions', () => {
    const mockElement = {
      nativeElement: {
        getBoundingClientRect: () => ({ width: 550, height: 480 })
      }
    };
    component.chartContainer = mockElement as ElementRef;

    component['updateChartSize']();

    expect(component.view).toEqual([550, 480]);
  });

  /**
   * Test updateChartSize with small height
   * Verifies that minimum height of 400px is enforced
   */
  it('should enforce minimum height of 400px', () => {
    const mockElement = {
      nativeElement: {
        getBoundingClientRect: () => ({ width: 600, height: 300 })
      }
    };
    component.chartContainer = mockElement as ElementRef;

    component['updateChartSize']();

    expect(component.view).toEqual([600, 400]);
  });

  /**
   * Test updateChartSize with zero dimensions
   * Verifies that view is not updated when dimensions are zero
   */
  it('should not update view when dimensions are zero', () => {
    const mockElement = {
      nativeElement: {
        getBoundingClientRect: () => ({ width: 0, height: 0 })
      }
    };
    component.chartContainer = mockElement as ElementRef;
    component.view = [200, 200]; // Set initial value

    component['updateChartSize']();

    expect(component.view).toEqual([200, 200]); // Should remain unchanged
  });

  /**
   * Test window resize event handler
   * Verifies that chart size is updated on window resize
   */
  it('should handle window resize events', () => {
    spyOn(component as unknown as Record<string, () => void>, 'updateChartSize');

    component.onResize();

    expect(component['updateChartSize']).toHaveBeenCalled();
  });

  /**
   * Test ngOnDestroy lifecycle hook
   * Verifies that resize observer is disconnected on component destruction
   */
  it('should disconnect resize observer on destroy', () => {
    const mockDisconnect = jasmine.createSpy('disconnect');
    component['resizeObserver'] = {
      observe: jasmine.createSpy('observe'),
      unobserve: jasmine.createSpy('unobserve'),
      disconnect: mockDisconnect
    } as unknown as ResizeObserver;

    component.ngOnDestroy();

    expect(mockDisconnect).toHaveBeenCalled();
  });

  /**
   * Test ngOnDestroy without resize observer
   * Verifies that destroy works when resize observer is not initialized
   */
  it('should handle destroy when resize observer is not initialized', () => {
    component['resizeObserver'] = undefined;

    expect(() => component.ngOnDestroy()).not.toThrow();
  });

  /**
   * Test ResizeObserver setup when not available
   * Verifies graceful handling when ResizeObserver is not supported
   */
  it('should handle browsers without ResizeObserver support', (done) => {
    const originalResizeObserver = (window as unknown as Record<string, unknown>)['ResizeObserver'];
    delete (window as unknown as Record<string, unknown>)['ResizeObserver'];

    component.ngAfterViewInit();

    setTimeout(() => {
      expect(component['resizeObserver']).toBeUndefined();
      (window as unknown as Record<string, unknown>)['ResizeObserver'] = originalResizeObserver;
      done();
    }, 10);
  });

  /**
   * Test chart rendering with view dimensions
   * Verifies that ngx-charts receives the view property
   */
  it('should render chart with view dimensions when available', () => {
    component.data = [25, 75];
    component.labels = ['Part A', 'Part B'];
    component.view = [700, 500];
    component.ngOnChanges({
      data: new SimpleChange(null, component.data, true),
      labels: new SimpleChange(null, component.labels, true)
    });
    fixture.detectChanges();

    chartElement = fixture.debugElement.query(By.css('ngx-charts-pie-chart'));
    expect(chartElement).toBeTruthy();
    // View should be passed to the chart component
    expect(chartElement.nativeElement.getAttribute('ng-reflect-view')).toBeTruthy();
  });

  /**
   * Test chart not rendering when view is undefined
   * Verifies that chart is hidden when dimensions are not available
   */
  it('should not render chart when view is undefined', () => {
    component.data = [50, 50];
    component.labels = ['Half', 'Half'];
    component.view = undefined;
    component.ngOnChanges({
      data: new SimpleChange(null, component.data, true),
      labels: new SimpleChange(null, component.labels, true)
    });
    fixture.detectChanges();

    chartElement = fixture.debugElement.query(By.css('ngx-charts-pie-chart'));
    expect(chartElement).toBeFalsy();
  });
});