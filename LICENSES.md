# Licenses and attribution

## Application code

Copyright (c) 2026 如果历史 contributors.

MIT License. Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT.

## Historical borders

data/borders.json is a simplified, time-sliced derivative of:

Historical Basemaps — https://github.com/aourednik/historical-basemaps
Copyright (C) André Ourednik and contributors.
Licensed under the GNU General Public License v3.0: https://www.gnu.org/licenses/gpl-3.0.html

The derivative keeps only a curated set of years, drops unnamed features, simplifies polygon rings and quantizes coordinates. The upstream source and license are available at the links above. Redistribution of this derivative is subject to GPL-3.0.

## Terrain texture

assets/world_relief_equirect.jpg, assets/world_bump.jpg and assets/land_mask.png were generated from NASA Blue Marble color and elevation textures distributed by the WebGL Earth example project:

- https://github.com/turban/webgl-earth
- https://visibleearth.nasa.gov/collection/1484/blue-marble

NASA imagery is generally not copyrighted in the United States; please credit NASA/Blue Marble. The processed derivatives are included here for the 3D globe's color and bump maps, and the land mask is used for sea-travel speed checks.

## Fonts

The interface uses locally installed system fonts (Songti/SimSun, Microsoft YaHei, Segoe UI). No font files are redistributed.


## Rivers

data/rivers.json is derived from Natural Earth 1:50m Rivers, Lake Centerlines:

- https://www.naturalearthdata.com/
- https://github.com/nvkelso/natural-earth-vector

Natural Earth data is in the public domain. The derivative selects major rivers, simplifies the centerlines, and adds Chinese display names.


## Three.js

vendor/three.module.js is Three.js r160, used as the WebGL 3D engine:

- https://threejs.org/
- https://github.com/mrdoob/three.js

Three.js is released under the MIT License. The full license text is in vendor/three.LICENSE.
