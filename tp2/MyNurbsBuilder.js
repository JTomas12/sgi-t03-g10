import * as THREE from "three";
import { NURBSSurface } from "three/addons/curves/NURBSSurface.js";
import { ParametricGeometry } from "three/addons/geometries/ParametricGeometry.js";

/**
 * @class
 * @classdesc A utility class for building NURBS surfaces
 */
class MyNurbsBuilder {
  /**
   * Constructs the NURBS builder
   */
  constructor() {}

  /**
   * Builds a NURBS surface geometry
   * @param {Array} controlPoints - 2D array of control points [U][V] where each point is [x,y,z,w]
   * @param {number} degree1 - Degree in U direction
   * @param {number} degree2 - Degree in V direction
   * @param {number} samples1 - Number of samples in U direction
   * @param {number} samples2 - Number of samples in V direction
   * @returns {THREE.ParametricGeometry} The generated geometry
   */
  build(controlPoints, degree1, degree2, samples1, samples2) {
    // Create knot vectors
    const knots1 = [];
    const knots2 = [];

    // Build knots1 = [0, 0, 0, 1, 1, 1] for degree1 = 2
    // or [0, 0, 0, 0, 1, 1, 1, 1] for degree1 = 3, etc.
    for (let i = 0; i <= degree1; i++) {
      knots1.push(0);
    }
    for (let i = 0; i <= degree1; i++) {
      knots1.push(1);
    }

    // Build knots2 similarly for degree2
    for (let i = 0; i <= degree2; i++) {
      knots2.push(0);
    }
    for (let i = 0; i <= degree2; i++) {
      knots2.push(1);
    }

    // Convert control points to Vector4 format
    let stackedPoints = [];
    for (let i = 0; i < controlPoints.length; i++) {
      let row = controlPoints[i];
      let newRow = [];
      for (let j = 0; j < row.length; j++) {
        let item = row[j];
        newRow.push(
          new THREE.Vector4(
            item[0], // x
            item[1], // y
            item[2], // z
            item[3] // weight
          )
        );
      }
      stackedPoints[i] = newRow;
    }

    // Create NURBS surface
    const nurbsSurface = new NURBSSurface(
      degree1,
      degree2,
      knots1,
      knots2,
      stackedPoints
    );

    // Create parametric geometry from the NURBS surface
    const geometry = new ParametricGeometry(
      getSurfacePoint,
      samples1,
      samples2
    );

    return geometry;

    // Helper function to get points on the surface
    function getSurfacePoint(u, v, target) {
      return nurbsSurface.getPoint(u, v, target);
    }
  }

  /**
   * Validates control points array structure
   * @param {Array} controlPoints - 2D array of control points
   * @returns {boolean} True if valid, false otherwise
   */
  validateControlPoints(controlPoints) {
    if (!Array.isArray(controlPoints) || controlPoints.length === 0) {
      return false;
    }

    const rowLength = controlPoints[0].length;
    if (!rowLength) return false;

    for (let i = 0; i < controlPoints.length; i++) {
      if (
        !Array.isArray(controlPoints[i]) ||
        controlPoints[i].length !== rowLength
      ) {
        return false;
      }
      for (let j = 0; j < controlPoints[i].length; j++) {
        if (
          !Array.isArray(controlPoints[i][j]) ||
          controlPoints[i][j].length !== 4
        ) {
          return false;
        }
      }
    }
    return true;
  }

  /**
   * Creates uniform knot vector
   * @param {number} degree - Degree of the NURBS curve
   * @returns {Array} Knot vector
   */
  createUniformKnotVector(degree) {
    const knots = [];
    for (let i = 0; i <= degree; i++) {
      knots.push(0);
    }
    for (let i = 0; i <= degree; i++) {
      knots.push(1);
    }
    return knots;
  }
}

export { MyNurbsBuilder };
