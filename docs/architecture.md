# GAHandler and GAObj architecture

## Intent

The pipeline separates input validation, page metadata, view projection, annotation data, and painting. `GAHandler` forms a structured `GAObj`; `renderGA` consumes that object and does not calculate building geometry.

```text
JSON -> dataChecker -> GAHandler -> GAObj -> renderGA -> Canvas / SVG
                         |   |
                    pageData  projections + grids + annotations
```

## Project structure

```text
GAHandler/
  index.js
  formGAObj.js
  pageData/                  field-by-field page data handlers
  grids/formGrids.js         grid-axis records only
  annotations/
    gridAnnotations.js       grid bubbles and grid labels
    elementsAnnotations.js  marks, dimensions, levels, view titles
  topProjection/
    classifyElements.js
  sideProjection/
    classifyElements.js
  projection/
    top.js north.js south.js east.js west.js
    utils/createProjection.js
  utils/                     shared projection and geometry helpers
pageHandler/                 paper size, orientation, margins and title-block data
renderGA/                     Canvas and SVG output from GAObj
  draw/index.js               Canvas setup and primitive dispatch
  draw/{line,rect,circle,text,element}.js
  svg/index.js                SVG document setup and primitive dispatch
  svg/{line,rect,circle,text,element}.js
```

The project uses browser-native JavaScript ES modules. There is no TypeScript build step; the modules keep the `.js` extension so the browser can load them directly.

## GAObj contract

`formGAObj(model, warnings, date)` creates the initial page-sized object. `formGA(model, warnings, date)` is the full orchestrator: it fills grid records, projected elements, annotations and per-view visibility metadata.

```js
{
  kind: "GAObj",
  modelId: "FR-01",
  dimension: { width: 420, height: 297 },
  pageData: {
    heading: { text, props: { x, y, height } },
    id: { text, props: { x, y, height } },
    scale: { text, props: { x, y, height } },
    model: { id, name, heading: { text, props }, subtitle: { text, props } },
    date: { text, props: { x, y, height } },
    sheet: { text, props: { x, y, height } },
    orientation, units, margins, frame, titleBlock
  },
  topProjection: {
    grids: [{ id, axis, name, at, start, end, bubble }],
    annotations: [{ id, kind, text, props }],
    elements: [{ id, name, mark, props: {
      x, y, width, height,
      rotation: { pivot: { x, y }, angle },
      modelBounds, depth, edges, label, labelPosition
    }}],
    views: [{ id, kind, projection, frame, visibleElementIds, nonVisibleElementIds }]
  },
  northSideProjection: { grids: [], annotations: [], elements: [], views: [] }, // selected elevation; north by default
  southSideProjection: { grids: [], annotations: [], elements: [], views: [] },
  eastSideProjection: { grids: [], annotations: [], elements: [], views: [] },
  westSideProjection: { grids: [], annotations: [], elements: [], views: [] },
  warnings: []
}
```

Each projection owns its own grids, annotations, projected elements, and views; the same root-level lists are intentionally not shared. Projected element `x`, `y`, `width`, and `height`, grid endpoints, and annotation positions are paper millimetres. `modelBounds`, grid `at`, and depth values remain input millimetres. Rotation is explicit and currently zero for axis-aligned boxes. Each section's `views` retain classification results even when a fully occluded element is not emitted into that section's drawable `elements` list.

## Module ownership

### Page data

`formGAObj.js` obtains page dimensions from `pageHandler` and initializes one empty data section per projection. `pageData/heading.js`, `id.js`, `scale.js`, `model.js`, `date.js`, and `sheet.js` each format one field and its title-block position. `pageData/index.js` combines those fields with page frame, margins, orientation, and title-block geometry. This keeps page labels movable without changing the renderer or projections.

### Grids

`grids/formGrids.js` maps grid axes to view-specific endpoints, extending them 4 paper mm beyond the model bounds, and returns only grid records; it does not create annotations or mutate the GAObj. `annotations/gridAnnotations.js` converts those records into circular name-bubble annotations. The renderer visits each projection section and draws its grids and annotations independently.

### Projections and visibility

`projection/index.js` dispatches to the five orthographic projections:

- `top.js`: X/Y plane, Z depth, looking down.
- `north.js`: X/Z plane, Y depth, looking north from the low-Y side.
- `south.js`: X/Z plane, looking south from the high-Y side.
- `east.js` and `west.js`: Y/Z plane from opposite X sides.

`projection/utils/createProjection.js` shares coordinate transforms, paper-space bounds, and front/behind comparison. `topProjection/classifyElements.js` and `sideProjection/classifyElements.js` produce `{ visibleElements, nonVisibleElements }`. A fully occluded projected box is classified non-visible; partially occluded visible elements keep edge segments marked visible or hidden by `utils/elementEdges.js`. The active sheet creates a top plan and exactly one selected elevation. The UI offers north, south, east, and west; `formGA` defaults to north, and the other side sections remain empty.

`topProjection/index.js` and `sideProjection/index.js` turn visible model boxes into element records with paper-space geometry, source bounds, zero rotation, and projected edges. Both use the shared projection functions.

### Annotations

`annotations/elementsAnnotations.js` forms piece-mark, dimension, level, and view-title annotation records from projection output. `utils/formDimensions.js` returns structured dimension endpoints and labels; `utils/formLevels.js` derives levels from column and double-tee bounds. Annotation records store all positions in `props` for renderer use.

### Renderer

`renderGA/commands.js` reads page data and each projection section independently, translating their fields into paint operations without recalculating model geometry. `renderGA/draw/index.js` sets up Canvas and dispatches each command to a kind-specific module; `line.js`, `rect.js`, `circle.js`, `text.js`, and `element.js` each draw one command kind. `renderGA/svg/index.js` creates the physical-mm SVG document and dispatches the same commands to matching per-kind serializers. Both output paths consume the same GAObj, so their geometry and annotation placement stay aligned.

## Visibility limitations

Visibility classification uses axis-aligned projected rectangles and depth ordering. Fully contained projections are hidden; partial overlap is represented by dashed edge segments. This is a deliberate initial approximation: it does not evaluate arbitrary faces, openings, sloped/rotated objects, or all coplanar cases. The FR-01 sample's duplicate tee is classified once as non-visible and its plan mark annotation still communicates `x2` quantity. Treat the visibility output as drawing preparation, not a clash check or fabrication decision.

## Raycast and IFC adapter boundary

A ray hit is a measurement, not an element. A future adapter must group hits into stable object observations and document ray origin/direction, coordinate frame and units, hit points/normals, source identity, box-fitting tolerances, grid/level source, and missing-data confidence. Rotated or sloped geometry must be explicitly approximated as a world-axis-aligned box or rejected.

No IFC parser is included. A future IFC adapter should preserve GlobalIds, apply placements, convert project units to millimetres once, map supported IFC classes explicitly, and emit the normalized input model for `dataChecker` and `GAHandler`.
