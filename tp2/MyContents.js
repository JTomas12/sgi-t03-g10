import * as THREE from "three";
import { MyAxis } from "./MyAxis.js";
import { MyFileReader } from "./parser/MyFileReader.js";
import { MyNurbsBuilder } from "./MyNurbsBuilder.js";
/**
 *  This class contains the contents of out application
 */
class MyContents {
  /**
       constructs the object
       @param {MyApp} app The application object
    */
  constructor(app) {
    this.app = app;
    this.axis = null;
    this.lods = null;

    this.sceneData = null;

    this.reader = new MyFileReader(this.onSceneLoaded.bind(this));
    this.reader.open("scenes/demo/demo.json");
  }

  /**
   * initializes the contents
   */
  init() {
    // create once
    if (this.axis === null) {
      // create and attach the axis to the scene
      this.axis = new MyAxis(this);
      this.lods = new THREE.LOD();
    }
  }

  /**
   * Called when the scene xml file load is complete
   * @param {MySceneData} data the entire scene data object
   */
  onSceneLoaded(data) {
    console.info(
      "scene data loaded " +
        data +
        ". visit MySceneData javascript class to check contents for each data item."
    );
    this.onAfterSceneLoadedAndBeforeRender(data);
  }

  printYASF(data, indent = "") {
    for (let key in data) {
      if (typeof data[key] === "object" && data[key] !== null) {
        console.log(`${indent}${key}:`);
        this.printYASF(data[key], indent + "\t");
      } else {
        console.log(`${indent}${key}: ${data[key]}`);
      }
    }
  }

  output(obj, indent = 0) {
    console.log(
      "" +
        new Array(indent * 4).join(" ") +
        " - " +
        obj.type +
        " " +
        (obj.id !== undefined ? "'" + obj.id + "'" : "")
    );
  }

  /**
   * Create and store a texture.
   * @param {Object} texData The texture data.
   */
  createTexture(texData, key) {
    const loader = new THREE.TextureLoader();
    let texture;

    if (texData.isVideo) {
      const video = document.createElement("video");
      video.src = texData.filepath;
      video.loop = true;
      video.muted = true;
      video.play().catch((error) => {
        console.error("Video play error:", error);
      });
      texture = new THREE.VideoTexture(video);
    } else {
      texture = loader.load(texData.filepath);
    }

    let i = 0;
    const mipmapsMap = new Map();
    while (i <= 7) {
      const mipmap = texData[`mipmap${i}`];

      if (mipmap) mipmapsMap.set(i, mipmap);
      else break;

      i++;
    }

    this.app.textures[key] = texture;
    this.app.textures[key].mipmaps = mipmapsMap;
  }

  /**
   * Create a material and store it.
   * @param {Object} matData The material data.
   */
  createMaterial(matData, key) {
    console.log("Creating material: ", matData.bumpref);
    const material = new THREE.MeshPhongMaterial({
      color: new THREE.Color(matData.color.r, matData.color.g, matData.color.b),
      emissive: new THREE.Color(
        matData.emissive.r,
        matData.emissive.g,
        matData.emissive.b
      ),
      specular: new THREE.Color(
        matData.specular.r,
        matData.specular.g,
        matData.specular.b
      ),
      shininess: matData.shininess,
      wireframe: matData.wireframe || false,
      side: matData.twosided ? THREE.DoubleSide : THREE.FrontSide,
      transparent: matData.transparent || false,
      opacity: matData.opacity !== undefined ? matData.opacity : 1,
      map: this.app.textures[matData.textureref] || null,
      bumpMap:
        matData.bumpref == undefined
          ? null
          : this.app.textures[matData.bumpref],
      bumpScale: matData.bumpscale !== undefined ? matData.bumpscale : 1,
      specularMap: this.app.textures[matData.specularref] || null,
      flatShading: matData.shading || false,
    });

    if (matData.textureref && this.app.textures[matData.textureref]) {
      material.map = this.app.textures[matData.textureref];
      const mipmaps = this.app.textures[matData.textureref].mipmaps;
      if (mipmaps.size > 0) {
        material.map.generateMipmaps = false;

        mipmaps.forEach((path, level) => {
          this.loadMipmap(material.map, level, path);
        });
      } else {
        material.map.generateMipmaps = true;
        material.map.minFilter = THREE.LinearMipMapLinearFilter;
        material.map.magFilter = THREE.NearestFilter;
      }
    }

    if (material) {
      this.app.materials[key] = material;
    }
  }

