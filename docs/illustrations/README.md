# Illustration art direction — Editorial Comic

Tessellate documents the visual language, not an app's business concepts or branding.
These twelve original fictional scenes are reference artwork for a colorful editorial
comic family. They are Storybook/design documentation assets, not a runtime component
or a package dependency. Apps own their own generated artwork.

## Reference gallery

| Reference | Visual device |
| --- | --- |
| [Bridge building](reference/bridge-building.webp) | Two people bring complementary bridge spans together; bright outdoor setting. |
| [Blueprint](reference/blueprint.webp) | Craft, precision and planning at a drafting table. |
| [Puzzling](reference/puzzling.webp) | Curiosity made tangible with puzzle pieces and question marks. |
| [Correspondence](reference/correspondence.webp) | Expressive character amid overflowing handwritten letters. |
| [Magic café](reference/magic-cafe.webp) | Theatrical smoke, empty chair and warm café lighting. |
| [Hospitality](reference/hospitality.webp) | Flowers, dessert and a warmly dressed table. |
| [Digital choices](reference/digital-choices.webp) | A laptop, a basket and illustrated choices in a relaxed interior. |
| [Garden ride](reference/garden-ride.webp) | Motion and joy on an ornamental garden path. |
| [Crossroads](reference/crossroads.webp) | A scooter and two contrasting routes. |
| [Quiet afternoon](reference/quiet-afternoon.webp) | A comfortable chair, phone, plants and a cozy reading corner. |
| [Time and planning](reference/time-and-planning.webp) | Oversized clock and floating calendar pages. |
| [Celebration](reference/celebration.webp) | A confident gesture, fireworks and a calendar. |

## Generate more

Use the [canonical generation prompt](generation-prompt.txt). Replace the concept,
scene, mood and palette placeholders; attach one or two relevant reference images
as visual guidance. The Storybook **Foundations → Illustrations → Gallery** page
contains the gallery and the same copyable prompt. Generate a single new scene;
inspect it before adopting it.

## Palette and theme integration

The baseline colors in the prompt describe this illustration family, not a new
mandatory product theme. Resolve the consuming app's actual theme to color values
at generation time. In shadcn map primary/secondary/accent/background/foreground;
in DaisyUI map primary/secondary/accent/base-100/base-content. Custom themes
choose equivalent roles. Use extra editorial colors for ornament and natural skin
when needed. Do not assume UI status colors carry the same meaning within art.

The references are full-color raster WebPs. CSS variables cannot recolor individual
objects in a WebP. If an app needs dynamic recoloring, use a separately authored,
accessible SVG with named color roles or generate light/dark or palette-specific
raster variants. Do not hue-rotate the whole image, especially human skin.
App-specific variants belong in the app, not the shared component package.

## Review and delivery

- One legible metaphor, distinct focal figure and readable action at card size.
- Check eyes, hands, tools, orientation and object geometry at full resolution.
- Inspect crop and contrast against both light and dark surfaces; prefer the
  original 3:2 composition instead of cutting off important objects.
- Use an informative alt description when the artwork conveys content; use
  empty alt for decorative repetition. Product text and interaction stay in HTML.
- No logos, names, personal records, recognizable real people or UI copy inside art.
- Keep the original reference, final prompt, model/version if available, palette,
  and final optimized output with the consuming app's asset records.

This reference gallery uses original generated fictional scenes, not third-party
stock art. It does not establish a new required palette or replace app ownership
of visual assets.
