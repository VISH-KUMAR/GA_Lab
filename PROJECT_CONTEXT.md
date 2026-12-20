# GA_Lab Project Context

This is the handoff document for a new contributor or assistant session. Read this before changing code; then use `README.md`, `docs/architecture.md`, `docs/drawing-spec.md`, and the source modules for details.

## Active workspace and scope

- The active project is `/Users/vicky/vApps/GA_Lab`.
- Do not edit the sibling `/Users/vicky/vApps/GA` project. The user explicitly moved this work to `GA_Lab`.
- `inputs/architecture.md` is an early proposal and describes a TypeScript/viewHandler/renderer layout that is not the current implementation. The current code is browser-native JavaScript ES modules.
- `inputs/DrawingRules.md` contains the drawing brief. `QA.md` records the approach, assumptions, FR-01 findings, and future considerations.

## Purpose and current limits

The application takes a normalized JSON model of building elements and grids and prepares a general-arrangement drawing for site setting-out. It validates the input, creates a structured `GAObj`, and renders that object to Canvas or physical-unit SVG.

It does not yet parse raw ray hits or IFC, and it is not an IFC viewer, fabrication/detailing system, connection design tool, structural analysis tool, or clash detector. Current geometry is limited to axis-aligned boxes. Rotated and non-box geometry, automatic layout fitting, standards-compliant hidden-line removal, and general annotation collision resolution are not implemented.

## Input contract

Sample models are in `data/`:

- `fr-01.json`: FR-01 from the drawing brief; valid input with known data-quality warnings.
- `fr-02.json`: clean single-span example with three Y-grid lines.
- `fr-03.json`: clean two-by-two bay example.

The normalized JSON shape is:

```json
{
  "id": "FR-01",
  "grids": {
    "x": [{ "name": "A", "at": 0 }, { "name": "B", "at": 6000 }],
    "y": [{ "name": "1", "at": 0 }, { "name": "2", "at": 7200 }]
  },
  "elements": [{
    "id": "COL-01",
    "type": "column",
    "mark": "C1",
    "min": [-200, -200, 0],
    "max": [200, 200, 4500]
  }]
}
```

All coordinates are millimetres: X east, Y north, Z up, with ground at Z=0. Each element is an axis-aligned box described by finite XYZ `min` and `max` corners. Supported types are `column`, `beam`, and `double_tee`; each needs a unique ID and non-empty piece mark. Each grid axis needs at least two unique names at unique finite coordinates.

## Pipeline and ownership

The browser entry point is `index.html` -> `main.js`.

1. `main.js` loads `data/fr-01.json` by default or accepts a user-selected JSON file. It runs `checkModel`; errors stop drawing, warnings are displayed but do not change the model.
2. `dataChecker/` validates grids and elements. `index.js` coordinates `gridsCheck.js` and `elementsCheck.js`; shared bounds helpers are local to `dataChecker/util.js`.
3. `pageHandler/` builds A3 landscape page data, title-block fields, scale, and fixed view anchors.
4. `GAHandler/` assembles `GAObj`. `formGAObj.js` creates the initial object; `pageData/` owns title-block fields; `grids/` and `annotations/` create view data; `topProjection/`, `sideProjection/`, and shared `projection/` form projected geometry.
5. `renderGA/commands.js` turns the GAObj into drawing commands. `renderGA/draw/` paints commands to Canvas; `renderGA/svg/` serializes the same commands to SVG. Per-kind renderers are kept in separate files.

`formGA` expects a valid model; validation is the caller's responsibility. Keep source extraction, checking, page setup, projection/annotation formation, and rendering separate.

## GAObj and page-space conventions

The root object contains `kind: "GAObj"`, `version`, `modelId`, paper `dimension`, `pageData`, and root `warnings`. Projection data is deliberately separated into `topProjection`, `northSideProjection`, `southSideProjection`, `eastSideProjection`, and `westSideProjection`. Each has its own `grids`, `annotations`, `elements`, and `views` arrays. The active sheet fills the top section and exactly one side section, selected from north, south, east, or west. `formGA` defaults to north.

Projected `x`, `y`, widths, heights, grid endpoints, and annotation positions are paper millimetres. `modelBounds`, grid coordinates, and depth remain model millimetres. Each view stores visible and non-visible element IDs. The renderer consumes the prepared GAObj; it should not recalculate model geometry.

