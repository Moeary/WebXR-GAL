import * as THREE from "three";

export function attachPointerLookControls(element: HTMLElement, camera: THREE.PerspectiveCamera) {
  let dragging = false;
  let pointerX = 0;
  let pointerY = 0;
  let lon = 0;
  let lat = 0;
  const target = new THREE.Vector3();

  function updateCamera() {
    lat = Math.max(-78, Math.min(78, lat));
    const phi = THREE.MathUtils.degToRad(90 - lat);
    const theta = THREE.MathUtils.degToRad(lon);
    target.setFromSphericalCoords(1, phi, theta);
    camera.lookAt(target);
  }

  function onPointerDown(event: PointerEvent) {
    dragging = true;
    pointerX = event.clientX;
    pointerY = event.clientY;
    element.setPointerCapture(event.pointerId);
  }

  function onPointerMove(event: PointerEvent) {
    if (!dragging) {
      return;
    }

    lon -= (event.clientX - pointerX) * 0.12;
    lat += (event.clientY - pointerY) * 0.12;
    pointerX = event.clientX;
    pointerY = event.clientY;
    updateCamera();
  }

  function onPointerUp(event: PointerEvent) {
    dragging = false;
    if (element.hasPointerCapture(event.pointerId)) {
      element.releasePointerCapture(event.pointerId);
    }
  }

  element.addEventListener("pointerdown", onPointerDown);
  element.addEventListener("pointermove", onPointerMove);
  element.addEventListener("pointerup", onPointerUp);
  element.addEventListener("pointercancel", onPointerUp);
  updateCamera();

  return {
    dispose() {
      element.removeEventListener("pointerdown", onPointerDown);
      element.removeEventListener("pointermove", onPointerMove);
      element.removeEventListener("pointerup", onPointerUp);
      element.removeEventListener("pointercancel", onPointerUp);
    }
  };
}
