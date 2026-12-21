# Raycast to General Arrangement

An intentionally small, inspectable first step toward transforming building geometry into a site-setting-out drawing. The current application checks axis-aligned element boxes and grid coordinates, builds a structured `GAObj`, then draws it to Canvas or exports it as a paper-sized SVG.

The output is a general arrangement (GA): a drawing for locating pieces on site. It is not a fabrication drawing, connection design, structural analysis, or an IFC viewer.

## Project status

**Implemented:** JSON model upload, selectable FR-01/02/03 sample models, geometry validation, column/grid-centre, duplicate-box, and double-tee bearing warnings, plan and selectable north/south/east/west elevation, grid bubbles, chain and overall dimensions, level labels, A3 title block, canvas preview, SVG download, and Node-based tests.

**Not implemented yet:** raw ray casting, IFC parsing, rotated/non-box elements, automatic view fitting for arbitrary-size models, standards-compliant hidden-line removal, and guaranteed annotation collision resolution. The current input already represents the result of a geometry extraction step; it is not raw ray hit data.

## Run it

Requirements: a modern browser and Node.js 18+ for tests. No runtime npm packages are required.

```sh
npm test
python3 -m http.server 8000
```

Open `http://localhost:8000`. Choose a sample testcase from the dropdown or use **Load model JSON** to inspect another model. Select one elevation side; the plan remains and the selected elevation replaces the previous side view. Use **Download SVG** to export. Serve files over HTTP because the browser fetches the sample JSON as an ES module application. The exported SVG has physical dimensions of `420mm × 297mm` and a `viewBox` in the same millimetre coordinate system.

## Input contract

The runnable example is [`data/fr-01.json`](data/fr-01.json), preserving the FR-01 model and coordinates from the project brief. Coordinates are millimetres: X east, Y north, Z up; ground floor is Z = 0. Every element is currently an axis-aligned box whose `min` and `max` are opposite XYZ corners.

```json
{
  "id": "FR-01",
  "grids": {
    "x": [{ "name": "A", "at": 0 }, { "name": "B", "at": 6000 }],
    "y": [{ "name": "1", "at": 0 }, { "name": "2", "at": 7200 }]
  },
  "elements": [{
    "id": "COL-01", "type": "column", "mark": "C1",
    "min": [-200, -200, 0], "max": [200, 200, 4500]
  }]
}
```

The example is abbreviated; use the linked JSON for the complete model.

Additional clean samples are available in `data/fr-02.json` (one span with three grid lines in Y) and `data/fr-03.json` (two-by-two bays with repeated double-tee placements). Both follow the same input contract and are covered by pipeline tests.

| Field | Meaning and validation |
| --- | --- |
| `id` | Required model identifier; appears in the title block and output filename. |
| `grids.x`, `grids.y` | At least two named axes in each direction. Each `name` is unique per axis and each `at` is a finite coordinate in mm. |
| `elements[].id` | Required unique element identifier. |
| `elements[].type` | One of `column`, `beam`, `double_tee`. |
| `elements[].mark` | Required piece mark, e.g. `C1`; shown in plan and on visible elevation elements. A shared mark is not proof of fabrication equivalence. |
| `elements[].min`, `elements[].max` | Three finite mm coordinates `[x,y,z]`; each min component must be strictly smaller than its max component. |

Extra JSON properties are ignored. Grid axes are sorted by coordinate for drawing. The user-uploaded JSON must follow the same contract.

## Conversion pipeline

1. **Read:** fetch the bundled model or parse a user-selected JSON file.
2. **Validate:** reject missing identifiers, unsupported types, malformed bounds, and invalid grids; report drawable engineering/data warnings without changing input.
3. **Project:** retain model coordinates in mm and map model mm to paper mm with `paper = model × 0.01` for 1:100.
4. **Build `GAObj`:** page metadata plus projection-scoped grids, annotations, elements, and visibility lists. Plan and the selected elevation stay in separate sections; `formGA` defaults to north when no side is supplied.
5. **Render:** hand `GAObj` to `renderGA`, which paints its prepared data to Canvas or serializes it as SVG. It does not recalculate building geometry.

View mappings:

- Plan: `paperX = planOriginX + (modelX - minimumXGrid) / 100`; `paperY = planTop + (maximumYGrid - modelY) / 100`. Y is reversed because sheet coordinates increase downwards.
- Grid-1 elevation: `paperX = elevationOriginX + (modelX - minimumXGrid) / 100`; `paperY = elevationTop + (maximumZ - modelZ) / 100`. It looks north; lower Y is nearer the viewer.

The current projections use orthographic box bounds; `renderGA` does not perform perspective viewing or ray casting.

## Drawing output

