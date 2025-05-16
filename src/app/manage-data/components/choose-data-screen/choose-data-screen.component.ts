import {Component, HostListener} from '@angular/core';
import { Router } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { CommonModule } from '@angular/common';
import {MatGridListModule} from '@angular/material/grid-list';

@Component({
  selector: 'app-manage-data-screen',
  standalone: true,
  imports: [
    CommonModule,
    MatGridListModule,
    MatIconModule
  ],
  templateUrl: './choose-data-screen.component.html',
  styleUrls: ['./choose-data-screen.component.scss']
})
export class ChooseDataScreenComponent {
  /**
   * Array of card objects representing different data types to choose from.
   * Each card has an icon, title, and a route for navigation.
   */
  cards = [
    { icon: 'rocket_launch', title: 'Action Field',    route: 'manage-data/action-field/add' },
    { icon: 'visibility',    title: 'Focus Topic',     route: 'manage-data/focus-topic/add'  },
    { icon: 'settings',      title: 'Project',         route: 'manage-data/project/add'      },
    { icon: 'receipt_long',  title: 'Program',        route: 'manage-data/program/add'      },
    { icon: 'work',          title: 'Work Item',       route: 'manage-data/work-item/add'    },
  ];

  /**
   * @param router The Angular Router service for navigation.
   */
  constructor(private readonly router: Router) {}

  /**
   * Navigates to the specified route.
   * @param route The route string to navigate to.
   */
  goTo(route: string) {
    this.router.navigate([route]);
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
