/**
 * Camera Controls Module
 * 
 * Provides orbital camera controls for interactive navigation around 3D visualizations.
 * Uses spherical coordinates to manage camera position relative to a target point.
 */

import * as THREE from "three";

export class CameraControls {
  constructor(camera, domElement) {
    this.camera = camera;
    this.domElement = domElement;

    // Target point that camera orbits around
    this.target = new THREE.Vector3(0, -1.3, 0);

    // Spherical coordinates for camera position
    this.spherical = new THREE.Spherical();
    this.spherical.setFromVector3(
      this.camera.position.clone().sub(this.target)
    );

    // Control parameters
    this.enableRotate = true;
    this.enableZoom = true;
    this.rotateSpeed = 0.005;
    this.zoomSpeed = 0.1;
    this.minDistance = 5;
    this.maxDistance = 100;
    this.minPolarAngle = 0;
    this.maxPolarAngle = Math.PI;

    // Input tracking
    this.isPointerDown = false;
    this.previousPointerPosition = new THREE.Vector2();
    this.pointerDelta = new THREE.Vector2();

    // Reduced motion support
    this.prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    this.initEventListeners();
  }

  initEventListeners() {
    // Pointer events for rotation
    this.domElement.addEventListener("pointerdown", (e) =>
      this.onPointerDown(e)
    );
    this.domElement.addEventListener("pointermove", (e) =>
      this.onPointerMove(e)
    );
    this.domElement.addEventListener("pointerup", () => this.onPointerUp());
    this.domElement.addEventListener("pointerleave", () => this.onPointerUp());

    // Wheel event for zoom
    this.domElement.addEventListener("wheel", (e) => this.onMouseWheel(e), {
      passive: false,
    });

    // Handle reduced motion preference
    window.matchMedia("(prefers-reduced-motion: reduce)").addEventListener(
      "change",
      (e) => {
        this.prefersReducedMotion = e.matches;
      }
    );
  }

  onPointerDown(event) {
    if (!this.enableRotate || this.prefersReducedMotion) return;
    this.isPointerDown = true;
    this.previousPointerPosition.set(event.clientX, event.clientY);
  }

  onPointerMove(event) {
    if (!this.isPointerDown || !this.enableRotate || this.prefersReducedMotion)
      return;

    this.pointerDelta.x = event.clientX - this.previousPointerPosition.x;
    this.pointerDelta.y = event.clientY - this.previousPointerPosition.y;

    this.previousPointerPosition.set(event.clientX, event.clientY);

    // Update spherical coordinates based on pointer movement
    this.spherical.theta -= this.pointerDelta.x * this.rotateSpeed;
    this.spherical.phi -= this.pointerDelta.y * this.rotateSpeed;

    // Clamp polar angle
    this.spherical.phi = Math.max(
      this.minPolarAngle,
      Math.min(this.maxPolarAngle, this.spherical.phi)
    );

    this.updateCameraPosition();
  }

  onPointerUp() {
    this.isPointerDown = false;
  }

  onMouseWheel(event) {
    if (!this.enableZoom || this.prefersReducedMotion) return;
    event.preventDefault();

    const direction = event.deltaY > 0 ? 1 : -1;
    this.spherical.radius += direction * this.zoomSpeed * this.spherical.radius;

    // Clamp distance
    this.spherical.radius = Math.max(
      this.minDistance,
      Math.min(this.maxDistance, this.spherical.radius)
    );

    this.updateCameraPosition();
  }

  updateCameraPosition() {
    // Convert spherical coordinates to Cartesian position relative to target
    const position = new THREE.Vector3();
    position.setFromSpherical(this.spherical);
    position.add(this.target);

    this.camera.position.copy(position);
    this.camera.lookAt(this.target);
  }

  /**
   * Set the orbit target point
   * @param {THREE.Vector3} point
   */
  setTarget(point) {
    this.target.copy(point);
    this.updateCameraPosition();
  }

  /**
   * Get the current orbit target
   * @returns {THREE.Vector3}
   */
  getTarget() {
    return this.target.clone();
  }

  /**
   * Reset camera to default position and orientation
   */
  reset() {
    this.spherical.radius = 40;
    this.spherical.phi = Math.PI / 3; // ~60 degrees
    this.spherical.theta = Math.PI / 4; // ~45 degrees
    this.target.set(0, -1.3, 0);
    this.updateCameraPosition();
  }

  /**
   * Dispose of event listeners
   */
  dispose() {
    this.domElement.removeEventListener("pointerdown", (e) =>
      this.onPointerDown(e)
    );
    this.domElement.removeEventListener("pointermove", (e) =>
      this.onPointerMove(e)
    );
    this.domElement.removeEventListener("pointerup", () => this.onPointerUp());
    this.domElement.removeEventListener("pointerleave", () =>
      this.onPointerUp()
    );
    this.domElement.removeEventListener("wheel", (e) => this.onMouseWheel(e));
  }
}

export default CameraControls;
