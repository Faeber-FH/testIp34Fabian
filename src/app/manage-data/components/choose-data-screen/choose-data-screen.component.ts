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
    { icon: 'rocket_launch', title: 'Action Field',    type: "action-field"   },
    { icon: 'visibility',    title: 'Focus Topic',     type: "focus-topic"    },
    { icon: 'settings',      title: 'Project',         type: "project"        },
    { icon: 'receipt_long',  title: 'Program',         type: "program"        },
    { icon: 'lightbulb',     title: 'Initiative',      type: "initiative"     },
    { icon: 'flag',          title: 'Tasks',           type: "tasks"          },
    { icon: 'alarm',         title: 'Deferred Topic',  type: "deferred-topic" },
  ];

  constructor(
    private router: Router,
  ) {}

  goTo(card: { type: string }) {
    this.router.navigate(['/manage-data', card.type, 'add']);
  }

  @HostListener('document:keydown.escape', ['$event'])
  onEscapePressed() {
    this.onCancel();
  }

  onCancel() {
    this.router.navigate(['/manage-data']);
  }

}
