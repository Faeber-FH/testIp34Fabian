import { Injectable, signal } from '@angular/core';
import { DashboardData, DashboardVisualization } from '../../models/dashboard.model';

/**
 * Service for managing dashboard state across components
 */
@Injectable({
  providedIn: 'root'
})
export class DashboardStateService {
  private readonly LAST_DASHBOARD_KEY = 'lastSavedDashboard';
  private readonly currentDashboardSignal = signal<DashboardData | null>(null);
  private readonly visualizationsSignal = signal<DashboardVisualization[]>([]);

  /**
   * Gets the current dashboard data
   */
  get currentDashboard() {
    return this.currentDashboardSignal.asReadonly();
  }

  /**
   * Gets the visualizations
   */
  get visualizations() {
    return this.visualizationsSignal.asReadonly();
  }

  /**
   * Sets the current dashboard data
   */
  setCurrentDashboard(dashboard: DashboardData): void {
    this.currentDashboardSignal.set(dashboard);
    this.visualizationsSignal.set(dashboard.visualizations || []);
  }

  /**
   * Adds a visualization to a specific tile
   */
  addVisualizationToTile(visualization: DashboardVisualization): void {
    const currentVisualizations = [...this.visualizationsSignal()];
    const tileIndex = visualization.tileIndex;

    if (tileIndex >= 0 && tileIndex < currentVisualizations.length) {
      currentVisualizations[tileIndex] = visualization;
      this.visualizationsSignal.set(currentVisualizations);

      // Update the dashboard data
      const currentDashboard = this.currentDashboardSignal();
      if (currentDashboard) {
        currentDashboard.visualizations = currentVisualizations;
        this.currentDashboardSignal.set({...currentDashboard});
      }
    }
  }

  /**
   * Removes a visualization from a specific tile
   */
  removeVisualizationFromTile(tileIndex: number): void {
    const currentVisualizations = [...this.visualizationsSignal()];

    if (tileIndex >= 0 && tileIndex < currentVisualizations.length) {
      currentVisualizations[tileIndex] = {
        tileIndex: tileIndex,
        attribute: '',
        chartType: 'pie',
        chartData: {},
        dataType: currentVisualizations[tileIndex].dataType
      };
      this.visualizationsSignal.set(currentVisualizations);

      // Update the dashboard data
      const currentDashboard = this.currentDashboardSignal();
      if (currentDashboard) {
        currentDashboard.visualizations = currentVisualizations;
        this.currentDashboardSignal.set({...currentDashboard});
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
    this.visualizationsSignal.set(visualizations);
  }

  /**
   * Clears the current dashboard state
   */
  clearDashboard(): void {
    this.currentDashboardSignal.set(null);
    this.visualizationsSignal.set([]);
  }

  /**
   * Updates the dashboard name
   */
  updateDashboardName(name: string): void {
    const currentDashboard = this.currentDashboardSignal();
    if (currentDashboard) {
      const updatedDashboard = { ...currentDashboard, name };
      this.currentDashboardSignal.set(updatedDashboard);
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
