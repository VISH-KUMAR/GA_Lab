# Drawing specification

This document records the initial detailing assumptions for the FR-01 general arrangement. The drawing locates pieces and communicates setting-out information; it is not intended to replace fabrication drawings or engineering review.

## Units and axes

- Input geometry and grid coordinates are millimetres.
- X runs east, Y runs north, and Z runs up.
- Z = 0 is ground floor.
- Each element is an axis-aligned solid box defined by `min = [x, y, z]` and `max = [x, y, z]`.
- Output sheet coordinates are millimetres on paper. At 1:100, 100 model mm occupy 1 paper mm.
- The canvas preview is a fit-to-screen view. Only the SVG / print scale carries the 1:100 paper scale.

## Views and orientation

### Plan

The plan is an orthographic view looking down the negative Z direction. X increases to the right; north / increasing Y is toward the top of the sheet. X-grid axes appear vertical, Y-grid axes horizontal. Grid bubbles carry their corresponding names.

### Elevation

The elevation projects X horizontally and Z vertically, looking north from grid 1. It is an orthographic elevation, not a perspective view. X-grid axes are shown with bubbles. Horizontal references identify ground, top of columns, and top of double tees.

The project brief says to show grids in both views. A Y grid runs toward/away from this elevation and collapses in an X/Z orthographic projection; it is therefore not drawn as a distinct elevation axis. Levels are the meaningful horizontal references in this view.

## Linework and hidden edges

Grid lines use a light dashed pattern. Element outlines use darker solid lines when exposed. The initial hidden-edge heuristic divides each rectangle edge at overlaps with other boxes and dashes segments judged to be obscured:

- Plan checks boxes at or above the element's top Z and overlapping its XY footprint.
- Elevation treats lower Y as nearer to the viewer and checks overlap in projected X/Z.

This heuristic is intentionally modest. It does not model faces, surface normals, openings, arbitrary polygons, or all visibility cases. In particular, coincident/touching surfaces and duplicate solids can have ambiguous visibility. Do not use this linework as a clash result or a fabrication outline.

## Dimensions and labels

- Plan dimensions are measured between grid coordinates, not exterior concrete faces.
- Both adjacent grid spacings and total grid extents are dimensioned for X and Y.
- Dimension numbers are in model mm; a note identifies the unit.
- Every element record is represented by a piece-mark label in plan. Equal bounds are retained as repeated pieces and called out with a shared `x2` label.
- Piece marks identify nominal types only. The tool does not infer quantity-based manufacturing equivalence.
- Main annotation text height is 2.5 paper mm. Smaller secondary notes use 1.8–2.2 mm.
- Level values are displayed in metres with three decimals: `+4.500`, `+5.000`; the zero level is `±0.000`.

The present version does not perform general-purpose text collision detection. Piece-mark tags are centred within broad footprints or nudged beside narrow column/beam footprints for this example; dense, offset, or overlapping geometry can still make annotations collide. Verify a generated drawing before issuing it. Automatic collision detection and leader placement are planned work.

## Sheet and title block

- ISO A3 landscape, 420 × 297 mm.
- Nominal scale: 1:100.
- Title block includes “General arrangement”, model id, scale, date, and sheet size.
- SVG root dimensions and viewBox are both expressed on the same 420 × 297 paper-mm coordinate space.

## FR-01 example observations

The sample contains six columns (`C1`), three beams (`B1`), and seven double-tee records (`DT1`). It has grid spacings of 6000 mm and 7200 mm, giving total grid extents of 12000 × 7200 mm. The sample keeps two data conditions visible to users:

1. `DT-07` repeats the exact bounding box of `DT-02`. This likely represents an accidental duplicate record; the application flags it but does not remove it.
2. `DT-05` ends at X = 11880 while the support beam begins at X = 11800, leaving 80 mm of box overlap. This is below the stated 100 mm bearing note; the application flags it without changing geometry.
3. `COL-06` is centred at X = 11950, 50 mm away from grid C at X = 12000. A 1 mm alignment tolerance is used for this initial check; the application flags the offset without snapping the column to the grid.

Both checks use simplified boxes. Actual bearing length, connection design, erection tolerances, and required support details need engineering confirmation.
