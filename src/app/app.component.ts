import { Component, inject, OnInit, signal } from '@angular/core';
import { IonRouterOutlet, IonApp } from '@ionic/angular';
import { addIcons } from 'ionicons';
import { AvatarService } from './chatapp/services/avatar/avatarservice';

@Component({
  selector: 'app-root',
  imports: [IonRouterOutlet, IonApp],
  templateUrl: './app.component.html',
  styleUrl: './app.component.css',
})
export class AppComponent implements OnInit{
  title = 'livechat-mobile-client';
  private readonly avatarService = inject(AvatarService);
  readonly conversationAvatarBlobUrl = signal('');

  constructor() {
    addIcons({
      chats: 'img/chats.svg',
      home: 'img/home.svg',
      settings: 'img/settings.svg',
      calls: 'img/calls.svg',
      'selected-button-mark': 'img/selected-button-icon.svg',
    });
  }


  ngOnInit(): void {
    this.avatarService.getAvatarRequest();
  }
}
