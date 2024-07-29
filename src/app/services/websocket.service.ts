import { Injectable } from '@angular/core';
import { Observable, Subject, BehaviorSubject } from 'rxjs';
import { map } from 'rxjs/operators';

@Injectable({
  providedIn: 'root'
})
export class WebsocketService {
  private socket?: WebSocket;
  private subject?: Subject<any>;
  private endpoint$ = new BehaviorSubject<string>(localStorage.getItem('update_url') || 'ws://default-endpoint');
  private connectionStatus$ = new BehaviorSubject<string>('disconnected');

  constructor() {
    this.endpoint$.subscribe(endpoint => {
      console.log("Connecting to: " + endpoint);
    //this.connect(endpoint);
    });
  }

  public connect(url: string): Subject<any> {
    console.log("Websocket endpoint to connect to: " + url  );
    if (this.socket) {
      this.socket.close();
    }
    this.subject = this.create(url);
    return this.subject;
  }

  private create(url: string): Subject<any> {
    this.socket = new WebSocket(url);

    const observable = new Observable(observer => {
      this.socket!.onopen = () => {
        this.connectionStatus$.next('connected');
      };
      this.socket!.onmessage = (event) => observer.next(event.data);
      this.socket!.onerror = (event) => {
        this.connectionStatus$.next('error');
        observer.error(event);
      };
      this.socket!.onclose = (event) => {
        this.connectionStatus$.next('disconnected');
        observer.complete();
        console.log("WebSocket connection closed.");
      };
      return () => this.socket?.close();
    });

    const observer = {
      next: (data: Object) => {
        if (this.socket?.readyState === WebSocket.OPEN) {
          this.connectionStatus$.next('connected');
          this.socket.send(JSON.stringify(data));
        }
      }
    };

    return Subject.create(observer, observable);
  }

  public updateEndpoint(newEndpoint: string): void {
    localStorage.setItem('update_url', newEndpoint);
    this.endpoint$.next(newEndpoint);
  }

  public getConnectionStatus(): Observable<string> {
    return this.connectionStatus$.asObservable();
  }

  public reconnect(): void {
    const endpoint = this.endpoint$.value;
    this.connect(endpoint);
  }
}
