import { Component, Input, Inject } from '@angular/core';
import { DatePipe } from "@angular/common";
import {
  MatDialog, MatDialogModule,
  MatDialogRef,
  MAT_DIALOG_DATA,
  MatDialogTitle,
  MatDialogContent,
} from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';

import { SettingsItem } from '../../objects/settings';





import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatSelectModule } from '@angular/material/select';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatFormFieldModule } from '@angular/material/form-field';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { NgFor } from '@angular/common';
import { Observable } from 'rxjs';
import { WebsocketService } from '../../services/websocket.service';

import { HttpClientModule } from '@angular/common/http';

/**
 * @title Dialog with header, scrollable content and actions
 */
@Component({
  selector: 'settings-dialog',
  templateUrl: 'settingsdialog-component.html',
  styleUrls: ['settingsdialog-component.css'],
  standalone: true,
  imports: [NgFor, CommonModule, MatDialogModule, MatCheckboxModule, MatButtonModule, MatDialogTitle, MatDialogContent, MatFormFieldModule, MatSelectModule, MatInputModule, MatButtonModule, MatIconModule, FormsModule, HttpClientModule, DatePipe],
})

export class SettingsDialog {

  

  constructor(@Inject(MAT_DIALOG_DATA) public data: SettingsItem, private dialogRef: MatDialogRef<SettingsDialog>, private websocketService: WebsocketService) { }

  ngOnInit(): void {
   
  }

  cancelEvent(data: any) {
    console.log(' cancel clicked - ');
    this.dialogRef.close();
    console.log("after cancel call");
  }



  updateSettings(data: any) {
    console.log(' update clicked - ');
   // this.calcBeforeServiceCall(data);
   this.websocketService.updateEndpoint(data.update_url);
   this.dialogRef.close(data);


    
    //this.dialogRef.close();
    console.log("after update call");
  }




}