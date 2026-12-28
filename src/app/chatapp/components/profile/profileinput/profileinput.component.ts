import { Component, input, OnInit, signal } from '@angular/core';
import { IonInput, IonTextarea } from '@ionic/angular';

@Component({
  imports: [IonInput, IonTextarea],
  styleUrl: './profileinput.component.css',
  templateUrl: './profileinput.component.html',
  selector: 'app-profile-input',
})
export class ProfileInput implements OnInit {
  readonly label = input.required<string>();
  readonly placeholder = input.required<string>();
  readonly type = input<string>();
  readonly value = input<string>();
  readonly required = input<boolean>(false);
  readonly changedValue = signal('');

  ngOnInit(): void {
    this.changedValue.set(this.value()!);
  }

  onInput($event: CustomEvent) {
    const value =
      (($event.target as HTMLIonInputElement).value as string) ?? '';
    this.changedValue.set(value);
  }
}
