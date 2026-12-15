import { AfterViewInit, Component, Input, OnDestroy, OnInit, NgZone, inject } from '@angular/core';
import { Subscription } from 'rxjs';
import { startWith } from 'rxjs/operators';
import { AssetsPublicPathDirective } from '../services/assets-public-path.directive';

@Component({
  selector: 'custom-rnv-elphome',
  standalone: true,
  imports: [AssetsPublicPathDirective],
  templateUrl: './rnv-elphome.component.html',
  styleUrls: ['./rnv-elphome.component.scss']
})
export class RnvELPHomeComponent implements OnInit, AfterViewInit, OnDestroy {
  @Input() hostComponent!: any;
  private readonly ngZone = inject(NgZone);
  private readyCheckSubscription: Subscription | null = null;
  private currentCode: string | null = null;
  private readonly menuItemSelector = '[role^="menuitem"][data-qa]';
  private readonly clickListener = (event: Event) => this.onDocumentClick(event);
  private readonly popStateListener = () => this.onSpaNavigation();
  private restorePushState: (() => void) | null = null;
  private restoreReplaceState: (() => void) | null = null;
  private navigationTimeouts: number[] = [];

  private readonly DEFAULT_SCOPE = 'my_library';
  private readonly MY_LIBRARY_SCOPE = 'my_library';
  private readonly NETWORK_SCOPE = 'LibraryCatalog';
  private readonly BG_SELECTOR = '.top-bar-background-image';
  private readonly HEADING_SELECTOR = '.custom-search-bar-container h1';
  private readonly MAP_FRAME_SELECTOR = '#bib-map-frame';
  private readonly IMG_PATH = '/nde/custom/41BCULAUSA_SCHOOL-AGL/assets/images/homePageImages/';

  private readonly MAP: Record<string, string> = {
    my_library: 'aigle.jpg',
    agl_addm: 'aigleddm.jpg',
    agl_aigl: 'aiglemol.jpg'
  };

  private readonly HEADINGS_MAP: Record<string, Record<'fr' | 'de' | 'en', string>> = {
    my_library: {
      fr: 'Médiathèque d’Aigle',
      de: 'Mediathek von Aigle',
      en: 'Aigle multimedia library'
    },
    agl_addm: {
      fr: 'Médiathèque d\'Aigle - site des Dents-du-Midi',
      de: 'Mediathek von Aigle - Standort Dents-du-Midi',
      en: 'Aigle multimedia library - Dents-du-Midi site'
    },
    agl_aigl: {
      fr: 'Médiathèque d\'Aigle - site du Molage',
      de: 'Mediathek von Aigle - Standort Molage',
      en: 'Aigle multimedia library - Molage site'
    }
  };

  private readonly NETWORK_TITLE: Record<'fr' | 'de' | 'en', string> = {
    fr: 'Bibliothèques scolaires et de lecture publique',
    de: 'Schul- und öffentliche Bibliotheken',
    en: 'School and public libraries'
  };

  private readonly DESCRIPTION: Record<'fr' | 'de' | 'en', string> = {
    fr: 'La Médiathèque d’Aigle est destinée au public scolaire ainsi qu’aux habitant·e·s d’Aigle et des environs. Organisée sur 2 sites, elle propose une collection de livres, de films et de magazines, pour enfants et adultes',
    de: 'Die Mediathek von Aigle richtet sich an das schulische Publikum sowie an die Einwohner von Aigle und Umgebung. Sie ist auf 2 Standorte verteilt und bietet eine Sammlung von Büchern, Filmen und Zeitschriften für Kinder und Erwachsene.',
    en: 'The Aigle Media Library is intended for school audiences as well as residents of Aigle and the surrounding area. Spread across 2 sites, it offers a collection of books, films, and magazines for children and adults.'
  };

  private readonly LINK_LABEL: Record<'fr' | 'de' | 'en', string> = {
    fr: 'En savoir plus',
    de: 'Mehr erfahren',
    en: 'Find out more'
  };

  private readonly PRES_MAP: Record<string, string> = {
    my_library: 'aigle_pres.jpg',
    agl_addm: 'aigleddm_pres.jpg',
    agl_aigl: 'aiglemol_pres.jpg'
  };

  private readonly MAP_URLS: Record<string, string> = {
    my_library: 'https://map.renouvaud.ch/?embed=1&codeVuePrimo=41BCULAUSA_SCHOOL:AGL',
    agl_addm: 'https://map.renouvaud.ch/?embed=1&id=addm',
    agl_aigl: 'https://map.renouvaud.ch/?embed=1&id=aigl'
  };

