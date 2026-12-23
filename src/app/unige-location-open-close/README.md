# Display open/closed stacks notice in Primo

This is a modified version of the module [usi-location-open-close](https://github.com/binde77/41SLSP_USI-BiUSI/tree/master/js/modules/prm-location-holdings-after/usi-location-open-close)
developed by the Università della Svizzera Italiana library (BiUSI).

If a displayed item belongs to UNIGE, it checks against a list of locations to identify whether the item is on open or closed stacks:

![Screenshot of the Primo catalogue showing a different message whether an item is on an open shelf or not.](unige-location-open-close-display.png)

Binding directive: `nde-location-bottom`

## Usage

### Enable the component

To enable this component, copy it inside your view's `src/app` folder and edit `custom1-module/customComponentMappings.ts` to include the following statements:

```JavaScript
import { UnigeLocationOpenCloseComponent } from "../unige-location-open-close/unige-location-open-close.component";

// Define the map
export const selectorComponentMap = new Map<string, any>([
    ['nde-location-bottom', UnigeLocationOpenCloseComponent]
]);
```

Be sure to your library ID in `unige-location-open-close.component.ts`.

The view code then needs to be compiled using `npm run build` before deployment. 
Refer to the [ExLibris customModule documentation](https://github.com/ExLibrisGroup/customModule) for details.

### Dependencies

This component requires the following labels to be defined in order to properly display text in the correct language. Here are the labels
we are using, which you can customize:

```
ViewIt Labels : unige.stacks_open

EN : Open Stacks
FR : Dépôt en libre accès

ViewIt Labels : unige.stacks_closed

EN : Closed Stacks: online order required in advance
FR : Dépôt fermé : commande préalable en ligne nécessaire
```

Additionnaly, a custom label needs to be used to specify the list of closed locations, e.g.

```
ViewIt Labels : unige.closed.locations.list

EN : 610200018,610110000,610110004,6101100...
FR : 610200018,610110000,610110004,6101100...
```

It also requires two icons to be stored in the view's `assets/icons` directory.

## Known issues

None.

## Changelog

* 2026-12-23 [TG] Released component for internal testing.