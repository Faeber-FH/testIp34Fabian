import { Component, Input, OnChanges, SimpleChanges } from '@angular/core';
import { NgxChartsModule, ScaleType, LegendPosition } from '@swimlane/ngx-charts';
import { CommonModule } from '@angular/common';
import { PieChartData } from '../../../models/pie-chart-data.model';

/**
 * PieChartComponent is a component that displays a pie chart.
 */
@Component({
  selector: 'app-pie-chart',
  templateUrl: './pie-chart.component.html',
  styleUrls: ['./pie-chart.component.scss'],
  standalone: true,
  imports: [NgxChartsModule, CommonModule]
})
export class PieChartComponent implements OnChanges {
  /**
   * Input data for the pie chart segments.
   * Each number represents the size of a segment.
   */
  @Input() data: number[] = [];

  /**
   * Input labels for the pie chart segments.
   * The order of labels should correspond to the order of data.
   */
  @Input() labels: string[] = [];

  /**
   * Formatted data for the ngx-charts pie chart.
   */
  chartData: PieChartData[] = [];

  // Chart options
  gradient = false;
  showLegend = false;
  showLabels = true;
  isDoughnut = false;
  legendPosition: LegendPosition = LegendPosition.Below;
  colorScheme = {
    name: 'cool',
    selectable: true,
    group: ScaleType.Ordinal,
    domain: [
      '#5AA454', '#A10A28', '#C7B42C', '#AAAAAA',
      '#FAC500', '#1F77B4', '#FF7F0E', '#2CA02C',
      '#D62728', '#9467BD', '#8C564B', '#E377C2',
      '#7F7F7F', '#BCBD22', '#17BECF', '#AEC7E8'
    ]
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
      // Optionally, log a warning or throw an error if data and labels don't match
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
}