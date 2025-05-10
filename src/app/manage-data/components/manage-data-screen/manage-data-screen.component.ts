import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { CommonModule } from '@angular/common';
import {MatGridListModule} from '@angular/material/grid-list';

@Component({
  selector: 'app-manage-data-screen',
  imports: [
    CommonModule,
    MatGridListModule,
    MatIconModule
  ],
  templateUrl: './manage-data-screen.component.html',
  styleUrls: ['./manage-data-screen.component.scss']
})
export class ManageDataScreenComponent {
  cards = [
    { icon: 'rocket_launch', title: 'Action Field',    route: 'manage-data/action/add' },
    { icon: 'visibility',    title: 'Focus Topic',     route: 'manage-data/focus-topic/add'  },
    { icon: 'settings',      title: 'Project',         route: 'manage-data/project/add'},
    { icon: 'receipt_long',  title: 'Programm',        route: 'manage-data/programm/add'   },
    { icon: 'lightbulb',     title: 'Initiative',      route: 'manage-data/initiative/add'   },
    { icon: 'flag',          title: 'Tasks',           route: 'manage-data/tasks/add'  },
    { icon: 'alarm',         title: 'Deferred Topic',  route: 'manage-data/deferred-topic/add'  },
  ];

  constructor(private router: Router) {}

  goTo(route: string) {
    this.router.navigate([route]);
  }
}
