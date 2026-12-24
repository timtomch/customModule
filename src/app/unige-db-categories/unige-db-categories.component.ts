import { Component, Input, computed, effect, signal, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { TranslateService } from '@ngx-translate/core';
import { merge } from 'rxjs';
import { unigeDbCategoriesConfig } from './unige-db-categories.config';

declare const __BOOTSTRAP_CFG__: { vid: string };

interface OriginalCategory {
  name: string;
  children?: OriginalCategory[];
}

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
  readonly dbOriginalCategories = computed<OriginalCategory[]>(() => this.host()?.linkedCategories?.() ?? []);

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
    const categories = this.dbOriginalCategories()
      .filter(category => !unigeDbCategoriesConfig.excludedCategories.includes(category.name));
    const categoriesByName = new Map(categories.map(category => [category.name, category]));
    const childNames = new Set(categories.flatMap(category => (category.children ?? []).map(child => child.name)));
    const terms = categories.map(category => category.name).filter(name => !childNames.has(name));
    for (const term of Object.keys(refcode)) {
      if (!terms.includes(term) && !childNames.has(term)) {
        terms.push(term);
      }
    }

    const createCategory = (term: string, parent?: string) => ({
      key: term,
      term: this.translate.instant('dbcategories.' + term.replaceAll(' ', '_')),
      url: baseurl_native + (parent === undefined ? term : encodeURIComponent(`${parent}─${term}`)),
      subcategories: Object.entries(refcode[term] ?? {}).map(([type, code]) => ({
        term: this.translate.instant(`unige.databasesearch.${type}`),
        url: baseurl_add + code,
        code
      }))
    });
    const compareCategories = (a: { term: string }, b: { term: string }) =>
      a.term.localeCompare(b.term, this.translate.currentLang || 'fr', { sensitivity: 'base' });

    return terms.map(term => ({
      ...createCategory(term),
      children: (categoriesByName.get(term)?.children ?? [])
        .filter(child => !unigeDbCategoriesConfig.excludedCategories.includes(child.name))
        .map(child => createCategory(child.name, term))
        .sort(compareCategories)
    })).sort(compareCategories);
  });
}
