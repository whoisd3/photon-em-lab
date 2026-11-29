/**
 * Scene Manager Module
 * 
 * Provides a shared Three.js scene, camera, renderer, and lighting setup for all
 * PHOTON v2.0 laboratories. Manages scene transitions, resource cleanup, and
 * WebGL state.
 */

import * as THREE from "three";

export class SceneManager {
  constructor(containerElement) {
    this.container = containerElement;
    this.width = containerElement.clientWidth || window.innerWidth;
    this.height = containerElement.clientHeight || window.innerHeight;
    this.pixelRatio = window.devicePixelRatio;

    // Initialize Three.js components
    this.initScene();
    this.initCamera();
    this.initRenderer();
    this.initLighting();
    this.initEventListeners();

    // Track active objects for cleanup
    this.sceneObjects = new Map();
  }

  initScene() {
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x050810); // Dark research lab background
    this.scene.fog = new THREE.Fog(0x050810, 100, 500);
  }

  initCamera() {
    this.camera = new THREE.PerspectiveCamera(
      60, // FOV
      this.width / this.height, // Aspect ratio
      0.1, // Near plane
      1000 // Far plane
    );
    this.camera.position.set(0, 15, 25);
    this.camera.lookAt(0, 0, 0);
  }

  initRenderer() {
    this.renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: "high-performance",
    });
    this.renderer.setSize(this.width, this.height, false);
    this.renderer.setPixelRatio(this.pixelRatio);
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFShadowShadowMap;
    this.container.appendChild(this.renderer.domElement);
    this.resizeObserver = typeof ResizeObserver !== "undefined"
      ? new ResizeObserver(() => this.resizeToContainer())
      : null;
    if (this.resizeObserver) this.resizeObserver.observe(this.container);
  }

  initLighting() {
    // Ambient light for overall illumination
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.4);
    this.scene.add(ambientLight);

    // Directional light from above
    const directionalLight = new THREE.DirectionalLight(0xffffff, 0.8);
    directionalLight.position.set(10, 20, 10);
    directionalLight.castShadow = true;
    directionalLight.shadow.mapSize.width = 2048;
    directionalLight.shadow.mapSize.height = 2048;
    directionalLight.shadow.camera.left = -50;
    directionalLight.shadow.camera.right = 50;
    directionalLight.shadow.camera.top = 50;
    directionalLight.shadow.camera.bottom = -50;
    this.scene.add(directionalLight);

    // Point light for accent
    const pointLight = new THREE.PointLight(0x49baff, 0.3, 100);
    pointLight.position.set(15, 10, 15);
    this.scene.add(pointLight);
  }

  initEventListeners() {
    window.addEventListener("resize", () => this.onWindowResize());
  }

  onWindowResize() {
    this.resizeToContainer();
  }

  resizeToContainer() {
    const width = this.container.clientWidth;
    const height = this.container.clientHeight;
    if (!width || !height) return;
    this.width = width;
    this.height = height;
    this.camera.aspect = this.width / this.height;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(this.width, this.height, false);
  }

  /**
   * Register an object for lifecycle management
   * @param {string} key - Unique identifier for the object
   * @param {THREE.Object3D} object - Three.js object to manage
   */
  registerObject(key, object) {
    if (this.sceneObjects.has(key)) {
      console.warn(`Object with key "${key}" already registered. Replacing.`);
      this.unregisterObject(key);
    }
    this.sceneObjects.set(key, object);
    this.scene.add(object);
  }

  /**
   * Unregister and remove an object from the scene
   * @param {string} key - Identifier of the object to remove
   */
  unregisterObject(key) {
    const object = this.sceneObjects.get(key);
    if (object) {
      this.scene.remove(object);
      this.sceneObjects.delete(key);

      object.traverse((child) => {
        if (child.geometry) child.geometry.dispose();
        const materials = Array.isArray(child.material) ? child.material : [child.material];
        materials.forEach((material) => {
          if (!material) return;
          if (material.map) material.map.dispose();
          material.dispose();
        });
      });
    }
  }

  /**
   * Clear all registered objects from the scene
   */
  clearAllObjects() {
    this.sceneObjects.forEach((_, key) => {
      this.unregisterObject(key);
    });
  }

  /**
   * Get a registered object
   * @param {string} key - Identifier of the object
   * @returns {THREE.Object3D|undefined}
   */
  getObject(key) {
    return this.sceneObjects.get(key);
  }

  /**
   * Render the scene
   */
  render() {
    this.renderer.render(this.scene, this.camera);
  }

  /**
   * Dispose of all resources
   */
  dispose() {
    this.clearAllObjects();
    if (this.resizeObserver) this.resizeObserver.disconnect();
    this.renderer.dispose();
    if (this.renderer.domElement.parentNode) {
      this.renderer.domElement.parentNode.removeChild(this.renderer.domElement);
    }
  }
}

export default SceneManager;
