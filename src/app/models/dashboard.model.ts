/**
 * Represents a visualization for a dashboard with its basic details.
 */
export interface DashboardVisualization {
  tileIndex: number;
  attribute: string;
  chartType: 'pie' | 'bar' | 'list';
  chartData: {
    labels?: string[];
    values?: number[];
    items?: string[];
    xAxisLabel?: string;
    yAxisLabel?: string;
    title?: string;
  };
  dataType: 'project' | 'workItem';
}

/**
 * Represents a dashboard with its basic details.
 */
export interface DashboardData {
  name: string;
  selectionType: string;
  selectedItemId: number;
  selectedItemName: string;
  dataType?: string;
  visualizationCount: number;
  visualizations: DashboardVisualization[];
  createdDate: Date;
}
