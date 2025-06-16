import { ComponentFixture, TestBed } from '@angular/core/testing';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { SearchFilterComponent } from './search-filter.component';

describe('SearchFilterComponent', () => {
  let component: SearchFilterComponent;
  let fixture: ComponentFixture<SearchFilterComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SearchFilterComponent, BrowserAnimationsModule]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(SearchFilterComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should have default label and placeholder', () => {
    expect(component.label).toBe('Filter by Search');
    expect(component.placeholder).toBe('Search...');
  });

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