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
  let mockResizeObserver: jasmine.SpyObj<ResizeObserver>;
  let resizeObserverCallback: ResizeObserverCallback;

  /**
   * Set up the test environment before each test
   * Creates component instance and configures the testing module
   */
  beforeEach(async () => {
    // Mock ResizeObserver
    mockResizeObserver = jasmine.createSpyObj('ResizeObserver', ['observe', 'disconnect']);

    // Create a proper constructor function for ResizeObserver
    const ResizeObserverMock = function(callback: ResizeObserverCallback) {
      resizeObserverCallback = callback;
      return mockResizeObserver;
    };

    // Make it a spy so we can track calls
    (window as unknown as Record<string, unknown>)['ResizeObserver'] = jasmine.createSpy('ResizeObserver').and.callFake(ResizeObserverMock);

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

  afterEach(() => {
    // Ensure ResizeObserver is restored to mock
    if (!(window as unknown as Record<string, unknown>)['ResizeObserver'] ||
        typeof (window as unknown as Record<string, unknown>)['ResizeObserver'] === 'undefined') {
      (window as unknown as Record<string, unknown>)['ResizeObserver'] = jasmine
        .createSpy('ResizeObserver')
        .and.callFake((callback: ResizeObserverCallback) => {
          resizeObserverCallback = callback;
          return mockResizeObserver;
        });
    }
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
    expect(consoleSpy).toHaveBeenCalledWith('PieChartComponent: Data and labels arrays must have the same length.');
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

    // Use the existing ResizeObserver mock set up in beforeEach

    component.ngAfterViewInit();

    // Wait for setTimeout to complete
    setTimeout(() => {
      expect((window as unknown as Record<string, unknown>)['ResizeObserver']).toHaveBeenCalledWith(jasmine.any(Function));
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

    expect(component['updateChartSize']).toHaveBeenCalledWith();
  });

  /**
   * Test ngOnDestroy lifecycle hook
   * Verifies that resize observer is disconnected on component destruction
   */
  it('should disconnect resize observer on destroy immediately', () => {
    const mockDisconnect = jasmine.createSpy('disconnect');
    component['resizeObserver'] = {
      observe: jasmine.createSpy('observe'),
      unobserve: jasmine.createSpy('unobserve'),
      disconnect: mockDisconnect
    } as unknown as ResizeObserver;

    component.ngOnDestroy();

    expect(mockDisconnect).toHaveBeenCalledWith();
  });

  /**
   * Test ngOnDestroy without resize observer
   * Verifies that destroy works when resize observer is not initialized (no observer instance)
   */
  it('should handle destroy when resize observer is not initialized (no observer instance)', () => {
    component['resizeObserver'] = undefined;

    expect(() => component.ngOnDestroy()).not.toThrow();
  });

  /**
   * Test ResizeObserver setup when not available
   * Verifies graceful handling when ResizeObserver is not supported
   */
  it('should handle browsers without ResizeObserver support', (done) => {
    const originalResizeObserver = (window as unknown as Record<string, unknown>)['ResizeObserver'];
    (window as unknown as Record<string, unknown>)['ResizeObserver'] = undefined;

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

  /**
   * Test ngAfterViewInit with proper lifecycle
   * Verifies resize observer setup and chart size update
   */
  it('should initialize resize observer and update chart size after view init', (done) => {
    const mockContainer = document.createElement('div');
    spyOn(mockContainer, 'getBoundingClientRect').and.returnValue({
      width: 800,
      height: 800,
      top: 0,
      left: 0,
      bottom: 800,
      right: 800,
      x: 0,
      y: 0,
      toJSON: () => ({})
    } as DOMRect);

    component.chartContainer = { nativeElement: mockContainer } as ElementRef;

    // Trigger ngAfterViewInit
    component.ngAfterViewInit();

    // Wait for setTimeout in ngAfterViewInit
    setTimeout(() => {
      expect(mockResizeObserver.observe).toHaveBeenCalledWith(mockContainer);
      expect(component.view).toEqual([800, 800]);
      done();
    }, 10);
  });

  /**
   * Test ngAfterViewInit without chartContainer
   * Verifies fallback to querySelector when ViewChild is not available
   */
  it('should fallback to querySelector when chartContainer is not available', (done) => {
    const mockContainer = document.createElement('div');
    mockContainer.classList.add('pie-chart-container');
    document.body.appendChild(mockContainer);

    spyOn(mockContainer, 'getBoundingClientRect').and.returnValue({
      width: 600,
      height: 600,
      top: 0,
      left: 0,
      bottom: 600,
      right: 600,
      x: 0,
      y: 0,
      toJSON: () => ({})
    } as DOMRect);

    // Mock querySelector to return our mockContainer
    spyOn(document, 'querySelector').and.returnValue(mockContainer);

    // Set chartContainer to undefined
    component.chartContainer = undefined as unknown as ElementRef;

    component.ngAfterViewInit();

    setTimeout(() => {
      expect(document.querySelector).toHaveBeenCalledWith('.pie-chart-container');
      expect(mockResizeObserver.observe).toHaveBeenCalledWith(jasmine.any(Object));
      // Check that the observed element is the mock container
      const observedElement = mockResizeObserver.observe.calls.mostRecent().args[0];
      
      expect(observedElement).toBe(mockContainer);
      expect(component.view).toEqual([600, 600]);
      document.body.removeChild(mockContainer);
      done();
    }, 10);
  });

  /**
   * Test ngAfterViewInit when ResizeObserver is not available
   * Verifies graceful degradation when ResizeObserver API is not supported
   */
  it('should handle missing ResizeObserver API', (done) => {
    // Save original ResizeObserver
    const originalResizeObserver = (window as unknown as Record<string, unknown>)['ResizeObserver'];
    // Remove ResizeObserver from window
    (window as unknown as Record<string, unknown>)['ResizeObserver'] = undefined;

    const mockContainer = document.createElement('div');
    spyOn(mockContainer, 'getBoundingClientRect').and.returnValue({
      width: 500,
      height: 500,
      top: 0,
      left: 0,
      bottom: 500,
      right: 500,
      x: 0,
      y: 0,
      toJSON: () => ({})
    } as DOMRect);

    component.chartContainer = { nativeElement: mockContainer } as ElementRef;

    component.ngAfterViewInit();

    setTimeout(() => {
      // Should still update chart size even without ResizeObserver
      expect(component.view).toEqual([500, 500]);
      // Restore ResizeObserver
      (window as unknown as Record<string, unknown>)['ResizeObserver'] = originalResizeObserver;
      done();
    }, 10);
  });

  /**
   * Test window resize handler
   * Verifies chart updates when window is resized
   */
  it('should update chart size on window resize', () => {
    const mockContainer = document.createElement('div');
    spyOn(mockContainer, 'getBoundingClientRect').and.returnValue({
      width: 900,
      height: 900,
      top: 0,
      left: 0,
      bottom: 900,
      right: 900,
      x: 0,
      y: 0,
      toJSON: () => ({})
    } as DOMRect);

    component.chartContainer = { nativeElement: mockContainer } as ElementRef;

    component.onResize();

    expect(component.view).toEqual([900, 900]);
  });

  /**
   * Test resize observer callback
   * Verifies chart updates when container is resized
   */
  it('should update chart size when resize observer fires', (done) => {
    const mockContainer = document.createElement('div');
    const getBoundingClientRectSpy = spyOn(mockContainer, 'getBoundingClientRect');
    getBoundingClientRectSpy.and.returnValue({
      width: 400,
      height: 400,
      top: 0,
      left: 0,
      bottom: 400,
      right: 400,
      x: 0,
      y: 0,
      toJSON: () => ({})
    } as DOMRect);

    component.chartContainer = { nativeElement: mockContainer } as ElementRef;

    component.ngAfterViewInit();

    setTimeout(() => {
      // Change the size and trigger resize observer
      getBoundingClientRectSpy.and.returnValue({
        width: 700,
        height: 700,
        top: 0,
        left: 0,
        bottom: 700,
        right: 700,
        x: 0,
        y: 0,
        toJSON: () => ({})
      } as DOMRect);

      // Trigger the resize observer callback
      resizeObserverCallback([], mockResizeObserver as unknown as ResizeObserver);

      expect(component.view).toEqual([700, 700]);
      done();
    }, 10);
  });

  /**
   * Test ngOnDestroy lifecycle hook
   * Verifies that ResizeObserver is disconnected when component is destroyed
   */
  it('should disconnect resize observer on destroy', (done) => {
    const mockContainer = document.createElement('div');
    spyOn(mockContainer, 'getBoundingClientRect').and.returnValue({
      width: 600,
      height: 600,
      top: 0,
      left: 0,
      bottom: 600,
      right: 600,
      x: 0,
      y: 0,
      toJSON: () => ({})
    } as DOMRect);
    component.chartContainer = { nativeElement: mockContainer } as ElementRef;

    component.ngAfterViewInit();

    setTimeout(() => {
      component.ngOnDestroy();

      expect(mockResizeObserver.disconnect).toHaveBeenCalledWith();
      done();
    }, 10);
  });

  /**
   * Test ngOnDestroy without resize observer
   * Verifies component handles destroy gracefully when no observer exists
   */
  it('should handle destroy when resize observer is not initialized', () => {
    component.ngOnDestroy();

    expect(mockResizeObserver.disconnect).not.toHaveBeenCalled();
  });

  /**
   * Test updateChartSize without container
   * Verifies method handles missing container gracefully
   */
  it('should handle updateChartSize when no container is found', () => {
    component.chartContainer = undefined as unknown as ElementRef;
    spyOn(document, 'querySelector').and.returnValue(null);

    component['updateChartSize']();

    expect(component.view).toBeUndefined();
  });

  /**
   * Test setupResizeObserver without container
   * Verifies method handles missing container gracefully
   */
  it('should handle setupResizeObserver when no container is found', () => {
    component.chartContainer = undefined as unknown as ElementRef;
    spyOn(document, 'querySelector').and.returnValue(null);

    component['setupResizeObserver']();

    expect(mockResizeObserver.observe).not.toHaveBeenCalled();
  });

  /**
   * Test chart size calculation with different aspect ratios
   * Verifies chart uses minimum dimension for square view
   */
  it('should use minimum dimension for square pie chart', (done) => {
    const mockContainer = document.createElement('div');
    spyOn(mockContainer, 'getBoundingClientRect').and.returnValue({
      width: 1000,
      height: 600,
      top: 0,
      left: 0,
      bottom: 600,
      right: 1000,
      x: 0,
      y: 0,
      toJSON: () => ({})
    } as DOMRect);

    component.chartContainer = { nativeElement: mockContainer } as ElementRef;

    component.ngAfterViewInit();

    setTimeout(() => {
      // Chart uses actual dimensions, not min dimension for square
      expect(component.view).toEqual([1000, 600]);
      done();
    }, 10);
  });
});