import { TestBed } from '@angular/core/testing';
import { DashboardService } from './dashboard.service';
import { DashboardData } from '../../manage-dashboards/components/create-dashboard/create-dashboard.component';

describe('DashboardService', () => {
  let service: DashboardService;
  let mockDashboard: DashboardData;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(DashboardService);

    // Clear localStorage before each test
    localStorage.clear();

    // Create mock dashboard
    mockDashboard = {
      name: 'Test Dashboard',
      selectionType: 'program',
      selectedItemId: 1,
      selectedItemName: 'Test Program',
      visualizationCount: 4,
      visualizations: [],
      createdDate: new Date()
    };
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should save a dashboard', (done) => {
    service.saveDashboard(mockDashboard);

    service.getDashboards().subscribe(dashboards => {
      expect(dashboards.length).toBe(1);
      expect(dashboards[0]).toEqual(mockDashboard);
      done();
    });
  });

  it('should update a dashboard', (done) => {
    service.saveDashboard(mockDashboard);

    const updatedDashboard = { ...mockDashboard, name: 'Updated Dashboard' };
    service.updateDashboard(0, updatedDashboard);

    service.getDashboards().subscribe(dashboards => {
      expect(dashboards.length).toBe(1);
      expect(dashboards[0].name).toBe('Updated Dashboard');
      done();
    });
  });

  it('should delete a dashboard', (done) => {
    service.saveDashboard(mockDashboard);
    service.deleteDashboard(0);

    service.getDashboards().subscribe(dashboards => {
      expect(dashboards.length).toBe(0);
      done();
    });
  });

  it('should get a specific dashboard by index', () => {
    service.saveDashboard(mockDashboard);

    const dashboard = service.getDashboard(0);
    expect(dashboard).toEqual(mockDashboard);
  });

  it('should return null for invalid dashboard index', () => {
    const dashboard = service.getDashboard(0);
    expect(dashboard).toBeNull();
  });

  it('should set and get current dashboard', (done) => {
    service.setCurrentDashboard(mockDashboard);

    service.currentDashboard$.subscribe(dashboard => {
      expect(dashboard).toEqual(mockDashboard);
      done();
    });
  });

  it('should save dashboards to localStorage', () => {
    spyOn(localStorage, 'setItem');

    service.saveDashboard(mockDashboard);

    expect(localStorage.setItem).toHaveBeenCalledWith(
      'itsc_dashboards',
      jasmine.any(String)
    );
  });

  it('should load dashboards from localStorage', () => {
    const dashboards = [mockDashboard];
    localStorage.setItem('itsc_dashboards', JSON.stringify(dashboards));

    service.loadDashboardsFromLocalStorage();

    const loadedDashboards = service.getDashboardsArray();
    expect(loadedDashboards.length).toBe(1);
    expect(loadedDashboards[0].name).toEqual(mockDashboard.name);
    expect(loadedDashboards[0].selectionType).toEqual(mockDashboard.selectionType);
    expect(loadedDashboards[0].selectedItemId).toEqual(mockDashboard.selectedItemId);
    expect(loadedDashboards[0].selectedItemName).toEqual(mockDashboard.selectedItemName);
    expect(loadedDashboards[0].visualizationCount).toEqual(mockDashboard.visualizationCount);
    expect(loadedDashboards[0].visualizations).toEqual(mockDashboard.visualizations);
    // Date is deserialized as string, so we need to check it differently
    expect(new Date(loadedDashboards[0].createdDate).toISOString()).toEqual(mockDashboard.createdDate.toISOString());
  });

  it('should handle invalid localStorage data gracefully', () => {
    localStorage.setItem('itsc_dashboards', 'invalid json');
    spyOn(console, 'error');

    service.loadDashboardsFromLocalStorage();

    expect(console.error).toHaveBeenCalled();
    expect(service.getDashboardsArray()).toEqual([]);
  });

  it('should clear all dashboards', () => {
    service.saveDashboard(mockDashboard);
    service.clearAllDashboards();

    expect(service.getDashboardsArray()).toEqual([]);
    expect(service.getCurrentDashboard()).toBeNull();
    expect(localStorage.getItem('itsc_dashboards')).toBeNull();
  });

  it('should find dashboards by selection criteria', () => {
    const dashboard1 = { ...mockDashboard, selectedItemId: 1 };
    const dashboard2 = { ...mockDashboard, selectedItemId: 2 };
    const dashboard3 = { ...mockDashboard, selectionType: 'focusTopic', selectedItemId: 1 };

    service.saveDashboard(dashboard1);
    service.saveDashboard(dashboard2);
    service.saveDashboard(dashboard3);

    const found = service.findDashboardsBySelection('program', 1);
    expect(found.length).toBe(1);
    expect(found[0]).toEqual(dashboard1);
  });
});
