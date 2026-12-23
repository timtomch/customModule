# Rebuild category browse menu on databases list

The databases list page (`nde/dbsearch`) is built according to categories assigned to online database records in Alma. However, only items
from the database list are displayed here. UNIGE wanted a way to add other online resources that are managed as bibliographic records, such as 
encyclopedias and dictionaries, to the browse menu. This is a natural location for users to look for all online references, regardless of the way
they are catalogued.

This component adds additional entries for dictionaries or reference works in the database categories menu. These links lead to a search query for
particular subject codes that have been added to such online reference records (in field 960$a). 
These codes, as well as for which subject the search links are to be displayed, can be defined in the config file.

Since the built-in categories menu cannot be altered easily, it is entirely rebuilt and replaces the original menu.

![Screenshot of the Primo NDE catalogue showing the database browse by category menu. Some entries have highlighed additional links for reference works.](unige-db-categories-display.png)

Binding directive: `nde-categories` (replace)

## Usage

### Enable the component

To enable this component, copy it inside your view's `src/app` folder and edit `custom1-module/customComponentMappings.ts` to include the following statements:

```JavaScript
import { UnigeDBCategoriesComponent } from "../unige-db-categories/unige-db-categories.component";

// Define the map
export const selectorComponentMap = new Map<string, any>([
    ['nde-categories', UnigeDBCategoriesComponent]
]);
```

The view code then needs to be compiled using `npm run build` before deployment. 
Refer to the [ExLibris customModule documentation](https://github.com/ExLibrisGroup/customModule) for details.

### Edit configuration file

The following parameters can be controlled inside the `unige-db-categories.config.js` file. 

* Base search query for native database links in the `baseurl_native` string. This is used to rebuild all existing links on the `dbsearch` page.
* Base search query to be used in the additional links in the `baseurl_add` string.
* For which categories the additional links should be displayed.
* What search codes to use for each category.

Mind that the query strings include the view code and must be modified accordingly.

The categories for which additional links should be displayed are handled in the `refcode` object. 
The key for each entry is the category term assigned to databases in Alma in the original language they
were entered (French in the case of UNIGE). These keys are case sensitive and mindful of accents, extra spaces, etc. Be sure to spell them exactly as they
are used in the databases list.

For each category key, you can specify a code for encyclopedias (`enc`), dictionaries (`dic`) and/or other reference works (`ore`). 
Only codes explicitely defined here will be displayed.

If certain categories have to be omitted from the rebuilt menu, they can be specified in the 
`excludedCategories` array. Notably, this is useful since the full A to Z list is somehow
present twice in the original menu.

The following sample config corresponds to the entries displayed in the screenshot above.

```JavaScript
export const unigeDbCategoriesConfig = {
    // Base URLs for rewritten search queries
    baseurl_native : 'dbsearch?query=&tab=jsearch_slot&search_scope=jsearch_scope&offset=0&sortby=title&lang=fr&vid=41SLSP_UGE:VU3_NDE&databases=category,',
    baseurl_add : 'search?tab=LibraryCatalog&search_scope=MyInstitution&mode=advanced&lang=fr&vid=41SLSP_UGE:VU3_NDE&query=lds48,contains,',
    // Host categories that must not be displayed
    excludedCategories: ['Liste AZ'],
    // List of subject codes present in 960$$a for online encyclopedias (enc) and reference works (ore).
    // Codes are associated with a term in the databases subject domains. Only codes explicitely defined
    // here will be displayed.
    refcode: {
        'Anthropologie': {
            enc: 'ENC_ANT'
        }
    }
}
```

### Dependencies

For this component to work, you need to use the codes defined above in the `960$a` field for reference works you want to be searchable for each subject.

This module also requires the following labels to be defined in order to properly display text in the correct language. This includes special labels
for each category, whose identifiers are constructed using the category keys in the original language they have been defined (French in the case of UNIGE).
These identifiers have the form `'dbcategories.' + term.replaceAll(' ', '_')`, for example `dbcategories.Sciences_de_l'Antiquité`.

Here are the labels we are using, which you can customize:

```
Database Search Labels : dbcategories.title

EN : Databases by category
FR : Bases de données par catégorie

Database Search Labels : unige.databasesearch.enc

EN : Encyclopaedias
FR : Encyclopédies

Database Search Labels : unige.databasesearch.ore

EN : Reference works
FR : Ouvrages de référence

Database Search Labels : unige.databasesearch.dic

EN : Dictionaries
FR : Dictionnaires

Database Search Labels: dbcategories.Mathématiques

EN : Mathematics
FR : Mathématiques

Database Search Labels: dbcategories.Traduction_et_interprétation

EN : Translation and Interpreting
FR : Traduction et interprétation

etc.
```

## Known issues

None.

## Changelog

* 2026-12-23 [TG] Released component for internal testing.