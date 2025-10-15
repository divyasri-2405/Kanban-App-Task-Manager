import { Component, OnInit, Inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatButtonModule } from '@angular/material/button';
import { MatInputModule } from '@angular/material/input';
import { MatDialog, MatDialogRef, MAT_DIALOG_DATA, MatDialogModule } from '@angular/material/dialog';
import { DragDropModule, CdkDragDrop, moveItemInArray, transferArrayItem } from '@angular/cdk/drag-drop';

interface Task {
  title: string;
  description: string;
  priority?: 'Low' | 'Medium' | 'High';
}

interface Column {
  name: string;
  tasks: Task[];
}

@Component({
  selector: 'kanban-board',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    MatSnackBarModule,
    MatButtonModule,
    MatInputModule,
    MatDialogModule,
    DragDropModule
  ],
  templateUrl: './kanban-board.html',
  styleUrls: ['./kanban-board.css']
})
export class KanbanBoard implements OnInit {
  columns: Column[] = [];
  newColumnName = '';

  constructor(private snackBar: MatSnackBar, private dialog: MatDialog) {}

  ngOnInit(): void {
    this.loadFromStorage();
    if (this.columns.length === 0) {
      this.columns = [
        { name: 'To Do', tasks: [] },
        { name: 'In Progress', tasks: [] },
        { name: 'Done', tasks: [] }
      ];
      this.saveToStorage();
    }
  }

  saveToStorage() {
    if (typeof window !== 'undefined') {
      localStorage.setItem('kanbanData', JSON.stringify(this.columns));
    }
  }

  loadFromStorage() {
    if (typeof window !== 'undefined') {
      const data = localStorage.getItem('kanbanData');
      if (data) {
        try { this.columns = JSON.parse(data); } 
        catch { this.columns = []; }
      }
    }
  }

  /** -------------------------
      Column Methods
  ------------------------- */
  addColumnWithInput() {
    const name = this.newColumnName?.trim();
    if (!name) return;
    this.columns.push({ name, tasks: [] });
    this.newColumnName = '';
    this.saveToStorage();
    this.showSnack(`✅ Column added: "${name}"`);
  }

  editColumn(ci: number) {
    const oldName = this.columns[ci].name;
    const dialogRef = this.dialog.open(ColumnDialog, { data: { name: oldName, isEdit: true } });
    dialogRef.afterClosed().subscribe(result => {
      if (result?.name?.trim()) {
        this.columns[ci].name = result.name.trim();
        this.saveToStorage();
        this.showSnack(`✏️ Column renamed from "${oldName}" to "${result.name}"`);
      }
    });
  }

  deleteColumn(ci: number) {
    const deleted = this.columns.splice(ci, 1)[0];
    this.saveToStorage();
    this.showSnack(`🗑️ Column deleted: "${deleted.name}"`);
  }

  /** -------------------------
      Task Methods
  ------------------------- */
  addTask(ci: number) {
    const columnName = this.columns[ci].name;
    const dialogRef = this.dialog.open(TaskDialog, { data: { title: '', description: '', priority: 'Low', isEdit: false } });

    dialogRef.afterClosed().subscribe(result => {
      if (result?.title?.trim()) {
        this.columns[ci].tasks.push({ ...result });
        this.saveToStorage();
        this.showSnack(`✅ Task "${result.title}" added in "${columnName}"`);
      }
    });
  }

