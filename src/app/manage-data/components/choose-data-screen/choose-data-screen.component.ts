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
    { icon: 'rocket_launch', title: 'Action Field'    },
    { icon: 'visibility',    title: 'Focus Topic'     },
    { icon: 'settings',      title: 'Project'         },
    { icon: 'receipt_long',  title: 'Program'         },
    { icon: 'lightbulb',     title: 'Initiative'      },
    { icon: 'flag',          title: 'Task'            },
    { icon: 'alarm',         title: 'Deferred Topic'  },
  ];

  constructor(
    private router: Router,
  ) {}

  goTo(card: { title: string }) {
    this.router.navigate(['/manage-data', card.title.toLowerCase().replace(" ", "-"), 'add']);
  }

  @HostListener('document:keydown.escape', ['$event'])
  onEscapePressed() {
    this.onCancel();
  }

  onCancel() {
    this.router.navigate(['/manage-data']);
  }

}
