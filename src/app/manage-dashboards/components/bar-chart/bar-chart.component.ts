import { Component, Input, OnChanges, SimpleChanges, ViewChild, ElementRef, AfterViewInit, OnDestroy, HostListener } from '@angular/core';
import { NgxChartsModule } from '@swimlane/ngx-charts';
import { CommonModule } from '@angular/common';
import { BarChartData } from '../../../models/bar-chart-data.model';
import { standardColorScheme } from '../../../models/color-scheme.model';

/**
 * Component that displays a bar chart.
 */
@Component({
  selector: 'app-bar-chart',
  templateUrl: './bar-chart.component.html',
  styleUrls: ['./bar-chart.component.scss'],
  standalone: true,
  imports: [NgxChartsModule, CommonModule]
})
export class BarChartComponent implements OnChanges, AfterViewInit, OnDestroy {
  @ViewChild('chartContainer', { static: false }) chartContainer!: ElementRef;

  /**
   * Input data for the bar chart segments.
   * Each number represents the value of a bar.
   */
  @Input() data: number[] = [];

  /**
   * Input labels for the bar chart segments.
   * The order of labels should correspond to the order of data.
   */
  @Input() labels: string[] = [];

  /**
   * Formatted data for the ngx-charts bar chart.
   */
  chartData: BarChartData[] = [];

  // Chart options
  showXAxis = true;
  showYAxis = true;
  gradient = false;
  showLegend = false;
  showXAxisLabel = true;
  @Input() xAxisLabel = '';
  showYAxisLabel = true;
  @Input() yAxisLabel = '';
  colorScheme = standardColorScheme;

  // View dimensions for chart sizing
  view?: [number, number];
  private resizeObserver?: ResizeObserver;

  /**
   * Lifecycle hook that is called when any data-bound property of a directive changes.
   * @param changes - The changed properties.
   */
  ngOnChanges(changes: SimpleChanges): void {
    if (changes['data'] || changes['labels']) {
      this.formatChartData();
    }
  }

  /**
   * Formats the input data and labels into the structure required by ngx-charts.
   */
  private formatChartData(): void {
    if (this.data && this.labels && this.data.length === this.labels.length) {
      this.chartData = this.data.map((value, index) => ({
        name: this.labels[index],
        value: value
      }));
    } else {
      this.chartData = [];
      console.warn('BarChartComponent: Data and labels arrays must have the same length.');
    }
  }

  /**
   * Event handler for chart selection.
   * @param event - The selected chart data/event.
   */
  onSelect(event: BarChartData): void { // ngx-charts typically emits an object with name/value for single series
    console.log('Item clicked', JSON.parse(JSON.stringify(event)));
  }

  /**
   * Event handler for chart activation.
   * @param event - The activated chart data/event.
   */
  onActivate(event: BarChartData): void {
    console.log('Activate', JSON.parse(JSON.stringify(event)));
  }

  /**
   * Event handler for chart deactivation.
   * @param event - The deactivated chart data/event.
   */
  onDeactivate(event: BarChartData): void {
    console.log('Deactivate', JSON.parse(JSON.stringify(event)));
  }

  /**
   * Lifecycle hook that is called after the component's view has been fully initialized.
   */
  ngAfterViewInit(): void {
    setTimeout(() => {
      this.setupResizeObserver();
      this.updateChartSize();
    }, 0);
  }

  /**
   * Lifecycle hook that is called when the component is destroyed.
   */
  ngOnDestroy(): void {
    if (this.resizeObserver) {
      this.resizeObserver.disconnect();
    }
  }

  /**
   * Handles window resize events.
   */
  @HostListener('window:resize', ['$event'])
  onResize(): void {
    this.updateChartSize();
  }

  /**
   * Sets up ResizeObserver to monitor container size changes.
   */
  private setupResizeObserver(): void {
    if (typeof ResizeObserver !== 'undefined') {
      this.resizeObserver = new ResizeObserver(() => {
        this.updateChartSize();
      });
      const container = this.chartContainer?.nativeElement ?? document.querySelector('.bar-chart-container');
      if (container) {
        this.resizeObserver.observe(container);
      }
    }
  }

  /**
   * Updates chart size based on container dimensions.
   */
  private updateChartSize(): void {
    const container = this.chartContainer?.nativeElement ?? document.querySelector('.bar-chart-container');
    if (container) {
      const rect = container.getBoundingClientRect();
      const width = Math.floor(rect.width);
      const height = Math.max(Math.floor(rect.height), 400);

      if (width > 0 && height > 0) {
        this.view = [width, height];
      }
    }
  }
}