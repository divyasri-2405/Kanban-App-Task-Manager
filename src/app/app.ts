import { Component } from '@angular/core';
import { KanbanBoard } from './components/kanban-board/kanban-board';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [KanbanBoard],
  templateUrl: './app.html',
  styleUrls: ['./app.css']
})
export class AppComponent {}