  editTask(ci: number, ti: number) {
    const task = this.columns[ci].tasks[ti];
    const columnName = this.columns[ci].name;
    const dialogRef = this.dialog.open(TaskDialog, { data: { ...task, isEdit: true } });

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        const titleChanged = result.title !== task.title;
        const descChanged = result.description !== task.description;
        const priorityChanged = result.priority !== task.priority;

        Object.assign(task, result);
        this.saveToStorage();

        // Single notification if all three fields are updated
        if (titleChanged && descChanged && priorityChanged) {
          this.showSnack(`✏️ Task "${task.title}" updated in "${columnName}"`);
        } else {
          if (titleChanged)
            this.showSnack(`✏️ Task Title updated in "${columnName}": "${task.title}"`);
          if (descChanged)
            this.showSnack(`📝 Task Description updated in "${columnName}": "${task.description}"`);
          if (priorityChanged)
            this.showSnack(`⭐ Task Priority updated in "${columnName}": "${task.priority}"`);
        }
      }
    });
  }

  deleteTask(ci: number, ti: number) {
    const columnName = this.columns[ci].name;
    const deleted = this.columns[ci].tasks.splice(ti, 1)[0];
    this.saveToStorage();
    this.showSnack(`🗑️ Task "${deleted.title}" deleted from "${columnName}"`);
  }

  /** -------------------------
      Drag & Drop
  ------------------------- */
  dropColumn(event: CdkDragDrop<Column[]>) {
    moveItemInArray(this.columns, event.previousIndex, event.currentIndex);
    const colName = this.columns[event.currentIndex].name;
    this.showSnack(`↕️ Column "${colName}" moved from ${event.previousIndex + 1} to ${event.currentIndex + 1}`);
    this.saveToStorage();
  }

  dropTask(event: CdkDragDrop<Task[]>) {
    const fromColumnIndex = +event.previousContainer.id.split('task-list-')[1];
    const toColumnIndex = +event.container.id.split('task-list-')[1];

    if (event.previousContainer === event.container) {
      moveItemInArray(event.container.data, event.previousIndex, event.currentIndex);
      const task = event.container.data[event.currentIndex];
      this.showSnack(`↕️ Task "${task.title}" reordered in "${this.columns[toColumnIndex].name}"`);
    } else {
      transferArrayItem(
        event.previousContainer.data,
        event.container.data,
        event.previousIndex,
        event.currentIndex
      );
      const task = event.container.data[event.currentIndex];
      this.showSnack(`↔️ Task "${task.title}" moved from "${this.columns[fromColumnIndex].name}" to "${this.columns[toColumnIndex].name}"`);
    }
    this.saveToStorage();
  }

  getTaskListId(ci: number) { return `task-list-${ci}`; }
  getConnectedTaskListIds(ci: number) { return this.columns.map((_, i) => this.getTaskListId(i)).filter((_, i) => i !== ci); }
  getColumnPositionClass(ci: number): string {
    if (this.columns.length !== 3) return '';
    if (ci === 0) return 'left-column';
    if (ci === 1) return 'center-column';
    if (ci === 2) return 'right-column';
    return '';
  }

  showSnack(msg: string) {
    this.snackBar.open(msg, '', { duration: 2500, horizontalPosition: 'right', verticalPosition: 'top' });
  }
}

/** -------------------------
    Task Dialog Component
------------------------- */
@Component({
  selector: 'task-dialog',
  standalone: true,
  imports: [CommonModule, FormsModule, MatInputModule, MatButtonModule, MatDialogModule],
  template: `
    <h2 mat-dialog-title>{{data.isEdit ? 'Edit Task' : 'Add Task'}}</h2>
    <mat-dialog-content style="width:400px; max-width:90vw;">
      <mat-form-field style="width:100%">
        <mat-label>Title</mat-label>
        <input matInput [(ngModel)]="data.title">
      </mat-form-field>

      <mat-form-field style="width:100%; margin-top:10px">
        <mat-label>Description</mat-label>
        <textarea matInput [(ngModel)]="data.description"></textarea>
      </mat-form-field>

      <mat-form-field style="width:100%; margin-top:10px">
        <mat-label>Priority</mat-label>
        <select matNativeControl [(ngModel)]="data.priority">
          <option value="Low">Low</option>
          <option value="Medium">Medium</option>
          <option value="High">High</option>
        </select>
      </mat-form-field>
    </mat-dialog-content>

    <mat-dialog-actions align="end" style="margin-top:10px;">
      <button mat-button (click)="onCancel()">Cancel</button>
      <button mat-button color="primary" (click)="onSave()">Save</button>
    </mat-dialog-actions>
  `
})
export class TaskDialog {
  constructor(public dialogRef: MatDialogRef<TaskDialog>, @Inject(MAT_DIALOG_DATA) public data: any) {}
  onSave() { this.dialogRef.close(this.data); }
  onCancel() { this.dialogRef.close(); }
}

/** -------------------------
    Column Dialog Component
------------------------- */
@Component({
  selector: 'column-dialog',
  standalone: true,
  imports: [CommonModule, FormsModule, MatInputModule, MatButtonModule, MatDialogModule],
  template: `
    <h2 mat-dialog-title>{{data.isEdit ? 'Edit Column' : 'Add Column'}}</h2>
    <mat-dialog-content style="width:400px; max-width:90vw;">
      <mat-form-field style="width:100%">
        <mat-label>Column Name</mat-label>
        <input matInput [(ngModel)]="data.name">
      </mat-form-field>
    </mat-dialog-content>
    <mat-dialog-actions align="end" style="margin-top:10px;">
      <button mat-button (click)="onCancel()">Cancel</button>
      <button mat-button color="primary" (click)="onSave()">Save</button>
    </mat-dialog-actions>
  `
})
export class ColumnDialog {
  constructor(public dialogRef: MatDialogRef<ColumnDialog>, @Inject(MAT_DIALOG_DATA) public data: any) {}
  onSave() { this.dialogRef.close(this.data); }
  onCancel() { this.dialogRef.close(); }
}
