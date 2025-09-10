import { importProvidersFrom } from '@angular/core';
import { ToastrModule } from 'ngx-toastr';

export const toastrProvider = importProvidersFrom(
  ToastrModule.forRoot({
    positionClass: 'toast-bottom-right',
    timeOut: 3000,
    closeButton: true,
    progressBar: true
  })
);
