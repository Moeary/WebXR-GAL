import * as THREE from "three";
import { resolveCharacterExpressionPath } from "../engine/assetResolver";
import { type VisibleCharacter } from "../engine/gameState";
import { type GameContent } from "../engine/schema";

type BillboardRecord = {
  sprite: THREE.Sprite;
  material: THREE.SpriteMaterial;
};

const positionVectors: Record<string, THREE.Vector3> = {
  left: new THREE.Vector3(-2.7, -0.2, -2.8),
  "front-left": new THREE.Vector3(-1.55, -0.22, -2.55),
  front: new THREE.Vector3(0, -0.24, -2.45),
  "front-right": new THREE.Vector3(1.55, -0.22, -2.55),
  right: new THREE.Vector3(2.7, -0.2, -2.8)
};

export class CharacterBillboards {
  private records = new Map<string, BillboardRecord>();

  constructor(
    private readonly scene: THREE.Scene,
    private readonly loader: THREE.TextureLoader,
    private readonly content: GameContent
  ) {}

  update(visibleCharacters: VisibleCharacter[]) {
    const visibleIds = new Set(visibleCharacters.map((character) => character.characterId));

    for (const [characterId, record] of this.records) {
      if (!visibleIds.has(characterId)) {
        this.scene.remove(record.sprite);
        record.material.map?.dispose();
        record.material.dispose();
        this.records.delete(characterId);
      }
    }

    for (const visibleCharacter of visibleCharacters) {
      const character = this.content.characters.find((item) => item.id === visibleCharacter.characterId);
      if (!character) {
        continue;
      }

      let record = this.records.get(character.id);
      if (!record) {
        const material = new THREE.SpriteMaterial({ transparent: true, depthWrite: false });
        const sprite = new THREE.Sprite(material);
        sprite.scale.set(1.45, 2.35, 1);
        this.scene.add(sprite);
        record = { sprite, material };
        this.records.set(character.id, record);
      }

      const path = resolveCharacterExpressionPath(character, visibleCharacter.expression);
      this.loader.load(
        path,
        (texture) => {
          texture.colorSpace = THREE.SRGBColorSpace;
          record.material.map?.dispose();
          record.material.map = texture;
          record.material.needsUpdate = true;
        },
        undefined,
        () => undefined
      );

      const position = positionVectors[visibleCharacter.position] ?? positionVectors.front;
      record.sprite.position.copy(position);
      record.material.opacity = visibleCharacter.position === "front" ? 1 : 0.88;
    }
  }

  dispose() {
    for (const record of this.records.values()) {
      this.scene.remove(record.sprite);
      record.material.map?.dispose();
      record.material.dispose();
    }
    this.records.clear();
  }
}
