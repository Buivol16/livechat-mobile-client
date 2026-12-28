import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { environment } from '../../../../environments/environment';
import { User } from '../../models/user.models';

@Injectable({
  providedIn: 'root',
})
export class ProfileService {
  private readonly CHAT_SERVICE_PROFILE_URL_PREFIX = `${environment.apiUrl}/chat-service/profile`;

  private readonly http = inject(HttpClient);

  getMyProfile() {
    return this.http.get<User>(this.CHAT_SERVICE_PROFILE_URL_PREFIX);
  }

  saveMyProfile(profile: User) {
    return this.http.put(this.CHAT_SERVICE_PROFILE_URL_PREFIX, profile).subscribe();
  }
}
