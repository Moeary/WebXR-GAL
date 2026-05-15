import { useEffect, useRef } from "react";
import * as THREE from "three";
import { resolveCharacterExpressionPath, resolvePanoramaPath } from "../engine/assetResolver";
import { type VisibleCharacter } from "../engine/gameState";
import { type GameContent } from "../engine/schema";

type ThreeGalStageProps = {
  content: GameContent;
  currentBackground?: string;
  motionEnabled: boolean;
  visibleCharacters: VisibleCharacter[];
};

type SpriteMesh = THREE.Mesh<THREE.PlaneGeometry, THREE.MeshBasicMaterial>;

const stageHeight = 10;
const characterHeight = 8.1;
const mobileCharacterHeight = 7.4;

const positionX: Record<string, number> = {
  left: -0.32,
  "front-left": -0.18,
  front: 0,
  "front-right": 0.18,
  right: 0.32
};

export function ThreeGalStage({ content, currentBackground, motionEnabled, visibleCharacters }: ThreeGalStageProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);
  const cameraRef = useRef<THREE.OrthographicCamera | null>(null);
  const backgroundRef = useRef<SpriteMesh | null>(null);
  const characterGroupRef = useRef<THREE.Group | null>(null);
  const loaderRef = useRef(new THREE.TextureLoader());
  const requestRef = useRef<number | undefined>(undefined);

  useEffect(() => {
    const host = containerRef.current;
    if (!host) {
      return undefined;
    }
    const hostElement: HTMLDivElement = host;

    const scene = new THREE.Scene();
    const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 50);
    camera.position.z = 10;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ alpha: false, antialias: true });
    } catch {
      return undefined;
    }
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.setClearColor(0x0b2438, 1);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    hostElement.appendChild(renderer.domElement);

    const background = new THREE.Mesh(
      new THREE.PlaneGeometry(1, 1),
      new THREE.MeshBasicMaterial({ color: 0x0b2438, depthWrite: false })
    );
    background.position.z = -8;
    scene.add(background);

    const characterGroup = new THREE.Group();
    scene.add(characterGroup);

    rendererRef.current = renderer;
    sceneRef.current = scene;
    cameraRef.current = camera;
    backgroundRef.current = background;
    characterGroupRef.current = characterGroup;

    function resize() {
      const width = Math.max(1, hostElement.clientWidth);
      const height = Math.max(1, hostElement.clientHeight);
      const aspect = width / height;
      camera.left = (-stageHeight * aspect) / 2;
      camera.right = (stageHeight * aspect) / 2;
      camera.top = stageHeight / 2;
      camera.bottom = -stageHeight / 2;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height);
      fitBackgroundPlane(background, camera);
    }

    function render(time: number) {
      if (motionEnabled && background) {
        background.position.x = Math.sin(time / 18000) * 0.18;
      } else if (background) {
        background.position.x = 0;
      }
      renderer.render(scene, camera);
      requestRef.current = window.requestAnimationFrame(render);
    }

    resize();
    window.addEventListener("resize", resize);
    requestRef.current = window.requestAnimationFrame(render);

    return () => {
      window.removeEventListener("resize", resize);
      if (requestRef.current) {
        window.cancelAnimationFrame(requestRef.current);
      }
      clearGroup(characterGroup);
      disposeMesh(background);
      renderer.domElement.remove();
      renderer.dispose();
      rendererRef.current = null;
      sceneRef.current = null;
      cameraRef.current = null;
      backgroundRef.current = null;
      characterGroupRef.current = null;
    };
  }, [motionEnabled]);

  useEffect(() => {
    const background = backgroundRef.current;
    const camera = cameraRef.current;
    if (!background || !camera) {
      return undefined;
    }

    let active = true;
    loaderRef.current.load(
      resolvePanoramaPath(currentBackground),
      (texture) => {
        if (!active) {
          texture.dispose();
          return;
        }
        texture.colorSpace = THREE.SRGBColorSpace;
        background.material.map?.dispose();
        background.material.map = texture;
        background.material.color.set(0xffffff);
        background.material.needsUpdate = true;
        fitBackgroundPlane(background, camera, texture.image.width / texture.image.height);
      },
      undefined,
      () => undefined
    );

    return () => {
      active = false;
    };
  }, [currentBackground]);

  useEffect(() => {
    const group = characterGroupRef.current;
    const camera = cameraRef.current;
    if (!group || !camera) {
      return undefined;
    }

    clearGroup(group);

    const cleanupTextures: THREE.Texture[] = [];
    const width = camera.right - camera.left;
    const isMobile = width < 8;
    const height = isMobile ? mobileCharacterHeight : characterHeight;
    const baseY = isMobile ? -1.55 : -1.08;

    visibleCharacters.forEach((visibleCharacter) => {
      const character = content.characters.find((item) => item.id === visibleCharacter.characterId);
      if (!character) {
        return;
      }

      loaderRef.current.load(
        resolveCharacterExpressionPath(character, visibleCharacter.expression),
        (texture) => {
          texture.colorSpace = THREE.SRGBColorSpace;
          cleanupTextures.push(texture);
          const aspect = texture.image.width / texture.image.height;
          const meshHeight = height;
          const meshWidth = meshHeight * aspect;
          const material = new THREE.MeshBasicMaterial({
            alphaTest: 0.02,
            map: texture,
            transparent: true,
            depthWrite: false
          });
          const mesh = new THREE.Mesh(new THREE.PlaneGeometry(meshWidth, meshHeight), material);
          mesh.position.set(positionX[visibleCharacter.position] * width, baseY, 0);
          mesh.renderOrder = 2;
          group.add(mesh);
        },
        undefined,
        () => undefined
      );
    });

    return () => {
      cleanupTextures.forEach((texture) => texture.dispose());
    };
  }, [content, visibleCharacters]);

  return <div aria-hidden className="absolute inset-0 z-0" ref={containerRef} />;
}

function fitBackgroundPlane(mesh: SpriteMesh, camera: THREE.OrthographicCamera, imageAspect = 16 / 9) {
  const viewWidth = camera.right - camera.left;
  const viewHeight = camera.top - camera.bottom;
  const viewAspect = viewWidth / viewHeight;
  const coverWidth = imageAspect > viewAspect ? viewHeight * imageAspect : viewWidth;
  const coverHeight = imageAspect > viewAspect ? viewHeight : viewWidth / imageAspect;
  mesh.scale.set(coverWidth * 1.05, coverHeight * 1.05, 1);
}

function clearGroup(group: THREE.Group) {
  for (const child of [...group.children]) {
    group.remove(child);
    disposeMesh(child as SpriteMesh);
  }
}

function disposeMesh(mesh: SpriteMesh) {
  mesh.geometry?.dispose();
  mesh.material?.map?.dispose();
  mesh.material?.dispose();
}