  /**
   * Load a mipmap image and add it to the parent texture.
   * @param {THREE.Texture} parentTexture The parent texture.
   * @param {number} level The mipmap level.
   * @param {string} path The path to the mipmap image.
   */

  loadMipmap(parentTexture, level, path) {
    new THREE.TextureLoader().load(
      path,
      (mipmapTexture) => {
        parentTexture.mipmaps[level] = {
          data: mipmapTexture.image,
          width: mipmapTexture.image.width,
          height: mipmapTexture.image.height,
        };
        parentTexture.needsUpdate = true;
      },
      undefined,
      (err) => {
        console.error(
          `Unable to load the image ${path} as mipmap level ${level}.`,
          err
        );
      }
    );
  }

  /**
   * Create a camera and add it to the application.
   * @param {Object} camData The camera data.
   */
  createCamera(camData, key) {
    let camera;
    if (camData.type === "perspective") {
      camera = new THREE.PerspectiveCamera(
        camData.angle,
        1,
        camData.near,
        camData.far
      );
    } else if (camData.type === "orthogonal") {
      camera = new THREE.OrthographicCamera(
        camData.left,
        camData.right,
        camData.top,
        camData.bottom,
        camData.near,
        camData.far
      );
    }
    if (camera) {
      camera.position.set(
        camData.location.x,
        camData.location.y,
        camData.location.z
      );
      camera.lookAt(
        new THREE.Vector3(camData.target.x, camData.target.y, camData.target.z)
      );
      this.app.cameras[key] = camera;
    }
  }

