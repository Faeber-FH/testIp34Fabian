import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import {MatFormFieldModule} from '@angular/material/form-field';
import {MatInputModule} from '@angular/material/input';
import {MatCheckboxModule} from '@angular/material/checkbox';
import {MatButtonModule} from '@angular/material/button';
import {MatGridListModule} from '@angular/material/grid-list';
import {MatSelectModule} from '@angular/material/select';
import { NgxChartsModule } from '@swimlane/ngx-charts';
import { Title } from '@angular/platform-browser';
import { environment } from 'src/environments/environment';


/**
 * The root component of the application.
 * This component hosts the main router outlet and imports necessary Angular Material modules.
 */
@Component({
  selector: 'app-root',
  standalone: true,
  imports: [
    RouterOutlet,
    MatFormFieldModule,
    MatInputModule,
    MatCheckboxModule,
    MatButtonModule,
    MatGridListModule,
    MatSelectModule,
    NgxChartsModule,
  ],
  templateUrl: './app.component.html',
})
export class AppComponent {
  constructor(private titleService: Title) {
    const envPrefix = environment.isDev ? '[DEV] ' : '';
    this.titleService.setTitle(`${envPrefix} ItStrategyControlling`);
  }
}
