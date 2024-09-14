import { Component, OnInit, ViewChild, OnDestroy, AfterViewChecked ,  ViewEncapsulation,  ElementRef} from '@angular/core';

import { MatPaginator } from '@angular/material/paginator';
import { MatSort } from '@angular/material/sort';
import { MatTableDataSource } from '@angular/material/table';
import { WebsocketService } from '../../services/websocket.service';
import { CommonModule } from '@angular/common';
import { Subscription } from 'rxjs';


import { MatTableModule } from '@angular/material/table';
import { MatInputModule } from '@angular/material/input';
import { MatPaginatorModule } from '@angular/material/paginator';
import { MatSortModule } from '@angular/material/sort';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatCardModule } from '@angular/material/card';
import { SettingsDialog } from '../settingsdialog-component/settingsdialog-component';
import { SettingsItem } from '../../objects/settings';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';

import { LocalStorageService } from '../../services/local-storage';

import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'customDate',
  standalone: true
})
export class CustomDatePipe implements PipeTransform {
  transform(value: string): string {
    const date = new Date(value);
    return date.toLocaleString(); // Converts to the local date-time string
  }
}

import {
  MAT_DIALOG_DATA,
  MatDialogTitle,
  MatDialogContent,
} from '@angular/material/dialog';



export interface LogMessage {
  timestamp: string;
  host: string;
  logLevel: string;
  message: string;
}

@Component({
  selector: 'app-messages',
  imports: [CommonModule, CustomDatePipe, MatTableModule, MatInputModule, MatDialogModule, MatPaginatorModule, MatSortModule, MatButtonModule, MatIconModule, MatFormFieldModule, MatCardModule],
  templateUrl: './messages.component.html',
  styleUrls: ['./messages.component.css'],
  standalone: true,
  encapsulation: ViewEncapsulation.None
})
export class MessagesComponent implements OnInit {

  messages: any[] = [];
  isConnected: boolean = false;
  private messagesSubscription: Subscription = new Subscription();
  private connectionStatusSubscription: Subscription = new Subscription();


  displayedColumns: string[] = ['timestamp', 'host', 'logLevel', 'message'];
  dataSource: MatTableDataSource<LogMessage>;

  @ViewChild(MatPaginator) paginator!: MatPaginator;
  @ViewChild(MatSort) sort!: MatSort;
  @ViewChild('tableContainer') tableContainer!: ElementRef;

  


  logs: LogMessage[] = [];

  

  constructor(private wsService: WebsocketService, public dialog: MatDialog, private localstorageService: LocalStorageService) {
    this.dataSource = new MatTableDataSource(this.logs);
  }
  private settings: SettingsItem = { "update_url":"zzz"};
  private endpoint = " ";
  status: string = 'disconnected';
  statusIcon: string = 'link_off'; // Default icon for disconnected/error state




  reconnect() {
   


  }

  ngOnInit(): void {
    this.endpoint = localStorage.getItem('update_url') || 'ws://default-endpoint';

    this.messagesSubscription = this.wsService.messages$.subscribe(
      (message: any) => {
        this.logs.push(this.parseLogMessage(message));
        this.dataSource.data = this.logs;
        this.scrollToBottom();

        //this.messages.push(message);
      }
    );

    // Subscribe to the connection status stream
    this.connectionStatusSubscription = this.wsService.isConnected$.subscribe(
      (isConnected: string) => {
       // this.isConnected = isConnected;

        this.status = isConnected;
        this.statusIcon = this.getIconBasedOnStatus(this.status);
      }
    );
  }

  private getIconBasedOnStatus(status: string): string {
    switch (status) {
      case 'connected':
        return 'link';
      case 'disconnected':
      case 'error':
      default:
        return 'link_off';
    }
  }

  parseLogMessage(rawMessage: any): LogMessage {
   // const messageObj = JSON.parse(rawMessage);
   const messageObj = rawMessage;
   return {
      timestamp: new Date(messageObj.timestamp * 1000).toISOString(),
      host: messageObj.tags.hostname,
      logLevel: messageObj.tags.severity,
      message: messageObj.fields.message
    };
  }

  applyFilter(event: Event) {
    const filterValue = (event.target as HTMLInputElement).value;
    this.dataSource.filter = filterValue.trim().toLowerCase();

    if (this.dataSource.paginator) {
      this.dataSource.paginator.firstPage();
    }
  }

  getLogLevelClass(logLevel: string): string {
    switch (logLevel.toLowerCase()) {
      case 'info':
        return 'info';
      case 'warning':
        return 'warning';
      case 'err':
        return 'err';
      case 'crit':
        return 'crit';
      case 'notice':
        return 'notice';
      case 'debug':
        return 'debug';   
      case 'alert':
        return 'alert';   
      default:
        return '';
    }
  }


  getLogLevelLabel(logLevel: string): string {
    switch (logLevel.toLowerCase()) {
      case 'info':
        return 'info';
      case 'warning':
        return 'warning';
      case 'err':
        return 'error';
      case 'crit':
        return 'critical';
      case 'notice':
        return 'notice';
      case 'debug':
        return 'debug';   
      case 'alert':
        return 'alert';   
      default:
        return '';
    }
  }

  scrollToBottom(): void {
    const tableContainerElement = this.tableContainer.nativeElement;
    tableContainerElement.scrollTop = tableContainerElement.scrollHeight;
  }

  settingsClicked(): void {

    this.settings.update_url = this.localstorageService.getItem("update_url") || 'default-url';
    //this.settings.update_token = this.localstorageService.getItem("token");
    //this.settings.update_org = this.localstorageService.getItem("org");
    //this.settings.update_bucket = this.localstorageService.getItem("bucket");
    
    this.openDialog(this.settings);

  }


  openDialog(data: SettingsItem) {

    const dialogRef = this.dialog.open(SettingsDialog, {
      data: data
    });

    dialogRef.afterClosed().subscribe((data: SettingsItem) => {

    //  this.settings.update_url = this.localstorageService.getItem("url");
    //  this.settings.update_token = this.localstorageService.getItem("token");
    //  this.settings.update_org = this.localstorageService.getItem("org");
    //  this.settings.update_bucket = this.localstorageService.getItem("bucket");
      

     // if (data) {
     //     this.localstorageService.setItem("url",data.update_url);
          

     // }
      
    });

  }


}
