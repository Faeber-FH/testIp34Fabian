import {Component} from '@angular/core';
import {MatToolbar} from '@angular/material/toolbar';
import {MatListItem, MatNavList} from '@angular/material/list';
import {RouterLink, RouterLinkActive} from '@angular/router';
import {MatIcon} from '@angular/material/icon';
import {NgOptimizedImage} from '@angular/common';

@Component({
  selector: 'app-sidebar',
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


  protected routes: Route[] = [
    { routePath: '/dashboard', name: 'Dashboard' },
    { routePath: '/it-strategy', name: 'IT Strategy' },
    { routePath: '/manage-data', name: 'Manage Data' },
    { routePath: '/manage-visualizations', name: 'Manage Visualizations' },
    { routePath: '/track-progress', name: 'Track Progress' },
    { routePath: '/permissions', name: 'Permissions' },
  ]

}

export interface Route {
  routePath: string;
  name: string;
}

