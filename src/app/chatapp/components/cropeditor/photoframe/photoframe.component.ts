import {
  AfterViewInit,
  Component,
  computed,
  ElementRef,
  inject,
  input,
  OnDestroy,
  signal,
  ViewChild,
} from '@angular/core';
import { Gesture, GestureController, GestureDetail } from '@ionic/angular';
import { AvatarService } from '../../../services/avatar/avatarservice';

@Component({
  selector: 'app-photoframe',
  templateUrl: './photoframe.component.html',
  styleUrl: './photoframe.component.css',
  imports: [],
})
export class PhotoFrameComponent implements AfterViewInit, OnDestroy {
  private readonly avatarService = inject(AvatarService);

  protected readonly zoom = signal<number>(200);
  photoUrl = input.required<string | null>();
  photoBytes = input.required<ArrayBuffer>();
  private readonly gestureCtrl = inject(GestureController);

  private moveCenterGesture?: Gesture;
  private sliderGesture?: Gesture;

  protected positionX = signal(0);
  protected positionY = signal(0);
  protected startPositionX = 0;
  protected sliderStartPositionX = 0;
  protected startPositionY = 0;
  protected zoomStartDistance = 0;
  protected zoomCalculated = 0;

  readonly sliderSelected = signal(false);

  private minX = 0;
  private maxX = 0;
  private minY = 0;
  private maxY = 0;

  private readonly zoomMax = 300;

  protected readonly zoomScale = computed(() =>
    (this.zoom() / 100).toFixed(1).replace('.0', ''),
  );

  @ViewChild('photo')
  private readonly photo?: ElementRef<HTMLImageElement>;

  @ViewChild('photoDiv')
  private readonly photoDiv?: ElementRef<HTMLDivElement>;

  @ViewChild('slider')
  private readonly slider?: ElementRef<HTMLDivElement>;

  resetCropParams() {
    this.positionX.set(0);
    this.positionY.set(0);
    this.zoom.set(100);
  }

  sliderOnStart(details: GestureDetail): void {
    this.sliderStartPositionX = details.startX;
    this.sliderSelected.set(true);
  }

  sliderOnMove(details: GestureDetail): void {
    const deltaX = details.currentX - this.sliderStartPositionX;
    const calculatedZoom = (deltaX / 500) * 100 + this.zoom();
    let zoom = Math.max(100, calculatedZoom);
    const zoomMax = 300;
    zoom = Math.min(zoom, zoomMax);
    this.doCalculateZoomAndPositionXAndPositionYSafely(zoom);
  }

  sliderOnEnd() {
    this.sliderSelected.set(false);
  }

  ngAfterViewInit(): void {
    if (!this.photoDiv) return;
    this.moveCenterGesture = this.gestureCtrl.create({
      el: this.photoDiv.nativeElement,
      gestureName: 'photoDragGesture',
      threshold: 0,
      gesturePriority: 1,

      disableScroll: false,

      onStart: (details) => this.dragMouseDown(details),
      onMove: (details) => this.dragImage(details),
      onEnd: (details) => this.zoomMouseUp(details),
    });

    this.sliderGesture = this.gestureCtrl.create({
      el: this.slider!.nativeElement,
      onStart: (details) => this.sliderOnStart(details),
      onMove: (details) => this.sliderOnMove(details),
      onEnd: () => this.sliderOnEnd(),
      maxAngle: 0,
      gesturePriority: 2,
      threshold: 0,
      gestureName: 'zoomSliderGesture',
    });

    this.moveCenterGesture.enable();
    this.sliderGesture.enable();
  }

  ngOnDestroy(): void {
    this.moveCenterGesture!.destroy();
    this.sliderGesture!.destroy();
  }

  dragMouseDown(details: GestureDetail): void {
    if (!this.photo || !this.photoDiv) return;
    if ((details.event as TouchEvent).changedTouches.length > 1)
      this.zoomMouseDown(details);

    const photoRect = this.photo.nativeElement.getBoundingClientRect();
    const frameRect = this.photoDiv.nativeElement.getBoundingClientRect();

    this.startPositionX = this.positionX();
    this.startPositionY = this.positionY();

    if (photoRect.width <= frameRect.width) {
      this.minX = this.positionX();
      this.maxX = this.positionX();
    }

    if (photoRect.height <= frameRect.height) {
      this.minY = this.positionY();
      this.maxY = this.positionY();
    }

    this.minX = this.positionX() + frameRect.right - photoRect.right;
    this.maxX = this.positionX() + frameRect.left - photoRect.left;

    this.minY = this.positionY() + frameRect.bottom - photoRect.bottom;
    this.maxY = this.positionY() + frameRect.top - photoRect.top;
  }

