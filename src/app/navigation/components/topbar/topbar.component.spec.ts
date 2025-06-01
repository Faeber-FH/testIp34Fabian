import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TopbarComponent } from './topbar.component';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';
import { By } from '@angular/platform-browser';

/**
 * Test suite for the TopbarComponent.
 * Tests the top navigation bar functionality including toolbar display, user profile section, and menu functionality.
 */
describe('TopbarComponent', () => {
  let component: TopbarComponent;
  let fixture: ComponentFixture<TopbarComponent>;

  /**
   * Sets up the testing module configuration before each test suite.
   * Configures the necessary imports and dependencies for testing the topbar component.
   */
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        NoopAnimationsModule,
        TopbarComponent,
      ]
    }).compileComponents();
  });

  /**
   * Creates a new component instance before each test.
   * Initializes the fixture and triggers change detection.
   */
  beforeEach(() => {
    fixture = TestBed.createComponent(TopbarComponent);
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
   * Tests that the Material toolbar is rendered correctly.
   * Verifies the mat-toolbar element exists and has the correct styling.
   */
  it('should render the toolbar with primary color', () => {
    const toolbar = fixture.debugElement.query(By.css('mat-toolbar'));
    expect(toolbar).toBeTruthy();
    expect(toolbar.attributes['color']).toBe('primary');
    expect(toolbar.classes['topbar']).toBeTruthy();
  });

  /**
   * Tests that the welcome message is displayed correctly.
   * Verifies the title and subtitle text are present.
   */
  it('should display welcome message', () => {
    const title = fixture.debugElement.query(By.css('.title'));
    const subtitle = fixture.debugElement.query(By.css('.subtitle'));
    
    expect(title).toBeTruthy();
    expect(title.nativeElement.textContent).toBe('Hello User!');
    expect(subtitle).toBeTruthy();
    expect(subtitle.nativeElement.textContent).toBe('Welcome to the IT Strategy Controlling dashboard.');
  });

  /**
   * Tests that the profile section is displayed correctly.
   * Verifies the profile section contains the user label and profile elements.
   */
  it('should display the profile section with user label', () => {
    const profileSection = fixture.debugElement.query(By.css('.profile-section'));
    expect(profileSection).toBeTruthy();
    expect(profileSection.nativeElement.textContent).toContain('User');
  });

  /**
   * Tests that the profile button is rendered with correct attributes.
   * Verifies the button has the icon button directive and menu trigger.
   */
  it('should display profile button with menu trigger', () => {
    const button = fixture.debugElement.query(By.css('button[mat-icon-button]'));
    expect(button).toBeTruthy();
    expect(button.attributes['mat-icon-button']).toBeDefined();
    expect(button.attributes['ng-reflect-menu']).toBeDefined();
  });

  /**
   * Tests that the person icon is displayed in the profile button.
   * Verifies the Material Icons person icon is present.
   */
  it('should display person icon in profile button', () => {
    const icon = fixture.debugElement.query(By.css('i.material-icons'));
    expect(icon).toBeTruthy();
    expect(icon.nativeElement.textContent.trim()).toBe('person');
  });

  /**
   * Tests that the profile menu is present in the template.
   * Verifies the mat-menu element exists for the dropdown functionality.
   */
  it('should have a profile menu component', () => {
    const menu = fixture.debugElement.query(By.css('mat-menu'));
    expect(menu).toBeTruthy();
  });

  /**
   * Tests that the logout menu item is present in the profile menu.
   * Verifies the logout button exists within the mat-menu.
   */
  it('should have logout menu item', () => {
    // First, click the profile button to open the menu
    const profileButton = fixture.debugElement.query(By.css('button[mat-icon-button]'));
    profileButton.nativeElement.click();
    fixture.detectChanges();
    
    // Menu items are rendered in an overlay, so we need to query the document
    const menuItems = document.querySelectorAll('button[mat-menu-item]');
    expect(menuItems.length).toBeGreaterThan(0);
    
    // Check that there's a logout button
    const logoutItem = Array.from(menuItems).find(
      item => item.textContent?.trim() === 'Logout'
    );
    expect(logoutItem).toBeTruthy();
  });
});
