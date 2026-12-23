import { Component, Input, computed, effect, signal, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { TranslateService } from '@ngx-translate/core';
import { merge } from 'rxjs';
import { unigeDbCategoriesConfig } from './unige-db-categories.config';

declare const __BOOTSTRAP_CFG__: { vid: string };

@Component({
  selector: 'custom-unige-dbcategories',
  standalone: true,
  imports: [],
  templateUrl: './unige-db-categories.component.html',
  styleUrls: ['./unige-db-categories.component.scss']
})
export class UnigeDBCategoriesComponent {
  private readonly host = signal<any>(undefined);
  private readonly translate = inject(TranslateService);
  private readonly currentVid = __BOOTSTRAP_CFG__.vid;
  private currentSort = '';

  // Emits whenever the language or its translations change, so computed values using instant() re-run
  private readonly translationChange = toSignal(
    merge(this.translate.onLangChange, this.translate.onTranslationChange, this.translate.onDefaultLangChange)
  );
  @Input() set hostComponent(value: any) {
    this.host.set(value);
  }

  // Re-evaluates once the host component is set and whenever its linkedCategories signal changes
  readonly dbOriginalCategories = computed<any[]>(() => this.host()?.linkedCategories?.() ?? []);

  // Use translate service directly instead of relying on pipes in the template, 
  // since those fail when the language changes.
  readonly labels = computed(() => {
    this.translationChange();
    return {
      title: this.translate.instant('dbcategories.title'),
      databases: this.translate.instant('unige.databasesearch.db')
    };
  });

  constructor() {
    effect(() => {
      console.log('[UnigeDBCategoriesComponent] Original categories:', this.dbOriginalCategories().length, 'override:', this.dbOverrideCategories().length, 'lang:', this.translate.currentLang);
      console.log(this.dbOriginalCategories());
    });
  }

  ngOnInit() {
    console.log('[UnigeDBCategoriesComponent] Init with config file:', unigeDbCategoriesConfig);
    //console.log('Host component:', this.host());
    this.currentSort = this.host()?.selectedSort();
  }

  // Original categories first, then any configured terms missing from them, sorted by translated label
  readonly dbOverrideCategories = computed(() => {
    this.translationChange();
    let baseurl_native = unigeDbCategoriesConfig.baseurl_native;
    let baseurl_add = unigeDbCategoriesConfig.baseurl_add;
    if (this.translate.currentLang) {
      baseurl_native += '&lang=' + this.translate.currentLang;
      baseurl_add += '&lang=' + this.translate.currentLang;
    }
    if (this.currentVid) {
      baseurl_native += '&vid=' + this.currentVid;
      baseurl_add += '&vid=' + this.currentVid;
    }
    if (this.currentSort) {
      baseurl_native += '&sortby=' + this.currentSort;
    }
    baseurl_add += '&query=lds48,contains,';
    baseurl_native += '&databases=category,';
    const refcode: Record<string, Record<string, string>> = unigeDbCategoriesConfig.refcode;
    const terms: string[] = this.dbOriginalCategories()
      .map(category => category.name)
      .filter(name => !unigeDbCategoriesConfig.excludedCategories.includes(name));
    for (const term of Object.keys(refcode)) {
      if (!terms.includes(term)) {
        terms.push(term);
      }
    }

    return terms
      .map(term => ({
        key: term,
        term: this.translate.instant('dbcategories.' + term.replaceAll(' ', '_')),
        url: baseurl_native + term,
        subcategories: Object.entries(refcode[term] ?? {}).map(([type, code]) => ({
          term: this.translate.instant(`unige.databasesearch.${type}`),
          url: baseurl_add + code,
          code
        }))
      }))
      .sort((a, b) => a.term.localeCompare(b.term, this.translate.currentLang || 'fr', { sensitivity: 'base' }));
  });
}