  /**
   * Create a skybox and add it to the scene.
   * @param {Object} skyboxData The skybox data.
   */
  createSkybox(skyboxData) {
    let group = new THREE.Group();

    const loader = new THREE.TextureLoader();

    let color = new THREE.Color(1, 1, 1);

    let emissive = new THREE.Color(
      skyboxData.emissive.r,
      skyboxData.emissive.g,
      skyboxData.emissive.b
    );

    let front_texture = loader.load(skyboxData.front);

    let front_material = new THREE.MeshStandardMaterial({
      color: color,
      emissive: emissive,
      emissiveIntensity: skyboxData.intensity,
      emissiveMap: front_texture,
      map: front_texture,
    });

    let front_wall = new THREE.Mesh(
      new THREE.PlaneGeometry(skyboxData.size.x, skyboxData.size.y),
      front_material
    );

    front_wall.position.set(
      skyboxData.center.x,
      skyboxData.center.y,
      skyboxData.center.z - skyboxData.size.z / 2
    );

    group.add(front_wall);

    let back_texture = loader.load(skyboxData.back);

    let back_material = new THREE.MeshStandardMaterial({
      color: color,
      emissive: emissive,
      emissiveIntensity: skyboxData.intensity,
      emissiveMap: back_texture,
      map: back_texture,
    });

    let back_wall = new THREE.Mesh(
      new THREE.PlaneGeometry(skyboxData.size.x, skyboxData.size.y),
      back_material
    );

    back_wall.position.set(
      skyboxData.center.x,
      skyboxData.center.y,
      skyboxData.center.z + skyboxData.size.z / 2
    );

    back_wall.rotation.y = Math.PI;

    group.add(back_wall);

    let left_texture = loader.load(skyboxData.left);

    let left_material = new THREE.MeshStandardMaterial({
      color: color,
      emissive: emissive,
      emissiveIntensity: skyboxData.intensity,
      emissiveMap: left_texture,
      map: left_texture,
    });

    let left_wall = new THREE.Mesh(
      new THREE.PlaneGeometry(skyboxData.size.z, skyboxData.size.y),
      left_material
    );

    left_wall.position.set(
      skyboxData.center.x - skyboxData.size.x / 2,
      skyboxData.center.y,
      skyboxData.center.z
    );

    left_wall.rotation.y = Math.PI / 2;

    group.add(left_wall);

    let right_texture = loader.load(skyboxData.right);

    let right_material = new THREE.MeshStandardMaterial({
      color: color,
      emissive: emissive,
      emissiveIntensity: skyboxData.intensity,
      emissiveMap: right_texture,
      map: right_texture,
    });

    let right_wall = new THREE.Mesh(
      new THREE.PlaneGeometry(skyboxData.size.z, skyboxData.size.y),
      right_material
    );

    right_wall.position.set(
      skyboxData.center.x + skyboxData.size.x / 2,
      skyboxData.center.y,
      skyboxData.center.z
    );

    right_wall.rotation.y = -Math.PI / 2;

    group.add(right_wall);

    let top_texture = loader.load(skyboxData.up);

    let top_material = new THREE.MeshStandardMaterial({
      color: color,
      emissive: emissive,
      emissiveIntensity: skyboxData.intensity,
      emissiveMap: top_texture,
      map: top_texture,
    });

    let top_wall = new THREE.Mesh(
      new THREE.PlaneGeometry(skyboxData.size.x, skyboxData.size.z),
      top_material
    );

    top_wall.position.set(
      skyboxData.center.x,
      skyboxData.center.y + skyboxData.size.y / 2,
      skyboxData.center.z
    );

    top_wall.rotation.x = Math.PI / 2;

    group.add(top_wall);

    let bottom_texture = loader.load(skyboxData.down);

    let bottom_material = new THREE.MeshStandardMaterial({
      color: color,
      emissive: emissive,
      emissiveIntensity: skyboxData.intensity,
      emissiveMap: bottom_texture,
      map: bottom_texture,
    });

    let bottom_wall = new THREE.Mesh(
      new THREE.PlaneGeometry(skyboxData.size.x, skyboxData.size.z),
      bottom_material
    );

    bottom_wall.position.set(
      skyboxData.center.x,
      skyboxData.center.y - skyboxData.size.y / 2,
      skyboxData.center.z
    );

    bottom_wall.rotation.x = -Math.PI / 2;

    group.add(bottom_wall);

    return group;
  }

  /**
   * Initialize the processing of the root node.
   * @param {Object} graph The graph data from the scene.
   */
  processGraph(graph) {
    const rootNode = graph[graph.rootid];
    if (rootNode) {
      this.processNode(rootNode); // Start processing from the root node
    }
  }

  /**
   *
   * @param {Object} node
   */

  processLod(node, lod, graph, root_group, parent_material) {
    const newGroup = new THREE.Group();
    if (!node.lodNodes || !Array.isArray(node.lodNodes)) {
      console.warn("No valid lodNodes found for node:", node);
      return;
    }
    if (node.type == "lod") {
      for (const lodNode of node.lodNodes) {
        const nodeId = lodNode.nodeId;
        const minDist = lodNode.mindist;

        const nodeData = graph[nodeId];
        if (nodeData) {
          this.processNode(nodeData, graph, newGroup, parent_material);
          lod.addLevel(newGroup, minDist);
          newGroup.add(lod);
        } else {
          console.warn("Node not found in graph: " + nodeId);
        }
      }
    }
    root_group.add(newGroup);
    root_group.add(lod);
  }

  /**
   * Recursively processes a graph node and its children.
   * @param {Object} node The node data to process.
   */

