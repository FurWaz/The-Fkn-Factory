import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/Addons.js";

export function createModel(type: FBlockType|string): Promise<THREE.Group> {
    const path = makeUrl("/models/" + type.toLowerCase() + ".glb");
    const loader = new GLTFLoader();
    return new Promise((resolve, reject) => {
        loader.load(path, (gltf) => {
            gltf.scene.traverse((child) => {
                if (child instanceof THREE.Mesh) {
                    child.material = new THREE.MeshBasicMaterial({
                        color: (child.material as any).color? (child.material as any).color : undefined,
                        map: (child.material as any).map? (child.material as any).map : undefined,
                        transparent: (child.material as any).transparent? (child.material as any).transparent : undefined,
                    });
                }
            });
            resolve(gltf.scene);
        }, undefined, (error) => {
            console.error(`Error loading model from ${path}:`, error);
            reject(error);
        });
    });
}