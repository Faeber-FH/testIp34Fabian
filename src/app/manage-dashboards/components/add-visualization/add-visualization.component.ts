import { Component, OnInit, OnDestroy, Input, Output, EventEmitter, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { Project } from '../../../models/project.model';
import { WorkItem } from '../../../models/work-item.model';
import { PieChartComponent } from '../pie-chart/pie-chart.component';
import { StringListComponent } from '../string-list/string-list.component';
import { BarChartComponent } from '../bar-chart/bar-chart.component';

/**
 * Component for adding visualizations to a dashboard.
 * Allows users to select an attribute from a list of available attributes and generate a visualization based on the selected attribute.
 * Supports pie charts, bar charts, and string lists.
 */
@Component({
  selector: 'app-add-visualization',
  templateUrl: './add-visualization.component.html',
  styleUrls: ['./add-visualization.component.scss'],
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatFormFieldModule,
    MatSelectModule,
    MatButtonModule,
    MatIconModule,
    MatProgressSpinnerModule,
    PieChartComponent,
    StringListComponent,
    BarChartComponent
  ]
})
export class AddVisualizationComponent implements OnInit, OnDestroy {
  private readonly fb = inject(FormBuilder);
  private readonly destroy$ = new Subject<void>();

  @Input() projects: Project[] = [];
  @Input() workItems: WorkItem[] = [];
  @Input() dataType: 'project' | 'workItem' = 'project';
  @Input() title = '';
  @Input() workItemCategory?: string;
  @Input() showAddButton = false;
  @Input() selectionType?: 'focusTopic' | 'program' | 'actionField';
  @Output() cancelVisualization = new EventEmitter<void>();
  @Output() addVisualization = new EventEmitter<{ attribute: string; chartType: 'pie' | 'bar' | 'list'; chartData: { labels?: string[]; values?: number[]; items?: string[]; xAxisLabel?: string; yAxisLabel?: string; title?: string } }>();

  visualizationForm!: FormGroup;
  projectAttributes: string[] = [
    'name', 'description', 'owner', 'created', 'startDate', 'endDate', 'strategic',
    'effortDay', 'dayCost', 'budget', 'points', 'progress',
    'state', 'phase', 'focusTopic', 'program', 'projectClass', 'provider', 'projectType', 'color', 'scheduleType'
  ];
  workItemAttributes: string[] = [
    'identifier', 'name', 'description', 'owner', 'progress', 'points',
    'state', 'focusTopic', 'category'
  ];

  chartLabels: string[] = [];
  chartValues: number[] = [];
  showPieChart = false;
  showList = false;
  listItems: string[] = [];
  showBarChart = false;
  barChartLabels: string[] = [];
  barChartValues: number[] = [];
  barChartXAxisLabel = '';
  barChartYAxisLabel = '';
  isLoadingChartData = false;

  /**
   * Initializes the component and form.
   */
  ngOnInit(): void {
    this.visualizationForm = this.fb.group({
      selectedProjectAttribute: [null]
    });

    this.setupAttributeSelectionLogic();
  }

  /**
   * Sets up logic to generate visualizations when attribute selection changes.
   */
  private setupAttributeSelectionLogic(): void {
    const attributeControl = this.visualizationForm.get('selectedProjectAttribute');

    if (attributeControl) {
      attributeControl.valueChanges.pipe(
        takeUntil(this.destroy$)
      ).subscribe((selectedAttribute) => {
        // Generate visualization when an attribute is selected
        if (selectedAttribute && this.hasData) {
          this.generateVisualization();
        } else if (!selectedAttribute) {
          // Clear visualizations when no attribute is selected
          this.resetAllVisualizations();
        }
      });
    }
  }

  /**
   * Determines the appropriate visualization type based on the attribute type.
   * @param attribute - The attribute name.
   * @param sampleItem - A sample item to check the attribute type.
   * @returns 'string' for string attributes, 'number' for numeric attributes, 'reference' for object references.
   */
  private getAttributeType(attribute: string, sampleItem: Project | WorkItem | null): 'string' | 'number' | 'reference' | 'unknown' {
    if (!sampleItem) return 'unknown';

    const value = sampleItem[attribute as keyof (Project | WorkItem)];

    if (value === null || value === undefined) return 'unknown';

    // Check for reference types
    if (typeof value === 'object' && value !== null) {
      return 'reference';
    }

    // Check for boolean (treat as string for list display)
    if (typeof value === 'boolean') {
      return 'string';
    }

    // Check for number
    if (typeof value === 'number') {
      return 'number';
    }

    // Default to string
    return 'string';
  }

