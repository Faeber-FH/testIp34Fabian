import { Injectable, signal } from '@angular/core';
import { DashboardData } from '../../models/dashboard.model';

/**
 * Service for managing dashboards.
 * Allows users to create, update, delete, and view dashboards.
 * Supports persistence of dashboards in localStorage.
 */
@Injectable({
  providedIn: 'root'
})
export class DashboardService {
  private readonly dashboardsSignal = signal<DashboardData[]>([]);
  public readonly dashboards = this.dashboardsSignal.asReadonly();

  private readonly currentDashboardSignal = signal<DashboardData | null>(null);
  public readonly currentDashboard = this.currentDashboardSignal.asReadonly();

  /**
   * Gets all dashboards.
   */
  getDashboards() {
    return this.dashboards;
  }

  /**
   * Gets all dashboards as array.
   */
  getDashboardsArray(): DashboardData[] {
    return this.dashboardsSignal();
  }

  /**
   * Saves a new dashboard.
   */
  saveDashboard(dashboard: DashboardData): void {
    const currentDashboards = this.dashboardsSignal();
    const updatedDashboards = [...currentDashboards, dashboard];
    this.dashboardsSignal.set(updatedDashboards);
    this.currentDashboardSignal.set(dashboard);

    // Store in localStorage for persistence
    this.saveDashboardsToLocalStorage(updatedDashboards);
  }

  /**
   * Updates an existing dashboard.
   */
  updateDashboard(index: number, dashboard: DashboardData): void {
    const currentDashboards = this.dashboardsSignal();
    if (index >= 0 && index < currentDashboards.length) {
      currentDashboards[index] = dashboard;
      this.dashboardsSignal.set([...currentDashboards]);
      this.saveDashboardsToLocalStorage(currentDashboards);
    }
  }

  /**
   * Deletes a dashboard.
   */
  deleteDashboard(index: number): void {
    const currentDashboards = this.dashboardsSignal();
    if (index >= 0 && index < currentDashboards.length) {
      currentDashboards.splice(index, 1);
      this.dashboardsSignal.set([...currentDashboards]);
      this.saveDashboardsToLocalStorage(currentDashboards);
    }
  }

  /**
   * Gets a specific dashboard by index.
   */
  getDashboard(index: number): DashboardData | null {
    const dashboards = this.dashboardsSignal();
    return dashboards[index] || null;
  }

  /**
   * Sets the current dashboard being edited/viewed.
   */
  setCurrentDashboard(dashboard: DashboardData | null): void {
    this.currentDashboardSignal.set(dashboard);
  }

  /**
   * Gets the current dashboard.
   */
  getCurrentDashboard(): DashboardData | null {
    return this.currentDashboardSignal();
  }

  /**
   * Loads dashboards from localStorage.
   */
  loadDashboardsFromLocalStorage(): void {
    const savedDashboards = localStorage.getItem('itsc_dashboards');
    if (savedDashboards) {
      try {
        const dashboards = JSON.parse(savedDashboards);
        this.dashboardsSignal.set(dashboards);
      } catch (error) {
        console.error('Error loading dashboards from localStorage:', error);
      }
    }
  }

  /**
   * Saves dashboards to localStorage.
   */
  private saveDashboardsToLocalStorage(dashboards: DashboardData[]): void {
    try {
      localStorage.setItem('itsc_dashboards', JSON.stringify(dashboards));
    } catch (error) {
      console.error('Error saving dashboards to localStorage:', error);
    }
  }

  /**
   * Clears all dashboards.
   */
  clearAllDashboards(): void {
    this.dashboardsSignal.set([]);
    this.currentDashboardSignal.set(null);
    localStorage.removeItem('itsc_dashboards');
  }

  /**
   * Finds dashboards by selection criteria.
   */
  findDashboardsBySelection(selectionType: string, selectedItemId: number): DashboardData[] {
    return this.dashboardsSignal().filter(dashboard =>
      dashboard.selectionType === selectionType &&
      dashboard.selectedItemId === selectedItemId
    );
  }
}