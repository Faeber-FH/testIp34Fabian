import { Component, OnInit, OnDestroy, Input, Output, EventEmitter, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { Project } from '../../../models/project.model';
import { PieChartComponent } from '../pie-chart/pie-chart.component';
import { StringListComponent } from '../string-list/string-list.component';
import { BarChartComponent } from '../bar-chart/bar-chart.component';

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
    PieChartComponent,
    StringListComponent,
    BarChartComponent
  ]
})
export class AddVisualizationComponent implements OnInit, OnDestroy {
  private readonly fb = inject(FormBuilder);
  private readonly destroy$ = new Subject<void>();

  @Input() projects: Project[] = [];
  @Input() title = '';
  @Output() cancelVisualization = new EventEmitter<void>();

  visualizationForm!: FormGroup;
  projectAttributes: string[] = [
    'name', 'description', 'owner', 'created', 'startDate', 'endDate', 'strategic',
    'effortDay', 'dayCost', 'budget', 'points', 'progress',
    'state', 'phase', 'focusTopic', 'program', 'projectClass', 'provider', 'projectType', 'color', 'scheduleType'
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
        if (selectedAttribute && this.projects.length > 0) {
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
   * @param sampleProject - A sample project to check the attribute type.
   * @returns 'string' for string attributes, 'number' for numeric attributes, 'reference' for object references.
   */
  private getAttributeType(attribute: string, sampleProject: Project | null): 'string' | 'number' | 'reference' | 'unknown' {
    if (!sampleProject) return 'unknown';

    const value = sampleProject[attribute as keyof Project];

    if (value === null || value === undefined) return 'unknown';

    // Check for reference types (objects with an id)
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
    const selectedProjectAttribute = this.visualizationForm.get('selectedProjectAttribute')?.value;
    if (!selectedProjectAttribute || this.projects.length === 0) {
      return;
    }

    this.resetAllVisualizations();
    this.isLoadingChartData = true;

    // Use the provided projects directly instead of making API call
    const sampleProject = this.projects[0];
    const attributeType = this.getAttributeType(selectedProjectAttribute, sampleProject);

    switch (attributeType) {
      case 'string':
        this.visualizeStringAttribute(this.projects, selectedProjectAttribute);
        break;
      case 'number':
        this.visualizeNumberAttribute(this.projects, selectedProjectAttribute);
        break;
      case 'reference':
        this.visualizeReferenceAttribute(this.projects, selectedProjectAttribute);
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
   * @param projects - The filtered projects.
   * @param attribute - The attribute name.
   */
  private visualizeStringAttribute(projects: Project[], attribute: string): void {
    this.listItems = projects.map(p => {
      const value = p[attribute as keyof Project];
      if (typeof value === 'boolean') {
        return value ? 'Yes' : 'No';
      }
      if (value === null || value === undefined) {
        return 'N/A';
      }
      if (typeof value === 'string' || typeof value === 'number') {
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
   * @param projects - The filtered projects.
   * @param attribute - The attribute name.
   */
  private visualizeNumberAttribute(projects: Project[], attribute: string): void {
    const projectsWithValue = projects.filter(p => {
      const value = p[attribute as keyof Project];
      return typeof value === 'number' && value !== undefined && p.name;
    });

    this.barChartLabels = projectsWithValue.map(p => p.name);
    this.barChartValues = projectsWithValue.map(p => {
      const value = p[attribute as keyof Project];
      return value as number;
    });
    this.barChartXAxisLabel = 'Project Name';
    this.barChartYAxisLabel = this.formatAttributeName(attribute);

    if (this.barChartLabels.length > 0) {
      this.showBarChart = true;
    }
    this.isLoadingChartData = false;
  }

  /**
   * Visualizes reference attributes using the pie-chart component.
   * @param projects - The filtered projects.
   * @param attribute - The attribute name.
   */
  private visualizeReferenceAttribute(projects: Project[], attribute: string): void {
    const groupedData = projects.reduce((acc, project) => {
      const value = project[attribute as keyof Project];
      let groupName = 'Undefined';

      if (value && typeof value === 'object' && value !== null) {
        // Type guard to check if object has common properties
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
   * Checks if there are projects available.
   */
  get hasProjects(): boolean {
    return this.projects && this.projects.length > 0;
  }
}