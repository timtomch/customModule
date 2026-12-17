import { AfterViewInit, ApplicationRef, Component, ComponentRef, createComponent, EnvironmentInjector, Input, OnDestroy, OnInit, NgZone, inject } from '@angular/core';
import { Store } from '@ngrx/store';
import { Subscription } from 'rxjs';
import { filter, startWith, take } from 'rxjs/operators';
import { AssetsPublicPathDirective } from '../services/assets-public-path.directive';
import { MapSectionComponent } from './map-section.component';

declare const __webpack_public_path__: string;

interface ScopeConfig {
  title: Record<string, string | null>;
  image: string;
  imagePres: string;
  mapId: string | null;
}

interface ViewConfig {
  mainContent: { summary: Record<string, string | null> };
  defaultScope: string;
  scopes: Record<string, ScopeConfig>;
}

interface ElpHomeConfig {
  views: Record<string, ViewConfig>;
}

@Component({
  selector: 'custom-rnv-elphome',
  standalone: true,
  imports: [AssetsPublicPathDirective],
  templateUrl: './rnv-elphome.component.html',
  styleUrls: ['./rnv-elphome.component.scss']
})
export class RnvELPHomeComponent implements OnInit, AfterViewInit, OnDestroy {
  @Input() hostComponent!: any;
  private store = inject(Store);
  private readonly ngZone = inject(NgZone);
  private readonly appRef = inject(ApplicationRef);
  private readonly environmentInjector = inject(EnvironmentInjector);
  private mapSection: ComponentRef<MapSectionComponent> | null = null;
  private mapPlaceholder: HTMLElement | null = null;
  private placeholderObserver: MutationObserver | null = null;
  private mapUrl = '';
  private readyCheckSubscription: Subscription | null = null;
  private languageSyncSubscription: Subscription | null = null;
  private readonly configAbort = new AbortController();
  private viewConfig: ViewConfig | null = null;
  private currentView: string | null = null;
  private currentCode: string | null = null;
  private currentLang = 'fr';
  
  private readonly clickListener = (event: Event) => this.onDocumentClick(event);

  // TO-DO: move these strings to add-on config
  private readonly MAP_API_URL = 'https://cockpit-api.renouvaud.ch/api/network-interactive-map/data';
  private readonly menuItemSelector = '[role^="menuitem"][data-qa]';
  private readonly MY_LIBRARY_SCOPE = 'my_library';
  private readonly NETWORK_SCOPE = 'LibraryCatalog';
  private readonly BG_SELECTOR = '.top-bar-background-image';
  private readonly HEADING_SELECTOR = '.custom-search-bar-container h1';
  private readonly NETWORK_TITLE: Record<string, string> = {
    fr: 'Bibliothèques scolaires et de lecture publique',
    de: 'Schul- und öffentliche Bibliotheken',
    en: 'School and public libraries'
  };

  private readonly LINK_LABEL: Record<string, string> = {
    fr: 'En savoir plus',
    de: 'Mehr erfahren',
    en: 'Find out more'
  };

  ngOnInit() {
    console.log('=== RnvELPHomeComponent Initialization ===');
    console.log('Host component:', this.hostComponent);
    console.log('Store:', this.store);

    this.currentView = this.hostComponent.vid().replace(':','-');
    console.log('View:', this.currentView);
  }

  ngAfterViewInit() {
    void this.loadConfig();
  }

  ngOnDestroy() {
    this.configAbort.abort();
    this.placeholderObserver?.disconnect();
    this.destroyMapSection();
    this.readyCheckSubscription?.unsubscribe();
    this.languageSyncSubscription?.unsubscribe();
    this.readyCheckSubscription = null;
    this.languageSyncSubscription = null;
    document.removeEventListener('click', this.clickListener, true);
  }

