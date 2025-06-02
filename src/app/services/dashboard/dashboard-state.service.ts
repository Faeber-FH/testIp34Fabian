import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { DashboardData, DashboardVisualization } from '../../manage-dashboards/components/create-dashboard/create-dashboard.component';

/**
 * Service for managing dashboard state across components
 */
@Injectable({
  providedIn: 'root'
})
export class DashboardStateService {
  private readonly LAST_DASHBOARD_KEY = 'lastSavedDashboard';
  private readonly currentDashboardSubject = new BehaviorSubject<DashboardData | null>(null);
  private readonly visualizationsSubject = new BehaviorSubject<DashboardVisualization[]>([]);

  /**
   * Gets the current dashboard data as an observable
   */
  get currentDashboard$(): Observable<DashboardData | null> {
    return this.currentDashboardSubject.asObservable();
  }

  /**
   * Gets the current dashboard data value
   */
  get currentDashboard(): DashboardData | null {
    return this.currentDashboardSubject.value;
  }

  /**
   * Gets the visualizations as an observable
   */
  get visualizations$(): Observable<DashboardVisualization[]> {
    return this.visualizationsSubject.asObservable();
  }

  /**
   * Gets the current visualizations value
   */
  get visualizations(): DashboardVisualization[] {
    return this.visualizationsSubject.value;
  }

  /**
   * Sets the current dashboard data
   */
  setCurrentDashboard(dashboard: DashboardData): void {
    this.currentDashboardSubject.next(dashboard);
    this.visualizationsSubject.next(dashboard.visualizations || []);
  }

  /**
   * Adds a visualization to a specific tile
   */
  addVisualizationToTile(visualization: DashboardVisualization): void {
    const currentVisualizations = [...this.visualizationsSubject.value];
    const tileIndex = visualization.tileIndex;

    if (tileIndex >= 0 && tileIndex < currentVisualizations.length) {
      currentVisualizations[tileIndex] = visualization;
      this.visualizationsSubject.next(currentVisualizations);

      // Update the dashboard data
      const currentDashboard = this.currentDashboardSubject.value;
      if (currentDashboard) {
        currentDashboard.visualizations = currentVisualizations;
        this.currentDashboardSubject.next({...currentDashboard});
      }
    }
  }

  /**
   * Removes a visualization from a specific tile
   */
  removeVisualizationFromTile(tileIndex: number): void {
    const currentVisualizations = [...this.visualizationsSubject.value];

    if (tileIndex >= 0 && tileIndex < currentVisualizations.length) {
      currentVisualizations[tileIndex] = {
        tileIndex: tileIndex,
        attribute: '',
        chartType: 'pie',
        chartData: {},
        dataType: currentVisualizations[tileIndex].dataType
      };
      this.visualizationsSubject.next(currentVisualizations);

      // Update the dashboard data
      const currentDashboard = this.currentDashboardSubject.value;
      if (currentDashboard) {
        currentDashboard.visualizations = currentVisualizations;
        this.currentDashboardSubject.next({...currentDashboard});
      }
    }
  }

  /**
   * Initializes visualizations for a new dashboard
   */
  initializeVisualizations(count: number, dataType: 'project' | 'workItem'): void {
    const visualizations = Array(count).fill(null).map((_, index) => ({
      tileIndex: index,
      attribute: '',
      chartType: 'pie' as const,
      chartData: {},
      dataType: dataType
    }));
    this.visualizationsSubject.next(visualizations);
  }

  /**
   * Clears the current dashboard state
   */
  clearDashboard(): void {
    this.currentDashboardSubject.next(null);
    this.visualizationsSubject.next([]);
  }

  /**
   * Updates the dashboard name
   */
  updateDashboardName(name: string): void {
    const currentDashboard = this.currentDashboardSubject.value;
    if (currentDashboard) {
      const updatedDashboard = { ...currentDashboard, name };
      this.currentDashboardSubject.next(updatedDashboard);
    }
  }

  /**
   * Saves the last dashboard to localStorage
   */
  saveLastDashboard(dashboard: DashboardData): void {
    try {
      localStorage.setItem(this.LAST_DASHBOARD_KEY, JSON.stringify(dashboard));
    } catch (error) {
      console.error('Error saving dashboard to localStorage:', error);
    }
  }

  /**
   * Loads the last saved dashboard from localStorage
   */
  loadLastDashboard(): DashboardData | null {
    try {
      const savedDashboard = localStorage.getItem(this.LAST_DASHBOARD_KEY);
      if (savedDashboard) {
        const dashboard = JSON.parse(savedDashboard) as DashboardData;
        // Convert createdDate string back to Date object
        dashboard.createdDate = new Date(dashboard.createdDate);
        return dashboard;
      }
    } catch (error) {
      console.error('Error loading dashboard from localStorage:', error);
    }
    return null;
  }

  /**
   * Checks if a saved dashboard exists
   */
  hasLastDashboard(): boolean {
    return localStorage.getItem(this.LAST_DASHBOARD_KEY) !== null;
  }
}
