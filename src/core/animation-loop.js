/**
 * Animation Loop Module
 * 
 * Provides a centralized animation loop that coordinates all visual updates,
 * physics calculations, and rendering across PHOTON v2.0.
 */

export class AnimationLoop {
  constructor(sceneManager) {
    this.sceneManager = sceneManager;
    this.isRunning = true;
    this.isPaused = false;
    this.startTime = Date.now();
    this.pauseTime = 0;
    this.totalPausedTime = 0;

    // Track animation frame ID
    this.animationFrameId = null;

    // Callback registry for different update phases
    this.updateCallbacks = [];
    this.renderCallbacks = [];

    // Global time tracking
    this.elapsedTime = 0;
    this.deltaTime = 0;
    this.lastFrameTime = Date.now();
  }

  /**
   * Register a callback to be called during the update phase
   * @param {string} key - Unique identifier for this callback
   * @param {Function} callback - Called with (elapsedTime, deltaTime, isPaused)
   */
  registerUpdateCallback(key, callback) {
    this.updateCallbacks.push({ key, callback });
  }

  /**
   * Unregister an update callback
   * @param {string} key - Identifier of the callback to remove
   */
  unregisterUpdateCallback(key) {
    this.updateCallbacks = this.updateCallbacks.filter((c) => c.key !== key);
  }

  /**
   * Register a callback to be called during the render phase
   * @param {string} key - Unique identifier for this callback
   * @param {Function} callback - Called with (elapsedTime, deltaTime)
   */
  registerRenderCallback(key, callback) {
    this.renderCallbacks.push({ key, callback });
  }

  /**
   * Unregister a render callback
   * @param {string} key - Identifier of the callback to remove
   */
  unregisterRenderCallback(key) {
    this.renderCallbacks = this.renderCallbacks.filter((c) => c.key !== key);
  }

  /**
   * Clear all callbacks (useful when switching laboratories)
   */
  clearAllCallbacks() {
    this.updateCallbacks = [];
    this.renderCallbacks = [];
  }

  /**
   * Pause the animation
   */
  pause() {
    if (!this.isPaused) {
      this.isPaused = true;
      this.pauseTime = Date.now();
    }
  }

  /**
   * Resume the animation
   */
  resume() {
    if (this.isPaused) {
      this.isPaused = false;
      this.totalPausedTime += Date.now() - this.pauseTime;
    }
  }

  /**
   * Toggle pause state
   */
  togglePause() {
    if (this.isPaused) {
      this.resume();
    } else {
      this.pause();
    }
  }

  /**
   * Reset the animation timer
   */
  reset() {
    this.startTime = Date.now();
    this.pauseTime = 0;
    this.totalPausedTime = 0;
    this.elapsedTime = 0;
    this.isPaused = false;
  }

  /**
   * Stop the animation loop
   */
  stop() {
    this.isRunning = false;
    if (this.animationFrameId) {
      cancelAnimationFrame(this.animationFrameId);
    }
  }

  /**
   * Start the animation loop
   */
  start() {
    this.isRunning = true;
    this.lastFrameTime = Date.now();
    this.loop();
  }

  /**
   * Main animation loop
   */
  loop = () => {
    if (!this.isRunning) return;

    // Calculate elapsed time
    const now = Date.now();
    this.deltaTime = (now - this.lastFrameTime) / 1000; // Convert to seconds
    this.lastFrameTime = now;

    // Update elapsed time (account for pauses)
    if (!this.isPaused) {
      this.elapsedTime = (now - this.startTime - this.totalPausedTime) / 1000;
    }

    // Execute update callbacks
    for (const { callback } of this.updateCallbacks) {
      try {
        callback(this.elapsedTime, this.deltaTime, this.isPaused);
      } catch (error) {
        console.error("Error in update callback:", error);
      }
    }

    // Execute render callbacks
    for (const { callback } of this.renderCallbacks) {
      try {
        callback(this.elapsedTime, this.deltaTime);
      } catch (error) {
        console.error("Error in render callback:", error);
      }
    }

    // Render the scene
    this.sceneManager.render();

    // Schedule next frame
    this.animationFrameId = requestAnimationFrame(this.loop);
  };

  /**
   * Get the current elapsed time (in seconds)
   * @returns {number}
   */
  getElapsedTime() {
    return this.elapsedTime;
  }

  /**
   * Check if animation is paused
   * @returns {boolean}
   */
  getPaused() {
    return this.isPaused;
  }
}

export default AnimationLoop;
