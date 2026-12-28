import { inject, Injectable, signal, WritableSignal } from '@angular/core';
import { environment } from '../../../../environments/environment';
import { HttpClient } from '@angular/common/http';
import { Location } from '@angular/common';

@Injectable({
  providedIn: 'root',
})
export class AvatarService {
  private readonly CHAT_SERVICE_URL_PREFIX = `${environment.apiUrl}/chat-service/avatar`;
  private readonly http = inject(HttpClient);
  private readonly location = inject(Location);
  private readonly imgBlobSrc = signal<string>('');

  getAvatarBlobUrl() {
    return this.imgBlobSrc();
  }

  getAvatarRequest() {
    return this.http
      .get(this.CHAT_SERVICE_URL_PREFIX, {
        responseType: 'arraybuffer',
      })
      .subscribe((val) => {
        const blob = new Blob([val], { type: 'image/jpeg' });
        const urlCreator = window.URL || window.webkitURL;
        const imageUrl = urlCreator.createObjectURL(blob);
        console.log('Blob: ', imageUrl);
        this.imgBlobSrc.set(imageUrl);
      });
  }

  getAvatarRequestByFilename(filename: string, imgSignal: WritableSignal<string>) {
    if(!filename) return;
    return this.http
      .get(this.CHAT_SERVICE_URL_PREFIX + `/file/${filename}`, {
        responseType: 'arraybuffer',
      })
      .subscribe((val) => {
        const blob = new Blob([val], { type: 'image/jpeg' });
        const urlCreator = window.URL || window.webkitURL;
        const imageUrl = urlCreator.createObjectURL(blob);
        console.log('Blob: ', imageUrl);
        imgSignal.set(imageUrl);
      });
  }

  setAvatarByImageFilename(imageFilename: string){
    this.getAvatarRequestByFilename(imageFilename, this.imgBlobSrc);
  }

  saveAvatar(positionX: number, positionY: number, scaleX: number,  scaleY: number, imgBytes: ArrayBuffer){
    this.http.post(this.CHAT_SERVICE_URL_PREFIX + '/upload', {
      positionX: positionX,
      positionY: positionY,
      scaleX: scaleX,
      scaleY: scaleY,
      imgBytes: Array.from(new Uint8Array(imgBytes)),

    }).subscribe({
      complete: () => this.location.back()
    });
  }
}
