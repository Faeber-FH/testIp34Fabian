import { Component, OnInit, inject, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { DashboardData } from '../../models/dashboard.model';
import { DashboardStateService } from '../../services/dashboard/dashboard-state.service';
import { PieChartComponent } from '../../manage-dashboards/components/pie-chart/pie-chart.component';
import { BarChartComponent } from '../../manage-dashboards/components/bar-chart/bar-chart.component';
import { StringListComponent } from '../../manage-dashboards/components/string-list/string-list.component';
import { AppState } from '../../models/app-state.model';
import { ErrorDisplayComponent } from '../../error-handling/error-display/error-display.component';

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
    StringListComponent,
    ErrorDisplayComponent
  ]
})
export class DashboardOverviewComponent implements OnInit {
  protected readonly AppState = AppState;

  private readonly dashboardStateService = inject(DashboardStateService);
  private readonly router = inject(Router);
  private readonly cdr = inject(ChangeDetectorRef);

  appState = AppState.Initializing;
  dashboard: DashboardData | null = null;
  errorMessage = 'Error loading dashboard';

  /**
   * Initializes the component and loads the last saved dashboard
   */
  ngOnInit(): void {
    this.appState = AppState.Loading;
    this.loadLastDashboard();
    
    // Force change detection after view stabilizes
    setTimeout(() => {
      this.cdr.detectChanges();
    }, 100);
  }

  /**
   * Loads the last saved dashboard from localStorage
   */
  private loadLastDashboard(): void {
    try {
      this.dashboard = this.dashboardStateService.loadLastDashboard();
      this.appState = AppState.Ready;
    } catch (error) {
      this.errorMessage = 'Error loading dashboard';
      console.error(this.errorMessage, error);
      this.appState = AppState.Error;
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