  processNode(node, graph, root_group, parent_material) {
    let group = new THREE.Group();
    let material = parent_material;

    if (node.materialref) {
      material = this.app.materials[node.materialref.materialId];
    }
    const lod = new THREE.LOD();

    group.castShadow = true;
    group.receiveShadow = true;

    for (const childId in node.children) {
      const child = node.children[childId];
      if (childId == "nodesList") {
        for (const childId2 in child) {
          const child2 = child[childId2];
          this.processNode(graph[child2], graph, group, material);
        }
      }
      if (childId == "lodsList") {
        for (const childId2 in child) {
          const child2 = child[childId2];
          this.processLod(graph[child2], lod, graph, group, material);
        }
        continue;
      }
      switch (child.type) {
        case "rectangle":
          this.createRectangle(child, lod, group, material);
          break;
        case "triangle":
          this.createTriangle(child, lod, group, material);
          break;
        case "box":
          this.createBox(child, lod, group, material);
          break;
        case "cylinder":
          this.createCylinder(child, lod, group, material);
          break;
        case "sphere":
          this.createSphere(child, lod, group, material);
          break;
        case "nurbs":
          this.createNurbs(child, lod, group, material);
          break;
        case "polygon":
          this.createPolygon(child, lod, group, material);
          break;
        case "pointlight":
          this.createPointLight(child, group);
          break;
        case "spotlight":
          this.createSpotLight(child, group);
          break;
        case "directionallight":
          this.createDirectionalLight(child, group);
          break;
        default:
          console.warn("Unknown node type: " + child.type);
      }
    }

    let transform_default = {
      translate: { x: 0, y: 0, z: 0 },
      rotate: { x: 0, y: 0, z: 0 },
      scale: { x: 1, y: 1, z: 1 },
    };

    if (Array.isArray(node.transforms)) {
      node.transforms.forEach((transform) => {
        if (transform.type === "translate") {
          transform_default.translate.x += transform.amount.x;
          transform_default.translate.y += transform.amount.y;
          transform_default.translate.z += transform.amount.z;
        }
        if (transform.type === "rotate") {
          transform_default.rotate.x += transform.amount.x * (Math.PI / 180);
          transform_default.rotate.y += transform.amount.y * (Math.PI / 180);
          transform_default.rotate.z += transform.amount.z * (Math.PI / 180);
        }
        if (transform.type === "scale") {
          transform_default.scale.x *= transform.amount.x;
          transform_default.scale.y *= transform.amount.y;
          transform_default.scale.z *= transform.amount.z;
        }
      });
    }

    group.position.set(
      transform_default.translate.x,
      transform_default.translate.y,
      transform_default.translate.z
    );
    group.rotation.set(
      transform_default.rotate.x,
      transform_default.rotate.y,
      transform_default.rotate.z
    );
    group.scale.set(
      transform_default.scale.x,
      transform_default.scale.y,
      transform_default.scale.z
    );
    group.add(lod);
    root_group.add(group);
    root_group.add(lod);
  }

  /**
   * Create a rectangle geometry from node data.
   * @param {Object} nodeData The rectangle node data.
   */
  createRectangle(nodeData, lod, group, material) {
    const width = Math.abs(nodeData.xy2.x - nodeData.xy1.x);
    const height = Math.abs(nodeData.xy2.y - nodeData.xy1.y);
    const geometry = new THREE.PlaneGeometry(width, height);
    const mesh = new THREE.Mesh(geometry, material);
    lod.addLevel(mesh, 0);
    group.add(mesh);
  }

