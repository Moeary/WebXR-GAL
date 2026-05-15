import * as THREE from "three";
import { VRButton } from "three/examples/jsm/webxr/VRButton.js";
import { resolvePanoramaPath } from "../engine/assetResolver";
import { type GameState } from "../engine/gameState";
import { type GameContent, type StoryNode } from "../engine/schema";
import { CharacterBillboards } from "./characterBillboards";
import { disposeObject3D } from "./dispose";
import { attachPointerLookControls } from "./input";
import { createPanoramaSphere, setPanoramaTexture } from "./panorama";

type VrSceneOptions = {
  container: HTMLElement;
  content: GameContent;
  state: GameState;
  node: StoryNode;
  onAdvance: () => void;
  onWebXrSupport: (supported: boolean) => void;
};

export type VrSceneController = {
  update: (state: GameState, node: StoryNode) => void;
  dispose: () => void;
};

export function createVrScene({
  container,
  content,
  state,
  node,
  onAdvance,
  onWebXrSupport
}: VrSceneOptions): VrSceneController {
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(70, container.clientWidth / container.clientHeight, 0.1, 1000);
  camera.position.set(0, 0, 0.01);

  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false });
  renderer.xr.enabled = true;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(container.clientWidth, container.clientHeight);
  container.appendChild(renderer.domElement);

  const loader = new THREE.TextureLoader();
  const panorama = createPanoramaSphere();
  scene.add(panorama);

  const billboards = new CharacterBillboards(scene, loader, content);
  const pointerControls = attachPointerLookControls(renderer.domElement, camera);
  const textPanel = createTextPanel();
  scene.add(textPanel.mesh);

  const vrButton = VRButton.createButton(renderer);
  vrButton.classList.add("vr-entry-button");
  container.appendChild(vrButton);

  if ("xr" in navigator) {
    navigator.xr
      ?.isSessionSupported("immersive-vr")
      .then(onWebXrSupport)
      .catch(() => onWebXrSupport(false));
  } else {
    onWebXrSupport(false);
  }

  const controller = renderer.xr.getController(0);
  controller.addEventListener("select", onAdvance);
  scene.add(controller);

  function resize() {
    const width = container.clientWidth;
    const height = container.clientHeight;
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    renderer.setSize(width, height);
  }

  window.addEventListener("resize", resize);
  renderer.domElement.addEventListener("dblclick", onAdvance);

  let currentBackground: string | undefined;
  function update(nextState: GameState, nextNode: StoryNode) {
    if (nextState.currentBackground !== currentBackground) {
      currentBackground = nextState.currentBackground;
      setPanoramaTexture(loader, panorama, resolvePanoramaPath(currentBackground));
    }
    billboards.update(nextState.visibleCharacters);
    textPanel.update(nextNode, content);
  }

  update(state, node);

  renderer.setAnimationLoop(() => {
    renderer.render(scene, camera);
  });

  return {
    update,
    dispose() {
      renderer.setAnimationLoop(null);
      window.removeEventListener("resize", resize);
      renderer.domElement.removeEventListener("dblclick", onAdvance);
      controller.removeEventListener("select", onAdvance);
      pointerControls.dispose();
      billboards.dispose();
      disposeObject3D(textPanel.mesh);
      disposeObject3D(panorama);
      vrButton.remove();
      renderer.domElement.remove();
      renderer.dispose();
    }
  };
}

function createTextPanel() {
  const canvas = document.createElement("canvas");
  canvas.width = 1024;
  canvas.height = 384;
  const context = canvas.getContext("2d");
  const texture = new THREE.CanvasTexture(canvas);
  const material = new THREE.MeshBasicMaterial({
    map: texture,
    transparent: true,
    depthWrite: false
  });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(2.65, 1), material);
  mesh.position.set(0, -1.08, -2.2);

  function update(node: StoryNode, content: GameContent) {
    if (!context) {
      return;
    }

    context.clearRect(0, 0, canvas.width, canvas.height);
    context.fillStyle = "rgba(7, 25, 40, 0.78)";
    roundRect(context, 26, 24, 972, 336, 28);
    context.fill();
    context.strokeStyle = "rgba(255, 255, 255, 0.22)";
    context.lineWidth = 3;
    context.stroke();

    const speaker = node.type === "line" ? displaySpeaker(content, node.speaker) : node.type === "ending" ? node.title : "选择";
    const text =
      node.type === "choice"
        ? `${node.text ?? "请选择"}\n${node.choices.map((choice, index) => `${index + 1}. ${choice.label}`).join("\n")}`
        : "text" in node
          ? node.text
          : "";

    context.fillStyle = "#ffb17b";
    context.font = "600 36px system-ui, sans-serif";
    context.fillText(speaker, 70, 88);
    context.fillStyle = "#f8fbff";
    context.font = "32px system-ui, sans-serif";
    drawWrappedText(context, text, 70, 146, 890, 46);
    texture.needsUpdate = true;
  }

  return { mesh, update };
}

function displaySpeaker(content: GameContent, speakerId: string): string {
  if (speakerId === "narrator") {
    return "旁白";
  }
  return content.characters.find((character) => character.id === speakerId)?.displayName ?? speakerId;
}

function drawWrappedText(context: CanvasRenderingContext2D, text: string, x: number, y: number, maxWidth: number, lineHeight: number) {
  const lines = text.split("\n");
  let cursorY = y;

  for (const line of lines) {
    let buffer = "";
    for (const char of line) {
      const next = `${buffer}${char}`;
      if (context.measureText(next).width > maxWidth && buffer.length > 0) {
        context.fillText(buffer, x, cursorY);
        cursorY += lineHeight;
        buffer = char;
      } else {
        buffer = next;
      }
    }
    context.fillText(buffer, x, cursorY);
    cursorY += lineHeight;
  }
}

function roundRect(context: CanvasRenderingContext2D, x: number, y: number, width: number, height: number, radius: number) {
  context.beginPath();
  context.moveTo(x + radius, y);
  context.arcTo(x + width, y, x + width, y + height, radius);
  context.arcTo(x + width, y + height, x, y + height, radius);
  context.arcTo(x, y + height, x, y, radius);
  context.arcTo(x, y, x + width, y, radius);
  context.closePath();
}