- One A3 landscape sheet (420 × 297 mm) at nominal 1:100.
- Two views: plan looking down and one selected orthographic elevation (north, south, east, or west).
- Named grid lines extend 4 paper mm beyond the model envelope in both views and end at circular bubbles containing each grid name. The elevation shows grids along its horizontal axis and level references; grids along the viewing direction collapse edge-on and are not drawn as separate elevation axes.
- Plan chain dimensions between adjacent grid axes and overall grid size in both directions. Dimensions are in model mm.
- Ground level, maximum column top, and maximum double-tee top. The top values are derived from supplied box bounds and printed in metres.
- Piece marks on plan and visible elevation elements; title block with model id, “General arrangement”, scale, date, and sheet size.
- Text sizes are paper-space millimetres; principal annotation text is 2.5 mm high.
- Some obscured box edges are dashed by a simple overlap heuristic. It is not a full CAD hidden-line algorithm.
- SVG root dimensions, viewBox, stroke widths, and text sizes use physical mm units. Print at actual size / 100% if a paper sheet is required.

See [drawing-spec.md](docs/drawing-spec.md) for view conventions, visibility assumptions, and limitations.

## Architecture

```text
JSON ──> dataChecker ──> GAHandler ──> GAObj ──> renderGA
                 warnings   page + views          Canvas / SVG
```

- `pageHandler/`: paper size, orientation, margins, title block, scale, and fixed view anchors.
- `GAHandler/formGAObj.js`: initial GA object with page dimensions, page data, and separate empty data sections for each projection.
- `GAHandler/pageData/`: separate handlers for heading, model id, scale, model metadata, date, and sheet fields.
- `GAHandler/grids/formGrids.js`: creates grid axis records only; `annotations/gridAnnotations.js` creates bubble annotations.
- `GAHandler/topProjection/` and `sideProjection/`: classify visible/non-visible elements and produce view-specific projected geometry.
- `GAHandler/projection/`: shared top/north/south/east/west orthographic transforms.
- `GAHandler/annotations/elementsAnnotations.js`: piece marks, dimensions, levels, and view headings.
- `GAHandler/utils/`: visibility, projected edges, dimensions, and level helpers.
- `dataChecker/index.js`: coordinates the input checks; `gridsCheck.js` validates grid axes/alignment; `elementsCheck.js` checks element rules; `util.js` holds shared bound helpers.
- `renderGA/draw/index.js`: sets up Canvas and dispatches each paint command to its kind-specific drawer.
- `renderGA/draw/`: contains separate Canvas drawers for lines, rectangles, circles, text, and projected elements.
- `renderGA/svg/index.js`: creates the SVG document and dispatches commands to kind-specific serializers.
- `renderGA/svg/`: separate SVG serializers for lines, rectangles, circles, text, and projected elements.
- `main.js`: coordinates sample selection and file input, elevation-side selection, checking, representation building, rendering, and download.
- `Utils/`: common UI-independent primitives and formatting; `data/fr-01.json`: sample model; `tests/`: pipeline and checker tests.

See [architecture.md](docs/architecture.md) for the `GAObj` shape, visibility rules, and module responsibilities.
For a full contributor handoff, including current decisions from project discussions, see [PROJECT_CONTEXT.md](PROJECT_CONTEXT.md).

## Known FR-01 data warnings

Warnings preserve the submitted geometry; no silent repair occurs:

- `DT-07` has exactly the same box as `DT-02`. Both records remain; plan annotation denotes a shared `DT1 x2` footprint.
- `DT-05` ends at X = 11880 while its east support beam begins at X = 11800: 80 mm overlap, below the brief's 100 mm minimum bearing. The model checker reports this; it does not resize the tee.
- `COL-06` has a centre at X = 11950, 50 mm away from grid C at X = 12000. The model checker reports the offset; it does not snap the column to the grid.
- Bearing checks are simplified box intersections at a shared Z interface. They do not validate corbels, connection details, actual bearing surfaces, tolerances, or structural design.

These are model-data findings. Correct the source if a different geometry is intended.

## Raycast and IFC roadmap

A ray hit is a measurement, not an element. A future extraction adapter must group hits by source object, document coordinate frame and units, fit geometry with stated tolerances, preserve stable IFC GlobalIds where available, and report confidence/missing surfaces. It must not present an axis-aligned bounding box as an exact outline for rotated members.

No IFC parser is included. Keep a future IFC.js/web-ifc integration separate from drawing generation: apply IFC placements, convert units to mm once, explicitly map supported entity classes, then emit the normalized input model. Unsupported or approximate geometry should be surfaced as diagnostics.

Recommended next milestones: (1) bounds-driven sheet fitting; (2) raycast adapter and normalized provenance; (3) IFC adapter; (4) robust hidden-line removal and annotation collision/leader placement; (5) piece schedules and expanded QA. Extraction, validation, drawing, and serialization should remain independent and testable.
