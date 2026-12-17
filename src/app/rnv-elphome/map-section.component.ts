import { ChangeDetectorRef, Component, Input, OnChanges, OnDestroy, OnInit, SimpleChanges, inject } from '@angular/core';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';

interface Library {
  id: string;
  title: string;
  address: string;
  phones?: string[] | null;
  emails?: string[] | null;
  link_website?: string | null;
}

function isLibrary(value: unknown): value is Library {
  if (!value || typeof value !== 'object' || !('id' in value) || !('title' in value) || !('address' in value)) {
    return false;
  }
  const validStrings = (items: unknown) =>
    items == null || (Array.isArray(items) && items.every(item => typeof item === 'string'));
  return typeof value.id === 'string'
    && typeof value.title === 'string'
    && typeof value.address === 'string'
    && (!('phones' in value) || validStrings(value.phones))
    && (!('emails' in value) || validStrings(value.emails))
    && (!('link_website' in value) || value.link_website == null || typeof value.link_website === 'string');
}

@Component({
  selector: 'rnv-map-section',
  standalone: true,
  host: { class: 'rnv-section', 'aria-labelledby': 'bib-titre' },
  templateUrl: './map-section.component.html'
})
export class MapSectionComponent implements OnInit, OnChanges, OnDestroy {
  @Input({ required: true }) apiUrl!: string;
  @Input() language = 'fr';
  @Input() mapUrl = '';
  @Input() mapId: string | null = null;
  @Input() mapIds: string[] = [];

  private readonly sanitizer = inject(DomSanitizer);
  private readonly changeDetector = inject(ChangeDetectorRef);
  private readonly abort = new AbortController();
  safeMapUrl: SafeResourceUrl | null = null;
  libraries: Library[] = [];
  loading = true;
  loadError = false;

  readonly labels: Record<string, { heading: string; website: string; newTab: string; map: string; loading: string; error: string; missing: string; unconfigured: string }> = {
    fr: { heading: 'Les bibliothèques', website: 'Site web', newTab: "s'ouvre dans un nouvel onglet", map: 'Carte des bibliothèques du réseau', loading: 'Chargement des bibliothèques…', error: 'Impossible de charger les bibliothèques.', missing: 'Bibliothèques introuvables :', unconfigured: 'Aucune bibliothèque configurée.' },
    en: { heading: 'The Libraries', website: 'Website', newTab: 'opens in a new tab', map: 'Map of network libraries', loading: 'Loading libraries…', error: 'Unable to load libraries.', missing: 'Libraries not found:', unconfigured: 'No libraries configured.' },
    de: { heading: 'Die Bibliotheken', website: 'Website', newTab: 'öffnet in einem neuen Tab', map: 'Karte der Bibliotheken im Netzwerk', loading: 'Bibliotheken werden geladen…', error: 'Bibliotheken konnten nicht geladen werden.', missing: 'Bibliotheken nicht gefunden:', unconfigured: 'Keine Bibliotheken konfiguriert.' }
  };

  get text() {
    return this.labels[this.language] || this.labels['fr'];
  }

  get visibleLibraries(): Library[] {
    const ids = this.mapId ? [this.mapId] : this.mapIds;
    return ids.flatMap(id => this.libraries.filter(library => library.id === id));
  }

  get missingIds(): string[] {
    const ids = this.mapId ? [this.mapId] : this.mapIds;
    return ids.filter(id => !this.libraries.some(library => library.id === id));
  }

  ngOnInit(): void {
    void this.loadLibraries();
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['mapUrl']) {
      this.safeMapUrl = this.mapUrl ? this.sanitizer.bypassSecurityTrustResourceUrl(this.mapUrl) : null;
    }
  }

  ngOnDestroy(): void {
    this.abort.abort();
  }

  private async loadLibraries(): Promise<void> {
    try {
      const response = await fetch(this.apiUrl, {
        signal: this.abort.signal
      });
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }
      const json: unknown = await response.json();
      if (!json || typeof json !== 'object' || !('data' in json)
          || !Array.isArray(json.data) || !json.data.every(isLibrary)) {
        throw new Error('Invalid library API response');
      }
      if (this.abort.signal.aborted) {
        return;
      }
      this.libraries = json.data;
    } catch (error) {
      if (this.abort.signal.aborted) {
        return;
      }
      console.error('Unable to load library data:', error);
      this.loadError = true;
    }
    this.loading = false;
    this.changeDetector.detectChanges();
  }
}
