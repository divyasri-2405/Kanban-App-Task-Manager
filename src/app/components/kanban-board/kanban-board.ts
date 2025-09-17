import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { DragDropModule, CdkDragDrop, moveItemInArray, transferArrayItem } from '@angular/cdk/drag-drop';

interface Task {
  title: string;
  status: 'todo' | 'inprogress' | 'done';
}

@Component({
  selector: 'kanban-board',
  standalone: true,
  imports: [CommonModule, FormsModule, DragDropModule],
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

  getTasks(status: 'todo' | 'inprogress' | 'done') {
    return this.tasks.filter(task => task.status === status);
  }

  // ✅ Drag & Drop
  drop(event: CdkDragDrop<Task[]>, status: 'todo' | 'inprogress' | 'done') {
    if (event.previousContainer === event.container) {
      moveItemInArray(event.container.data, event.previousIndex, event.currentIndex);
    } else {
      transferArrayItem(
        event.previousContainer.data,
        event.container.data,
        event.previousIndex,
        event.currentIndex
      );
      event.container.data[event.currentIndex].status = status;
    }
  }

  // ✅ Arrow button move
  moveTask(i: number, newStatus: 'todo' | 'inprogress' | 'done') {
    this.tasks[i].status = newStatus;
  }
}
