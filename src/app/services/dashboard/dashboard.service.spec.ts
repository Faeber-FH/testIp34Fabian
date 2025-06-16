import { TestBed } from '@angular/core/testing';
import { DashboardService } from './dashboard.service';
import { DashboardData } from '../../models/dashboard.model';

/**
 * Test suite for DashboardService
 *
 * Tests the functionality of the dashboard service including:
 * - Service initialization
 * - CRUD operations (Create, Read, Update, Delete)
 * - Signal management for reactive state
 * - Local storage persistence
 * - Dashboard search functionality
 */
describe('DashboardService', () => {
  let service: DashboardService;
  let mockLocalStorage: Record<string, string> = {};

  const mockDashboard1: DashboardData = {
    name: 'Test Dashboard 1',
    selectionType: 'program',
    selectedItemId: 1,
    selectedItemName: 'Program 1',
    dataType: undefined,
    visualizationCount: 4,
    visualizations: [
      {
        tileIndex: 0,
        attribute: 'status',
        chartType: 'pie',
        chartData: {
          labels: ['Active', 'Completed'],
          values: [5, 3]
        },
        dataType: 'project'
      }
    ],
    createdDate: new Date('2024-01-01')
  };

  const mockDashboard2: DashboardData = {
    name: 'Test Dashboard 2',
    selectionType: 'focusTopic',
    selectedItemId: 2,
    selectedItemName: 'Focus Topic 1',
    dataType: 'task',
    visualizationCount: 2,
    visualizations: [],
    createdDate: new Date('2024-01-02')
  };

  /**
   * Set up the test environment before each test
   * Creates mock services and configures the testing module
   */
  beforeEach(() => {
    // Mock localStorage
    mockLocalStorage = {};
    spyOn(localStorage, 'getItem').and.callFake((key: string) => mockLocalStorage[key] || null);
    spyOn(localStorage, 'setItem').and.callFake((key: string, value: string) => {
      mockLocalStorage[key] = value;
    });
    spyOn(localStorage, 'removeItem').and.callFake((key: string) => {
      delete mockLocalStorage[key];
    });

    TestBed.configureTestingModule({
      providers: [DashboardService]
    });

    service = TestBed.inject(DashboardService);
  });

  /**
   * Clean up after each test
   * Clears any stored data
   */
  afterEach(() => {
    mockLocalStorage = {};
  });

  /**
   * Test service creation
   * Verifies that the service can be instantiated successfully
   */
  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  /**
   * Test initial state
   * Verifies that the service starts with empty dashboards
   */
  it('should initialize with empty dashboards', () => {
    const dashboards = service.getDashboardsArray();

    expect(dashboards).toEqual([]);
    expect(service.getCurrentDashboard()).toBeNull();
  });

  /**
   * Test saving a new dashboard
   * Verifies that a dashboard can be saved correctly
   */
  it('should save a new dashboard', () => {
    service.saveDashboard(mockDashboard1);

    const dashboards = service.getDashboardsArray();

    expect(dashboards.length).toBe(1);
    expect(dashboards[0]).toEqual(mockDashboard1);
    expect(service.getCurrentDashboard()).toEqual(mockDashboard1);
  });

  /**
   * Test saving to localStorage
   * Verifies that dashboards are persisted to localStorage
   */
  it('should save dashboards to localStorage when adding', () => {
    service.saveDashboard(mockDashboard1);

    expect(localStorage.setItem).toHaveBeenCalledWith(
      'itsc_dashboards',
      JSON.stringify([mockDashboard1])
    );
  });

  /**
   * Test saving multiple dashboards
   * Verifies that multiple dashboards can be saved
   */
  it('should save multiple dashboards', () => {
    service.saveDashboard(mockDashboard1);
    service.saveDashboard(mockDashboard2);

    const dashboards = service.getDashboardsArray();

    expect(dashboards.length).toBe(2);
    expect(dashboards[0]).toEqual(mockDashboard1);
    expect(dashboards[1]).toEqual(mockDashboard2);
    expect(service.getCurrentDashboard()).toEqual(mockDashboard2);
  });

  /**
   * Test updating an existing dashboard
   * Verifies that a dashboard can be updated at a specific index
   */
  it('should update an existing dashboard', () => {
    service.saveDashboard(mockDashboard1);
    service.saveDashboard(mockDashboard2);

    const updatedDashboard: DashboardData = {
      ...mockDashboard1,
      name: 'Updated Dashboard 1'
    };

    service.updateDashboard(0, updatedDashboard);

    const dashboards = service.getDashboardsArray();

    expect(dashboards[0].name).toBe('Updated Dashboard 1');
    expect(dashboards[1]).toEqual(mockDashboard2);
  });

  /**
   * Test updating with invalid index
   * Verifies that updating with invalid index does not modify dashboards
   */
  it('should not update when index is invalid', () => {
    service.saveDashboard(mockDashboard1);

    service.updateDashboard(-1, mockDashboard2);
    service.updateDashboard(5, mockDashboard2);

    const dashboards = service.getDashboardsArray();

    expect(dashboards.length).toBe(1);
    expect(dashboards[0]).toEqual(mockDashboard1);
  });

  /**
   * Test deleting a dashboard
   * Verifies that a dashboard can be deleted by index
   */
  it('should delete a dashboard', () => {
    service.saveDashboard(mockDashboard1);
    service.saveDashboard(mockDashboard2);

    service.deleteDashboard(0);

    const dashboards = service.getDashboardsArray();

    expect(dashboards.length).toBe(1);
    expect(dashboards[0]).toEqual(mockDashboard2);
  });

  /**
   * Test deleting with invalid index
   * Verifies that deleting with invalid index does not modify dashboards
   */
  it('should not delete when index is invalid', () => {
    service.saveDashboard(mockDashboard1);
    service.saveDashboard(mockDashboard2);

    service.deleteDashboard(-1);
    service.deleteDashboard(5);

    const dashboards = service.getDashboardsArray();

    expect(dashboards.length).toBe(2);
  });

  /**
   * Test getting a dashboard by index
   * Verifies that a specific dashboard can be retrieved
   */
  it('should get a dashboard by index', () => {
    service.saveDashboard(mockDashboard1);
    service.saveDashboard(mockDashboard2);

    expect(service.getDashboard(0)).toEqual(mockDashboard1);
    expect(service.getDashboard(1)).toEqual(mockDashboard2);
    expect(service.getDashboard(2)).toBeNull();
    expect(service.getDashboard(-1)).toBeNull();
  });

  /**
   * Test setting the current dashboard
   * Verifies that the current dashboard can be set
   */
  it('should set the current dashboard', () => {
    expect(service.getCurrentDashboard()).toBeNull();

    service.setCurrentDashboard(mockDashboard1);

    expect(service.getCurrentDashboard()).toEqual(mockDashboard1);

    service.setCurrentDashboard(null);

    expect(service.getCurrentDashboard()).toBeNull();
  });

  /**
   * Test loading dashboards from localStorage
   * Verifies that dashboards can be loaded from localStorage
   */
  it('should load dashboards from localStorage', () => {
    mockLocalStorage['itsc_dashboards'] = JSON.stringify([mockDashboard1, mockDashboard2]);

    service.loadDashboardsFromLocalStorage();

    const dashboards = service.getDashboardsArray();

    expect(dashboards.length).toBe(2);
    // Compare properties without expecting exact Date object match
    expect(dashboards[0].name).toBe(mockDashboard1.name);
    expect(dashboards[0].selectionType).toBe(mockDashboard1.selectionType);
    expect(dashboards[0].selectedItemId).toBe(mockDashboard1.selectedItemId);
    expect(dashboards[0].visualizations).toEqual(mockDashboard1.visualizations);
    expect(dashboards[1].name).toBe(mockDashboard2.name);
    expect(dashboards[1].selectionType).toBe(mockDashboard2.selectionType);
    expect(dashboards[1].dataType).toBe(mockDashboard2.dataType);
  });

  /**
   * Test loading with invalid JSON
   * Verifies that the service handles invalid JSON gracefully
   */
  it('should handle invalid JSON when loading from localStorage', () => {
    mockLocalStorage['itsc_dashboards'] = 'invalid-json';
    spyOn(console, 'error');

    service.loadDashboardsFromLocalStorage();

    const dashboards = service.getDashboardsArray();

    expect(dashboards).toEqual([]);
    expect(console.error).toHaveBeenCalledWith('Error loading dashboards from localStorage:', jasmine.any(Error));
  });

  /**
   * Test loading when localStorage is empty
   * Verifies that the service handles empty localStorage
   */
  it('should handle empty localStorage', () => {
    service.loadDashboardsFromLocalStorage();

    const dashboards = service.getDashboardsArray();

    expect(dashboards).toEqual([]);
  });

  /**
   * Test clearing all dashboards
   * Verifies that all dashboards can be cleared
   */
  it('should clear all dashboards', () => {
    service.saveDashboard(mockDashboard1);
    service.saveDashboard(mockDashboard2);
    service.setCurrentDashboard(mockDashboard1);

    service.clearAllDashboards();

    expect(service.getDashboardsArray()).toEqual([]);
    expect(service.getCurrentDashboard()).toBeNull();
    expect(localStorage.removeItem).toHaveBeenCalledWith('itsc_dashboards');
  });

  /**
   * Test finding dashboards by selection criteria
   * Verifies that dashboards can be filtered by selection type and item ID
   */
  it('should find dashboards by selection criteria', () => {
    const dashboard3: DashboardData = {
      ...mockDashboard1,
      name: 'Test Dashboard 3'
    };

    service.saveDashboard(mockDashboard1);
    service.saveDashboard(mockDashboard2);
    service.saveDashboard(dashboard3);

    const programDashboards = service.findDashboardsBySelection('program', 1);

    expect(programDashboards.length).toBe(2);
    expect(programDashboards[0]).toEqual(mockDashboard1);
    expect(programDashboards[1]).toEqual(dashboard3);

    const focusTopicDashboards = service.findDashboardsBySelection('focusTopic', 2);

    expect(focusTopicDashboards.length).toBe(1);
    expect(focusTopicDashboards[0]).toEqual(mockDashboard2);

    const noDashboards = service.findDashboardsBySelection('actionField', 5);

    expect(noDashboards.length).toBe(0);
  });

  /**
   * Test signal reactivity
   * Verifies that the dashboards signal updates correctly
   */
  it('should update dashboards signal reactively', () => {
    const dashboardsSignal = service.getDashboards();

    // Initial state
    expect(dashboardsSignal()).toEqual([]);

    // Add dashboard
    service.saveDashboard(mockDashboard1);

    expect(dashboardsSignal()).toEqual([mockDashboard1]);

    // Add another dashboard
    service.saveDashboard(mockDashboard2);

    expect(dashboardsSignal()).toEqual([mockDashboard1, mockDashboard2]);

    // Update dashboard
    const updatedDashboard = { ...mockDashboard1, name: 'Updated' };
    service.updateDashboard(0, updatedDashboard);

    expect(dashboardsSignal()[0].name).toBe('Updated');

    // Delete dashboard
    service.deleteDashboard(0);

    expect(dashboardsSignal()).toEqual([mockDashboard2]);
  });

  /**
   * Test localStorage error handling
   * Verifies that the service handles localStorage errors gracefully
   */
  it('should handle localStorage errors when saving', () => {
    (localStorage.setItem as jasmine.Spy).and.throwError('Storage quota exceeded');
    spyOn(console, 'error');

    service.saveDashboard(mockDashboard1);

    // Dashboard should still be added to memory
    expect(service.getDashboardsArray()).toEqual([mockDashboard1]);
    expect(console.error).toHaveBeenCalledWith('Error saving dashboards to localStorage:', jasmine.any(Error));
  });

  /**
   * Test updating localStorage after operations
   * Verifies that localStorage is updated after update and delete operations
   */
  it('should update localStorage after update operation', () => {
    service.saveDashboard(mockDashboard1);
    service.saveDashboard(mockDashboard2);

    const updatedDashboard = { ...mockDashboard1, name: 'Updated' };
    service.updateDashboard(0, updatedDashboard);

    expect(localStorage.setItem).toHaveBeenCalledWith(
      'itsc_dashboards',
      JSON.stringify([updatedDashboard, mockDashboard2])
    );
  });

  /**
   * Test dashboard with complex visualizations
   * Verifies that dashboards with complex visualization data are handled correctly
   */
  it('should handle dashboards with complex visualizations', () => {
    const complexDashboard: DashboardData = {
      name: 'Complex Dashboard',
      selectionType: 'actionField',
      selectedItemId: 3,
      selectedItemName: 'Action Field 1',
      visualizationCount: 4,
      visualizations: [
        {
          tileIndex: 0,
          attribute: 'phase',
          chartType: 'bar',
          chartData: {
            labels: ['Planning', 'Execution', 'Review'],
            values: [10, 20, 5],
            xAxisLabel: 'Phase',
            yAxisLabel: 'Count'
          },
          dataType: 'project'
        },
        {
          tileIndex: 1,
          attribute: 'owner',
          chartType: 'list',
          chartData: {
            items: ['John Doe', 'Jane Smith', 'Bob Johnson']
          },
          dataType: 'project'
        }
      ],
      createdDate: new Date('2024-01-03')
    };

    service.saveDashboard(complexDashboard);

    const saved = service.getDashboard(0);

    expect(saved).toEqual(complexDashboard);
    expect(saved?.visualizations.length).toBe(2);
    expect(saved?.visualizations[0].chartType).toBe('bar');
    expect(saved?.visualizations[1].chartType).toBe('list');
  });

  /**
   * Test persisting and loading dates
   * Verifies that date objects are correctly serialized and deserialized
   */
  it('should handle date serialization correctly', () => {
    service.saveDashboard(mockDashboard1);

    // Simulate page reload by loading from localStorage
    const savedJson = mockLocalStorage['itsc_dashboards'];
    const parsed = JSON.parse(savedJson);

    // Dates should be serialized as strings
    expect(typeof parsed[0].createdDate).toBe('string');

    // When loaded back, they should still work correctly
    service.loadDashboardsFromLocalStorage();
    const loaded = service.getDashboard(0);
    
    expect(loaded?.createdDate).toBeDefined();
  });
});