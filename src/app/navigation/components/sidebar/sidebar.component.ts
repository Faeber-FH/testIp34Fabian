import {Component} from '@angular/core';
import {MatToolbar} from '@angular/material/toolbar';
import {MatListItem, MatNavList} from '@angular/material/list';
import {RouterLink, RouterLinkActive} from '@angular/router';
import {NgIf} from '@angular/common';
import {MatIcon} from '@angular/material/icon';

/**
 * Represents a navigation route in the sidebar.
 */
export interface Route {
  /** The path for the router to navigate to. */
  routePath: string;
  /** The display name of the route in the sidebar. */
  name: string;
  /** Material icon name for the sidebar item. */
  icon: string;
}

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
    MatIcon,
    NgIf,
    MatIcon,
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
    { routePath: '/dashboard', name: 'Dashboard', icon: 'home' },
    { routePath: '/it-strategy', name: 'IT Strategy', icon: 'explore' },
    { routePath: '/manage-data', name: 'Manage Data', icon: 'storage' },
    { routePath: '/manage-visualizations', name: 'Manage Visualizations', icon: 'insert_chart_outlined' },
    { routePath: '/track-progress', name: 'Track Progress', icon: 'rocket_launch' },
    { routePath: '/permissions', name: 'Permissions', icon: 'key' },
  ];

}

