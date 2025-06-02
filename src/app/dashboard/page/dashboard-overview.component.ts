import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { DashboardData, DashboardVisualization } from '../../manage-dashboards/components/create-dashboard/create-dashboard.component';
import { DashboardStateService } from '../../services/dashboard/dashboard-state.service';
import { PieChartComponent } from '../../manage-dashboards/components/pie-chart/pie-chart.component';
import { BarChartComponent } from '../../manage-dashboards/components/bar-chart/bar-chart.component';
import { StringListComponent } from '../../manage-dashboards/components/string-list/string-list.component';

/**
 * Component for displaying a saved dashboard in read-only mode
 */
@Component({
  selector: 'app-dashboard-overview',
  templateUrl: './dashboard-overview.component.html',
  styleUrls: ['./dashboard-overview.component.scss'],
  standalone: true,
  imports: [
    CommonModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    PieChartComponent,
    BarChartComponent,
    StringListComponent
  ]
})
export class DashboardOverviewComponent implements OnInit {
  private readonly dashboardStateService = inject(DashboardStateService);
  private readonly router = inject(Router);

  dashboard: DashboardData | null = null;

  /**
   * Initializes the component and loads the last saved dashboard
   */
  ngOnInit(): void {
    this.loadLastDashboard();
  }

  /**
   * Loads the last saved dashboard from localStorage
   */
  private loadLastDashboard(): void {
    this.dashboard = this.dashboardStateService.loadLastDashboard();
    
    if (!this.dashboard) {
      this.router.navigate(['/manage-dashboards']);
    }
  }

  /**
   * Gets the grid class based on visualization count
   */
  getGridClass(): string {
    if (!this.dashboard) return 'grid-4';
    
    switch (this.dashboard.visualizationCount) {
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
   * Navigates to create a new dashboard
   */
  createNewDashboard(): void {
    this.router.navigate(['/manage-dashboards']);
  }
}