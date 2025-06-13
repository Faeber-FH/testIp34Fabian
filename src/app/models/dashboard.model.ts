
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
