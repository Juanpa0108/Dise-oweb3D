import { useGLTF } from '@react-three/drei'

export default function MapleTree(props) {
  const { scene } = useGLTF('/maple_tree.glb')
  return <primitive object={scene.clone()} castShadow receiveShadow {...props} />
}

useGLTF.preload('/maple_tree.glb')