  /**
   * Generates visualization based on selected attribute.
   */
  private generateVisualization(): void {
    const selectedAttribute = this.visualizationForm.get('selectedProjectAttribute')?.value;
    if (!selectedAttribute || !this.hasData) {
      return;
    }

    this.resetAllVisualizations();
    this.isLoadingChartData = true;

    const data = this.getCurrentData();
    const sampleItem = data[0];
    const attributeType = this.getAttributeType(selectedAttribute, sampleItem);

    switch (attributeType) {
      case 'string':
        this.visualizeStringAttribute(data, selectedAttribute);
        break;
      case 'number':
        this.visualizeNumberAttribute(data, selectedAttribute);
        break;
      case 'reference':
        this.visualizeReferenceAttribute(data, selectedAttribute);
        break;
      default:
        this.isLoadingChartData = false;
        break;
    }
  }

  /**
   * Resets all visualization data.
   */
  private resetAllVisualizations(): void {
    this.showPieChart = false;
    this.chartLabels = [];
    this.chartValues = [];
    this.showList = false;
    this.listItems = [];
    this.showBarChart = false;
    this.barChartLabels = [];
    this.barChartValues = [];
  }

  /**
   * Visualizes string attributes using the string-list component.
   * @param items - The filtered items.
   * @param attribute - The attribute name.
   */
  private visualizeStringAttribute(items: (Project | WorkItem)[], attribute: string): void {
    this.listItems = items.map(item => {
      const value = item[attribute as keyof (Project | WorkItem)];

      // Handle boolean values
      if (typeof value === 'boolean') {
        return value ? 'Yes' : 'No';
      }

      // Handle null/undefined
      if (value === null || value === undefined) {
        return 'N/A';
      }

      // Handle date formatting
      if (typeof value === 'string') {
        // Format dates for startDate and endDate (YYYY-MM-DD)
        if ((attribute === 'startDate' || attribute === 'endDate') && /^\d{4}-\d{2}-\d{2}$/.test(value)) {
          return this.formatDateEuropean(value);
        }

        // Format datetime for created field (ISO format)
        if (attribute === 'created' && /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}/.test(value)) {
          return this.formatDateTimeEuropean(value);
        }

        return value;
      }

      if (typeof value === 'number') {
        return value.toString();
      }

      return 'N/A';
    });

