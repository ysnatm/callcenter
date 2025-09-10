import { Component } from '@angular/core';
import { MatDialogRef, MatDialogModule } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';

@Component({
  selector: 'app-confirm-dialog',
  standalone: true,
  imports: [MatDialogModule, MatButtonModule, MatIconModule],
  template: `
    <div style="min-width:300px; max-width:340px;">
      <mat-dialog-content style="font-size:0.88rem; padding: 18px 0 18px 0; text-align:center; font-weight:500;">Kayıt silinecektir, emin misiniz?</mat-dialog-content>
      <mat-dialog-actions align="center" style="padding-bottom: 8px; gap: 10px; flex-wrap: wrap; justify-content: center;">
        <button mat-stroked-button color="primary" (click)="onNo()" style="min-width: 90px; height: 32px; font-size: 15px;">İptal</button>
        <button mat-flat-button color="warn" (click)="onYes()" style="min-width: 90px; height: 32px; font-size: 15px;">Sil</button>
      </mat-dialog-actions>
    </div>
  `
})
export class ConfirmDialogComponent {
  constructor(private dialogRef: MatDialogRef<ConfirmDialogComponent>) {}
  onYes() { this.dialogRef.close(true); }
  onNo() { this.dialogRef.close(false); }
}