  /**
   * Create a triangle geometry from node data.
   * @param {Object} nodeData The triangle node data.
   */
  createTriangle(nodeData, lod, group, material) {
    const geometry = new THREE.BufferGeometry();
    const a = new THREE.Vector3(
      nodeData.xyz1.x,
      nodeData.xyz1.y,
      nodeData.xyz1.z
    );
    const b = new THREE.Vector3(
      nodeData.xyz2.x,
      nodeData.xyz2.y,
      nodeData.xyz2.z
    );
    const c = new THREE.Vector3(
      nodeData.xyz3.x,
      nodeData.xyz3.y,
      nodeData.xyz3.z
    );

    const vertices = new Float32Array([
      nodeData.xyz1.x,
      nodeData.xyz1.y,
      nodeData.xyz1.z,
      nodeData.xyz2.x,
      nodeData.xyz2.y,
      nodeData.xyz2.z,
      nodeData.xyz3.x,
      nodeData.xyz3.y,
      nodeData.xyz3.z,
    ]);
    geometry.setAttribute(
      "position",
      new THREE.BufferAttribute(
        new Float32Array([a.x, a.y, a.z, b.x, b.y, b.z, c.x, c.y, c.z]),
        3
      )
    );
    geometry.computeVertexNormals();

    const mesh = new THREE.Mesh(geometry, material);
    lod.addLevel(mesh, 0);
    group.add(mesh);
  }

  /**
   * Create a box geometry from node data.
   * @param {Object} nodeData The box node data.
   */
  createBox(nodeData, lod, group, material) {
    const width = Math.abs(nodeData.xyz2.x - nodeData.xyz1.x);
    const height = Math.abs(nodeData.xyz2.y - nodeData.xyz1.y);
    const depth = Math.abs(nodeData.xyz2.z - nodeData.xyz1.z);
    const geometry = new THREE.BoxGeometry(width, height, depth);
    const mesh = new THREE.Mesh(geometry, material);
    lod.addLevel(mesh, 0);
    group.add(mesh);
  }

  /**
   * Create a cylinder geometry from node data.
   * @param {Object} nodeData The cylinder node data.
   */
  createCylinder(nodeData, lod, group, material) {
    const geometry = new THREE.CylinderGeometry(
      nodeData.base,
      nodeData.top,
      nodeData.height,
      nodeData.slices,
      nodeData.stacks
    );
    const mesh = new THREE.Mesh(geometry, material);
    lod.addLevel(mesh, 0);
    group.add(mesh);
  }

  /**
   * Create a sphere geometry and add it to the scene.
   * @param {Object} nodeData The sphere node data.
   */
  createSphere(nodeData, lod, group, material) {
    const geometry = new THREE.SphereGeometry(
      nodeData.radius,
      nodeData.slices,
      nodeData.stacks,
      nodeData.thetastart,
      nodeData.thetalength,
      nodeData.phistart,
      nodeData.philength
    );
    const mesh = new THREE.Mesh(geometry, material);
    lod.addLevel(mesh, 0);
    group.add(mesh);
  }

  /**
   * Create a NURBS surface and add it to the scene.
   * @param {Object} nodeData The NURBS node data.
   */
  createNurbs(nodeData, lod, group, material) {
    // Assuming THREE.js NURBS or similar library for NURBS surfaces
    this.nurbsBuilder = new MyNurbsBuilder();
    let controlpoints = [];
    for (var i = 0; i < nodeData.degree_u + 1; i++) {
      let row = [];
      for (var j = 0; j < nodeData.degree_v + 1; j++) {
        row.push([
          nodeData.controlpoints[i * (nodeData.degree_v + 1) + j]["x"],
          nodeData.controlpoints[i * (nodeData.degree_v + 1) + j]["y"],
          nodeData.controlpoints[i * (nodeData.degree_v + 1) + j]["z"],
          1,
        ]);
      }
      controlpoints.push(row);
    }
    const nurbsSurface = this.nurbsBuilder.build(
      controlpoints,
      nodeData.degree_u, // degree U
      nodeData.degree_v, // degree V
      nodeData.parts_u, // samples U
      nodeData.parts_v // samples V
    );
    const mesh = new THREE.Mesh(nurbsSurface, material);
    lod.addLevel(mesh, 0);
    group.add(mesh);
  }

