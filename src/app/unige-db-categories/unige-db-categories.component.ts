import { Component, Input } from '@angular/core';
import { TranslateModule } from '@ngx-translate/core';
import { unigeDbCategoriesConfig } from './unige-db-categories.config';

@Component({
  selector: 'custom-unige-dbcategories',
  standalone: true,
  imports: [TranslateModule],
  templateUrl: './unige-db-categories.component.html',
  styleUrls: ['./unige-db-categories.component.scss']
})
export class UnigeDBCategoriesComponent {
  @Input() private hostComponent!: any;

  ngOnInit() {
    console.log('=== UnigeDBCategoriesComponent Initialization ===');
    console.log('Host component:', this.hostComponent);
    console.log('Categories from host component:', this.hostComponent.linkedCategories());
    console.log('Unige DB Categories Config:', unigeDbCategoriesConfig);
    console.log('Processed categories:', this.dbOverrideCategories);
  }

  readonly dbOverrideCategories = Object.entries(unigeDbCategoriesConfig.refcode).map(([term, codes]) => ({
    term,
    subcategories: Object.entries(codes).map(([type, code]) => ({
      term: `unige.databasesearch.${type}`,
      code
    }))
  }));
}
