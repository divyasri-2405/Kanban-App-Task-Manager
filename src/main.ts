import { bootstrapApplication } from '@angular/platform-browser';
import { importProvidersFrom } from '@angular/core';
import { provideAnimations } from '@angular/platform-browser/animations';
import { ToastrModule } from 'ngx-toastr';
import { AppComponent } from './app/app';

bootstrapApplication(AppComponent,{
  providers:[
    provideAnimations(),
    importProvidersFrom(ToastrModule.forRoot({
      positionClass:'toast-top-right',
      timeOut:3000,
      closeButton:true,
      progressBar:true,
      progressAnimation:'increasing',
      preventDuplicates:true
    }))
  ]
}).catch(err=>console.error(err));
