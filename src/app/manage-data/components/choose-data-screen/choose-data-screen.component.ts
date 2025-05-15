import {Component, HostListener} from '@angular/core';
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
  templateUrl: './choose-data-screen.component.html',
  styleUrls: ['./choose-data-screen.component.scss']
})
export class ChooseDataScreenComponent {
  cards = [
    { icon: 'rocket_launch', title: 'Action Field',    route: 'manage-data/action-field/add' },
    { icon: 'visibility',    title: 'Focus Topic',     route: 'manage-data/focus-topic/add'  },
    { icon: 'settings',      title: 'Project',         route: 'manage-data/project/add'      },
    { icon: 'receipt_long',  title: 'Program',        route: 'manage-data/program/add'      },
    { icon: 'work',          title: 'Work Item',       route: 'manage-data/work-item/add'    },
  ];

  constructor(private router: Router) {}

  goTo(route: string) {
    this.router.navigate([route]);
  }

  @HostListener('document:keydown.escape', ['$event'])
  onEscapePressed() {
    this.onCancel();
  }

  onCancel() {
    this.router.navigate(['/manage-data']);
  }

}
