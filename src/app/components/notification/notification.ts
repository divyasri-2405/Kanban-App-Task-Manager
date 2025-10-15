import { Injectable } from '@angular/core';
import { ToastrService } from 'ngx-toastr';

@Injectable({ providedIn: 'root' })
export class Notification {
  constructor(private toastr: ToastrService) {}

  show(message: string, type: 'success' | 'error' | 'info' | 'warning' = 'info') {
    switch (type) {
      case 'success':
        this.toastr.success(message);
        break;
      case 'error':
        this.toastr.error(message);
        break;
      case 'warning':
        this.toastr.warning(message);
        break;
      default:
        this.toastr.info(message);
        break;
    }
  }
}