  /**
   * Create a polygon geometry and add it to the scene.
   * @param {Object} nodeData The polygon node data.
   */
  createPolygon(nodeData, lod, group, material) {
    const geometry = new THREE.BufferGeometry();
    const vertices = [];
    const indices = [];
    const normals = [];
    const colors = [];
    const uvs = [];

    for (let slice = 0; slice <= nodeData.slices; slice++) {
      const theta = (2 * Math.PI * slice) / nodeData.slices;
      for (let stack = 0; stack <= nodeData.stacks; stack++) {
        const r = (nodeData.radius * stack) / nodeData.stacks;
        const factor = Math.pow(10, 2);
        const x = Math.round(r * Math.cos(theta) * factor) / factor;
        const y = Math.round(r * Math.sin(theta) * factor) / factor;
        const z = 0;

        vertices.push(x, y, z);
        normals.push(0, 0, 1);
        const interpolatedColor = new THREE.Color().lerpColors(
          nodeData.color_c,
          nodeData.color_p,
          stack / nodeData.totalStacks
        );
        colors.push([
          interpolatedColor.r,
          interpolatedColor.g,
          interpolatedColor.b,
        ]);

        const u = slice / nodeData.slices;
        const v = stack / nodeData.stacks;
        uvs.push(u, v);
      }
    }

    for (let slice = 0; slice < nodeData.slices; slice++) {
      for (let stack = 0; stack < nodeData.stacks; stack++) {
        indices.push(
          slice * (nodeData.stacks + 1) + stack,
          slice * (nodeData.stacks + 1) + stack + 1,
          (slice + 1) * (nodeData.stacks + 1) + stack
        );
        indices.push(
          slice * (nodeData.stacks + 1) + stack + 1,
          (slice + 1) * (nodeData.stacks + 1) + stack + 1,
          (slice + 1) * (nodeData.stacks + 1) + stack
        );
      }
    }

    geometry.setIndex(indices);
    geometry.setAttribute(
      "position",
      new THREE.Float32BufferAttribute(vertices, 3)
    );
    geometry.setAttribute(
      "normal",
      new THREE.Float32BufferAttribute(normals, 3)
    );
    geometry.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));
    geometry.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
    geometry.computeVertexNormals();

    const mesh = new THREE.Mesh(geometry, material);
    lod.addLevel(mesh, 0);
    group.add(mesh);
  }

  /**
   * Create a point light and add it to the scene.
   * @param {Object} lightData The point light data.
   */
  createPointLight(lightData, group) {
    const color = new THREE.Color(
      lightData.color.r,
      lightData.color.g,
      lightData.color.b
    );
    const light = new THREE.PointLight(
      color,
      lightData.intensity,
      lightData.distance,
      lightData.decay
    );
    light.position.set(
      lightData.position.x,
      lightData.position.y,
      lightData.position.z
    );
    light.enabled = lightData.enabled ?? true;
    light.castShadow = lightData.castshadow ?? false;
    light.shadow.camera.far = lightData.shadowfar ?? 500;
    light.shadow.mapSize.width = lightData.shadowmapsize ?? 512;
    light.shadow.mapSize.height = lightData.shadowmapsize ?? 512;
    group.add(light);
  }

  /**
   * Create a spotlight and add it to the scene.
   * @param {Object} lightData The spotlight data.
   */
  createSpotLight(lightData, group) {
    const color = new THREE.Color(
      lightData.color.r,
      lightData.color.g,
      lightData.color.b
    );
    const light = new THREE.SpotLight(
      color,
      lightData.intensity,
      lightData.distance,
      lightData.angle,
      lightData.penumbra,
      lightData.decay
    );
    light.position.set(
      lightData.position.x,
      lightData.position.y,
      lightData.position.z
    );
    light.target.position.set(
      lightData.target.x,
      lightData.target.y,
      lightData.target.z
    );
    light.enabled = lightData.enabled ?? true;
    light.castShadow = lightData.castshadow ?? false;
    light.shadow.camera.far = lightData.shadowfar ?? 500;
    light.shadow.mapSize.width = lightData.shadowmapsize ?? 512;
    light.shadow.mapSize.height = lightData.shadowmapsize ?? 512;
    group.add(light);
    group.add(light.target); // add the target to the scene
  }

  /**
   * Create a directional light and add it to the scene.
   * @param {Object} lightData The directional light data.
   */
  createDirectionalLight(lightData, group) {
    const color = new THREE.Color(
      lightData.color.r,
      lightData.color.g,
      lightData.color.b
    );
    const light = new THREE.DirectionalLight(color, lightData.intensity);
    light.position.set(
      lightData.position.x,
      lightData.position.y,
      lightData.position.z
    );
    light.enabled = lightData.enabled ?? true;
    light.castShadow = lightData.castshadow ?? false;
    light.shadow.camera.far = lightData.shadowfar ?? 500;
    light.shadow.camera.left = lightData.shadowleft ?? -5;
    light.shadow.camera.right = lightData.shadowright ?? 5;
    light.shadow.camera.bottom = lightData.shadowbottom ?? -5;
    light.shadow.camera.top = lightData.shadowtop ?? 5;
    light.shadow.mapSize.width = lightData.shadowmapsize ?? 512;
    light.shadow.mapSize.height = lightData.shadowmapsize ?? 512;
    group.add(light);
  }

  onAfterSceneLoadedAndBeforeRender(data) {
    // refer to descriptors in class MySceneData.js
    // to see the data structure for each item

    this.printYASF(data);

    this.app.scene.background = new THREE.Color(
      data.yasf.globals.background.r,
      data.yasf.globals.background.g,
      data.yasf.globals.background.b
    );

    const ambientLight = new THREE.AmbientLight(
      new THREE.Color(
        data.yasf.globals.ambient.r,
        data.yasf.globals.ambient.g,
        data.yasf.globals.ambient.b
      ),
      data.yasf.globals.ambient.intensity
    );
    this.app.scene.add(ambientLight);

    console.log("textures:");
    for (var key in data.yasf.textures) {
      let texture = data.yasf.textures[key];
      this.output(texture, 1);
      this.createTexture(texture, key);
    }

    for (var key in data.yasf.materials) {
      let material = data.yasf.materials[key];
      this.createMaterial(material, key);
    }

    console.log("cameras:");
    let initial_camera = null;
    for (var key in data.yasf.cameras) {
      if (key == "initial") {
        initial_camera = data.yasf.cameras[key];
        continue;
      }
      let camera = data.yasf.cameras[key];
      this.createCamera(camera, key);
    }

    if (initial_camera) this.app.setActiveCamera(initial_camera);

    this.app.gui.addCameras(); // Call the method to refresh cameras in the GUI

    this.app.scene.fog = new THREE.Fog(
      new THREE.Color(
        data.yasf.globals.fog.color.r,
        data.yasf.globals.fog.color.g,
        data.yasf.globals.fog.color.b
      ),
      data.yasf.globals.fog.near,
      data.yasf.globals.fog.far
    );

    let skybox = data.yasf.globals.skybox;

    if (skybox) {
      let skyboxGroup = new THREE.Group();

      skyboxGroup = this.createSkybox(skybox);

      this.app.scene.add(skyboxGroup);
    }

    console.log("Scene children:", this.app.scene.children);

    let group = new THREE.Group();

    group.castShadow = true;
    group.receiveShadow = true;

    let node = data.yasf.graph["scene"];

    this.processNode(node, data.yasf.graph, group);

    this.app.scene.add(group);
  }

  /**
   * Update method for the contents.
   * @method
   */
  update() {
    // Nothing to update
  }
}

export { MyContents };
