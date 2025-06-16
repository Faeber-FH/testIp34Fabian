import { TestBed } from '@angular/core/testing';
import { DashboardStateService } from './dashboard-state.service';
import { DashboardData, DashboardVisualization } from '../../models/dashboard.model';

/**
 * Test suite for DashboardStateService
 *
 * Tests the functionality of the dashboard state service including:
 * - Service initialization
 * - Dashboard state management (set, clear, update)
 * - Visualization management (add, remove, initialize)
 * - Local storage operations (save, load, check existence)
 * - Signal reactivity and state updates
 */
describe('DashboardStateService', () => {
  let service: DashboardStateService;
  let mockLocalStorage: Record<string, string>;

  /**
   * Set up the test environment before each test
   * Creates service instance and mocks localStorage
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
      providers: [DashboardStateService]
    });

    service = TestBed.inject(DashboardStateService);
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
   * Verifies that the service starts with null dashboard and empty visualizations
   */
  it('should have null initial state', () => {
    expect(service.currentDashboard()).toBeNull();
    expect(service.visualizations()).toEqual([]);
  });

  /**
   * Test setting current dashboard
   * Verifies that the service correctly updates dashboard and visualizations
   */
  it('should set current dashboard', () => {
    const mockDashboard: DashboardData = {
      name: 'Test Dashboard',
      selectionType: 'project',
      selectedItemId: 1,
      selectedItemName: 'Test Project',
      dataType: 'project',
      visualizationCount: 1,
      createdDate: new Date(),
      visualizations: [
        {
          tileIndex: 0,
          attribute: 'status',
          chartType: 'pie',
          chartData: {},
          dataType: 'project'
        }
      ]
    };

    service.setCurrentDashboard(mockDashboard);

    expect(service.currentDashboard()).toEqual(mockDashboard);
    expect(service.visualizations()).toEqual(mockDashboard.visualizations);
  });

  /**
   * Test adding visualization to tile
   * Verifies that visualizations can be added to specific tile indices
   */
  it('should add visualization to tile', () => {
    const initialVisualizations: DashboardVisualization[] = [
      { tileIndex: 0, attribute: '', chartType: 'pie', chartData: {}, dataType: 'project' },
      { tileIndex: 1, attribute: '', chartType: 'pie', chartData: {}, dataType: 'project' }
    ];

    const mockDashboard: DashboardData = {
      name: 'Test Dashboard',
      selectionType: 'project',
      selectedItemId: 1,
      selectedItemName: 'Test Project',
      dataType: 'project',
      visualizationCount: 2,
      createdDate: new Date(),
      visualizations: initialVisualizations
    };

    service.setCurrentDashboard(mockDashboard);

    const newVisualization: DashboardVisualization = {
      tileIndex: 1,
      attribute: 'priority',
      chartType: 'bar',
      chartData: { labels: ['High', 'Low'], values: [10, 5] },
      dataType: 'project'
    };

    service.addVisualizationToTile(newVisualization);

    const visualizations = service.visualizations();

    expect(visualizations[1]).toEqual(newVisualization);
    expect(visualizations[0]).toEqual(initialVisualizations[0]);
  });

  /**
   * Test adding visualization with invalid tile index
   * Verifies that invalid indices are handled gracefully
   */
  it('should not add visualization with invalid tile index', () => {
    const initialVisualizations: DashboardVisualization[] = [
      { tileIndex: 0, attribute: 'status', chartType: 'pie', chartData: {}, dataType: 'project' }
    ];

    service.setCurrentDashboard({
      name: 'Test',
      selectionType: 'project',
      selectedItemId: 1,
      selectedItemName: 'Test Project',
      dataType: 'project',
      visualizationCount: 1,
      createdDate: new Date(),
      visualizations: initialVisualizations
    });

    const invalidVisualization: DashboardVisualization = {
      tileIndex: 5, // Invalid index
      attribute: 'priority',
      chartType: 'bar',
      chartData: {},
      dataType: 'project'
    };

    service.addVisualizationToTile(invalidVisualization);

    expect(service.visualizations()).toEqual(initialVisualizations);
  });

  /**
   * Test removing visualization from tile
   * Verifies that visualizations can be removed and reset to default state
   */
  it('should remove visualization from tile', () => {
    const initialVisualizations: DashboardVisualization[] = [
      { tileIndex: 0, attribute: 'status', chartType: 'pie', chartData: { values: [1, 2, 3] }, dataType: 'project' },
      { tileIndex: 1, attribute: 'priority', chartType: 'bar', chartData: { values: [4, 5, 6] }, dataType: 'workItem' }
    ];

    service.setCurrentDashboard({
      name: 'Test',
      selectionType: 'project',
      selectedItemId: 1,
      selectedItemName: 'Test Project',
      dataType: 'project',
      visualizationCount: 2,
      createdDate: new Date(),
      visualizations: initialVisualizations
    });

    service.removeVisualizationFromTile(0);

    const visualizations = service.visualizations();

    expect(visualizations[0]).toEqual({
      tileIndex: 0,
      attribute: '',
      chartType: 'pie',
      chartData: {},
      dataType: 'project'
    });

    expect(visualizations[1]).toEqual(initialVisualizations[1]);
  });

  /**
   * Test removing visualization with invalid tile index
   * Verifies that invalid indices are handled gracefully
   */
  it('should not remove visualization with invalid tile index', () => {
    const initialVisualizations: DashboardVisualization[] = [
      { tileIndex: 0, attribute: 'status', chartType: 'pie', chartData: {}, dataType: 'project' }
    ];

    service.setCurrentDashboard({
      name: 'Test',
      selectionType: 'project',
      selectedItemId: 1,
      selectedItemName: 'Test Project',
      dataType: 'project',
      visualizationCount: 1,
      createdDate: new Date(),
      visualizations: initialVisualizations
    });

    service.removeVisualizationFromTile(-1);
    service.removeVisualizationFromTile(10);

    expect(service.visualizations()).toEqual(initialVisualizations);
  });

  /**
   * Test initializing visualizations
   * Verifies that visualizations are correctly initialized for a given count and data type
   */
  it('should initialize visualizations', () => {
    service.initializeVisualizations(4, 'workItem');

    const visualizations = service.visualizations();

    expect(visualizations.length).toBe(4);

    visualizations.forEach((viz, index) => {
      expect(viz).toEqual({
        tileIndex: index,
        attribute: '',
        chartType: 'pie',
        chartData: {},
        dataType: 'workItem'
      });
    });
  });

  /**
   * Test clearing dashboard state
   * Verifies that clear operation resets all state
   */
  it('should clear dashboard state', () => {
    const mockDashboard: DashboardData = {
      name: 'Test Dashboard',
      selectionType: 'project',
      selectedItemId: 1,
      selectedItemName: 'Test Project',
      dataType: 'project',
      visualizationCount: 1,
      createdDate: new Date(),
      visualizations: [{ tileIndex: 0, attribute: 'status', chartType: 'pie', chartData: {}, dataType: 'project' }]
    };

    service.setCurrentDashboard(mockDashboard);

    expect(service.currentDashboard()).not.toBeNull();

    service.clearDashboard();

    expect(service.currentDashboard()).toBeNull();
    expect(service.visualizations()).toEqual([]);
  });

  /**
   * Test updating dashboard name
   * Verifies that dashboard name can be updated while preserving other properties
   */
  it('should update dashboard name', () => {
    const mockDashboard: DashboardData = {
      name: 'Original Name',
      selectionType: 'project',
      selectedItemId: 1,
      selectedItemName: 'Test Project',
      dataType: 'project',
      visualizationCount: 0,
      createdDate: new Date(),
      visualizations: []
    };

    service.setCurrentDashboard(mockDashboard);
    service.updateDashboardName('New Name');

    const updatedDashboard = service.currentDashboard();

    expect(updatedDashboard?.name).toBe('New Name');
    expect(updatedDashboard?.selectedItemId).toBe(mockDashboard.selectedItemId);
    expect(updatedDashboard?.selectionType).toBe(mockDashboard.selectionType);
  });

  /**
   * Test updating dashboard name when no dashboard is set
   * Verifies that update operation handles null state gracefully
   */
  it('should not update dashboard name when no dashboard is set', () => {
    service.updateDashboardName('New Name');

    expect(service.currentDashboard()).toBeNull();
  });

  /**
   * Test saving dashboard to localStorage
   * Verifies that dashboard is correctly serialized and stored
   */
  it('should save dashboard to localStorage', () => {
    const mockDashboard: DashboardData = {
      name: 'Test Dashboard',
      selectionType: 'project',
      selectedItemId: 1,
      selectedItemName: 'Test Project',
      dataType: 'project',
      visualizationCount: 0,
      createdDate: new Date('2024-01-01'),
      visualizations: []
    };

    service.saveLastDashboard(mockDashboard);

    expect(localStorage.setItem).toHaveBeenCalledWith(
      'lastSavedDashboard',
      JSON.stringify(mockDashboard)
    );
  });

  /**
   * Test handling localStorage save errors
   * Verifies that errors are caught and logged
   */
  it('should handle localStorage save errors', () => {
    const mockDashboard: DashboardData = {
      name: 'Test Dashboard',
      selectionType: 'project',
      selectedItemId: 1,
      selectedItemName: 'Test Project',
      dataType: 'project',
      visualizationCount: 0,
      createdDate: new Date(),
      visualizations: []
    };

    (localStorage.setItem as jasmine.Spy).and.throwError('Storage error');
    spyOn(console, 'error');

    service.saveLastDashboard(mockDashboard);

    expect(console.error).toHaveBeenCalledWith(
      'Error saving dashboard to localStorage:',
      jasmine.any(Error)
    );
  });

  /**
   * Test loading dashboard from localStorage
   * Verifies that dashboard is correctly deserialized with date conversion
   */
  it('should load dashboard from localStorage', () => {
    const mockDashboard: DashboardData = {
      name: 'Test Dashboard',
      selectionType: 'project',
      selectedItemId: 1,
      selectedItemName: 'Test Project',
      dataType: 'project',
      visualizationCount: 0,
      createdDate: new Date('2024-01-01'),
      visualizations: []
    };

    mockLocalStorage['lastSavedDashboard'] = JSON.stringify(mockDashboard);

    const loadedDashboard = service.loadLastDashboard();

    expect(loadedDashboard).toBeTruthy();
    expect(loadedDashboard?.selectedItemId).toBe(mockDashboard.selectedItemId);
    expect(loadedDashboard?.name).toBe(mockDashboard.name);
    expect(loadedDashboard?.createdDate).toEqual(mockDashboard.createdDate);
    expect(loadedDashboard?.createdDate instanceof Date).toBe(true);
  });

  /**
   * Test loading when no dashboard exists in localStorage
   * Verifies that null is returned when no saved dashboard exists
   */
  it('should return null when no dashboard in localStorage', () => {
    const loadedDashboard = service.loadLastDashboard();
    
    expect(loadedDashboard).toBeNull();
  });

  /**
   * Test handling localStorage load errors
   * Verifies that errors are caught and null is returned
   */
  it('should handle localStorage load errors', () => {
    mockLocalStorage['lastSavedDashboard'] = 'invalid json';
    spyOn(console, 'error');

    const loadedDashboard = service.loadLastDashboard();

    expect(loadedDashboard).toBeNull();
    expect(console.error).toHaveBeenCalledWith(
      'Error loading dashboard from localStorage:',
      jasmine.any(Error)
    );
  });

  /**
   * Test checking if saved dashboard exists
   * Verifies that existence check works correctly
   */
  it('should check if saved dashboard exists', () => {
    expect(service.hasLastDashboard()).toBe(false);

    mockLocalStorage['lastSavedDashboard'] = JSON.stringify({
      name: 'Test',
      selectionType: 'project',
      selectedItemId: 1,
      selectedItemName: 'Test Project',
      visualizationCount: 0,
      visualizations: [],
      createdDate: new Date()
    });

    expect(service.hasLastDashboard()).toBe(true);
  });

  /**
   * Test signal reactivity
   * Verifies that signals properly update and maintain immutability
   */
  it('should maintain signal immutability', () => {
    const mockDashboard: DashboardData = {
      name: 'Test Dashboard',
      selectionType: 'project',
      selectedItemId: 1,
      selectedItemName: 'Test Project',
      dataType: 'project',
      visualizationCount: 1,
      createdDate: new Date(),
      visualizations: [
        { tileIndex: 0, attribute: 'status', chartType: 'pie', chartData: {}, dataType: 'project' }
      ]
    };

    service.setCurrentDashboard(mockDashboard);

    const dashboard1 = service.currentDashboard();
    const visualizations1 = service.visualizations();

    service.updateDashboardName('Updated Name');

    const dashboard2 = service.currentDashboard();
    const visualizations2 = service.visualizations();

    expect(dashboard1).not.toBe(dashboard2);
    expect(visualizations1).toBe(visualizations2);
  });
});