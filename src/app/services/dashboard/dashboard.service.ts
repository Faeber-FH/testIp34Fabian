import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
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
  private readonly dashboardsSubject = new BehaviorSubject<DashboardData[]>([]);
  public dashboards$ = this.dashboardsSubject.asObservable();

  private readonly currentDashboardSubject = new BehaviorSubject<DashboardData | null>(null);
  public currentDashboard$ = this.currentDashboardSubject.asObservable();

  /**
   * Gets all dashboards.
   */
  getDashboards(): Observable<DashboardData[]> {
    return this.dashboards$;
  }

  /**
   * Gets all dashboards as array.
   */
  getDashboardsArray(): DashboardData[] {
    return this.dashboardsSubject.value;
  }

  /**
   * Saves a new dashboard.
   */
  saveDashboard(dashboard: DashboardData): void {
    const currentDashboards = this.dashboardsSubject.value;
    const updatedDashboards = [...currentDashboards, dashboard];
    this.dashboardsSubject.next(updatedDashboards);
    this.currentDashboardSubject.next(dashboard);

    // Store in localStorage for persistence
    this.saveDashboardsToLocalStorage(updatedDashboards);
  }

  /**
   * Updates an existing dashboard.
   */
  updateDashboard(index: number, dashboard: DashboardData): void {
    const currentDashboards = this.dashboardsSubject.value;
    if (index >= 0 && index < currentDashboards.length) {
      currentDashboards[index] = dashboard;
      this.dashboardsSubject.next([...currentDashboards]);
      this.saveDashboardsToLocalStorage(currentDashboards);
    }
  }

  /**
   * Deletes a dashboard.
   */
  deleteDashboard(index: number): void {
    const currentDashboards = this.dashboardsSubject.value;
    if (index >= 0 && index < currentDashboards.length) {
      currentDashboards.splice(index, 1);
      this.dashboardsSubject.next([...currentDashboards]);
      this.saveDashboardsToLocalStorage(currentDashboards);
    }
  }

  /**
   * Gets a specific dashboard by index.
   */
  getDashboard(index: number): DashboardData | null {
    const dashboards = this.dashboardsSubject.value;
    return dashboards[index] || null;
  }

  /**
   * Sets the current dashboard being edited/viewed.
   */
  setCurrentDashboard(dashboard: DashboardData | null): void {
    this.currentDashboardSubject.next(dashboard);
  }

  /**
   * Gets the current dashboard.
   */
  getCurrentDashboard(): DashboardData | null {
    return this.currentDashboardSubject.value;
  }

  /**
   * Loads dashboards from localStorage.
   */
  loadDashboardsFromLocalStorage(): void {
    const savedDashboards = localStorage.getItem('itsc_dashboards');
    if (savedDashboards) {
      try {
        const dashboards = JSON.parse(savedDashboards);
        this.dashboardsSubject.next(dashboards);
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
    this.dashboardsSubject.next([]);
    this.currentDashboardSubject.next(null);
    localStorage.removeItem('itsc_dashboards');
  }

  /**
   * Finds dashboards by selection criteria.
   */
  findDashboardsBySelection(selectionType: string, selectedItemId: number): DashboardData[] {
    return this.dashboardsSubject.value.filter(dashboard =>
      dashboard.selectionType === selectionType &&
      dashboard.selectedItemId === selectedItemId
    );
  }
}