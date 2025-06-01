import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ReactiveFormsModule } from '@angular/forms';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { CreateDashboardComponent } from './create-dashboard.component';

describe('CreateDashboardComponent', () => {
  let component: CreateDashboardComponent;
  let fixture: ComponentFixture<CreateDashboardComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CreateDashboardComponent, ReactiveFormsModule, BrowserAnimationsModule]
    }).compileComponents();

    fixture = TestBed.createComponent(CreateDashboardComponent);
    component = fixture.componentInstance;
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should initialize form on ngOnInit', () => {
    component.selectionType = 'program';
    component.selectedItemId = 1;
    component.selectedItemName = 'Test Program';
    component.visualizationCount = 4;
    
    component.ngOnInit();
    
    expect(component.dashboardForm).toBeDefined();
    expect(component.dashboardForm.get('dashboardName')).toBeDefined();
  });

  it('should generate correct dashboard title', () => {
    component.selectionType = 'focusTopic';
    component.selectedItemName = 'F1 - Test';
    component.visualizationCount = 4;
    
    component.ngOnInit();
    
    expect(component.dashboardTitle).toBe('Dashboard for Focus Topic: F1 - Test');
  });

  it('should initialize correct number of visualization tiles', () => {
    component.visualizationCount = 4;
    component.ngOnInit();
    
    expect(component.visualizations.length).toBe(4);
    expect(component.visualizations.every(v => v.attribute === '')).toBe(true);
  });

  it('should emit selectVisualizationTile when tile is selected', () => {
    spyOn(component.selectVisualizationTile, 'emit');
    component.visualizationCount = 4;
    component.ngOnInit();
    
    component.onSelectTile(0);
    
    expect(component.selectVisualizationTile.emit).toHaveBeenCalledWith(0);
    expect(component.selectedTileIndex).toBe(0);
  });

  it('should not allow save when form is invalid', () => {
    component.ngOnInit();
    component.dashboardForm.patchValue({ dashboardName: '' });
    
    expect(component.canSave).toBe(false);
  });

  it('should not allow save when tiles are not filled', () => {
    component.visualizationCount = 2;
    component.ngOnInit();
    component.dashboardForm.patchValue({ dashboardName: 'Test Dashboard' });
    
    expect(component.canSave).toBe(false);
  });

  it('should allow save when form is valid and all tiles are filled', () => {
    component.visualizationCount = 1;
    component.ngOnInit();
    component.dashboardForm.patchValue({ dashboardName: 'Test Dashboard' });
    component.visualizations[0].attribute = 'name';
    
    expect(component.canSave).toBe(true);
  });

  it('should emit cancelDashboard when cancel is clicked', () => {
    spyOn(component.cancelDashboard, 'emit');
    
    component.onCancel();
    
    expect(component.cancelDashboard.emit).toHaveBeenCalled();
  });

  it('should emit saveDashboard with correct data when save is clicked', () => {
    spyOn(component.saveDashboard, 'emit');
    component.selectionType = 'program';
    component.selectedItemId = 1;
    component.selectedItemName = 'Test Program';
    component.visualizationCount = 1;
    component.ngOnInit();
    
    component.dashboardForm.patchValue({ dashboardName: 'Test Dashboard' });
    component.visualizations[0].attribute = 'name';
    
    component.onSave();
    
    expect(component.saveDashboard.emit).toHaveBeenCalledWith(jasmine.objectContaining({
      name: 'Test Dashboard',
      selectionType: 'program',
      selectedItemId: 1,
      selectedItemName: 'Test Program',
      visualizationCount: 1
    }));
  });

  it('should return correct grid class based on visualization count', () => {
    component.visualizationCount = 1;
    expect(component.getGridClass()).toBe('grid-1');
    
    component.visualizationCount = 2;
    expect(component.getGridClass()).toBe('grid-2');
    
    component.visualizationCount = 4;
    expect(component.getGridClass()).toBe('grid-4');
  });

  it('should remove visualization when removeVisualization is called', () => {
    component.visualizationCount = 2;
    component.ngOnInit();
    component.visualizations[0].attribute = 'name';
    
    component.removeVisualization(0);
    
    expect(component.visualizations[0].attribute).toBe('');
  });
});