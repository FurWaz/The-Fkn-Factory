<template>
    <div class="flex grow bg-primary-500 select-none">
        <NuxtLink class="absolute top-2 left-2 px-4 py-2 md:px-6 md:py-3 btn-style pointer-events-auto z-50" to="/menu">
            <p class="btn-text">Back</p>
        </NuxtLink>
        <div class="absolute bottom-2 left-2 right-2 h-fit flex justify-start md:justify-center z-50">
            <div class="flex space-x-4 h-fit w-fit items-end">
                <InventoryItem v-for="item in inventory" :item="item" :selected="selectedItem" @click="() => onItemSelected(item)" />
            </div>
        </div>
        <div class="absolute bottom-2 right-2 w-fit h-fit space-x-4 flex z-50 items-end">
            <button v-show="!isReset" class="btn-style px-1 pt-1 h-fit" @click="resetLevel()">
                <UIcon name="i-heroicons-stop" size="3em" class="text-neutral-700" />
            </button>
            <div>
                <button v-show="isPlaying" class="btn-style px-1 pt-1 h-fit" @click="onPause">
                    <UIcon name="i-heroicons-pause" size="3em" class="text-neutral-700" />
                </button>
                <button v-show="!isPlaying" class="btn-style px-1 pt-1 h-fit" @click="onPlay">
                    <UIcon name="i-heroicons-play" size="3em" class="text-neutral-700" />
                </button>
            </div>
        </div>
        <div class="absolute w-fit h-fit bottom-2 left-2 space-x-4 flex z-50 items-end">
            <button class="btn-style px-1 pt-1 h-fit" @click="reloadLevel()">
                <UIcon name="i-heroicons-arrow-path" size="3em" class="text-neutral-700" />
            </button>
        </div>
        <div v-if="isLevelComplete" class="show-up absolute w-full h-full flex items-center justify-center">
            <div class="card-style p-8 space-y-6">
                <h1 class="btn-text text-center"> Level Complete! </h1>
                <span class="flex w-full h-1.5 rounded-full bg-neutral-600" />
                <div class="flex justify-between w-full h-fit space-x-4 md:space-x-6">
                    <button class="btn-style px-4 py-2 md:px-6 md:py-3" @click="onRetryClicked()">
                        <p class="btn-text">Retry</p>
                    </button>
                    <button class="btn-style px-4 py-2 md:px-6 md:py-3" @click="onMenuClicked()">
                        <p class="btn-text">Menu</p>
                    </button>
                    <button v-if="hasNextLevel" class="btn-style px-4 py-2 md:px-6 md:py-3" @click="onNextClicked()">
                        <p class="btn-text">Next</p>
                    </button>
                </div>
            </div>
        </div>
        <Scene :scene="levelScene" />
    </div>
</template>

<script lang="ts" setup>
import * as THREE from 'three';
import { FBlockCornerLeft, FBlockCornerRight, FBlockType, type FBlock } from '~/composables/FBlock';

const route = useRoute();
const router = useRouter();
const levelScene = new FScene();

const levelId = ref(0);
const hasNextLevel = computed(() => !!LEVELS.find(l => l.id === levelId.value + 1));

const isLevelComplete = ref(false);

const inventory = ref([
    FBlockStraight,
    FBlockCornerLeft,
    FBlockCornerRight
]);
const selectedItem = ref<any>(null);

function createSelectionGrid() {
    const texture = new THREE.TextureLoader().load('/sprites/selection.png');
    texture.magFilter = THREE.NearestFilter;
    texture.minFilter = THREE.NearestFilter;

    const material = new THREE.MeshBasicMaterial({
        color: 0x000000,
        alphaMap: texture,
        transparent: true,
        depthWrite: false,
    });

    const selection = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), material);
    selection.layers.disable(1);
    return selection;
}

let selectionGrid = createSelectionGrid();
const selectionPosition = new THREE.Vector3();

