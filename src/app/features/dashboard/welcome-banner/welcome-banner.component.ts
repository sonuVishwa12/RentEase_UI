import { Component, input } from '@angular/core';

@Component({
  selector: 'app-welcome-banner',
  standalone: true,
  templateUrl: './welcome-banner.component.html',
  styleUrl: './welcome-banner.component.scss',
})
export class WelcomeBannerComponent {
  name = input.required<string>();
  subtitle = input('');
  image = input('/images/welcome-illustration.svg');
}
