<meshStandardMaterial
    map={roadTexture}
    roughness={0.8}
    metalness={0.1}
/>
            </mesh >

    {/* Buildings */ }
    < instancedMesh ref = { meshRef } args = { [null, null, BUILDING_COUNT]} castShadow receiveShadow >
                <boxGeometry args={[1, 1, 1]} />
                <meshStandardMaterial
                    map={buildingTexture}
                    roughness={0.2}
                    metalness={0.5}
                />
            </instancedMesh >

    {/* Clouds */ }
    < Cloud opacity = { 0.5} speed = { 0.4} width = { 500} depth = { 100} segments = { 20} position = { [0, 200, 0]} />
        <Cloud opacity={0.5} speed={0.4} width={500} depth={100} segments={20} position={[200, 250, -200]} />
        </group >
    );
}
