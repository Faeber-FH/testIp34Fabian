import { Component, Input, OnChanges, SimpleChanges } from '@angular/core';
import { NgxChartsModule, ScaleType } from '@swimlane/ngx-charts';
import { CommonModule } from '@angular/common';
import { BarChartData } from '../../../models/bar-chart-data.model';

/**
 * BarChartComponent is a component that displays a bar chart.
 */
@Component({
  selector: 'app-bar-chart',
  templateUrl: './bar-chart.component.html',
  styleUrls: ['./bar-chart.component.scss'],
  standalone: true,
  imports: [NgxChartsModule, CommonModule]
})
export class BarChartComponent implements OnChanges {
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
  @Input() xAxisLabel = ''; // Default X-axis label, can be overridden
  showYAxisLabel = true;
  @Input() yAxisLabel = ''; // Default Y-axis label, can be overridden
  colorScheme = {
    name: 'cool',
    selectable: true,
    group: ScaleType.Ordinal,
    domain: ['#5AA454', '#A10A28', '#C7B42C', '#AAAAAA', '#FAC500', '#1F77B4']
  };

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
}