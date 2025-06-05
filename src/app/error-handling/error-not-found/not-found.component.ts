
import { Component } from '@angular/core';
import { RouterModule } from '@angular/router';
import {MatButtonModule} from '@angular/material/button';

/**
 * NotFoundComponent is a component that displays a 404 error page.
 */
@Component({
  selector: 'app-not-found',
  standalone: true,
  templateUrl: './not-found.component.html',
  styleUrls: ['./not-found.component.scss'],
  imports: [
    MatButtonModule,
    RouterModule
  ]
})
export class NotFoundComponent {}