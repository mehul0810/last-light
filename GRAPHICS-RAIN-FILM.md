# Rain film and lighting

This is an unreleased graphics change on the existing GitHub candidate.
It ports the focused graphics-only change developed against the separately
hosted Sites v30 source to the GitHub branch without replacing its gameplay
or importing hosting changes. The v30 Site is not deployed by this commit.

In Mercer Lab, the street and exposed apron use a shallow weather-dependent
film instead of floating puddle polygons, and the existing lit windows give
a warmer contrast. The same chapter sky lights reflective materials and
appears behind the district. Weather off, Low graphics and the indoor
station keep the base surface response. Gameplay, collisions, the camera,
controls and all saves are unchanged.

The one original 128² single-channel map is generated locally, not
downloaded, with about 21 KiB including mipmaps. Wet fragments use one
additional texture sample. The two removed base district puddle batches
totaled 336 triangles; no new draw calls, lights or render passes are added.
Changing chapter can regenerate the sky's prefiltered reflections. These
bounds are not a frame-rate measurement.

For a visual comparison, build and open `/play/index.html?seed=17` on
loopback, use the same Medium quality and exposure, start Story at Mercer
Lab and compare the same camera at spawn and after a short walk and turn.
Verify movement, pause and resume. This is a realism pass on the existing
game, not a replacement of the stylized geometry or character art.
