# Weekend picks images (v6 draft)

All are Wikimedia Commons venue photos, downloaded into the repo (no hotlinks), 800x600 WebP, under 130KB. They show the venue, not the event; alt text says so. Credits show on each card and link to the source page.

| File | Venue | Source | License | Credit |
|---|---|---|---|---|
| img/venues/denver-botanic-gardens.webp | Denver Botanic Gardens, York St | https://commons.wikimedia.org/wiki/File:Denver_Botanic_Gardens_-_DSC01022.jpg | Public domain | Daderot |
| img/venues/denver-zoo.webp | Denver Zoo | https://commons.wikimedia.org/wiki/File:Denver_Zoo._Entrance_plaza.jpg | CC BY-SA 4.0 | Sarbjit Bahga |
| img/venues/denver-art-museum.webp | Denver Art Museum | https://commons.wikimedia.org/wiki/File:Denver_Art_Museum_(54940437051).jpg | CC BY 4.0 | Daniel Hartwig |
| img/venues/childrens-museum-denver.webp | Children's Museum of Denver | https://commons.wikimedia.org/wiki/File:20150804_childrens-museum_120.jpg | CC BY-SA 4.0 | ZoeO |
| img/venues/ogden-theatre.webp | Ogden Theatre | https://commons.wikimedia.org/wiki/File:Ogden_Theater_(23444437664).jpg | CC BY 2.0 | Paul Sableman |

CC BY-SA note: the cropped/resized versions of the two BY-SA photos are shared under the same license (CC BY-SA 4.0).

## Weekly refresh
1. Add a venue photo + metadata to `img/venues/library.json` (src, alt, credit, license, licenseUrl, sourceUrl, venueMatch).
2. Run `python3 ../tools/apply_images.py .` to tag matching events in events.json with an `image` field (or set `image` by hand on one event).
3. Events without an image get the category-colored gradient + icon fallback; a broken image also falls back.
