import React, { useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Line, OrbitControls } from '@react-three/drei';

function AgentNode({ position, color, scale = 1 }) {
  const ref = useRef();
  useFrame((state) => {
    if (ref.current) ref.current.rotation.y = state.clock.elapsedTime * 0.22;
  });
  return <group position={position} ref={ref} scale={scale}>
    <mesh><icosahedronGeometry args={[0.38, 1]} /><meshStandardMaterial color={color} wireframe /></mesh>
    <mesh scale={0.27}><sphereGeometry args={[0.5, 20, 20]} /><meshBasicMaterial color={color} /></mesh>
  </group>;
}

export default function AgentSystem({ activeCount }) {
  const positions = [[0, 0, 0], [-2.1, 1.15, 0], [2.25, 1.25, -0.3], [-1.8, -1.4, 0.2], [2, -1.25, 0.1], [0.2, 2.15, -0.4]];
  return <Canvas camera={{ position: [0, 0, 7], fov: 42 }} dpr={[1, 1.5]}>
    <ambientLight intensity={1.7} />
    <directionalLight position={[2, 5, 4]} intensity={2.5} />
    {positions.map((position, index) => <React.Fragment key={index}>
      <AgentNode position={position} color={index === 0 || index <= activeCount ? '#B4FF39' : '#687062'} scale={index === 0 ? 1.45 : 1} />
      {index > 0 && <Line points={[[0, 0, 0], position]} color={index <= activeCount ? '#131512' : '#B7BBB1'} lineWidth={0.7} transparent opacity={index <= activeCount ? 0.55 : 0.18} />}
    </React.Fragment>)}
    <OrbitControls enableZoom={false} enablePan={false} autoRotate autoRotateSpeed={0.45} />
  </Canvas>;
}
