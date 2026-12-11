import { inject, Injectable, signal, WritableSignal } from '@angular/core';
import { environment } from '../../../../environments/environment';
import { HttpClient } from '@angular/common/http';

@Injectable({
  providedIn: 'root',
})
export class AvatarService {
  private readonly CHAT_SERVICE_URL_PREFIX = `${environment.apiUrl}/chat-service/avatar`;
  private readonly http = inject(HttpClient);
  private readonly imgSrc = signal<string>('');

  getAvatarBlobUrl() {
    return this.imgSrc();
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
        this.imgSrc.set(imageUrl);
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
}
