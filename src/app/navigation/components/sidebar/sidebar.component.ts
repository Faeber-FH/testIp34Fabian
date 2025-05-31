import {Component} from '@angular/core';
import {MatToolbar} from '@angular/material/toolbar';
import {MatListItem, MatNavList} from '@angular/material/list';
import {RouterLink, RouterLinkActive} from '@angular/router';

/**
 * Represents a navigation route in the sidebar.
 */
export interface Route {
  /** The path for the router to navigate to. */
  routePath: string;
  /** The display name of the route in the sidebar. */
  name: string;
}

/**
 * Component for the sidebar navigation.
 * Displays a list of navigation links in the sidebar.
 */
@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [
    MatToolbar,
    MatNavList,
    MatListItem,
    RouterLink,
    RouterLinkActive,
  ],
  templateUrl: './sidebar.component.html',
  styleUrl: './sidebar.component.scss'
})
export class SidebarComponent {

  /**
   * Defines the navigation links displayed in the sidebar.
   * Each route has a path and a display name.
   */
  protected readonly routes: Route[] = [
    { routePath: '/dashboard', name: 'Dashboard' },
    { routePath: '/it-strategy', name: 'IT Strategy' },
    { routePath: '/manage-data', name: 'Manage Data' },
    { routePath: '/manage-visualizations', name: 'Manage Visualizations' },
    { routePath: '/track-progress', name: 'Track Progress' },
    { routePath: '/permissions', name: 'Permissions' },
  ]
}

