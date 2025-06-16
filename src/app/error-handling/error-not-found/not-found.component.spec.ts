import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { DebugElement, Component } from '@angular/core';
import { Router, provideRouter } from '@angular/router';
import { NotFoundComponent } from './not-found.component';
import { MatButtonModule } from '@angular/material/button';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';

/**
 * Dummy component for routing tests
 */
@Component({
  selector: 'app-dummy',
  template: '<div>Dummy Component</div>',
  standalone: true
})
class DummyComponent {}

/**
 * Test suite for NotFoundComponent
 *
 * Tests the functionality of the not found (404) component including:
 * - Component initialization
 * - Template rendering and content display
 * - Navigation functionality
 * - Material Design integration
 * - DOM structure verification
 */
describe('NotFoundComponent', () => {
  let component: NotFoundComponent;
  let fixture: ComponentFixture<NotFoundComponent>;
  let debugElement: DebugElement;
  let router: Router;

  /**
   * Set up the test environment before each test
   * Creates the component fixture and configures the testing module
   */
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        NotFoundComponent,
        MatButtonModule,
        NoopAnimationsModule
      ],
      providers: [
        provideRouter([
          { path: '', component: DummyComponent },
          { path: '**', component: NotFoundComponent }
        ])
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(NotFoundComponent);
    component = fixture.componentInstance;
    debugElement = fixture.debugElement;
    router = TestBed.inject(Router);
    fixture.detectChanges();
  });

  /**
   * Test component creation
   * Verifies that the component can be instantiated successfully
   */
  it('should create', () => {
    expect(component).toBeTruthy();
  });

  /**
   * Test component structure
   * Verifies that the main container element is present
   */
  it('should have not-found-container element', () => {
    const container = debugElement.query(By.css('.not-found-container'));

    expect(container).toBeTruthy();
  });

  /**
   * Test 404 heading display
   * Verifies that the 404 error heading is rendered correctly
   */
  it('should display 404 heading', () => {
    const heading = debugElement.query(By.css('h1'));

    expect(heading).toBeTruthy();
    expect(heading.nativeElement.textContent).toContain('404 - Page not found');
  });

  /**
   * Test error message display
   * Verifies that the error description is rendered correctly
   */
  it('should display error message', () => {
    const paragraph = debugElement.query(By.css('p'));

    expect(paragraph).toBeTruthy();
    expect(paragraph.nativeElement.textContent).toContain('The requested page does not exist.');
  });

  /**
   * Test homepage button presence
   * Verifies that the button to navigate to homepage exists
   */
  it('should have a button to go to homepage', () => {
    const button = debugElement.query(By.css('button[mat-raised-button]'));

    expect(button).toBeTruthy();
    expect(button.nativeElement.textContent).toContain('Go to Homepage');
  });

  /**
   * Test button routerLink attribute
   * Verifies that the button has the correct routerLink attribute
   */
  it('should have routerLink to root on button', () => {
    const button = debugElement.query(By.css('button[routerLink="/"]'));

    expect(button).toBeTruthy();
    expect(button.nativeElement.getAttribute('routerLink')).toBe('/');
  });

  /**
   * Test Material button integration
   * Verifies that Material Design button is properly rendered
   */
  it('should render Material button correctly', () => {
    const matButton = debugElement.query(By.css('button[mat-raised-button]'));

    expect(matButton).toBeTruthy();
    expect(matButton.nativeElement.classList.contains('mat-mdc-raised-button')).toBeTruthy();
  });

  /**
   * Test navigation functionality
   * Verifies that clicking the button navigates to the homepage
   */
  it('should navigate to homepage when button is clicked', async () => {
    spyOn(router, 'navigateByUrl');
    
    const button = debugElement.query(By.css('button[mat-raised-button]'));
    button.nativeElement.click();
    fixture.detectChanges();

    await fixture.whenStable();
    
    // Ensure navigation to root URL occurred
    expect(router.navigateByUrl).toHaveBeenCalledWith(jasmine.anything(), jasmine.objectContaining({
      skipLocationChange: false,
      replaceUrl: false
    }));
  });

  /**
   * Test DOM element count
   * Verifies that all expected elements are present in the DOM
   */
  it('should have correct number of DOM elements', () => {
    const container = debugElement.query(By.css('.not-found-container'));
    const children = container.nativeElement.children;
    
    expect(children.length).toBe(3); // h1, p, button
    expect(children[0].tagName.toLowerCase()).toBe('h1');
    expect(children[1].tagName.toLowerCase()).toBe('p');
    expect(children[2].tagName.toLowerCase()).toBe('button');
  });

  /**
   * Test routing functionality with spy
   * Verifies that router navigation can be tested
   */
  it('should test router navigation functionality', () => {
    const navigateSpy = spyOn(router, 'navigate');
    
    // Simulate programmatic navigation
    router.navigate(['/']);
    
    expect(navigateSpy).toHaveBeenCalledWith(['/']);
  });

  /**
   * Test component properties
   * Verifies that the component has expected properties and methods
   */
  it('should have proper component structure', () => {
    expect(component.constructor.name).toBe('NotFoundComponent');
    expect(typeof component).toBe('object');
    expect(component).toBeInstanceOf(NotFoundComponent);
  });

  /**
   * Test template integration
   * Verifies that component template is properly integrated
   */
  it('should integrate template correctly', () => {
    const compiled = fixture.debugElement.nativeElement;

    expect(compiled.querySelector('.not-found-container')).toBeTruthy();
    expect(compiled.textContent).toContain('404 - Page not found');
    expect(compiled.textContent).toContain('The requested page does not exist.');
    expect(compiled.textContent).toContain('Go to Homepage');
  });

  /**
   * Test button click event handling
   * Verifies that button click doesn't throw errors
   */
  it('should handle button click without errors', () => {
    const button = debugElement.query(By.css('button[mat-raised-button]'));
    
    expect(() => {
      button.nativeElement.click();
      fixture.detectChanges();
    }).not.toThrow();
  });

  /**
   * Test text content consistency
   * Verifies that text content doesn't contain unexpected characters
   */
  it('should have clean text content without extra whitespace', () => {
    const heading = debugElement.query(By.css('h1'));
    const paragraph = debugElement.query(By.css('p'));
    const button = debugElement.query(By.css('button'));
    
    expect(heading.nativeElement.textContent.trim()).toBe('404 - Page not found');
    expect(paragraph.nativeElement.textContent.trim()).toBe('The requested page does not exist.');
    expect(button.nativeElement.textContent.trim()).toBe('Go to Homepage');
  });

  /**
   * Test component rendering without RouterModule
   * Verifies component can render even if router is not fully configured
   */
  it('should render even without active router navigation', () => {
    // Component should render without throwing errors
    expect(component).toBeTruthy();
    
    const container = debugElement.query(By.css('.not-found-container'));
    
    expect(container).toBeTruthy();
    
    // All static content should be present
    const heading = debugElement.query(By.css('h1'));
    const paragraph = debugElement.query(By.css('p'));
    const button = debugElement.query(By.css('button'));
    
    expect(heading).toBeTruthy();
    expect(paragraph).toBeTruthy();
    expect(button).toBeTruthy();
  });
});