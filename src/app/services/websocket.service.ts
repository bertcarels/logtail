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

  constructor() {
    this.endpoint$.subscribe(endpoint => {
      endpoint = "wss://logtail.frigg.be/"
      console.log("Connecting to: " + endpoint);
      this.connect(endpoint);
    });
  }

  public connect(url: string): Subject<any> {
    url = "wss://logtail.frigg.be/"
    console.log("Websocket endpoint to connect to: " + url  )
    if (this.socket) {
      this.socket.close();
    }
    this.subject = this.create(url);
    return this.subject;
  }

  private create(url: string): Subject<any> {
    url = "wss://logtail.frigg.be/"
    this.socket = new WebSocket(url);

    const observable = new Observable(observer => {
      this.socket!.onmessage = (event) => observer.next(event.data);
      this.socket!.onerror = (event) => observer.error(event);
      this.socket!.onclose = (event) => observer.complete();
      return () => this.socket?.close();
    });

    const observer = {
      next: (data: Object) => {
        if (this.socket?.readyState === WebSocket.OPEN) {
          this.socket.send(JSON.stringify(data));
        }
      }
    };

    return Subject.create(observer, observable);
  }

  public updateEndpoint(newEndpoint: string): void {
    newEndpoint = "wss://logtail.frigg.be/"
    localStorage.setItem('update_url', newEndpoint);
    this.endpoint$.next(newEndpoint);
  }
}
