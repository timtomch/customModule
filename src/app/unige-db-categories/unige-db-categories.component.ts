import { Component, Input, computed, effect, signal, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { merge } from 'rxjs';
import { unigeDbCategoriesConfig } from './unige-db-categories.config';

@Component({
  selector: 'custom-unige-dbcategories',
  standalone: true,
  imports: [TranslateModule],
  templateUrl: './unige-db-categories.component.html',
  styleUrls: ['./unige-db-categories.component.scss']
})
export class UnigeDBCategoriesComponent {
  private readonly host = signal<any>(undefined);
  private readonly translate = inject(TranslateService);

  // Emits whenever the language or its translations change, so computed values using instant() re-run
  private readonly translationChange = toSignal(
    merge(this.translate.onLangChange, this.translate.onTranslationChange, this.translate.onDefaultLangChange)
  );
  @Input() set hostComponent(value: any) {
    this.host.set(value);
  }

  // Re-evaluates once the host component is set and whenever its linkedCategories signal changes
  readonly dbOriginalCategories = computed<any[]>(() => this.host()?.linkedCategories?.() ?? []);

  constructor() {
    effect(() => {
      console.log('[UnigeDBCategoriesComponent] Original categories:', this.dbOriginalCategories().length, 'override:', this.dbOverrideCategories().length, 'lang:', this.translate.currentLang);
    });
  }

  ngOnInit() {
    console.log('[UnigeDBCategoriesComponent] Init with config file:', unigeDbCategoriesConfig);
  }

  // Original categories first, then any configured terms missing from them, sorted by translated label
  readonly dbOverrideCategories = computed(() => {
    this.translationChange();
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
        term: this.translate.instant('dbcategories.' + term.replaceAll(' ', '_')),
        url: unigeDbCategoriesConfig.baseurl_native + term,
        subcategories: Object.entries(refcode[term] ?? {}).map(([type, code]) => ({
          term: this.translate.instant(`unige.databasesearch.${type}`),
          url: unigeDbCategoriesConfig.baseurl_add + code,
          code
        }))
      }))
      .sort((a, b) => a.term.localeCompare(b.term, this.translate.currentLang || 'fr', { sensitivity: 'base' }));
  });
}
