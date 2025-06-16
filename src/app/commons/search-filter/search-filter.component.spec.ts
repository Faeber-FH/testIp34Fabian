import { ComponentFixture, TestBed } from '@angular/core/testing';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { SearchFilterComponent } from './search-filter.component';

/**
 * Test suite for SearchFilterComponent
 *
 * Tests the functionality of the search filter component including:
 * - Component initialization and rendering
 * - Input property binding and default values
 * - Event emission on filter changes
 * - DOM element verification and interaction
 */
describe('SearchFilterComponent', () => {
  let component: SearchFilterComponent;
  let fixture: ComponentFixture<SearchFilterComponent>;

  /**
   * Set up the test environment before each test
   * Creates the component instance and configures the testing module
   */
  beforeEach(async () => {
    // Mock ResizeObserver to prevent cleanup errors
    Object.defineProperty(window, 'ResizeObserver', {
      writable: true,
      value: class ResizeObserver {
        /* eslint-disable @typescript-eslint/no-empty-function */
        observe() {}
        unobserve() {}
        disconnect() {}
        /* eslint-enable @typescript-eslint/no-empty-function */
      },
    });

    await TestBed.configureTestingModule({
      imports: [SearchFilterComponent, BrowserAnimationsModule]
    })
    .compileComponents();

    fixture = TestBed.createComponent(SearchFilterComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  /**
   * Clean up after each test
   * Properly destroy the fixture to avoid memory leaks
   */
  afterEach(() => {
    fixture.destroy();
  });

  /**
   * Test component creation
   * Verifies that the component can be instantiated successfully
   */
  it('should create', () => {
    expect(component).toBeTruthy();
  });

  /**
   * Test default input properties
   * Verifies that the component initializes with correct default values
   */
  it('should have default label and placeholder', () => {
    expect(component.label).toBe('Filter by Search');
    expect(component.placeholder).toBe('Search...');
  });

  /**
   * Test filter change event emission
   * Verifies that the component emits filterChange event when input value changes
   */
  it('should emit filter change event', () => {
    const testValue = 'test search';
    let emittedValue: string | undefined;

    component.filterChange.subscribe((value: string) => {
      emittedValue = value;
    });

    const inputElement = fixture.nativeElement.querySelector('input');
    inputElement.value = testValue;
    inputElement.dispatchEvent(new Event('keyup'));

    expect(emittedValue).toBe(testValue);
  });

  /**
   * Test custom input properties
   * Verifies that custom input values are properly applied and rendered in the DOM
   */
  it('should use custom label and placeholder', () => {
    component.label = 'Custom Label';
    component.placeholder = 'Custom Placeholder';
    fixture.detectChanges();

    const labelElement = fixture.nativeElement.querySelector('mat-label');
    const inputElement = fixture.nativeElement.querySelector('input');

    expect(labelElement.textContent).toBe('Custom Label');
    expect(inputElement.placeholder).toBe('Custom Placeholder');
  });
});