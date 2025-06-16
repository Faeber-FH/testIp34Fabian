import {Component, HostListener, inject} from '@angular/core';
import { Router } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { CommonModule } from '@angular/common';
import {MatGridListModule} from '@angular/material/grid-list';
import { MatButtonModule } from '@angular/material/button';

/**
 * Choose Data Screen Component
 *
 * This component provides a screen for choosing different data types to manage.
 * It displays a grid of cards, each representing a different data type,
 * and allows navigation to the corresponding form for adding data.
 */
@Component({
  selector: 'app-manage-data-screen',
  standalone: true,
  imports: [
    CommonModule,
    MatGridListModule,
    MatIconModule,
    MatButtonModule
  ],
  templateUrl: './choose-data-screen.component.html',
  styleUrls: ['./choose-data-screen.component.scss']
})
export class ChooseDataScreenComponent {
  private readonly router = inject(Router);

  /**
   * Array of card objects representing different data types to choose from.
   * Each card has an icon and a title.
   */
  cards = [
    { icon: 'rocket_launch', title: 'Action Field'    },
    { icon: 'visibility',    title: 'Focus Topic'     },
    { icon: 'settings',      title: 'Project'         },
    { icon: 'receipt_long',  title: 'Program'         },
    { icon: 'lightbulb',     title: 'Initiative'      },
    { icon: 'flag',          title: 'Task'            },
    { icon: 'alarm',         title: 'Deferred Topic'  },
  ];

  /**
   * Navigates to the specified route.
   * @param route The route string to navigate to.
   */
  goTo(card: { title: string }) {
    this.router.navigate(['/manage-data', card.title.toLowerCase().replace(" ", "-"), 'add']);
  }

  /**
   * Listens for the 'Escape' key press on the document
   * and calls the onCancel method.
   */
  @HostListener('document:keydown.escape', ['$event'])
  onEscapePressed() {
    this.onCancel();
  }

  /**
   * Navigates back to the main manage-data screen.
   */
  onCancel() {
    this.router.navigate(['/manage-data']);
  }
}
