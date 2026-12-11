import { Component, inject } from '@angular/core';
import {
  IonContent,
  IonBackButton,
  IonButton,
  IonText,
  IonAvatar,
} from '@ionic/angular';
import { ProfileInput } from './profileinput/profileinput.component';
import { AvatarService } from '../../services/avatar/avatarservice';
import { Router } from '@angular/router';

@Component({
  standalone: true,
  imports: [
    IonContent,
    IonBackButton,
    IonButton,
    IonText,
    IonAvatar,
    ProfileInput,
  ],
  styleUrl: './profile.page.css',
  templateUrl: './profile.page.html',
})
export class Profile {
  private readonly avatarService = inject(AvatarService);
  private readonly router = inject(Router);

  protected getAvatarBlobURL() {
    return this.avatarService.getAvatarBlobUrl();
  }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  protected openFileUploadDialogAndOpenCropEditor($event: any) {
    if(!$event || !$event.target) return;
    this.router.navigate(['cropeditor'], {
      state: { photo: $event.target.files[0]},
    });
  }
}
