# assets-extra: optional big model files (not copied into every new project)
- `host-mpfb.glb` (36.8 MB): realistic female human (MakeHuman/MPFB), 67-bone rig, ARKit blendshapes + visemes (blink, jaw, smile), ponytail,
  outfit mesh `casualsuit01`. Source: https://github.com/met4citizen/TalkingHead/blob/main/avatars/mpfb.glb (`avatars/mpfb.glb`, MIT repo; the avatar is CC0 per that README).
- Use: `cp styles/varun-style-1/assets-extra/host-mpfb.glb $PROJECTS/<project>/assets/host.glb` (RealHost prefers host.glb over Michelle.glb).
- Restyle the outfit with `new RealHost({ height: 1.68, outfit: { top: '#F3EFE7', bottom: '#1C2231', waist: 0.68 } })` (recolours the texture: shirt vs trousers by height, logo softened).
- Other avatars in the same repo (not downloaded): brunette.glb / brunette-t.glb (Ready Player Me, CC BY-NC), avaturn.glb (non-commercial), vroid.glb (anime).
