export const LEVELS = [
    {
        id: 1,
        name: 'Tutorial',
        build(scene: FScene) {
            scene.addBlocks(
                new FBlockGenerator(new Vec3(0, -2, 0), Orientation.PY),
                new FBlockTruck(new Vec3(-2, 1, 0), Orientation.NX, 2),
            );
        }
    },
    {
        id: 2,
        name: 'Duality',
        build(scene: FScene) {
            scene.addBlocks(
                new FBlockGenerator(new Vec3(0, -4, 0), Orientation.PY, Colors.BLUE),
                new FBlockTruck(new Vec3(-2, -1, 0), Orientation.NX, 4, Colors.BLUE),
                new FBlockGenerator(new Vec3(0, 4, 0), Orientation.NY, Colors.RED),
                new FBlockTruck(new Vec3(-2, 1, 0), Orientation.NX, 4, Colors.RED),
            );
        }
    },
    {
        id: 3,
        name: 'Aroud the corner',
        build(scene: FScene) {
            scene.addBlocks(
                new FBlockGenerator(new Vec3(2, -4, 0), Orientation.PY, Colors.BLUE),
                new FBlockTruck(new Vec3(-2, -1, 0), Orientation.NX, 3, Colors.BLUE),
                new FBlockGenerator(new Vec3(0, -3, 0), Orientation.PY, Colors.RED),
                new FBlockTruck(new Vec3(-2, 1, 0), Orientation.NX, 5, Colors.RED),
            );
        }
    }
];