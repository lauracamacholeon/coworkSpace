import {
  AfterViewInit,
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  OnDestroy,
  effect,
  inject,
  input,
  viewChild,
} from '@angular/core';
import type { AnimationItem } from 'lottie-web';

/**
 * LottiePlayerComponent: a minimal, standalone wrapper around `lottie-web`.
 *
 * - `lottie-web` is imported with a dynamic `import()` inside `ngAfterViewInit`
 *   rather than a static top-level import, so it ends up in its own chunk
 *   that only downloads once a `<cw-lottie-player>` actually renders (paired
 *   with `@defer` at the call sites, this keeps the animation library
 *   completely out of the initial bundle — a concrete tree-shaking /
 *   lazy-loading win, not just a route-level one).
 * - Renders directly against a `div` ref instead of pulling in the heavier
 *   `ngx-lottie` module wrapper, keeping the dependency surface small.
 */
@Component({
  selector: 'cw-lottie-player',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<div #host class="cw-lottie-host" [style.width.px]="width()" [style.height.px]="height()"></div>`,
  styles: [
    `
      .cw-lottie-host {
        margin: 0 auto;
        display: block;
      }
    `,
  ],
})
export class LottiePlayerComponent implements AfterViewInit, OnDestroy {
  readonly path = input.required<string>();
  readonly width = input(96);
  readonly height = input(96);
  readonly loop = input(true);
  readonly autoplay = input(true);

  private readonly host = viewChild.required<ElementRef<HTMLDivElement>>('host');
  private readonly elementRef = inject(ElementRef);
  private animationItem: AnimationItem | undefined;

  constructor() {
    // Re-render if the animation path changes after the view is ready.
    effect(() => {
      const currentPath = this.path();
      if (this.animationItem) {
        this.animationItem.destroy();
        this.load(currentPath);
      }
    });
  }

  ngAfterViewInit(): void {
    this.load(this.path());
  }

  ngOnDestroy(): void {
    this.animationItem?.destroy();
  }

  private async load(path: string): Promise<void> {
    const lottie = (await import('lottie-web')).default;
    this.animationItem = lottie.loadAnimation({
      container: this.host().nativeElement,
      renderer: 'svg',
      loop: this.loop(),
      autoplay: this.autoplay(),
      path,
    });
  }
}
