import { Component, inject, OnInit, signal, ViewChild } from '@angular/core';
import { IonContent, IonBackButton, IonButton, NavController } from '@ionic/angular';
import { PhotoFrameComponent } from './photoframe/photoframe.component';
import { Router } from '@angular/router';

@Component({
  templateUrl: './cropeditor.page.html',
  styleUrl: './cropeditor.page.css',
  imports: [IonContent, IonBackButton, IonButton, PhotoFrameComponent],
})
export class CropEditorPage implements OnInit {
  private readonly router = inject(Router);
  private readonly navController = inject(NavController);
  protected readonly imgPhotoUrl = signal<string | null>(null);
  protected readonly imgBytes = signal<ArrayBuffer | null>(null);

  @ViewChild(PhotoFrameComponent)
  private readonly photoFrameComponent!: PhotoFrameComponent;

  async ngOnInit(): Promise<void> {
    const currentNavigation = this.router.currentNavigation();
    if (
      currentNavigation &&
      currentNavigation.extras &&
      currentNavigation.extras.state
    ) {
      const param = currentNavigation.extras.state['photo'];
      const bytes = await param.bytes();
      this.imgBytes.set(bytes as ArrayBuffer);
      const blob = new Blob([bytes], { type: 'image/jpeg' });
      const urlCreator = window.URL || window.webkitURL;
      const imageUrl = urlCreator.createObjectURL(blob);
      this.imgPhotoUrl.set(imageUrl);
    }
  }

  resetParams(){
    this.photoFrameComponent.resetCropParams();
  }

  saveAvatar(){
    this.photoFrameComponent.saveAvatarWithScaleAndPosition();
  }

  backToProfile() {
    this.navController.pop();
  }
}
