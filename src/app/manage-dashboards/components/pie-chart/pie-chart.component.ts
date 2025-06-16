import { Component, Input, OnChanges, SimpleChanges, ViewChild, ElementRef, AfterViewInit, OnDestroy, HostListener } from '@angular/core';
import { NgxChartsModule, LegendPosition } from '@swimlane/ngx-charts';
import { CommonModule } from '@angular/common';
import { PieChartData } from '../../../models/pie-chart-data.model';
import { standardColorScheme } from '../../../models/color-scheme.model';

/**
 * Component that displays a pie chart.
 */
@Component({
  selector: 'app-pie-chart',
  templateUrl: './pie-chart.component.html',
  styleUrls: ['./pie-chart.component.scss'],
  standalone: true,
  imports: [NgxChartsModule, CommonModule]
})
export class PieChartComponent implements OnChanges, AfterViewInit, OnDestroy {
  @ViewChild('chartContainer', { static: false }) chartContainer!: ElementRef;

  /**
   * Input data for the pie chart segments.
   * Each number represents the size of a segment.
   */
  @Input() data: number[] = [];

  /**
   * Input labels for the pie chart segments.
   * The order of labels corresponds to the order of data.
   */
  @Input() labels: string[] = [];

  /**
   * Formatted data for the pie chart.
   */
  chartData: PieChartData[] = [];

  // Chart options
  gradient = false;
  showLegend = false;
  showLabels = true;
  isDoughnut = false;
  legendPosition: LegendPosition = LegendPosition.Below;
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
      console.warn('PieChartComponent: Data and labels arrays must have the same length.');
    }
  }

  /**
   * Event handler for chart selection.
   * @param data - The selected chart data.
   */
  onSelect(data: PieChartData): void {
    console.log('Item clicked', JSON.parse(JSON.stringify(data)));
  }

  /**
   * Event handler for chart activation.
   * @param data - The activated chart data.
   */
  onActivate(data: PieChartData): void {
    console.log('Activate', JSON.parse(JSON.stringify(data)));
  }

  /**
   * Event handler for chart deactivation.
   * @param data - The deactivated chart data.
   */
  onDeactivate(data: PieChartData): void {
    console.log('Deactivate', JSON.parse(JSON.stringify(data)));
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
      const container = this.chartContainer?.nativeElement ?? document.querySelector('.pie-chart-container');
      if (container) {
        this.resizeObserver.observe(container);
      }
    }
  }

  /**
   * Updates chart size based on container dimensions.
   */
  private updateChartSize(): void {
    const container = this.chartContainer?.nativeElement ?? document.querySelector('.pie-chart-container');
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