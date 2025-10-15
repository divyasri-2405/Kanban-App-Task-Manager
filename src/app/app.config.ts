import { provideToastr } from 'ngx-toastr';

export const appConfig = {
  providers: [
    provideToastr({
      timeOut: 2500,
      positionClass: 'toast-bottom-right',
      preventDuplicates: true,
      newestOnTop: true,
      enableHtml: true,
      toastClass: 'ngx-toastr', // use default animation class
    }),
  ],
};
