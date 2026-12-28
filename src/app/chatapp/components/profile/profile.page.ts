import {
  Component,
  ElementRef,
  inject,
  OnInit,
  signal,
  ViewChild,
} from '@angular/core';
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
import { ProfileService } from '../../services/profile/profileservice';
import { Location } from '@angular/common';
import { User } from '../../models/user.models';
import { FormBuilder, NgForm, ReactiveFormsModule } from '@angular/forms';

@Component({
  standalone: true,
  imports: [
    IonContent,
    IonBackButton,
    IonButton,
    IonText,
    IonAvatar,
    ProfileInput,
    ReactiveFormsModule,
  ],
  styleUrl: './profile.page.css',
  templateUrl: './profile.page.html',
})
export class Profile implements OnInit {
  private readonly avatarService = inject(AvatarService);
  private readonly profileService = inject(ProfileService);
  private readonly router = inject(Router);
  private readonly location = inject(Location);
  private readonly fb = inject(FormBuilder);

  protected readonly displayName = signal<string | undefined>(undefined);
  protected readonly username = signal<string | undefined>(undefined);
  protected readonly email = signal<string | undefined>(undefined);
  protected readonly bio = signal<string | undefined>(undefined);

  @ViewChild('displayName')
  private readonly displayNameField!: ProfileInput;
  @ViewChild('email')
  private readonly emailField!: ProfileInput;
  @ViewChild('username')
  private readonly usernameField!: ProfileInput;
  @ViewChild('bio')
  private readonly bioField!: ProfileInput;
  @ViewChild('submit')
  private readonly submitButton!: ElementRef<HTMLInputElement>;

  protected getAvatarBlobURL() {
    return this.avatarService.getAvatarBlobUrl();
  }

  ngOnInit(): void {
    this.getProfile();
  }

  protected getProfile() {
    this.profileService.getMyProfile().subscribe((obj) => {
      this.displayName.set(`${obj.firstName} ${obj.lastName}`);
      this.username.set(obj.username);
      this.email.set(obj.email);
      this.bio.set(obj.bio);
    });
  }

  protected saveProfile(event: SubmitEvent) {
    const form: HTMLFormElement = event.submitter!.parentElement as HTMLFormElement;
    event.preventDefault();
    if (!form.reportValidity()) {
      return;
    }

    const displayName =
      this.displayNameField.changedValue() ?? this.displayNameField.value();
    const email = this.emailField.changedValue() ?? this.emailField.value();
    const bio = this.bioField.changedValue() ?? this.bioField.value();
    const username =
      this.usernameField.changedValue() ?? this.usernameField.value();

    this.displayName.set(displayName);
    this.email.set(email);
    this.bio.set(bio);
    this.username.set(username);

    const displayNameSplit = displayName!.split(' ');
    const lastNameBeginIndex = displayName!.indexOf(' ');
    const lastName = displayName!.slice(lastNameBeginIndex + 1);
    const profile: User = {
      id: 0,
      firstName: displayNameSplit[0],
      lastName: lastName,
      username: username!,
      email: email!,
      bio: bio!,
    };
    this.profileService.saveMyProfile(profile);
  }

  protected backToMenuList() {
    this.location.back();
  }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  protected openFileUploadDialogAndOpenCropEditor($event: any) {
    if (!$event || !$event.target) return;
    this.router.navigate(['cropeditor'], {
      state: { photo: $event.target.files[0] },
      skipLocationChange: true,
    });
  }
}
