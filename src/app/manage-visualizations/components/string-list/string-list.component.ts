import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';

/**
 * StringListComponent is a component that displays a list of strings.
 */
@Component({
  selector: 'app-string-list',
  templateUrl: './string-list.component.html',
  styleUrls: ['./string-list.component.scss'],
  standalone: true,
  imports: [CommonModule]
})
export class StringListComponent {
  /**
   * Input array of strings to be displayed in a list.
   */
  @Input() items: string[] = [];

  /**
   * Optional title for the list.
   */
  @Input() listTitle: string | null = null;
}