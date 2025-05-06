import {Component} from '@angular/core';
import {MatSidenav, MatSidenavContainer, MatSidenavContent} from '@angular/material/sidenav';
import {RouterOutlet} from '@angular/router';
import {SidebarComponent} from '../../components/sidebar/sidebar.component';
import {TopbarComponent} from '../../components/topbar/topbar.component';

@Component({
  selector: 'app-manage-data-overview',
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
