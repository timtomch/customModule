import { Component, Input } from '@angular/core';

@Component({
  selector: 'custom-unige-change-language-order',
  standalone: true,
  imports: [],
  templateUrl: './unige-change-language-order.component.html',
  styleUrls: ['./unige-change-language-order.component.scss']
})
export class UnigeChangeLanguageOrderComponent {
  @Input() hostComponent!: any;

  ngDoCheck() {
  const languages = this.hostComponent?.languages;
  if (languages?.length >= 2 &&
      (languages[0] !== 'fr' || languages[1] !== 'en')) {
        console.log('[UnigeChangeLanguageOrderComponent] Overriding language list');
        languages[0] = 'fr';
        languages[1] = 'en';
        languages.splice(2, 2);
  }
}
}
