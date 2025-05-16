import {Component} from '@angular/core';
import {MatSidenav, MatSidenavContainer, MatSidenavContent} from '@angular/material/sidenav';
import {RouterOutlet} from '@angular/router';
import {SidebarComponent} from '../../components/sidebar/sidebar.component';
import {TopbarComponent} from '../../components/topbar/topbar.component';

/**
 * LayoutComponent defines the main structure of the application interface,
 * including the sidebar, top bar, and content area where routed components are displayed.
 */
@Component({
  selector: 'app-layout',
  standalone: true,
  imports: [
    MatSidenavContent,
    RouterOutlet,
    MatSidenav,
    MatSidenavContainer,
    SidebarComponent,
    TopbarComponent
  ],
  templateUrl: './layout.component.html',
  styleUrl: './layout.component.scss'
})
export class LayoutComponent {
}
