import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { DebugElement } from '@angular/core';
import { ErrorDisplayComponent } from './error-display.component';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';

/**
 * Test suite for ErrorDisplayComponent
 *
 * Tests the functionality of the error display component including:
 * - Component initialization
 * - Input properties handling
 * - Output event emissions
 * - Template rendering and DOM interactions
 * - Conditional rendering of elements
 */
describe('ErrorDisplayComponent', () => {
  let component: ErrorDisplayComponent;
  let fixture: ComponentFixture<ErrorDisplayComponent>;
  let debugElement: DebugElement;

  /**
   * Set up the test environment before each test
   * Creates the component fixture and configures the testing module
   */
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        ErrorDisplayComponent,
        CommonModule,
        MatCardModule,
        MatButtonModule,
        MatIconModule,
        NoopAnimationsModule
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(ErrorDisplayComponent);
    component = fixture.componentInstance;
    debugElement = fixture.debugElement;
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
   * Test default input values
   * Verifies that the component initializes with correct default values
   */
  it('should have default input values', () => {
    expect(component.errorMessage).toBe('');
    expect(component.showBackButton).toBe(true);
  });

  /**
   * Test error message display
   * Verifies that the error message is rendered correctly in the template
   */
  it('should display error message', () => {
    const testMessage = 'Test error message';
    component.errorMessage = testMessage;
    fixture.detectChanges();

    const errorMessageElement = debugElement.query(By.css('.error-message'));

    expect(errorMessageElement.nativeElement.textContent).toContain(testMessage);
  });

  /**
   * Test error icon display
   * Verifies that the error icon is present and has correct attributes
   */
  it('should display error icon with correct color', () => {
    const errorIcon = debugElement.query(By.css('.error-icon'));

    expect(errorIcon).toBeTruthy();
    expect(errorIcon.nativeElement.getAttribute('color')).toBe('warn');
    expect(errorIcon.nativeElement.textContent).toContain('error_outline');
  });

  /**
   * Test static error title
   * Verifies that the error title is always displayed with correct text
   */
  it('should display error title', () => {
    const errorTitle = debugElement.query(By.css('.error-title'));

    expect(errorTitle.nativeElement.textContent).toContain('Something went wrong');
  });

  /**
   * Test back button visibility when showBackButton is true
   * Verifies that the back button is shown when showBackButton is true
   */
  it('should show back button when showBackButton is true', () => {
    component.showBackButton = true;
    fixture.detectChanges();

    const backButton = debugElement.query(By.css('button[mat-raised-button]'));

    expect(backButton).toBeTruthy();
    expect(backButton.nativeElement.textContent).toContain('Go Back');
  });

  /**
   * Test back button visibility when showBackButton is false
   * Verifies that the back button is hidden when showBackButton is false
   */
  it('should hide back button when showBackButton is false', () => {
    component.showBackButton = false;
    fixture.detectChanges();

    const errorActions = debugElement.query(By.css('.error-actions'));

    expect(errorActions).toBeFalsy();
  });

  /**
   * Test back button click event
   * Verifies that clicking the back button emits the backClicked event
   */
  it('should emit backClicked event when back button is clicked', () => {
    spyOn(component.backClicked, 'emit');
    
    const backButton = debugElement.query(By.css('button[mat-raised-button]'));
    backButton.nativeElement.click();

    expect(component.backClicked.emit).toHaveBeenCalledTimes(1);
    expect(component.backClicked.emit).toHaveBeenCalledWith();
  });

  /**
   * Test onBackClick method
   * Verifies that the onBackClick method emits the backClicked event
   */
  it('should emit event when onBackClick is called', () => {
    spyOn(component.backClicked, 'emit');
    
    component.onBackClick();

    expect(component.backClicked.emit).toHaveBeenCalledTimes(1);
    expect(component.backClicked.emit).toHaveBeenCalledWith();
  });

  /**
   * Test component structure
   * Verifies that all required DOM elements are present
   */
  it('should have correct component structure', () => {
    const errorContainer = debugElement.query(By.css('.error-container'));

    expect(errorContainer).toBeTruthy();

    const errorCard = debugElement.query(By.css('.error-card'));

    expect(errorCard).toBeTruthy();

    const errorContent = debugElement.query(By.css('.error-content'));

    expect(errorContent).toBeTruthy();

    const errorDetails = debugElement.query(By.css('.error-details'));

    expect(errorDetails).toBeTruthy();
  });

  /**
   * Test Material components integration
   * Verifies that Material components are properly rendered
   */
  it('should render Material components correctly', () => {
    const matCard = debugElement.query(By.css('mat-card'));

    expect(matCard).toBeTruthy();

    const matCardContent = debugElement.query(By.css('mat-card-content'));

    expect(matCardContent).toBeTruthy();

    const matIcon = debugElement.query(By.css('mat-icon'));

    expect(matIcon).toBeTruthy();

    const matButton = debugElement.query(By.css('button[mat-raised-button]'));

    expect(matButton).toBeTruthy();
  });

  /**
   * Test back button icon
   * Verifies that the back button contains the correct icon
   */
  it('should display arrow_back icon in back button', () => {
    const backButtonIcon = debugElement.query(By.css('button mat-icon'));
    
    expect(backButtonIcon).toBeTruthy();
    expect(backButtonIcon.nativeElement.textContent).toContain('arrow_back');
  });

  /**
   * Test empty error message handling
   * Verifies that component handles empty error message gracefully
   */
  it('should handle empty error message', () => {
    component.errorMessage = '';
    fixture.detectChanges();

    const errorMessageElement = debugElement.query(By.css('.error-message'));

    expect(errorMessageElement.nativeElement.textContent).toBe('');
  });

  /**
   * Test long error message handling
   * Verifies that component displays long error messages correctly
   */
  it('should display long error messages correctly', () => {
    const longMessage = 'This is a very long error message that contains multiple lines and should be displayed correctly in the error display component without any truncation or overflow issues';
    component.errorMessage = longMessage;
    fixture.detectChanges();

    const errorMessageElement = debugElement.query(By.css('.error-message'));

    expect(errorMessageElement.nativeElement.textContent).toBe(longMessage);
  });

  /**
   * Test multiple click events
   * Verifies that multiple clicks emit multiple events
   */
  it('should handle multiple back button clicks', () => {
    let clickCount = 0;
    component.backClicked.subscribe(() => clickCount++);

    const backButton = debugElement.query(By.css('button[mat-raised-button]'));
    
    backButton.nativeElement.click();
    backButton.nativeElement.click();
    backButton.nativeElement.click();

    expect(clickCount).toBe(3);
  });

  /**
   * Test component instantiation
   * Verifies that the component is properly instantiated
   */
  it('should instantiate properly', () => {
    expect(component).toBeTruthy();
    expect(component.errorMessage).toBeDefined();
    expect(component.showBackButton).toBeDefined();
    expect(component.backClicked).toBeDefined();
  });
});