function spawnLevel(levelId: number) {
    const levelObject = LEVELS.find(l => l.id === levelId);
    if (!levelObject) {
        alert(`Error : level with id ${levelId} not found`);
        router.back();
        return;
    }

    levelScene.destroy();
    levelObject.build(levelScene);
    Time.Reset();
}

function init(levelId: number) {
    Physics.Current.reset();
    spawnLevel(levelId);
    loop();
    fixedLoop();

    // Attach "level_complete" event listener
    levelScene.on('level_complete', () => {
        isLevelComplete.value = true;
        isPlaying.value = false;
    });
    
    isPlaying.value = false;
    isReset.value = true;

    const audio = document.getElementById('audio') as HTMLAudioElement|null;
    window.addEventListener('click', ev => {
        if (audio && audio.paused) audio.play();
    });

    selectionGrid.visible = true;
    ThreeScene.Current?.threescene.add(selectionGrid);
    ThreeScene.Current?.canvas.addEventListener('mousemove', ev => onMouseMoved(ev.x, ev.y));

    const downMousePos = new THREE.Vector2();
    let downTimeout: NodeJS.Timeout|null = null;
    const onMouseDown = (x: number, y: number) => {
        downMousePos.set(x, y);
        downTimeout = setTimeout(() => { onLongClick(); downTimeout = null; }, 500);
    };
    const onMouseUp = (x: number, y: number, button: number) => {
        if (downTimeout) {
            clearTimeout(downTimeout);
            downTimeout = null;
        } else return;

        const upMousePos = new THREE.Vector2(x, y);
        if (downMousePos.distanceTo(upMousePos) > 6) {
            console
            return;
        }
        switch (button) {
            case 0: onLeftClick(); break;
            case 1: onMiddleClick(); break;
            case 2: onRightClick(); break;
            default: break;
        }
    };
    const onMouseMove = () => {
        if (downTimeout) {
            clearTimeout(downTimeout);
            downTimeout = null;
        }
    }

    const isMobile = window.innerWidth <= 1200;
    const mobileTouchPos = new THREE.Vector2();
    if (isMobile) {
        ThreeScene.Current?.canvas.addEventListener('touchstart', ev => {
            if (!ev.touches[0]) return;
            mobileTouchPos.set(ev.touches[0].clientX, ev.touches[0].clientY);
            setTimeout(() => { onMouseDown(mobileTouchPos.x, mobileTouchPos.y); }, 10);
        });
        ThreeScene.Current?.canvas.addEventListener('touchend', ev => {
            setTimeout(() => { onMouseUp(mobileTouchPos.x, mobileTouchPos.y, 0); }, 10);
        });
        ThreeScene.Current?.canvas.addEventListener('touchmove', ev => onMouseMove());
    } else {
        ThreeScene.Current?.canvas.addEventListener('mousedown', ev => {
            onMouseDown(ev.x, ev.y);
        });
        ThreeScene.Current?.canvas.addEventListener('mouseup', ev => {
            onMouseUp(ev.x, ev.y, ev.button);
        });
        ThreeScene.Current?.canvas.addEventListener('mousemove', ev => onMouseMove());
    }
}

function onMouseMoved(x: number, y: number) {
    if (!ThreeScene.Current) return;

    const pointer = new THREE.Vector2();
    pointer.x = (x / window.innerWidth) * 2 - 1;
    pointer.y = - (y / window.innerHeight) * 2 + 1;

    const raycaster = new THREE.Raycaster();
    raycaster.layers.set(1);
    raycaster.setFromCamera( pointer, ThreeScene.Current.camera);
    const intersects = raycaster.intersectObjects(ThreeScene.Current.threescene.children, true)
        .filter(intersect => intersect.object !== selectionGrid);

    if (intersects.length > 0 && intersects[0]) {
        selectionPosition.set(Math.round(intersects[0].point.x), Math.round(intersects[0].point.y), 0.0);
        selectionGrid.position.set(selectionPosition.x, selectionPosition.y, 0.01);
    }
}

