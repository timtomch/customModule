import { Pipe, PipeTransform, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TranslateModule, TranslateService } from '@ngx-translate/core';

import { UnigeDBCategoriesComponent } from './unige-db-categories.component';

let rejectPipeCreation = false;

@Pipe({ name: 'translate', standalone: true, pure: false })
class FailingTranslatePipe implements PipeTransform {
  constructor(private translate: TranslateService) {
    if (rejectPipeCreation) {
      throw new Error('NG0203');
    }
  }

  transform(key: string): string {
    return this.translate.instant(key);
  }
}

describe('UnigeDBCategoriesComponent', () => {
  let component: UnigeDBCategoriesComponent;
  let fixture: ComponentFixture<UnigeDBCategoriesComponent>;
  let translate: TranslateService;
  let originalBootstrapConfig: PropertyDescriptor | undefined;
  const linkedCategories = signal<{ name: string; children?: { name: string }[] }[]>([]);

  beforeEach(async () => {
    rejectPipeCreation = false;
    linkedCategories.set([]);
    originalBootstrapConfig = Object.getOwnPropertyDescriptor(window, '__BOOTSTRAP_CFG__');
    Object.defineProperty(window, '__BOOTSTRAP_CFG__', {
      configurable: true,
      value: { vid: 'TEST:VIEW' }
    });
    await TestBed.configureTestingModule({
      imports: [UnigeDBCategoriesComponent, TranslateModule.forRoot()]
    })
    .overrideComponent(UnigeDBCategoriesComponent, {
      set: { imports: [FailingTranslatePipe] }
    })
    .compileComponents();

    translate = TestBed.inject(TranslateService);
    translate.setTranslation('fr', {
      dbcategories: {
        title: 'Catégories',
        Français: 'Français',
        Médecine: 'Médecine',
        Sciences_économiques: 'Sciences économiques',
        Finance: 'Finance'
      },
      unige: { databasesearch: { db: 'Bases de données', dic: 'Dictionnaires', enc: 'Encyclopédies', ore: 'Ouvrages' } }
    });
    translate.use('fr');
    fixture = TestBed.createComponent(UnigeDBCategoriesComponent);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('hostComponent', { linkedCategories, selectedSort: () => 'title' });
    fixture.detectChanges();
  });

  afterEach(() => {
    if (originalBootstrapConfig) {
      Object.defineProperty(window, '__BOOTSTRAP_CFG__', originalBootstrapConfig);
    } else {
      Reflect.deleteProperty(window, '__BOOTSTRAP_CFG__');
    }
  });

  it('builds and renders the configured subcategories', () => {
    const french = component.dbOverrideCategories().find(category => category.key === 'Français');
    expect(french?.subcategories.map(subcategory => subcategory.code)).toEqual(['DIC_FRA', 'ENC_FRA', 'ORE_FRA']);

    const summary = Array.from(fixture.nativeElement.querySelectorAll('summary') as NodeListOf<HTMLElement>)
      .find(element => element.textContent?.trim() === 'Français');
    expect(summary?.parentElement?.querySelectorAll('ul > li').length).toBe(4);
  });

  it('updates labels and links without creating translation pipes on a language change', () => {
    const summary = Array.from(fixture.nativeElement.querySelectorAll('summary') as NodeListOf<HTMLElement>)
      .find(element => element.textContent?.trim() === 'Français');
    const details = summary?.parentElement as HTMLDetailsElement;
    details.open = true;

    translate.setTranslation('en', {
      dbcategories: { title: 'Categories', Français: 'French' },
      unige: { databasesearch: { db: 'Databases', dic: 'Dictionaries', enc: 'Encyclopedias', ore: 'Reference works' } }
    });
    rejectPipeCreation = true;
    translate.use('en');
    fixture.detectChanges();

    const french = component.dbOverrideCategories().find(category => category.key === 'Français');
    expect(french?.term).toBe('French');
    expect(french?.url).toContain('&lang=en&');
    expect(french?.subcategories[0].term).toBe('Dictionaries');
    expect(french?.subcategories[0].url).toContain('&lang=en&');
    expect(fixture.nativeElement.querySelector('h3').textContent.trim()).toBe('Categories');
    expect(summary?.textContent?.trim()).toBe('French');
    expect(details.open).toBeTrue();
    expect(details.querySelector('a')?.textContent?.trim()).toBe('Databases');
    expect(details.querySelector('a')?.getAttribute('href')).toContain('&lang=en&');

    linkedCategories.set([{ name: 'New category' }]);
    fixture.detectChanges();
    expect(component.dbOverrideCategories().some(category => category.key === 'New category')).toBeTrue();
  });

  it('updates labels when translations arrive for the current language', () => {
    translate.setTranslation('fr', {
      dbcategories: { title: 'Nouvelles catégories', Français: 'Langue française' },
      unige: { databasesearch: { db: 'Nouvelles bases' } }
    });
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('h3').textContent.trim()).toBe('Nouvelles catégories');
    expect(component.dbOverrideCategories().find(category => category.key === 'Français')?.term).toBe('Langue française');
    expect(fixture.nativeElement.querySelector('details a').textContent.trim()).toBe('Nouvelles bases');
  });

  it('nests host children with database and reference-work links instead of duplicating them at the top level', () => {
    linkedCategories.set([{
      name: 'Sciences économiques',
      children: [{ name: 'Finance' }, { name: 'Unconfigured child' }]
    }]);
    fixture.detectChanges();

    const categories = component.dbOverrideCategories();
    const parent = categories.find(category => category.key === 'Sciences économiques');
    const finance = parent?.children.find(child => child.key === 'Finance');
    expect(categories.some(category => category.key === 'Finance')).toBeFalse();
    expect(finance?.url).toContain('&lang=fr&vid=TEST:VIEW&sortby=title&databases=category,');
    expect(new URL(finance!.url, document.baseURI).searchParams.get('databases'))
      .toBe('category,Sciences économiques─Finance');
    expect(new URL(parent!.url, document.baseURI).searchParams.get('databases'))
      .toBe('category,Sciences économiques');
    expect(finance?.subcategories.map(subcategory => subcategory.code)).toEqual(['DIC_FIN', 'ENC_FIN', 'ORE_FIN']);
    expect(parent?.children.find(child => child.key === 'Unconfigured child')?.subcategories).toEqual([]);

    const parentSummary = Array.from(fixture.nativeElement.querySelectorAll('summary') as NodeListOf<HTMLElement>)
      .find(element => element.textContent?.trim() === 'Sciences économiques');
    const childSummary = Array.from(parentSummary?.parentElement?.querySelectorAll('summary') ?? [])
      .find(element => element.textContent?.trim() === 'Finance');
    const childLinks = childSummary?.parentElement?.querySelectorAll('a');
    expect(childLinks?.length).toBe(4);
    expect(new URL(childLinks![0].getAttribute('href')!, document.baseURI).searchParams.get('databases'))
      .toBe('category,Sciences économiques─Finance');
    expect(childLinks?.[1].getAttribute('href')).toContain('query=lds48,contains,DIC_FIN');
  });

  it('encodes special characters in child category queries', () => {
    linkedCategories.set([{
      name: 'Arts & culture',
      children: [{ name: 'History & heritage' }]
    }]);
    fixture.detectChanges();

    const child = component.dbOverrideCategories()
      .find(category => category.key === 'Arts & culture')?.children[0];
    expect(new URL(child!.url, document.baseURI).searchParams.get('databases'))
      .toBe('category,Arts & culture─History & heritage');
  });

  it('updates and sorts child labels when the language changes', () => {
    linkedCategories.set([{
      name: 'Sciences économiques',
      children: [{ name: 'Finance' }, { name: 'Management' }]
    }]);
    translate.setTranslation('en', {
      dbcategories: { Finance: 'Z finance', Management: 'A management' }
    });
    translate.use('en');
    fixture.detectChanges();

    const children = component.dbOverrideCategories().find(category => category.key === 'Sciences économiques')?.children;
    expect(children?.map(child => child.term)).toEqual(['A management', 'Z finance']);
  });
});