The current `pageHandler/index.js` configuration is A3 landscape (420 x 297 mm), scale 1:100, top origin `{ x: 62, y: 49 }`, and shared elevation origin `{ x: 62, y: 178 }` (configured as north; other sides use the same anchor). The scale is passed into the title-block builder so the GAObj and UI scale labels stay aligned. Avoid separately hard-coding the scale label.

`GAHandler/projection/utils/createProjection.js` chooses grid ranges on axes that have grids and otherwise falls back to the element bounds. It maps model coordinates to paper coordinates by dividing offsets by `page.scale`. Top uses X/Y with Z as depth; north/south use X/Z with Y as depth; east/west use Y/Z with X as depth. Paper Y increases down the sheet, so the vertical model coordinate is reversed. `renderGA/draw/index.js` then fits the entire A3 sheet to the Canvas viewport; changing drawing scale changes projection size relative to the sheet, not the screen size of the sheet itself. View origins are fixed, so larger scales can create overlaps or extend beyond the available layout.

## Validation and visibility rules

`dataChecker` returns `{ errors, warnings }`:

- Errors cover missing model/element identifiers, unsupported element types, missing marks, malformed bounds, min/max ordering, and invalid grid axes.
- Warnings report columns more than 1 mm from their nearest X/Y grid, exact duplicate element boxes, and double tees with less than 100 mm of detected end bearing.
- The bearing check approximates support using beam/tee box overlap at a shared Z interface (within 1 mm); it is not structural verification.
- No warning causes geometry to be moved, resized, or removed.

Visibility is intentionally approximate. `classifyByProjection.js` marks a box fully hidden when a nearer box's projected rectangle contains it. `elementEdges.js` splits projected box edges at occluder boundaries and marks segments hidden when their midpoint is inside a nearer overlapping projected box. Hidden segments render dashed. This is not face-level CAD hidden-line removal; coplanar, touching, duplicate, rotated, sloped, or complex shapes can be ambiguous.

FR-01 has three expected warnings: `DT-07` duplicates the bounds of `DT-02`; `DT-05` has an 80 mm detected overlap versus the 100 mm minimum; `COL-06` is 50 mm off grid C. The duplicate is retained and represented by a shared `x2` plan mark.

## Drawing and renderer behavior

The current sheet has a plan looking down and one selected side elevation; north is the default. Grid lines in both views extend 4 paper mm beyond the model envelope and have circular name bubbles. Plan dimensions are based on grid coordinates, not concrete faces. Plan and visible elevation elements are labeled with piece marks; exact duplicate boxes share an `xN` label. Levels are derived from ground, maximum column top, and maximum double-tee top. The selected elevation shows grids along its horizontal axis (X for north/south, Y for east/west); grids along the viewing direction collapse edge-on.

Canvas and SVG use the same command list. SVG declares 420 mm by 297 mm and a matching millimetre `viewBox`; print at actual size if the physical drawing scale matters. Canvas is a fit-to-screen preview. Grid extents and view anchors are currently fixed/input-driven rather than automatically fitted to arbitrary models. Annotation collision resolution is not general-purpose.

## Run and verify

Use Node.js 18+; there are no runtime npm dependencies.

```sh
cd /Users/vicky/vApps/GA_Lab
npm test
npm run test:data-checker
npm run test:ga-handler
npm run test:modules
python3 -m http.server 8010 --directory /Users/vicky/vApps/GA_Lab
```

Open `http://127.0.0.1:8010/`. Use the explicit `--directory` path to avoid serving the sibling `GA` project. A previous Live Server at port 5500 and Python server at port 8000 returned older `GA` files; confirm the served `/pageHandler/index.js` matches the current workspace if output seems stale. Browser modules are native ESM and use explicit `.js` import paths.

`tests/dataChecker.test.js` covers validation and pure helpers; `tests/gaHandler.test.js` covers object setup and projection transforms; `tests/model.test.js` exercises FR-01, sample models, and SVG; `tests/renderGA.test.js` smoke-tests Canvas rendering. `tests/index.js` is a manual generator for `tests/gaObj.json`; that JSON is output, not source-of-truth.

## Decisions and likely extensions

- Preserve projection-specific sections in GAObj; only the render-command boundary combines commands for a single Canvas/SVG pass.
- Keep browser code modular and pure where possible; use explicit `.js` module imports and retain whitespace between logical blocks.
- A real raycast/IFC adapter should normalize units and coordinate transforms, preserve source IDs/provenance, and emit this input contract without claiming boxes are exact outlines.
- For thousands of elements, add spatial indexing/caching and consider worker-based projection. For other customers, make page/layout, annotation, linework, and tolerance rules configurable profiles rather than branching geometry code.