    if (this.listItems.length > 0) {
      this.showList = true;
    }
    this.isLoadingChartData = false;
  }

  /**
   * Visualizes number attributes using the bar-chart component.
   * @param items - The filtered items.
   * @param attribute - The attribute name.
   */
  private visualizeNumberAttribute(items: (Project | WorkItem)[], attribute: string): void {
    const itemsWithValue = items.filter(item => {
      const value = item[attribute as keyof (Project | WorkItem)];
      return typeof value === 'number' && value !== undefined && item.name;
    });

    this.barChartLabels = itemsWithValue.map(item => item.name);
    this.barChartValues = itemsWithValue.map(item => {
      const value = item[attribute as keyof (Project | WorkItem)];
      return value as number;
    });
    this.barChartXAxisLabel = this.dataType === 'project' ? 'Project Name' : 'Work Item Name';
    this.barChartYAxisLabel = this.formatAttributeName(attribute);

    if (this.barChartLabels.length > 0) {
      this.showBarChart = true;
    }
    this.isLoadingChartData = false;
  }

  /**
   * Visualizes reference attributes using the pie-chart component.
   * @param items - The filtered items.
   * @param attribute - The attribute name.
   */
  private visualizeReferenceAttribute(items: (Project | WorkItem)[], attribute: string): void {
    const groupedData = items.reduce((acc, item) => {
      const value = item[attribute as keyof (Project | WorkItem)];
      let groupName = 'Undefined';

      if (value && typeof value === 'object' && value !== null) {
        // Check if object has common properties
        const obj = value as unknown as Record<string, unknown>;
        if ('name' in obj && typeof obj['name'] === 'string') {
          groupName = obj['name'];
        } else if ('title' in obj && typeof obj['title'] === 'string') {
          groupName = obj['title'];
        } else if ('description' in obj && typeof obj['description'] === 'string') {
          groupName = obj['description'];
        } else if ('id' in obj) {
          groupName = `${attribute} ID: ${obj['id']}`;
        }
      }

      acc[groupName] = (acc[groupName] ?? 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    this.chartLabels = Object.keys(groupedData);
    this.chartValues = Object.values(groupedData);

    if (this.chartLabels.length > 0) {
      this.showPieChart = true;
    }
    this.isLoadingChartData = false;
  }

  /**
   * Formats attribute names for display.
   * @param attribute - The attribute name.
   * @returns The formatted attribute name.
   */
  formatAttributeName(attribute: string): string {
    return attribute
      .replace(/([A-Z])/g, ' $1')
      .replace(/^./, str => str.toUpperCase())
      .trim();
  }

  /**
   * Handles the cancel button click.
   */
  onCancel(): void {
    this.cancelVisualization.emit();
  }

  /**
   * Cleans up subscriptions when the component is destroyed.
   */
  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  /**
   * Handles the Add Visualization button click.
   */
  onAddVisualization(): void {
    const selectedAttribute = this.visualizationForm.get('selectedProjectAttribute')?.value;
    if (!selectedAttribute || !this.hasData) return;

    // Ensure we have generated the visualization before emitting
    if (!this.showPieChart && !this.showBarChart && !this.showList) {
      console.warn('No visualization generated yet');
      return;
    }

    const visualizationData = {
      attribute: selectedAttribute,
      chartType: this.getCurrentChartType(),
      chartData: this.getCurrentChartData()
    };

    console.log('Emitting visualization data:', visualizationData);
    this.addVisualization.emit(visualizationData);
  }

  /**
   * Gets the current chart type.
   */
  private getCurrentChartType(): 'pie' | 'bar' | 'list' {
    if (this.showPieChart) return 'pie';
    if (this.showBarChart) return 'bar';
    if (this.showList) return 'list';
    return 'pie'; // default
  }

  /**
   * Gets the current chart data.
   */
  private getCurrentChartData(): { labels?: string[]; values?: number[]; items?: string[]; xAxisLabel?: string; yAxisLabel?: string; title?: string } {
    const selectedAttribute = this.visualizationForm.get('selectedProjectAttribute')?.value;
    const formattedAttribute = this.formatAttributeName(selectedAttribute ?? '');

    let chartData: { labels?: string[]; values?: number[]; items?: string[]; xAxisLabel?: string; yAxisLabel?: string; title?: string } = {};

    if (this.showPieChart) {
      chartData = {
        labels: [...this.chartLabels],
        values: [...this.chartValues],
        title: `Distribution by ${formattedAttribute}`
      };
    } else if (this.showBarChart) {
      chartData = {
        labels: [...this.barChartLabels],
        values: [...this.barChartValues],
        xAxisLabel: this.barChartXAxisLabel,
        yAxisLabel: this.barChartYAxisLabel,
        title: `${formattedAttribute} Comparison`
      };
    } else if (this.showList) {
      chartData = {
        items: [...this.listItems],
        title: formattedAttribute
      };
    }

    console.log('Current chart data:', chartData);
    return chartData;
  }

  /**
   * Gets the current data array based on dataType.
   */
  private getCurrentData(): (Project | WorkItem)[] {
    return this.dataType === 'project' ? this.projects : this.workItems;
  }

  /**
   * Gets the current attributes based on dataType.
   */
  get currentAttributes(): string[] {
    if (this.dataType === 'project') {
      // Filter out attributes based on selectionType
      let attributes = [...this.projectAttributes];

      if (this.selectionType === 'focusTopic') {
        // Remove focusTopic when showing projects for a focus topic
        attributes = attributes.filter(attr => attr !== 'focusTopic');
      } else if (this.selectionType === 'program') {
        // Remove program when showing projects for a program
        attributes = attributes.filter(attr => attr !== 'program');
      }

      return attributes;
    }

    return this.workItemAttributes;
  }

  /**
   * Checks if there is data available.
   */
  get hasData(): boolean {
    const data = this.getCurrentData();
    return data && data.length > 0;
  }

  /**
   * Checks if there are projects available.
   */
  get hasProjects(): boolean {
    return this.projects && this.projects.length > 0;
  }

  /**
   * Gets the work item label based on the title.
   */
  getWorkItemLabel(): string {
    if (this.title.includes('Task')) return 'Tasks';
    if (this.title.includes('Deferred Topic')) return 'Deferred Topics';
    if (this.title.includes('Initiative')) return 'Initiatives';
    return 'Work Items';
  }

  /**
   * Gets the work item label with indefinite article.
   */
  getWorkItemLabelIndefinite(): string {
    if (this.title.includes('Task')) return 'a task';
    if (this.title.includes('Deferred Topic')) return 'a deferred topic';
    if (this.title.includes('Initiative')) return 'an initiative';
    return 'a work item';
  }

  /**
   * Formats a date string (YYYY-MM-DD) to European format (DD.MM.YYYY).
   * @param dateString - The date string to format.
   * @returns The formatted date string.
   */
  private formatDateEuropean(dateString: string): string {
    const parts = dateString.split('-');
    if (parts.length === 3) {
      return `${parts[2]}.${parts[1]}.${parts[0]}`;
    }
    return dateString;
  }

  /**
   * Formats a datetime string (ISO format) to European format with time (DD.MM.YYYY HH:mm MEZ).
   * @param dateTimeString - The datetime string to format.
   * @returns The formatted datetime string.
   */
  private formatDateTimeEuropean(dateTimeString: string): string {
    try {
      const date = new Date(dateTimeString);

      // Format date parts
      const day = date.getDate().toString().padStart(2, '0');
      const month = (date.getMonth() + 1).toString().padStart(2, '0');
      const year = date.getFullYear();

      // Format time parts (convert to MEZ/CET timezone)
      const hours = date.getHours().toString().padStart(2, '0');
      const minutes = date.getMinutes().toString().padStart(2, '0');

      return `${day}.${month}.${year} ${hours}:${minutes} MEZ`;
    } catch {
      return dateTimeString;
    }
  }
}