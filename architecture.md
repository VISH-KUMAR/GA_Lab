# Tech Stack
    - Typescript / JavaScript
    - Vanila js
    - HTML5 Canvas
    - HTML5 SVG -> to export as svg

# Project Structure
    |- data/ -> this will have all test input data
    |- pageHandler
        - size.ts
        - title.ts
        - margin.ts
        - orientation.ts
        - index.ts
    |- viewHandler
        |- topView
            - [Sub files for handling different elss]
        |- sideView
        |- Grids
        |- utils

    |- dataChecker
        - check the input json 
            - duplicate elements and other rules

    |- renderer
        - draw
        - svg

    |- Utils
    |- main.js

        
We have to keep the code generic so that we can extend it with more different elements. right now we have elements types in the test data as - column | beam | double_tee etc, it can be more so we need the code in such a way that we can extend it with new elements and update the existing elements and views.

# All the Values test data
All values are in millimetres. x runs east, y runs north, z runs up. z = 0 is the ground floor level.
Each element is a box given by its min and max corners.
