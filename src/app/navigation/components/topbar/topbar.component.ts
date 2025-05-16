import { Component } from '@angular/core';
import {MatToolbar} from '@angular/material/toolbar';
import {MatIconButton} from '@angular/material/button';
import {MatMenu, MatMenuItem, MatMenuTrigger} from '@angular/material/menu';

/**
 * TopbarComponent displays the top navigation bar of the application.
 * It includes a placeholder for user profile actions (e.g., logout).
 */
@Component({
  selector: 'app-topbar',
  standalone: true,
  imports: [
    MatToolbar,
    MatIconButton,
    MatMenuTrigger,
    MatMenu,
    MatMenuItem
  ],
  templateUrl: './topbar.component.html',
  styleUrl: './topbar.component.scss'
})
export class TopbarComponent {

}
