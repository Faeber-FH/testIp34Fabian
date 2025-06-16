import { ComponentFixture, TestBed } from '@angular/core/testing';
import { StringListComponent } from './string-list.component';

/**
 * Test suite for StringListComponent
 *
 * Tests the functionality of the string list component including:
 * - Component initialization
 * - Rendering of list items
 * - Display of list title
 * - Empty state handling
 * - Input property binding
 */
describe('StringListComponent', () => {
  let component: StringListComponent;
  let fixture: ComponentFixture<StringListComponent>;
  let compiled: HTMLElement;

  /**
   * Set up the test environment before each test
   * Creates the component fixture and configures the testing module
   */
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [StringListComponent]
    }).compileComponents();

    fixture = TestBed.createComponent(StringListComponent);
    component = fixture.componentInstance;
    compiled = fixture.nativeElement;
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
  it('should initialize with default values', () => {
    expect(component.items).toEqual([]);
    expect(component.listTitle).toBeNull();
  });

  /**
   * Test rendering list items
   * Verifies that the component correctly displays all items in the list
   */
  it('should render list items when items are provided', () => {
    const testItems = ['Item 1', 'Item 2', 'Item 3'];
    component.items = testItems;
    fixture.detectChanges();

    const listItems = compiled.querySelectorAll('.string-list-item');

    expect(listItems.length).toBe(3);

    listItems.forEach((item, index) => {
      expect(item.textContent).toContain(`${index + 1}.`);
      expect(item.textContent).toContain(testItems[index]);
    });
  });

  /**
   * Test list title display
   * Verifies that the component shows the title when provided
   */
  it('should display list title when listTitle is provided', () => {
    const title = 'Test List Title';
    component.listTitle = title;
    fixture.detectChanges();

    const titleElement = compiled.querySelector('.list-title');

    expect(titleElement).toBeTruthy();
    expect(titleElement?.textContent).toContain(title);
  });

  /**
   * Test title hiding when not provided
   * Verifies that no title is displayed when listTitle is null
   */
  it('should not display title when listTitle is null', () => {
    component.listTitle = null;
    fixture.detectChanges();

    const titleElement = compiled.querySelector('.list-title');

    expect(titleElement).toBeFalsy();
  });

  /**
   * Test empty state message
   * Verifies that the component shows appropriate message when items array is empty
   */
  it('should display empty message when items array is empty', () => {
    component.items = [];
    fixture.detectChanges();

    const emptyMessage = compiled.querySelector('.empty-list-message');
    const listElement = compiled.querySelector('.string-list');

    expect(emptyMessage).toBeTruthy();
    expect(emptyMessage?.textContent).toContain('No items to display.');
    expect(listElement).toBeFalsy();
  });

  /**
   * Test empty state with null items
   * Verifies that the component handles null items array gracefully
   */
  it('should display empty message when items is null', () => {
    component.items = null!;
    fixture.detectChanges();

    const emptyMessage = compiled.querySelector('.empty-list-message');
    const listElement = compiled.querySelector('.string-list');

    expect(emptyMessage).toBeTruthy();
    expect(listElement).toBeFalsy();
  });

  /**
   * Test item index display
   * Verifies that each item displays the correct 1-based index
   */
  it('should display correct item indices', () => {
    component.items = ['First', 'Second', 'Third'];
    fixture.detectChanges();

    const itemIndices = compiled.querySelectorAll('.item-index');

    expect(itemIndices[0].textContent).toContain('1.');
    expect(itemIndices[1].textContent).toContain('2.');
    expect(itemIndices[2].textContent).toContain('3.');
  });

  /**
   * Test CSS classes application
   * Verifies that the component applies the correct CSS classes
   */
  it('should apply correct CSS classes', () => {
    component.items = ['Test Item'];
    fixture.detectChanges();

    const container = compiled.querySelector('.string-list-container');
    const list = compiled.querySelector('.string-list');

    expect(container).toBeTruthy();
    expect(list?.classList.contains('mat-elevation-z2')).toBeTruthy();
  });

  /**
   * Test dynamic list update
   * Verifies that the component updates when items array changes
   */
  it('should update list when items array changes', () => {
    component.items = ['Initial Item'];
    fixture.detectChanges();

    let listItems = compiled.querySelectorAll('.string-list-item');

    expect(listItems.length).toBe(1);

    component.items = ['Item 1', 'Item 2', 'Item 3', 'Item 4'];
    fixture.detectChanges();

    listItems = compiled.querySelectorAll('.string-list-item');

    expect(listItems.length).toBe(4);
  });

  /**
   * Test special characters in items
   * Verifies that the component correctly displays items with special characters
   */
  it('should handle items with special characters', () => {
    const specialItems = [
      'Item with <HTML>',
      'Item with & ampersand',
      'Item with "quotes"',
      'Item with \'apostrophe\''
    ];
    component.items = specialItems;
    fixture.detectChanges();

    const listItems = compiled.querySelectorAll('.string-list-item');

    expect(listItems.length).toBe(4);
    
    listItems.forEach((item, index) => {
      expect(item.textContent).toContain(specialItems[index]);
    });
  });

  /**
   * Test long item text
   * Verifies that the component handles long text items appropriately
   */
  it('should handle long text items', () => {
    const longText = 'This is a very long text item that might need special handling in the UI to ensure it displays correctly without breaking the layout';
    component.items = [longText];
    fixture.detectChanges();

    const listItem = compiled.querySelector('.string-list-item');
    
    expect(listItem?.textContent).toContain(longText);
  });

  /**
   * Test component with both title and items
   * Verifies that the component correctly displays both title and items together
   */
  it('should display both title and items when both are provided', () => {
    component.listTitle = 'My List';
    component.items = ['Item A', 'Item B'];
    fixture.detectChanges();

    const titleElement = compiled.querySelector('.list-title');
    const listItems = compiled.querySelectorAll('.string-list-item');

    expect(titleElement?.textContent).toContain('My List');
    expect(listItems.length).toBe(2);
  });
});