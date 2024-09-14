import { Injectable } from '@angular/core';
import { Observable, Subject, BehaviorSubject } from 'rxjs';
import { webSocket, WebSocketSubject } from 'rxjs/webSocket';
import { retryWhen, delay, tap, switchMap } from 'rxjs/operators';

@Injectable({
  providedIn: 'root'
})
export class WebsocketService {
  private socket$: WebSocketSubject<any> | undefined;
  private messagesSubject: Subject<any> = new Subject<any>();
  public messages$: Observable<any> = this.messagesSubject.asObservable();

  private isConnectedSubject: BehaviorSubject<string> = new BehaviorSubject<string>("disconnected");
  public isConnected$: Observable<string> = this.isConnectedSubject.asObservable();

  // URL as a BehaviorSubject for dynamic updates
  private readonly url$: BehaviorSubject<string> = new BehaviorSubject<string>(
    localStorage.getItem('update_url') || 'ws://default-endpoint'
  );

  constructor() {
    this.url$.subscribe(url => {
      this.connect(url);  // Initiate connection on URL change
    });
  }

  // Method to update the WebSocket URL
  public updateUrl(newUrl: string) {
    this.url$.next(newUrl);  // Update the BehaviorSubject, triggering a reconnect
  }

  private connect(url: string) {
    if (this.socket$) {
      this.socket$.complete();  // Close any existing connection before opening a new one
    }

    this.socket$ = webSocket(url);

    this.socket$
    .pipe(
      retryWhen(errors => {
        console.log('WebSocket error, retrying in 3 seconds...');
        return errors.pipe(
          delay(3000),  // Wait 3 seconds before retrying
          tap(() => this.isConnectedSubject.next("error"))
        );
      })
    )
      .subscribe({
        next: (message) => {
          console.error('WebSocket data received:');
          this.messagesSubject.next(message);
          this.isConnectedSubject.next("connected");
        },
        error: (err) => {
          console.error('WebSocket error:', err);
          this.isConnectedSubject.next("error");
        },
        complete: () => {
          console.log('WebSocket connection closed');
          this.isConnectedSubject.next("disconnected");
        }
      });
  }

  public sendMessage(msg: any) {
    if (this.socket$) {
      this.socket$.next(msg);
    } else {
      console.error('WebSocket connection is closed');
    }
  }

  public closeConnection() {
    if (this.socket$) {
      this.socket$.complete();  // Properly close the WebSocket connection
    }
  }
}