  dragImage(details: GestureDetail): void {
    if (!this.photo) return;
    if ((details.event as TouchEvent).touches.length > 1) {
      this.zoomMouseMove(details);
      return;
    }

    const nextPositionX = this.startPositionX + details.deltaX;
    const nextPositionY = this.startPositionY + details.deltaY;

    this.positionX.set(Math.max(this.minX, Math.min(this.maxX, nextPositionX)));
    this.positionY.set(Math.max(this.minY, Math.min(this.maxY, nextPositionY)));
  }

  zoomMouseDown(details: GestureDetail): boolean | void {
    const touchEvent = details.event as TouchEvent;
    const x0 = touchEvent.touches[0].clientX;
    const y0 = touchEvent.touches[0].clientY;
    const x1 = touchEvent.touches[1].clientX;
    const y1 = touchEvent.touches[1].clientY;
    const x2 = Math.abs(x1 - x0);
    const y2 = Math.abs(y1 - y0);
    this.zoomStartDistance = Math.sqrt(x2 * x2 + y2 * y2);
  }

  zoomMouseMove(details: GestureDetail): boolean | void {
    const touchEvent = details.event as TouchEvent;
    if (this.zoomStartDistance === 0) this.zoomMouseDown(details);
    const x0 = touchEvent.touches[0].clientX;
    const y0 = touchEvent.touches[0].clientY;
    const x1 = touchEvent.touches[1].clientX;
    const y1 = touchEvent.touches[1].clientY;
    const x2 = Math.abs(x1 - x0);
    const y2 = Math.abs(y1 - y0);
    const zoomDistance = Math.sqrt(x2 * x2 + y2 * y2);

    this.zoomCalculated = (zoomDistance - this.zoomStartDistance) / 10;

    if (this.zoomCalculated !== 0) {
      const finalZoom = Math.max(100, this.zoomCalculated + this.zoom());
      const nextZoom = Math.min(finalZoom, this.zoomMax);

      this.doCalculateZoomAndPositionXAndPositionYSafely(nextZoom);
    }
  }

  protected doCalculateZoomAndPositionXAndPositionYSafely(nextZoom: number) {
    const divWidth = this.photoDiv!.nativeElement.clientWidth;
    const divHeight = this.photoDiv!.nativeElement.clientHeight;
    const imgOrigWidth = this.photo!.nativeElement.offsetWidth;
    const imgOrigHeight = this.photo!.nativeElement.offsetHeight;

    const nextWidth = (imgOrigWidth / 100) * nextZoom;
    const nextHeight = (imgOrigHeight / 100) * nextZoom;

    const maxLeft =
      (nextWidth - imgOrigWidth) / 2 - this.photo!.nativeElement.offsetLeft;
    const maxRight = maxLeft + divWidth - nextWidth;

    const maxTop =
      (nextHeight - imgOrigHeight) / 2 - this.photo!.nativeElement.offsetTop;

    const maxBottom = maxTop + divHeight - nextHeight;

    let nextPositionX = this.positionX();
    let nextPositionY = this.positionY();

    nextPositionY =
      maxBottom <= maxTop
        ? Math.max(maxBottom, Math.min(maxTop, nextPositionY))
        : (maxBottom + maxTop) / 2;

    nextPositionX =
      maxRight <= maxLeft
        ? Math.max(maxRight, Math.min(maxLeft, nextPositionX))
        : (maxRight + maxLeft) / 2;

    this.positionX.set(nextPositionX);
    this.positionY.set(nextPositionY);
    this.zoom.set(nextZoom);
  }

  zoomMouseUp(details: GestureDetail) {
    const touchEvent = details.event as TouchEvent;
    if (touchEvent.changedTouches.length !== 2) return;
    this.zoomStartDistance = 0;
  }

  saveAvatarWithScaleAndPosition() {
    const container = this.photoDiv!.nativeElement.getBoundingClientRect();
    const containerWidth = container.width;
    const containerHeight = container.height;
    const containerLeft = container.left;
    const containerTop = container.top;

    const photoNative = this.photo!.nativeElement;
    const photo = photoNative.getBoundingClientRect();

    const imgSize =
      Math.floor(Math.min(photoNative.naturalWidth, photoNative.naturalHeight) / 64) * 64;

    const cropSize = containerWidth * 0.63888889;

    const cropLeft = containerLeft + (containerWidth - cropSize) / 2;
    const cropTop = containerTop + (containerHeight - cropSize) / 2;

    const scaleX = imgSize / photo.width;
    const scaleY = imgSize / photo.height;

    const positionX = (cropLeft - photo.left) * scaleX;
    const positionY = (cropTop - photo.top) * scaleY;

    const realZoomX = photo.width / cropSize;
    const realZoomY = photo.height / cropSize;

    this.avatarService.saveAvatar(
      positionX,
      positionY,
      realZoomX,
      realZoomY,
      this.photoBytes(),
    );
  }
}
