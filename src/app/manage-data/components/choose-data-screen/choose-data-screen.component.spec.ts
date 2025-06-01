import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ChooseDataScreenComponent } from './choose-data-screen.component';
import { Router } from '@angular/router';
import { By } from '@angular/platform-browser';
import { NO_ERRORS_SCHEMA } from '@angular/core';

/**
 * Test suite for ChooseDataScreenComponent
 * 
 * Tests the functionality of the data type selection screen including:
 * - Component initialization
 * - Card rendering for each data type
 * - Navigation to correct forms based on card selection
 * - Cancel functionality and keyboard shortcuts
 */
describe('ChooseDataScreenComponent', () => {
  let component: ChooseDataScreenComponent;
  let fixture: ComponentFixture<ChooseDataScreenComponent>;
  let routerSpy: jasmine.SpyObj<Router>;

  /**
   * Set up the test environment before each test
   * Creates mock router and configures the testing module
   */
  beforeEach(async () => {
    routerSpy = jasmine.createSpyObj('Router', ['navigate']);

    await TestBed.configureTestingModule({
      imports: [ChooseDataScreenComponent],
      providers: [{ provide: Router, useValue: routerSpy }],
      schemas: [NO_ERRORS_SCHEMA]
    }).compileComponents();

    fixture = TestBed.createComponent(ChooseDataScreenComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  /**
   * Test component creation
   * Verifies that the component can be instantiated successfully
   */
  it('should create the component', () => {
    expect(component).toBeTruthy();
  });

  /**
   * Test card rendering
   * Verifies that a card is rendered for each data type in the cards array
   */
  it('should render a card for each item in the cards array', () => {
    const cards = fixture.debugElement.queryAll(By.css('.card'));
    expect(cards.length).toBe(component.cards.length);
  });

  /**
   * Test navigation on card click
   * Verifies that clicking a card navigates to the correct route
   * based on the card's title converted to lowercase with hyphens
   */
  it('should navigate to the correct route on card click', () => {
    const testCard = component.cards[2]; // Project card
    const expectedRoute = ['/manage-data', testCard.title.toLowerCase().replace(' ', '-'), 'add'];
    
    component.goTo(testCard);
    
    expect(routerSpy.navigate).toHaveBeenCalledWith(expectedRoute);
  });

  /**
   * Test route formatting for multi-word titles
   * Verifies that titles with spaces are correctly converted to hyphenated routes
   */
  it('should format multi-word titles correctly in routes', () => {
    const actionFieldCard = component.cards[0]; // Action Field
    const expectedRoute = ['/manage-data', 'action-field', 'add'];
    
    component.goTo(actionFieldCard);
    
    expect(routerSpy.navigate).toHaveBeenCalledWith(expectedRoute);
  });

  /**
   * Test cancel navigation
   * Verifies that onCancel navigates back to the manage-data overview
   */
  it('should navigate to /manage-data on onCancel()', () => {
    component.onCancel();
    expect(routerSpy.navigate).toHaveBeenCalledWith(['/manage-data']);
  });

  /**
   * Test escape key handling
   * Verifies that pressing the Escape key triggers the onCancel method
   */
  it('should call onCancel when Escape key is pressed', () => {
    const cancelSpy = spyOn(component, 'onCancel');
    const event = new KeyboardEvent('keydown', {
      key: 'Escape'
    });
    document.dispatchEvent(event);
    expect(cancelSpy).toHaveBeenCalled();
  });
});
