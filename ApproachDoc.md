# Problem Statement: What i understood

Some engineers creates 3d models of buildings | building parts | construction related parts. 
That 3d model has all the details about what dimensions | placements | what parts etc..
At the constructions sites this is not feasible to have 3d model because it needs a system and check in that then build. so 
we draw General Arrangement (GA) drawing, which tells site team in 2d paper that where each piece goes. 

right now human sit and draw that and that can be automated with a software, as
3d model will have which needs to draw the specific side views of the given 3d model. 

-----------------

# Approach

Based on the problem statement we know that we can have complex 3d models also, so GA drawing from 3d model
project should be structured in a way which can handle 
    - any new things (new type | dimesions...) coming in 3d model
    - we should be able debug different parts independenly. 

|- I have kept the code in a functional way with more pure functions. 
such that we can debug clearly and a modular extensible codebase such that with architecture we should be able understand what piece doing what.

|- we have math data in one form -> that needs to be convert into another form so rendering can be done in last. all we need is a system which will convertd a given math data into another form and a Optimized rendere should be able to handle the rendering

|- High level structure
    |- dataChecker
        - sanity checker on the data coming from raycast or ifc parsed data, so that we can find if any issue is there in data or not. 
    
    |- pageHandler
        - if page standards changes this should handle that
    
    |- GAHandler -> individual parts of can be checked and debugged seperately
        - this will form GA object without rendering any element anywhere
        - this will form all data of annotations | grids | projections | page info
        - GA object structure
            {
                "kind": "GAObj",
                "version": 1,
                "modelId": "FR-01",
                "dimension": {
                    "width": 420,
                    "height": 297
                },
                "pageData": {
                    
                },
                "topProjection": {
                    "grids": [ ],
                    "annotations": [ ],
                    "elements": [ ],
                    "views": [ ]
                },
                "northSideProjection": {
                    "grids": [ ],
                    "annotations": [ ],
                    "elements": [ ],
                    "views": [ ]
                },
                ...
                "warnings": []
            }

    |- renderGA -> this will take input of GAObject which has formed in GAHandler
        - from GA object we will form commands -> a generlized form of list of data so we can just loop that and draw on canvas or form SVG
        - draw on canvas 
        - form svg

------------------

# The questions you would ask a detailer before writing code, and the assumptions you made instead.

1. sheet
    - size is fixed or can vary?
    - margins will be fixed
    - any fixed texts that should always come on the page like title | scale..etc
2. projections (General Arrangement) 
    - top | side -> will it be an input or the data itself can tell? 
    - all projections in same sheet ? need to find the empty space and draw or there is rule to draw in some order?
3. scale can be different for different drawings?
4. Discussion on GAObject (which will be formed by the code) data that how feasible it to understand as we could make in such a way that we can find the debug area by checking it and by seeing it, also we should be able to understand by seeing it.
5. Curves will there? 
6. about the input json
    - possible elements types and drawing expectations
    - can element have different shapes and how that will coming?
    - Grids will be for each each floors or only for one time? 
7. More examples of given input's output so i know what we are expecting finally in drawing

Assumtions in code:
1. fixed page size: A3 as per given in the inputs
2. fixing the projections position
    projections: {
        top: { x: 62, y: 49 },
        north: { x: 62, y: 178 }
    }
3. one page will have one top and one elivated side projection
4. no multi floor support

------------------

# Anything in the model or the rules that looks wrong, unclear or in conflict, and what you did about it.
- input data can be duplicated values or id.. 
- added a checker which will check the input data and we see if anything is wrong in the input data itself

- checker catched few warnings in the data
    - COL-06 centre is 50 mm from x-grid C; expected within 1 mm.
    - DT-07 has exactly the same box as DT-02; both are retained.
    - DT-05 may have less than 100 mm bearing at an end (minimum detected overlap: 80 mm).

didn't do anything to update as i am assuming somethings in the data can be correct also but the code would always update it, so need rules what needs to be update and what not.

------------------

# What would change if the model came from a real IFC file with thousands of elements, shapes that are not boxes and rotated pieces, and if a second customer wanted a different drawing standard.

- if data coming from IFC we need a transformer / parser which should convert the given IFC data into the processable data
- thousands of elements are coming
    - need to add support for each type of element based on the GA expectations
    - rendering optimizations 
        - multi layer canavs rendering
        - off screen canvas

- Different Drawing Standard
    - drawing standard means i am assuming different page size or different dimension or coordinates system, but the input data is following same structure, current code should be able to handle that. 

-------------------

# AI Use
    |- Used Devin Editor -> GPT-6 luna medium thinking model


    |- Gave the model all the project architecture | drawing rules | it's role what it needs to do and asked it to bulid codebased which should be modular but Got single files. 
    https://github.com/VISH-KUMAR/GA_Lab/commit/f96f3dbccd323112021a7ca9c82f5386d6c31e22

    - it gave working version of the what we asked but code is not in 
        - proper structure to extend. 
        - it will be time consuming to debug 
        - i asked it to keep the project architecture in specific way, 1st time it missed that 2nd time followed. 
    
    - In Mannual coding we take small steps and on each step we do brain stroming of will that structure be good or not, or can we keep in that way etc.. so we see the project in each step, but when we form a HLD or LLD of a project we definitly misses some details as we are not taking small steps here. Given that design and expectation is not always same when working with AI tool. 

        - So i took approach for this project is gave high level design and final expectation and let AI build
        - then for each specific module / submodules of the project i again asked to improve one by one like refactoring or make is more modular or do in this way

        - with this approach i was able to get a grasp of code also that what things we are adding in the code and where they are if i want to check mannually.