  // Load and initialize the ELP homepage configuration from JSON file in add-on assets
  private async loadConfig(): Promise<void> {
    try {
      const base = typeof __webpack_public_path__ === 'string' ? __webpack_public_path__ : '';
      const response = await fetch(`${base}${base && !base.endsWith('/') ? '/' : ''}assets/js/elphome-config.json`, {
        signal: this.configAbort.signal
      });
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }
      const config: ElpHomeConfig = await response.json();
      const view = this.currentView && config.views?.[this.currentView];
      if (!view || !view.scopes?.[view.defaultScope] || !view.mainContent?.summary) {
        throw new Error(`Missing or invalid configuration for view ${this.currentView}`);
      }
      if (this.configAbort.signal.aborted) {
        return;
      }
      // If the config file loaded successfully, store the view configuration and initialize the component
      this.viewConfig = view;
      this.setupLanguageSync();
      this.setupScopeMenuTrigger();
      this.initWhenReady();
      this.observeMapPlaceholder();
    } catch (error) {
      if (!this.configAbort.signal.aborted) {
        console.error('Unable to load ELP homepage configuration:', error);
      }
    }
  }

  // Initialize the component when the view is ready
  private initWhenReady() {
    this.readyCheckSubscription?.unsubscribe();
    this.readyCheckSubscription = this.ngZone.onStable
      .pipe(
        startWith(null),
        filter(() => !!this.getBgEl() || !!this.getHeadingEl()),
        take(1)
      )
      .subscribe(() => {
        this.handle(this.viewConfig!.defaultScope);
      });
  }

  // Get the elements needed for code injection
  private getBgEl(): HTMLElement | null {
    return document.querySelector<HTMLElement>(this.BG_SELECTOR);
  }

  private getHeadingEl(): HTMLHeadingElement | null {
    return document.querySelector<HTMLHeadingElement>(this.HEADING_SELECTOR);
  }

  // Helper method to handle scope changes based on the raw code
  private handle(rawCode: string) {
    if (!rawCode) {
      return;
    }

    if (this.viewConfig) {
      this.apply(rawCode === this.MY_LIBRARY_SCOPE ? this.viewConfig.defaultScope : rawCode);
    }
  }

  // Set up the event listener for scope menu interactions
  private setupScopeMenuTrigger() {
    document.addEventListener('click', this.clickListener, true);
  }

  // Synchronize the component language with the host environment
  private setupLanguageSync() {
    this.currentLang = this.readCurrentLangFromHost();
    this.languageSyncSubscription = this.store.subscribe(() => {
      const nextLang = this.readCurrentLangFromHost();
      if (nextLang === this.currentLang) {
        return;
      }

      this.currentLang = nextLang;
      const codeToApply = this.currentCode || this.viewConfig!.defaultScope;
      this.handle(codeToApply);
    });
  }

  // Handle click events for scope dropdown menu items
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

    this.runAfterNextStable(() => {
      if (code) {
        this.handle(code);
      }
    });
  }

  // Determine if a given scope code is handled by the component
  private isHandled(code: string | null): boolean {
    if (!code) {
      return false;
    }

    return code === this.MY_LIBRARY_SCOPE
      || code === this.NETWORK_SCOPE
      || Object.prototype.hasOwnProperty.call(this.viewConfig?.scopes ?? {}, code);
  }

  private runAfterNextStable(callback: () => void) {
    this.ngZone.onStable
      .pipe(startWith(null), take(1))
      .subscribe(callback);
  }

  private observeMapPlaceholder(): void {
    this.ngZone.runOutsideAngular(() => {
      const mount = () => {
        const placeholder = document.getElementById('rnv-section-carte-placeholder');
        if (placeholder === this.mapPlaceholder) {
          return;
        }
        this.ngZone.run(() => {
          this.destroyMapSection();
          if (placeholder) {
            this.mapPlaceholder = placeholder;
            this.mapSection = createComponent(MapSectionComponent, {
              environmentInjector: this.environmentInjector,
              hostElement: placeholder
            });
            this.appRef.attachView(this.mapSection.hostView);
            this.updateMapSection();
          }
        });
      };
      this.placeholderObserver = new MutationObserver(mount);
      this.placeholderObserver.observe(document.body, { childList: true, subtree: true });
      mount();
    });
  }

  private destroyMapSection(): void {
    if (this.mapSection) {
      this.appRef.detachView(this.mapSection.hostView);
      this.mapSection.destroy();
      this.mapSection = null;
    }
    this.mapPlaceholder = null;
  }

  private updateMapSection(): void {
    if (!this.mapSection || !this.viewConfig) {
      return;
    }
    const scope = this.currentCode === this.NETWORK_SCOPE
      ? this.viewConfig.defaultScope : this.currentCode || this.viewConfig.defaultScope;
    this.mapSection.setInput('apiUrl', this.MAP_API_URL);
    this.mapSection.setInput('mapId', this.viewConfig.scopes[scope]?.mapId || null);
    this.mapSection.setInput('mapIds', [...new Set(
      Object.values(this.viewConfig.scopes).map(item => item.mapId).filter((id): id is string => !!id)
    )]);
    this.mapSection.setInput('language', this.currentLang);
    this.mapSection.setInput('mapUrl', this.mapUrl);
    this.mapSection.changeDetectorRef.detectChanges();
  }

  private apply(code: string) {
    const config = this.viewConfig;
    if (!code || !config || !this.currentView) {
      return;
    }

    this.currentCode = code;

    const heading = this.getHeadingEl();
    if (heading) {
      this.setHeadingTitle(heading, this.titleFor(code));
    }

    this.applyDescription();

    if (code === this.NETWORK_SCOPE) {
      this.updateScopeLinks(config.defaultScope);
      this.updateMapSection();
      return;
    }

    const scope = config.scopes[code];
    if (!scope) {
      console.error(`Missing scope configuration for ${code}`);
      return;
    }
    const imagePath = `/nde/custom/${this.currentView}/assets/images/homePageImages/`;
    const bg = this.getBgEl();
    if (bg) {
      const file = scope.image;
      if (file) {
        bg.style.backgroundImage = `url('${imagePath}${file}')`;
        bg.style.backgroundSize = 'cover';
        bg.style.backgroundPosition = 'center';
        bg.style.backgroundRepeat = 'no-repeat';
      }
    }

    const presImg = document.getElementById('rnv-pres-img') as HTMLImageElement | null;
    if (presImg) {
      const presFile = scope.imagePres;
      if (presFile) {
        presImg.src = `${imagePath}${presFile}`;
      }
    }

    this.applyMap(code);
    this.updateScopeLinks(code);
    this.updateMapSection();
  }

  private applyMap(code: string) {
    const scope = this.viewConfig?.scopes[code];
    if (!scope || !this.currentView) {
      return;
    }
    const params = new URLSearchParams({ embed: '1' });
    if (scope.mapId) {
      params.set('id', scope.mapId);
    } else {
      params.set('codeVuePrimo', this.currentView.replace('-', ':'));
    }
    this.mapUrl = `https://map.renouvaud.ch/?${params.toString().replace('%3A', ':')}`;
  }

  private readCurrentLangFromHost(): string {
    const raw = this.hostComponent?.currLang?.();
    return typeof raw === 'string' && raw ? raw : 'fr';
  }

  private titleFor(code: string): string {
    if (code === this.NETWORK_SCOPE) {
      return this.NETWORK_TITLE[this.currentLang] || this.NETWORK_TITLE['fr'];
    }

    const heading = this.viewConfig?.scopes[code]?.title;
    if (!heading) {
      return 'Recherche';
    }

    const lang = this.currentLang;
    return heading[lang] || heading['fr'] || 'Recherche';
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

    const lang = this.currentLang;
    const summary = this.viewConfig?.mainContent.summary;
    const text = summary?.[lang] || summary?.['fr'];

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

    button.textContent = this.LINK_LABEL[lang] || this.LINK_LABEL['fr'];
  }

  private updateScopeLinks(code: string) {
    const selections = Array.from(document.querySelectorAll<HTMLElement>('[data-rnv-sel]'));
    const hasSpecificSelection = selections.some((el) => el.dataset['scope'] === code);
    selections.forEach((el) => {
      el.style.display = hasSpecificSelection
        ? (el.dataset['scope'] === code ? '' : 'none')
        : '';
    });

  }
}
