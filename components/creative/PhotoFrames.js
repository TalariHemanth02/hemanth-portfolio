import * as THREE from "three";

/* ------------------------------------------------------------------ */
/*  Photo frames on the corridor walls.                                 */
/*  Walk up to one and its wooden frame fills with colour. Click it     */
/*  and the camera moves in so the picture fills the screen.            */
/*                                                                      */
/*  To add or move a picture, edit PHOTOS below. Put the image in       */
/*  /public/photos and give it a side (1 = right wall, -1 = left wall)  */
/*  and a z position down the corridor. Free spots between the doors    */
/*  and windows: right wall z = -6 or -23, left wall z = -21.           */
/* ------------------------------------------------------------------ */

export const PHOTOS = [
  { src: "/photos/duck-comic.jpg", side: 1, z: -6, height: 1.2, label: "Look closer" },
  { src: "/photos/symphony.png", side: -1, z: -21, height: 1.2, label: "Look closer" },
];

const FRAME_Y = 2.15; // height of the picture's centre
const BORDER = 0.12; // wooden frame thickness

export function buildPhotoFrames({ corridor, world, ink, box, textures }) {
  world.photoHits = world.photoHits || [];
  world.photos = world.photos || [];

  PHOTOS.forEach((cfg, i) => {
    const tex = textures[i];
    if (!tex) return;
    const img = tex.image;
    const aspect = img && img.width ? img.width / img.height : 1.4;
    const ph = cfg.height;
    const pw = ph * aspect;

    const root = new THREE.Group();
    root.position.set(cfg.side * 2.9, FRAME_Y, cfg.z);
    root.rotation.y = cfg.side < 0 ? Math.PI / 2 : -Math.PI / 2; // local +z faces the corridor
    corridor.add(root);

    // the wood turns from grey sketch to colour as you walk up to it
    const wood = ink(0xb8793a);
    const woodDark = ink(0x8a5528);
    const b = BORDER;
    box(pw + 2 * b, b, 0.1, wood, 0, ph / 2 + b / 2, 0.05, root);
    box(pw + 2 * b, b, 0.1, wood, 0, -ph / 2 - b / 2, 0.05, root);
    box(b, ph, 0.1, wood, -pw / 2 - b / 2, 0, 0.05, root);
    box(b, ph, 0.1, wood, pw / 2 + b / 2, 0, 0.05, root);
    // a darker inner lip, so the frame has some depth
    const lip = 0.035;
    box(pw + 0.02, lip, 0.07, woodDark, 0, ph / 2 - lip / 2, 0.04, root, false);
    box(pw + 0.02, lip, 0.07, woodDark, 0, -ph / 2 + lip / 2, 0.04, root, false);
    box(lip, ph, 0.07, woodDark, -pw / 2 + lip / 2, 0, 0.04, root, false);
    box(lip, ph, 0.07, woodDark, pw / 2 - lip / 2, 0, 0.04, root, false);

    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 8;
    const pic = new THREE.Mesh(
      new THREE.PlaneGeometry(pw, ph),
      new THREE.MeshBasicMaterial({ map: tex, color: 0xf6f5f1 })
    );
    pic.position.set(0, 0, 0.03);
    pic.userData.photo = i;
    pic.userData.label = cfg.label;
    root.add(pic);

    world.photoHits.push(pic);
    // where the camera should look when this picture is opened
    world.photos[i] = {
      side: cfg.side,
      x: cfg.side * 2.9,
      y: FRAME_Y,
      z: cfg.z,
      w: pw + 2 * b,
      h: ph + 2 * b,
    };
  });
}