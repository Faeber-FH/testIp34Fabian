import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SimpleChange, SimpleChanges, ElementRef } from '@angular/core';
import { BarChartComponent } from './bar-chart.component';
import { By } from '@angular/platform-browser';
import { NgxChartsModule } from '@swimlane/ngx-charts';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';
import { standardColorScheme } from '../../../models/color-scheme.model';

/**
 * Test suite for BarChartComponent
 *
 * Tests the functionality of the bar chart component including:
 * - Component initialization
 * - Input data and labels handling
 * - Chart data formatting
 * - Lifecycle hooks (ngOnChanges)
 * - Event handlers (select, activate, deactivate)
 * - Error handling for mismatched data/labels
 * - Chart rendering with view dimensions
 * - Resize observer setup and handling
 * - Edge cases and error handling
 */
describe('BarChartComponent', () => {
  let component: BarChartComponent;
  let fixture: ComponentFixture<BarChartComponent>;
  let consoleWarnSpy: jasmine.Spy;
  let consoleLogSpy: jasmine.Spy;

  /**
   * Set up the test environment before each test
   * Creates component instance and configures the testing module
   */
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        BarChartComponent,
        NgxChartsModule,
        NoopAnimationsModule
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(BarChartComponent);
    component = fixture.componentInstance;

    consoleWarnSpy = spyOn(console, 'warn');
    consoleLogSpy = spyOn(console, 'log');
  });

  /**
   * Test component creation
   * Verifies that the component can be instantiated successfully
   */
  it('should create', () => {
    expect(component).toBeTruthy();
  });

  /**
   * Test initial component state
   * Verifies that all properties are initialized with correct default values
   */
  it('should initialize with default values', () => {
    expect(component.data).toEqual([]);
    expect(component.labels).toEqual([]);
    expect(component.chartData).toEqual([]);
    expect(component.showXAxis).toBe(true);
    expect(component.showYAxis).toBe(true);
    expect(component.gradient).toBe(false);
    expect(component.showLegend).toBe(false);
    expect(component.showXAxisLabel).toBe(true);
    expect(component.xAxisLabel).toBe('');
    expect(component.showYAxisLabel).toBe(true);
    expect(component.yAxisLabel).toBe('');
    expect(component.colorScheme).toEqual(standardColorScheme);
  });

  /**
   * Test formatting chart data with valid inputs
   * Verifies that data and labels are correctly transformed into chart format
   */
  it('should format chart data when data and labels are provided', () => {
    const testData = [10, 20, 30];
    const testLabels = ['Label1', 'Label2', 'Label3'];

    component.data = testData;
    component.labels = testLabels;
    component.ngOnChanges({
      data: new SimpleChange(null, testData, true),
      labels: new SimpleChange(null, testLabels, true)
    });

    expect(component.chartData).toEqual([
      { name: 'Label1', value: 10 },
      { name: 'Label2', value: 20 },
      { name: 'Label3', value: 30 }
    ]);
  });

  /**
   * Test handling of mismatched data and labels arrays
   * Verifies that component handles error case gracefully and logs warning
   */
  it('should handle mismatched data and labels arrays', () => {
    component.data = [10, 20, 30];
    component.labels = ['Label1', 'Label2'];
    component.ngOnChanges({
      data: new SimpleChange(null, component.data, true)
    });

    expect(component.chartData).toEqual([]);
    expect(consoleWarnSpy).toHaveBeenCalledWith('BarChartComponent: Data and labels arrays must have the same length.');
  });

  /**
   * Test ngOnChanges with only data changes
   * Verifies that chart updates when only data input changes
   */
  it('should update chart when only data changes', () => {
    component.data = [5, 15];
    component.labels = ['A', 'B'];
    const changes: SimpleChanges = {
      data: new SimpleChange([10, 20], [5, 15], false)
    };

    component.ngOnChanges(changes);

    expect(component.chartData).toEqual([
      { name: 'A', value: 5 },
      { name: 'B', value: 15 }
    ]);
  });

  /**
   * Test ngOnChanges with only labels changes
   * Verifies that chart updates when only labels input changes
   */
  it('should update chart when only labels change', () => {
    component.data = [100, 200];
    component.labels = ['Old1', 'Old2'];
    const changes: SimpleChanges = {
      labels: new SimpleChange(['Old1', 'Old2'], ['New1', 'New2'], false)
    };
    component.labels = ['New1', 'New2'];

    component.ngOnChanges(changes);

    expect(component.chartData).toEqual([
      { name: 'New1', value: 100 },
      { name: 'New2', value: 200 }
    ]);
  });

  /**
   * Test handling of empty data and labels
   * Verifies that component handles empty arrays correctly
   */
  it('should handle empty data and labels arrays', () => {
    component.data = [];
    component.labels = [];
    component.ngOnChanges({
      data: new SimpleChange(null, [], true)
    });

    expect(component.chartData).toEqual([]);
    expect(consoleWarnSpy).not.toHaveBeenCalled();
  });

  /**
   * Test onSelect event handler
   * Verifies that select events are handled correctly
   */
  it('should handle select events', () => {
    const mockEvent = { name: 'Test', value: 100 };

    component.onSelect(mockEvent);

    expect(consoleLogSpy).toHaveBeenCalledWith('Item clicked', mockEvent);
  });

  /**
   * Test onActivate event handler
   * Verifies that activate events are handled correctly
   */
  it('should handle activate events', () => {
    const mockEvent = { name: 'Test', value: 200 };

    component.onActivate(mockEvent);

    expect(consoleLogSpy).toHaveBeenCalledWith('Activate', mockEvent);
  });

  /**
   * Test onDeactivate event handler
   * Verifies that deactivate events are handled correctly
   */
  it('should handle deactivate events', () => {
    const mockEvent = { name: 'Test', value: 300 };

    component.onDeactivate(mockEvent);

    expect(consoleLogSpy).toHaveBeenCalledWith('Deactivate', mockEvent);
  });

  /**
   * Test axis label inputs
   * Verifies that axis labels can be set via inputs
   */
  it('should accept axis label inputs', () => {
    component.xAxisLabel = 'Categories';
    component.yAxisLabel = 'Values';
    fixture.detectChanges();

    expect(component.xAxisLabel).toBe('Categories');
    expect(component.yAxisLabel).toBe('Values');
  });

  /**
   * Test chart rendering
   * Verifies that the ngx-charts-bar-vertical component is rendered
   */
  it('should render ngx-charts-bar-vertical component', () => {
    component.data = [10, 20];
    component.labels = ['A', 'B'];
    component.view = [800, 600]; // Set view to enable rendering
    component.ngOnChanges({
      data: new SimpleChange(null, component.data, true)
    });
    fixture.detectChanges();

    const chartElement = fixture.debugElement.query(By.css('ngx-charts-bar-vertical'));
    expect(chartElement).toBeTruthy();
  });

  /**
   * Test chart data binding
   * Verifies that chart data is correctly bound to the component
   */
  it('should bind chart properties correctly', () => {
    component.data = [50, 100];
    component.labels = ['First', 'Second'];
    component.xAxisLabel = 'X Axis';
    component.yAxisLabel = 'Y Axis';
    component.ngOnChanges({
      data: new SimpleChange(null, component.data, true)
    });
    fixture.detectChanges();

    expect(component.chartData).toEqual([
      { name: 'First', value: 50 },
      { name: 'Second', value: 100 }
    ]);
    expect(component.showXAxis).toBe(true);
    expect(component.showYAxis).toBe(true);
    expect(component.showLegend).toBe(false);
    expect(component.xAxisLabel).toBe('X Axis');
    expect(component.yAxisLabel).toBe('Y Axis');
  });

  /**
   * Test handling null/undefined data
   * Verifies that component handles null/undefined data gracefully
   */
  it('should handle null or undefined data', () => {
    component.data = null!;
    component.labels = ['A', 'B'];
    component.ngOnChanges({
      data: new SimpleChange(null, null, true)
    });

    expect(component.chartData).toEqual([]);
    expect(consoleWarnSpy).toHaveBeenCalled();
  });

  /**
   * Test handling null/undefined labels
   * Verifies that component handles null/undefined labels gracefully
   */
  it('should handle null or undefined labels', () => {
    component.data = [10, 20];
    component.labels = null!;
    component.ngOnChanges({
      labels: new SimpleChange(null, null, true)
    });

    expect(component.chartData).toEqual([]);
    expect(consoleWarnSpy).toHaveBeenCalled();
  });

  /**
   * Test formatChartData with large datasets
   * Verifies that component can handle larger datasets correctly
   */
  it('should handle large datasets', () => {
    const largeData = Array.from({ length: 100 }, (_, i) => i * 10);
    const largeLabels = Array.from({ length: 100 }, (_, i) => `Label${i}`);

    component.data = largeData;
    component.labels = largeLabels;
    component.ngOnChanges({
      data: new SimpleChange(null, largeData, true)
    });

    expect(component.chartData.length).toBe(100);
    expect(component.chartData[0]).toEqual({ name: 'Label0', value: 0 });
    expect(component.chartData[99]).toEqual({ name: 'Label99', value: 990 });
  });

  /**
   * Test ngOnChanges with irrelevant property changes
   * Verifies that formatChartData is not called for irrelevant changes
   */
  it('should not format data for irrelevant property changes', () => {
    spyOn(component as BarChartComponent & {formatChartData: () => void}, 'formatChartData');

    const changes: SimpleChanges = {
      xAxisLabel: new SimpleChange('', 'New Label', false)
    };

    component.ngOnChanges(changes);

    expect(component['formatChartData']).not.toHaveBeenCalled();
  });

  /**
   * Test AfterViewInit lifecycle hook
   * Verifies that resize observer is set up and initial size is calculated
   */
  it('should set up resize observer and calculate initial size on afterViewInit', (done) => {
    const mockElement = {
      nativeElement: {
        getBoundingClientRect: () => ({ width: 800, height: 600 })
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
      expect(component.view).toEqual([800, 600]);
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
        getBoundingClientRect: () => ({ width: 600, height: 450 })
      }
    };
    component.chartContainer = mockElement as ElementRef;

    component['updateChartSize']();

    expect(component.view).toEqual([600, 450]);
  });

  /**
   * Test updateChartSize with small height
   * Verifies that minimum height of 400px is enforced
   */
  it('should enforce minimum height of 400px', () => {
    const mockElement = {
      nativeElement: {
        getBoundingClientRect: () => ({ width: 500, height: 200 })
      }
    };
    component.chartContainer = mockElement as ElementRef;

    component['updateChartSize']();

    expect(component.view).toEqual([500, 400]);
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
    component.view = [100, 100]; // Set initial value

    component['updateChartSize']();

    expect(component.view).toEqual([100, 100]); // Should remain unchanged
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
    component.data = [10, 20];
    component.labels = ['A', 'B'];
    component.view = [800, 600];
    component.ngOnChanges({
      data: new SimpleChange(null, component.data, true)
    });
    fixture.detectChanges();

    const chartElement = fixture.debugElement.query(By.css('ngx-charts-bar-vertical'));
    expect(chartElement).toBeTruthy();
    expect(chartElement.nativeElement.getAttribute('ng-reflect-view')).toBeTruthy();
  });
});