import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';

/**
 * Component for displaying error messages in a consistent format
 */
@Component({
  selector: 'app-error-display',
  standalone: true,
  imports: [CommonModule, MatCardModule, MatButtonModule, MatIconModule],
  templateUrl: './error-display.component.html',
  styleUrl: './error-display.component.scss'
})
export class ErrorDisplayComponent {
  /**
   * The error message to display
   */
  @Input() errorMessage = '';

  /**
   * Whether to show the back button (default: true)
   */
  @Input() showBackButton = true;

  /**
   * Event emitted when the back button is clicked
   */
  @Output() backClicked = new EventEmitter<void>();

  /**
   * Handles the back button click
   */
  onBackClick(): void {
    this.backClicked.emit();
  }
}