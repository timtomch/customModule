# Only display French and English on the languages dropdown menu

Since the selection of languages is done by SLSP for all consortium members, this can not be modified in the Alma backend.

This component ensures only French and English are available as languages in the UI drop-down menu.
It overrides a similar component present in the SLSP Central Package that reorders the list of languages.

Binding directive: `nde-language-selector-presenter-after`

## Usage

### Enable the component

To enable this component, copy it inside your view's `src/app` folder and edit `custom1-module/customComponentMappings.ts` to include the following statements:

```JavaScript
import { UnigeChangeLanguageOrderComponent } from "../unige-change-language-order/unige-change-language-order.component";

// Define the map
export const selectorComponentMap = new Map<string, any>([
    ['nde-language-selector-presenter-after', UnigeChangeLanguageOrderComponent]
]);
```

The view code then needs to be compiled using `npm run build` before deployment. 
Refer to the [ExLibris customModule documentation](https://github.com/ExLibrisGroup/customModule) for details.

### Dependencies

None.

## Known issues

None.

## Changelog

* 2026-12-23 [TG] Released component for internal testing.