# ELPhome Add-On for Renouvaud

This Primo NDE add-on dynamically replaces homepage content depending on selected search scope.

Under development, full documentation to come.

# Library details and map section
The ELP map section loads library details from the [network interactive map](https://map.renouvaud.ch/) data.
Each scope's `mapId` in `src/assets/js/elphome-config.json` identifies a library;
a scope without an ID displays all libraries configured for that view.

The URL to the map data is specified in the add-on configuration file.
