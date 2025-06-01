import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SidebarComponent, Route } from './sidebar.component';
import { provideRouter } from '@angular/router';
import { By } from '@angular/platform-browser';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';

/**
 * Test suite for the SidebarComponent.
 * Tests the navigation sidebar functionality including routes, logo display, and navigation links.
 */
describe('SidebarComponent', () => {
  let component: SidebarComponent;
  let fixture: ComponentFixture<SidebarComponent>;

  /**
   * Sets up the testing module configuration before each test suite.
   * Configures the necessary imports and dependencies for testing the sidebar component.
   */
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        NoopAnimationsModule,
        SidebarComponent,
      ],
      providers: [
        provideRouter([])
      ],
    }).compileComponents();
  });

  /**
   * Creates a new component instance before each test.
   * Initializes the fixture and triggers change detection.
   */
  beforeEach(() => {
    fixture = TestBed.createComponent(SidebarComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  /**
   * Tests that the component is created successfully.
   * Verifies the component instance is truthy and properly initialized.
   */
  it('should create the component', () => {
    expect(component).toBeTruthy();
  });

  /**
   * Tests that the logo image is displayed correctly.
   * Verifies the image element exists with correct src and alt attributes.
   */
  it('should display the logo image', () => {
    const imgEl = fixture.debugElement.query(By.css('img'));
    expect(imgEl).toBeTruthy();
    expect(imgEl.attributes['src']).toBe('assets/psi.png');
    expect(imgEl.attributes['alt']).toBe('Logo');
  });

  /**
   * Tests that the title text is displayed correctly.
   * Verifies both "IT Strategy" and "Controlling" text are present in the title.
   */
  it('should display the title text', () => {
    const titleEl = fixture.debugElement.query(By.css('.title'));
    expect(titleEl.nativeElement.textContent).toContain('IT Strategy');
    expect(titleEl.nativeElement.textContent).toContain('Controlling');
  });

  /**
   * Tests that all navigation route items are rendered.
   * Verifies the correct number of route items and their display names.
   */
  it('should render all route items', () => {
    const items = fixture.debugElement.queryAll(By.css('a[mat-list-item]'));
    const routes = (component as unknown as { routes: Route[] }).routes;
    expect(items.length).toBe(routes.length);

    items.forEach((el, index) => {
      expect(el.nativeElement.textContent.trim()).toBe(routes[index].name);
    });
  });

  /**
   * Tests that each route has the correct routerLink attribute.
   * Verifies that the router links match the expected route paths.
   */
  it('should have correct routerLink for each route', () => {
    const items = fixture.debugElement.queryAll(By.css('a[mat-list-item]'));
    const routes = (component as unknown as { routes: Route[] }).routes;
    items.forEach((el, index) => {
      expect(el.attributes['ng-reflect-router-link']).toBe(routes[index].routePath);
    });
  });

  /**
   * Tests that the routes array contains the expected number of items.
   * Verifies the component has exactly 6 predefined routes.
   */
  it('should have 6 navigation routes', () => {
    const routes = (component as unknown as { routes: Route[] }).routes;
    expect(routes.length).toBe(6);
  });

  /**
   * Tests that the routes contain the expected navigation items.
   * Verifies all expected route names are present in the routes array.
   */
  it('should have all expected navigation routes', () => {
    const expectedRoutes = ['Dashboard', 'IT Strategy', 'Manage Data', 'Manage Visualizations', 'Track Progress', 'Permissions'];
    const routes = (component as unknown as { routes: Route[] }).routes;
    const actualRouteNames = routes.map((route: Route) => route.name);
    
    expectedRoutes.forEach(expectedRoute => {
      expect(actualRouteNames).toContain(expectedRoute);
    });
  });
});
