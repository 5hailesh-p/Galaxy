import { useEffect, useRef } from "react";

import * as THREE from "three/webgpu";

import {
  color,
  cos,
  float,
  mix,
  range,
  sin,
  time,
  uniform,
  uv,
  vec3,
  vec4,
  TWO_PI,
} from "three/tsl";

import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";

export default function App() {
  const mountRef = useRef();

  useEffect(() => {
    let camera, scene, renderer, controls;

    const init = async () => {
      // CAMERA

      camera = new THREE.PerspectiveCamera(
        50,
        window.innerWidth / window.innerHeight,
        0.1,
        100
      );

      camera.position.set(4, 2, 5);
      // camera.position.set(0, 1, 6);

      // SCENE

      scene = new THREE.Scene();
      // scene.background = new THREE.Color(0x201919);
      scene.background = null;
      // MATERIAL

      const material = new THREE.SpriteNodeMaterial({
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      });

      const size = uniform(0.08);

      material.scaleNode = range(0, 1).mul(size);

      const radiusRatio = range(0, 1);

      const radius = radiusRatio.pow(1.5).mul(5).toVar();

      const branches = 3;
      const speed = 0.20;

      const branchAngle = range(0, branches)
        .floor()
        .mul(TWO_PI.div(branches));


      const angle = branchAngle.add(
        time.mul(speed).mul(radiusRatio.oneMinus())
      );
      // const angle = branchAngle.add(
      //   time.mul(radiusRatio.oneMinus())
      // );

      const position = vec3(
        cos(angle),
        0,
        sin(angle)
      ).mul(radius);

      const randomOffset = range(
        vec3(-1),
        vec3(1)
      )
        .pow3()
        .mul(radiusRatio)
        .add(0.2);

      material.positionNode = position.add(randomOffset);

      // const colorInside = uniform(color("#ffa575"));
      // const colorOutside = uniform(color("#311599"));

      const colorInside = uniform(color("#7ad7ff"));
      const colorOutside = uniform(color("#0011ff"));

      const colorFinal = mix(
        colorInside,
        colorOutside,
        radiusRatio.oneMinus().pow(2).oneMinus()
      );

      const alpha = float(0.1)
        .div(uv().sub(0.5).length())
        .sub(0.2);

      material.colorNode = vec4(colorFinal, alpha);

      // MESH

      const mesh = new THREE.InstancedMesh(
        new THREE.PlaneGeometry(1, 1),
        material,
        20000
      );

      scene.add(mesh);

      // RENDERER

      // renderer = new THREE.WebGPURenderer({
      //   antialias: true,
      // });
      renderer = new THREE.WebGPURenderer({
        antialias: true,
        alpha: true,
      });

      await renderer.init();

      renderer.setClearColor(0x000000, 0);

      renderer.setPixelRatio(window.devicePixelRatio);

      renderer.setSize(
        window.innerWidth,
        window.innerHeight
      );

      mountRef.current.appendChild(renderer.domElement);

      // CONTROLS

      controls = new OrbitControls(
        camera,
        renderer.domElement
      );

      controls.enableDamping = true;

      // RESIZE

      window.addEventListener("resize", onResize);

      animate();
    };

    const onResize = () => {
      camera.aspect =
        window.innerWidth / window.innerHeight;

      camera.updateProjectionMatrix();

      renderer.setSize(
        window.innerWidth,
        window.innerHeight
      );
    };

    const animate = () => {
      controls.update();

      renderer.render(scene, camera);

      requestAnimationFrame(animate);
    };

    init();

    return () => {
      window.removeEventListener("resize", onResize);

      renderer?.dispose();
    };
  }, []);

  return (
    <div
      ref={mountRef}
      style={{
        width: "100vw",
        height: "100vh",
        overflow: "hidden",
      }}
    />
  );
}