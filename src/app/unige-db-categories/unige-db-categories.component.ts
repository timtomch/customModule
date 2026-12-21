import { Component, Input } from '@angular/core';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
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

    

  }

}
