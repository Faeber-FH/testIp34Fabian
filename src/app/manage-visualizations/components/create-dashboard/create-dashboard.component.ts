import { Component, OnInit, OnDestroy, Input, Output, EventEmitter, inject, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatCardModule } from '@angular/material/card';
import { Subject } from 'rxjs';
import { PieChartComponent } from '../pie-chart/pie-chart.component';
import { StringListComponent } from '../string-list/string-list.component';
import { BarChartComponent } from '../bar-chart/bar-chart.component';
import { Project } from '../../../models/project.model';
import { WorkItem } from '../../../models/work-item.model';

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

@Component({
  selector: 'app-create-dashboard',
  templateUrl: './create-dashboard.component.html',
  styleUrls: ['./create-dashboard.component.scss'],
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatIconModule,
    MatCardModule,
    PieChartComponent,
    StringListComponent,
    BarChartComponent
  ]
})
export class CreateDashboardComponent implements OnInit, OnDestroy {
  private readonly fb = inject(FormBuilder);
  private readonly cdr = inject(ChangeDetectorRef);
  private readonly destroy$ = new Subject<void>();

  @Input() selectionType!: string;
  @Input() selectedItemId!: number;
  @Input() selectedItemName!: string;
  @Input() dataType?: string;
  @Input() visualizationCount!: number;
  @Input() projects: Project[] = [];
  @Input() workItems: WorkItem[] = [];
  @Output() cancelDashboard = new EventEmitter<void>();
  @Output() saveDashboard = new EventEmitter<DashboardData>();
  @Output() selectVisualizationTile = new EventEmitter<number>();

  dashboardForm!: FormGroup;
  dashboardTitle = '';
  visualizations: DashboardVisualization[] = [];
  selectedTileIndex: number | null = null;

  /**
   * Initializes the component and form.
   */
  ngOnInit(): void {
    this.initializeForm();
    this.generateDashboardTitle();
    this.initializeVisualizationTiles();
  }

  /**
   * Initializes the dashboard form.
   */
  private initializeForm(): void {
    this.dashboardForm = this.fb.group({
      dashboardName: ['', [Validators.required, Validators.minLength(3)]]
    });
  }

  /**
   * Generates the dashboard title based on selection.
   */
  private generateDashboardTitle(): void {
    const typeLabel = this.getSelectionTypeLabel();
    this.dashboardTitle = `Dashboard for ${typeLabel}: ${this.selectedItemName}`;
  }

  /**
   * Gets the label for the selection type.
   */
  private getSelectionTypeLabel(): string {
    switch (this.selectionType) {
      case 'program':
        return 'Program';
      case 'actionField':
        return 'Action Field';
      case 'focusTopic':
        return 'Focus Topic';
      default:
        return 'Selection';
    }
  }

  /**
   * Initializes visualization tiles based on the count.
   */
  private initializeVisualizationTiles(): void {
    this.visualizations = Array(this.visualizationCount).fill(null).map((_, index) => ({
      tileIndex: index,
      attribute: '',
      chartType: 'pie' as const,
      chartData: {},
      dataType: this.dataType === 'workItem' ? 'workItem' : 'project'
    }));
  }

  /**
   * Handles tile selection for adding visualization.
   */
  onSelectTile(tileIndex: number): void {
    if (!this.visualizations[tileIndex].attribute) {
      this.selectedTileIndex = tileIndex;
      this.selectVisualizationTile.emit(tileIndex);
    }
  }

  /**
   * Adds a visualization to the selected tile.
   */
  addVisualizationToTile(visualization: DashboardVisualization): void {
    const tileIndex = visualization.tileIndex;
    console.log('Adding visualization to tile index:', tileIndex, visualization);
    
    if (tileIndex !== undefined && tileIndex >= 0 && tileIndex < this.visualizations.length) {
      // Update the visualization at the specific index
      this.visualizations[tileIndex] = {
        ...visualization,
        tileIndex: tileIndex
      };
      
      // Force change detection
      this.visualizations = [...this.visualizations];
      this.cdr.detectChanges();
      
      console.log('Updated visualizations:', this.visualizations);
    }
  }

  /**
   * Checks if all tiles have visualizations.
   */
  get allTilesFilled(): boolean {
    return this.visualizations.every(viz => viz.attribute !== '');
  }

  /**
   * Checks if the form is valid and all tiles are filled.
   */
  get canSave(): boolean {
    return this.dashboardForm.valid && this.allTilesFilled;
  }

  /**
   * Handles the cancel button click.
   */
  onCancel(): void {
    this.cancelDashboard.emit();
  }

  /**
   * Handles the save button click.
   */
  onSave(): void {
    if (this.canSave) {
      const dashboardData: DashboardData = {
        name: this.dashboardForm.get('dashboardName')?.value,
        selectionType: this.selectionType,
        selectedItemId: this.selectedItemId,
        selectedItemName: this.selectedItemName,
        dataType: this.dataType,
        visualizationCount: this.visualizationCount,
        visualizations: this.visualizations,
        createdDate: new Date()
      };
      this.saveDashboard.emit(dashboardData);
    }
  }

  /**
   * Gets the grid class based on visualization count.
   */
  getGridClass(): string {
    switch (this.visualizationCount) {
      case 1:
        return 'grid-1';
      case 2:
        return 'grid-2';
      case 4:
        return 'grid-4';
      default:
        return 'grid-4';
    }
  }

  /**
   * Removes a visualization from a tile.
   */
  removeVisualization(tileIndex: number): void {
    this.visualizations[tileIndex] = {
      tileIndex: tileIndex,
      attribute: '',
      chartType: 'pie',
      chartData: {},
      dataType: this.dataType === 'workItem' ? 'workItem' : 'project'
    };
  }

  /**
   * Cleans up subscriptions when the component is destroyed.
   */
  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }
}