import { Component, OnInit, OnDestroy, Input, Output, EventEmitter, inject, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatCardModule } from '@angular/material/card';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { PieChartComponent } from '../pie-chart/pie-chart.component';
import { StringListComponent } from '../string-list/string-list.component';
import { BarChartComponent } from '../bar-chart/bar-chart.component';
import { Project } from '../../../models/project.model';
import { WorkItem } from '../../../models/work-item.model';
import { DashboardStateService } from '../../../services/dashboard/dashboard-state.service';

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
  private readonly dashboardStateService = inject(DashboardStateService);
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
    
    // Subscribe to visualizations from the state service
    this.dashboardStateService.visualizations$
      .pipe(takeUntil(this.destroy$))
      .subscribe(visualizations => {
        this.visualizations = visualizations;
        this.cdr.detectChanges();
      });
    
    // Subscribe to dashboard changes to preserve form state
    this.dashboardStateService.currentDashboard$
      .pipe(takeUntil(this.destroy$))
      .subscribe(dashboard => {
        if (dashboard && dashboard.name && this.dashboardForm) {
          // Update form with saved dashboard name without triggering valueChanges
          this.dashboardForm.patchValue({
            dashboardName: dashboard.name
          }, { emitEvent: false });
        }
      });
  }

  /**
   * Initializes the dashboard form.
   */
  private initializeForm(): void {
    this.dashboardForm = this.fb.group({
      dashboardName: ['', [Validators.required, Validators.minLength(3)]]
    });
    
    // Save dashboard name to state service when it changes
    this.dashboardForm.get('dashboardName')?.valueChanges
      .pipe(takeUntil(this.destroy$))
      .subscribe(name => {
        if (name) {
          this.dashboardStateService.updateDashboardName(name);
        }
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
   * Handles tile selection for adding visualization.
   */
  onSelectTile(tileIndex: number): void {
    if (!this.visualizations[tileIndex].attribute) {
      this.selectedTileIndex = tileIndex;
      this.selectVisualizationTile.emit(tileIndex);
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
      // Update the dashboard name in the state service
      this.dashboardStateService.updateDashboardName(this.dashboardForm.get('dashboardName')?.value);
      
      // Get the current dashboard from the state service
      const currentDashboard = this.dashboardStateService.currentDashboard;
      
      if (currentDashboard) {
        this.saveDashboard.emit(currentDashboard);
      }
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
    this.dashboardStateService.removeVisualizationFromTile(tileIndex);
  }

  /**
   * Cleans up subscriptions when the component is destroyed.
   */
  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }
}