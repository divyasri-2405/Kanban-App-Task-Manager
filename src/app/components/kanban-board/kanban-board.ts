import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

interface Task {
  title: string;
  status: 'todo' | 'inprogress' | 'done';
}

@Component({
  selector: 'kanban-board',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './kanban-board.html',
  styleUrls: ['./kanban-board.css']
})
export class KanbanBoard {
  newTask: string = '';
  editIndex: number | null = null;
  editValue: string = '';

  tasks: Task[] = [
    { title: 'Learn Angular', status: 'todo' },
    { title: 'Build Kanban', status: 'inprogress' },
    { title: 'Deploy Project', status: 'done' }
  ];

  addTask() {
    if (this.newTask.trim()) {
      this.tasks.push({ title: this.newTask, status: 'todo' });
      this.newTask = '';
    }
  }

  editTask(i: number) {
    this.editIndex = i;
    this.editValue = this.tasks[i].title;
  }

  updateTask() {
    if (this.editIndex !== null) {
      this.tasks[this.editIndex].title = this.editValue;
      this.editIndex = null;
      this.editValue = '';
    }
  }

  deleteTask(i: number) {
    this.tasks.splice(i, 1);
  }

  moveTask(i: number, newStatus: 'todo' | 'inprogress' | 'done') {
    this.tasks[i].status = newStatus;
  }

  getTasks(status: 'todo' | 'inprogress' | 'done') {
    return this.tasks.filter(task => task.status === status);
  }
}
