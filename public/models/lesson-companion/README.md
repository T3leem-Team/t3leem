# Blender classroom asset pack

This folder is the runtime contract for the Blender-authored lesson companion scene.

## Required exports

Export these files from Blender as glTF Binary (.glb), with **Apply Transform** enabled and the character origin at the floor center:

- `classroom.glb` — complete classroom environment, PBR materials, baked/real-time friendly lighting, furniture and board.
- `teacher.glb` — rigged teacher character.
- `student-1.glb` through `student-6.glb` — six distinct rigged student characters.

Place the files in this directory. They are intentionally not fabricated placeholders: the app falls back to the existing preview scene until the real Blender exports are present.

## Character export contract

- Character faces local +Z; feet rest on Z=0 in Blender before export (Three.js scene uses Y-up; export with glTF's standard axis conversion).
- Include an Armature and animation clips named `Idle`, `Walk`, `Sit`, `Stand`, `Talk`, `Write`, `Point`, `Raise_Hand`, and `Wave` where applicable.
- Keep each student's silhouette, hair, skin/material palette, and clothing distinct while sharing a consistent art direction.
- For speech, include a jaw bone or facial morph targets. The runtime plays the `Talk` clip; phoneme-accurate lip sync requires viseme animation data and audio timing.
- Export animation clips with the mesh and armature. Do not merge characters into one mesh without preserving skin weights.

## Scene composition

Use meters, origin at classroom center, board on the negative-Z wall, six student desks in two rows, and teacher presentation area in front. Keep the exported classroom and character scale consistent with the scene positions in `blender-classroom.tsx`.

## Blender export

Use File → Export → glTF 2.0 → GLB. Enable animations for character files and materials for all files. Avoid embedding unnecessary 4K textures; use optimized 1K/2K PBR maps for browser performance.
