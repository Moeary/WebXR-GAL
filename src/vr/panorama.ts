import * as THREE from "three";

export function createPanoramaSphere() {
  const geometry = new THREE.SphereGeometry(500, 64, 32);
  geometry.scale(-1, 1, 1);
  const material = new THREE.MeshBasicMaterial({ color: 0x0b2438, side: THREE.BackSide });
  return new THREE.Mesh(geometry, material);
}

export function setPanoramaTexture(loader: THREE.TextureLoader, sphere: THREE.Mesh, path: string) {
  loader.load(
    path,
    (texture) => {
      texture.colorSpace = THREE.SRGBColorSpace;
      const material = sphere.material as THREE.MeshBasicMaterial;
      material.map?.dispose();
      material.map = texture;
      material.needsUpdate = true;
    },
    undefined,
    () => undefined
  );
}
