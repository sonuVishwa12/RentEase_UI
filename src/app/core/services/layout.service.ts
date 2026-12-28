import { BreakpointObserver } from '@angular/cdk/layout';
import { inject, Injectable, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { map } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class LayoutService {
  private readonly KEY = 'rentease_sidebar_collapsed';
  private breakpoints = inject(BreakpointObserver);

  /** true on phones and small tablets: the sidebar becomes a slide-in menu */
  readonly isMobile = toSignal(
    this.breakpoints.observe('(max-width: 959px)').pipe(map(r => r.matches)),
    { initialValue: false }
  );

  /** desktop only: icons-only sidebar */
  readonly collapsed = signal(localStorage.getItem(this.KEY) === '1');

  /** mobile only: is the slide-in menu open? */
  readonly mobileOpen = signal(false);

  toggle() {
    if (this.isMobile()) {
      this.mobileOpen.update(open => !open);
    } else {
      this.setCollapsed(!this.collapsed());
    }
  }

  setCollapsed(value: boolean) {
    this.collapsed.set(value);
    localStorage.setItem(this.KEY, value ? '1' : '0');
  }

  closeMobile() {
    this.mobileOpen.set(false);
  }
}