  ngOnInit() {
    console.log('=== RnvELPHomeComponent Initialization ===');
    console.log('Host component:', this.hostComponent);
  }

  ngAfterViewInit() {
    this.setupScopeChangeTriggers();
    this.initWhenReady();
  }

  ngOnDestroy() {
    this.readyCheckSubscription?.unsubscribe();
    this.readyCheckSubscription = null;
    document.removeEventListener('click', this.clickListener, true);
    window.removeEventListener('popstate', this.popStateListener);
    this.restorePushState?.();
    this.restoreReplaceState?.();
    this.navigationTimeouts.forEach((id) => window.clearTimeout(id));
    this.navigationTimeouts = [];
  }

  private initWhenReady() {
    this.readyCheckSubscription?.unsubscribe();
    this.readyCheckSubscription = this.ngZone.onStable
      .pipe(startWith(null))
      .subscribe(() => {
        const bg = this.getBgEl();
        const h1 = this.getHeadingEl();
        if (!bg && !h1) {
          return;
        }

        this.handle(this.DEFAULT_SCOPE);

        this.readyCheckSubscription?.unsubscribe();
        this.readyCheckSubscription = null;
      });
  }

  private getBgEl(): HTMLElement | null {
    return document.querySelector<HTMLElement>(this.BG_SELECTOR);
  }

  private getHeadingEl(): HTMLHeadingElement | null {
    return document.querySelector<HTMLHeadingElement>(this.HEADING_SELECTOR);
  }

  private handle(rawCode: string) {
    if (!rawCode) {
      return;
    }

    this.apply(rawCode === this.MY_LIBRARY_SCOPE ? this.DEFAULT_SCOPE : rawCode);
  }

  private setupScopeChangeTriggers() {
    document.addEventListener('click', this.clickListener, true);
    window.addEventListener('popstate', this.popStateListener);
    this.patchHistoryMethod('pushState');
    this.patchHistoryMethod('replaceState');
  }

  private patchHistoryMethod(method: 'pushState' | 'replaceState') {
    const original = history[method];
    const self = this;
    history[method] = function (...args: Parameters<typeof original>): ReturnType<typeof original> {
      const result = original.apply(this, args);
      self.onSpaNavigation();
      return result;
    };

    const restore = () => {
      history[method] = original;
    };

    if (method === 'pushState') {
      this.restorePushState = restore;
    } else {
      this.restoreReplaceState = restore;
    }
  }

  private onDocumentClick(event: Event) {
    const target = event.target as Element | null;
    const item = target?.closest?.(this.menuItemSelector);
    if (!item) {
      return;
    }

    const code = item.getAttribute('data-qa');
    if (!this.isHandled(code)) {
      return;
    }

    window.setTimeout(() => {
      if (code) {
        this.handle(code);
      }
    }, 50);
  }

  private isHandled(code: string | null): boolean {
    if (!code) {
      return false;
    }

    return code === this.MY_LIBRARY_SCOPE
      || code === this.NETWORK_SCOPE
      || Object.prototype.hasOwnProperty.call(this.MAP, code);
  }

  private onSpaNavigation() {
    this.navigationTimeouts.forEach((id) => window.clearTimeout(id));
    this.navigationTimeouts = [];

    [50, 200, 500, 1000].forEach((delay) => {
      const timeoutId = window.setTimeout(() => {
        if (!this.getBgEl() && !this.getHeadingEl()) {
          return;
        }
        this.currentCode = null;
        this.handle(this.DEFAULT_SCOPE);
      }, delay);
      this.navigationTimeouts.push(timeoutId);
    });
  }

  private apply(code: string) {
    if (!code) {
      return;
    }

    this.currentCode = code;

    const heading = this.getHeadingEl();
    if (heading) {
      this.setHeadingTitle(heading, this.titleFor(code));
    }

    this.applyDescription();

    if (code === this.NETWORK_SCOPE) {
      this.updateScopeLinks(this.DEFAULT_SCOPE);
      return;
    }

    const bg = this.getBgEl();
    if (bg) {
      const file = this.MAP[code];
      if (file) {
        bg.style.backgroundImage = `url('${this.IMG_PATH}${file}')`;
        bg.style.backgroundSize = 'cover';
        bg.style.backgroundPosition = 'center';
        bg.style.backgroundRepeat = 'no-repeat';
      }
    }

    const presImg = document.getElementById('rnv-pres-img') as HTMLImageElement | null;
    if (presImg) {
      const presFile = this.PRES_MAP[code];
      if (presFile) {
        presImg.src = `${this.IMG_PATH}${presFile}`;
      }
    }

    this.applyMap(code);
    this.updateScopeLinks(code);
  }

