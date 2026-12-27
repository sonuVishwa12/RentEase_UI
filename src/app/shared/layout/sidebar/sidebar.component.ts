import { Component, computed, inject } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatTooltipModule } from '@angular/material/tooltip';
import { AuthService } from '../../../core/services/auth.service';
import { LayoutService } from '../../../core/services/layout.service';
import { NAV_ITEMS } from '../nav-items';

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [RouterLink, RouterLinkActive, MatButtonModule, MatIconModule, MatTooltipModule],
  templateUrl: './sidebar.component.html',
  styleUrl: './sidebar.component.scss',
  host: { '[class.collapsed]': 'collapsed()' },
})
export class SidebarComponent {
  private auth = inject(AuthService);
  readonly layout = inject(LayoutService);

  base = computed(() => this.auth.homePath());
  items = computed(() => NAV_ITEMS[this.auth.role() ?? 'TENANT'] ?? []);
  collapsed = computed(() => this.layout.collapsed() && !this.layout.isMobile());
}