function onRightClick() {
    if (isPlaying.value) return;

    const block = levelScene.findBlockAt(new Vec3().copy(selectionPosition));
    if (!block) return;
    
    if (block.type === FBlockType.GENERATOR || block.type === FBlockType.TRUCK) return;

    levelScene.removeBlocks(block.id);
}

function onLongClick() {
    onRightClick(); // like a right click, but useful for mobile
}

function onLeftClick() {
    if (isPlaying.value) return;

    if (!selectedItem || !selectedItem.value) {
        console.error('trying to create but selectedItem is invalid', selectedItem.value);
        return;
    }

    if (levelScene.findBlockAt(new Vec3().copy(selectionPosition))) {
        onMiddleClick(); // rotate if already block
        return;
    }

    const block: FBlock = new selectedItem.value();
    block.position.copy(selectionPosition);
    levelScene.addBlocks(block);
}

function onItemSelected(item: any) {
    if (selectedItem.value === item) selectedItem.value = null;
    else selectedItem.value = item;
}

function onMiddleClick() {
    if (isPlaying.value) return;

    const block = levelScene.findBlockAt(new Vec3().copy(selectionPosition));
    if (!block) return;
    
    if (block.type === FBlockType.GENERATOR || block.type === FBlockType.TRUCK) return;

    block.orientation = (block.orientation + Math.PI / 2) % (Math.PI * 2);
}

function onPlay() {
    isPlaying.value = true;
    isReset.value = false;
    selectionGrid.visible = false;
}

function onPause() {
    isPlaying.value = false;
    selectionGrid.visible = true;
}

function reloadLevel() {
    spawnLevel(levelId.value);
    isPlaying.value = false;
    isReset.value = true;
    selectionGrid.visible = true;
}

function resetLevel() {
    isPlaying.value = false;
    isReset.value = true;
    selectionGrid.visible = true;
    levelScene.reset();
}

function onRetryClicked() {
    isLevelComplete.value = false;
    reloadLevel();
}

function onMenuClicked() {
    router.push('/menu');
}

function onNextClicked() {
    const nextLevelId = levelId.value + 1;
    if (!LEVELS.find(l => l.id === nextLevelId)) {
        alert('No more levels available');
        return;
    }
    levelId.value = nextLevelId;
    onRetryClicked();
    router.replace({ query: { ...route.query, id: String(nextLevelId) } });
}


const isPlaying = ref(false);
const isReset = ref(true);

let isLoopActive = false;
let animationFrameId: number | null = null;
let lastTime = performance.now();
function loop() {
    if (!isLoopActive) return;

    const currentTime = performance.now();
    const deltaTime = (currentTime - lastTime) / 1000;
    lastTime = currentTime;

    Time.Tick();
    if (isPlaying.value) {
        levelScene.update();
    }
    
    animationFrameId = requestAnimationFrame(loop);
}
function fixedLoop() {
    const interval = setInterval(() => {
        if (!isLoopActive) {
            clearInterval(interval);
            return;
        }
        if (isPlaying.value) {
            levelScene.fixedUpdate();
        }
    }, 1000 / 60); // 60 FPS
}

onMounted(() => {
    levelId.value = parseInt(route.query.id as string);
    isLoopActive = true;
    init(levelId.value);
});
onBeforeUnmount(() => {
    isLoopActive = false;
    if (animationFrameId !== null) cancelAnimationFrame(animationFrameId);
    ThreeScene.Current?.canvas.removeEventListener('mousemove', ev => onMouseMoved(ev.x, ev.y));
    ThreeScene.Current?.onDelete();
});

</script>

<style>
@import "tailwindcss";

@keyframes show-up {
    0% { opacity: 0; transform: translateY(20px); }
    100% { opacity: 1; transform: translateY(0); }
}
.show-up { animation: show-up 0.3s ease-out forwards; }

</style>
