import assert from "node:assert/strict";
import test from "node:test";
import { ParticleIntegrator } from "../src/physics/particle-integrator.js";

class Vector3 {
  constructor(x = 0, y = 0, z = 0) {
    this.x = x;
    this.y = y;
    this.z = z;
  }

  clone() {
    return new Vector3(this.x, this.y, this.z);
  }

  add(vector) {
    this.x += vector.x;
    this.y += vector.y;
    this.z += vector.z;
    return this;
  }

  multiplyScalar(scalar) {
    this.x *= scalar;
    this.y *= scalar;
    this.z *= scalar;
    return this;
  }

  cross(vector) {
    const { x, y, z } = this;
    this.x = y * vector.z - z * vector.y;
    this.y = z * vector.x - x * vector.z;
    this.z = x * vector.y - y * vector.x;
    return this;
  }

  lengthSq() {
    return this.x * this.x + this.y * this.y + this.z * this.z;
  }

  length() {
    return Math.sqrt(this.lengthSq());
  }
}

test("Boris rotation uses the full time step and reverses with charge sign", () => {
  const expectedAngle = 2 * Math.atan(0.5);

  for (const charge of [-1, 1]) {
    const integrator = new ParticleIntegrator(charge, 1);
    const particle = {
      position: new Vector3(),
      velocity: new Vector3(1, 0, 0),
    };

    integrator.stepBoris(
      particle,
      new Vector3(),
      new Vector3(0, 0, 1),
      1
    );

    assert.ok(Math.abs(particle.velocity.x - Math.cos(expectedAngle)) < 1e-12);
    assert.ok(
      Math.abs(particle.velocity.y + charge * Math.sin(expectedAngle)) < 1e-12
    );
  }
});

test("Boris integration conserves speed in a magnetic-only field", () => {
  const integrator = new ParticleIntegrator(1, 1);
  const particle = {
    position: new Vector3(),
    velocity: new Vector3(0.6, 0.8, 0),
  };
  const initialSpeed = particle.velocity.length();

  for (let step = 0; step < 1000; step++) {
    integrator.stepBoris(
      particle,
      new Vector3(),
      new Vector3(0, 0, 0.8),
      0.1
    );
  }

  assert.ok(Math.abs(particle.velocity.length() - initialSpeed) < 1e-12);
});

test("Boris integration applies a uniform electric-field impulse symmetrically", () => {
  const integrator = new ParticleIntegrator(2, 4);
  const particle = {
    position: new Vector3(),
    velocity: new Vector3(),
  };

  integrator.stepBoris(
    particle,
    new Vector3(1, 0, 0),
    new Vector3(),
    0.2
  );

  assert.ok(Math.abs(particle.velocity.x - 0.1) < 1e-12);
  assert.ok(Math.abs(particle.position.x - 0.02) < 1e-12);
});
