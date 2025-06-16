import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';

/**
 * Reusable search filter component for filtering data in tables and lists.
 * Provides a Material Design input field with customizable label and placeholder.
 */
@Component({
  selector: 'app-search-filter',
  standalone: true,
  imports: [
    CommonModule,
    MatFormFieldModule,
    MatInputModule
  ],
  templateUrl: './search-filter.component.html',
  styleUrls: ['./search-filter.component.scss']
})
export class SearchFilterComponent {
  /**
   * The label text displayed above the input field.
   * @default 'Filter by Search'
   */
  @Input() label = 'Filter by Search';

  /**
   * The placeholder text displayed inside the input field.
   * @default 'Search...'
   */
  @Input() placeholder = 'Search...';

  /**
   * The unique identifier for the input field.
   * @default 'search-input'
   */
  @Input() inputId = 'search-input';

  /**
   * Event emitted when the filter value changes.
   * Emits the current value of the input field.
   */
  @Output() filterChange = new EventEmitter<string>();

  /**
   * Handles keyup events on the input field.
   * Extracts the current value and emits it through the filterChange event.
   * @param event The keyboard event from the input field.
   */
  onFilterChange(event: Event): void {
    const filterValue = (event.target as HTMLInputElement).value;
    this.filterChange.emit(filterValue);
  }
}