  private applyMap(code: string) {
    const frame = document.querySelector<HTMLIFrameElement>(this.MAP_FRAME_SELECTOR);
    if (!frame) {
      return;
    }

    const url = this.MAP_URLS[code] || this.MAP_URLS[this.DEFAULT_SCOPE];
    if (url && frame.getAttribute('src') !== url) {
      frame.setAttribute('src', url);
    }
  }

  private detectLang(): 'fr' | 'de' | 'en' {
    let lang = (document.documentElement.lang || '').slice(0, 2).toLowerCase();
    if (!lang) {
      try {
        lang = (new URLSearchParams(location.search).get('lang') || '').slice(0, 2).toLowerCase();
      } catch {
        return 'fr';
      }
    }

    if (lang === 'de' || lang === 'en') {
      return lang;
    }
    return 'fr';
  }

  private titleFor(code: string): string {
    if (code === this.NETWORK_SCOPE) {
      return this.NETWORK_TITLE[this.detectLang()] || this.NETWORK_TITLE.fr;
    }

    const heading = this.HEADINGS_MAP[code];
    if (!heading) {
      return 'Recherche';
    }

    const lang = this.detectLang();
    return heading[lang] || heading.fr || 'Recherche';
  }

  private makeBetaBadge(): HTMLSpanElement {
    const span = document.createElement('span');
    span.id = 'rnv-beta-badge';
    span.style.display = 'inline-flex';
    span.style.verticalAlign = 'middle';
    span.style.marginLeft = '12px';
    span.innerHTML =
      '<svg width="80" height="30" viewBox="0 0 80 30" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Beta">' +
      '<rect width="80" height="30" rx="15" fill="#FF7A00"></rect>' +
      '<text x="40" y="20" text-anchor="middle" font-family="\'Inclusive Sans\', sans-serif" font-size="16" font-weight="700" fill="#FFFFFF">Beta</text>' +
      '</svg>';
    return span;
  }

  private getHeadingTextEl(heading: HTMLHeadingElement): HTMLSpanElement | null {
    return heading.querySelector<HTMLSpanElement>('#rnv-heading-text');
  }

  private setHeadingTitle(heading: HTMLHeadingElement, text: string) {
    let textEl = this.getHeadingTextEl(heading);
    if (!textEl) {
      heading.textContent = '';
      textEl = document.createElement('span');
      textEl.id = 'rnv-heading-text';
      heading.appendChild(textEl);
      heading.appendChild(this.makeBetaBadge());
    }

    textEl.textContent = text;
  }

  private applyDescription() {
    const heading = this.getHeadingEl();
    if (!heading || !heading.parentElement) {
      return;
    }

    const lang = this.detectLang();
    const text = this.DESCRIPTION[lang] || this.DESCRIPTION.fr;

    let wrapper = heading.parentElement.querySelector<HTMLElement>('#rnv-search-desc');
    if (text) {
      if (!wrapper) {
        wrapper = document.createElement('div');
        wrapper.id = 'rnv-search-desc';
        wrapper.appendChild(document.createElement('p'));
        heading.parentElement.insertBefore(wrapper, heading.nextSibling);
      }
      const paragraph = wrapper.querySelector('p');
      if (paragraph) {
        paragraph.textContent = text;
      }
    }

    let button = heading.parentElement.querySelector<HTMLButtonElement>('#rnv-search-btn');
    if (!button) {
      const afterEl = wrapper || heading;
      button = document.createElement('button');
      button.id = 'rnv-search-btn';
      button.type = 'button';
      button.className = 'rnv-btn';
      button.addEventListener('click', () => {
        const target = document.getElementById('rnv-section-presentation');
        if (target) {
          target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      });
      afterEl.parentElement?.insertBefore(button, afterEl.nextSibling);
    }

    button.textContent = this.LINK_LABEL[lang] || this.LINK_LABEL.fr;
  }

  private updateScopeLinks(code: string) {
    const selections = Array.from(document.querySelectorAll<HTMLElement>('[data-rnv-sel]'));
    const hasSpecificSelection = selections.some((el) => el.dataset['scope'] === code);
    selections.forEach((el) => {
      el.style.display = hasSpecificSelection
        ? (el.dataset['scope'] === code ? '' : 'none')
        : '';
    });

    const libraries = Array.from(document.querySelectorAll<HTMLElement>('[data-rnv-lib]'));
    const hasSpecificLibrary = libraries.some((el) => el.dataset['scope'] === code);
    libraries.forEach((el) => {
      el.style.display = hasSpecificLibrary
        ? (el.dataset['scope'] === code ? '' : 'none')
        : (el.dataset['scope'] === '__all__' ? '' : 'none');
    });
  }
}
