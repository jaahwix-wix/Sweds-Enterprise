import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { Model3DConfig, InterpretedPlanData, CladdingMaterial } from '../types';
import { Layers, Sun, Eye, Maximize2, Compass, Sliders, Sparkles, Box, Grid } from 'lucide-react';

interface ThreeViewportProps {
  config: Model3DConfig;
  planData: InterpretedPlanData;
  onConfigChange: (updater: (prev: Model3DConfig) => Model3DConfig) => void;
  onCaptureSnapshot?: (dataUrl: string) => void;
}

export const ThreeViewport: React.FC<ThreeViewportProps> = ({
  config,
  planData,
  onConfigChange,
  onCaptureSnapshot,
}) => {
  const mountRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const buildingGroupRef = useRef<THREE.Group | null>(null);
  const lightsGroupRef = useRef<THREE.Group | null>(null);

  // Mouse Orbit controls state
  const isDraggingRef = useRef(false);
  const previousMousePositionRef = useRef({ x: 0, y: 0 });
  const cameraAngleRef = useRef({ alpha: Math.PI / 4, beta: Math.PI / 6, radius: 45 });

  // Material textures / colors based on cladding material
  const getMaterialPalette = (material: CladdingMaterial) => {
    switch (material) {
      case 'board_formed_concrete':
        return {
          wallColor: 0xc4c7cb,
          roughness: 0.8,
          metalness: 0.1,
          accentColor: 0x2d3748,
          glassColor: 0x93c5fd,
          slabColor: 0xd1d5db,
        };
      case 'dark_zinc_panels':
        return {
          wallColor: 0x27272a,
          roughness: 0.4,
          metalness: 0.7,
          accentColor: 0xd4d4d8,
          glassColor: 0x38bdf8,
          slabColor: 0x18181b,
        };
      case 'cedar_timber_louvers':
        return {
          wallColor: 0xd97706,
          roughness: 0.7,
          metalness: 0.05,
          accentColor: 0x78350f,
          glassColor: 0xa5f3fc,
          slabColor: 0xfef3c7,
        };
      case 'white_stucco':
        return {
          wallColor: 0xf8fafc,
          roughness: 0.5,
          metalness: 0.05,
          accentColor: 0x3b82f6,
          glassColor: 0x60a5fa,
          slabColor: 0xe2e8f0,
        };
      case 'travertine_stone':
        return {
          wallColor: 0xe5e5e5,
          roughness: 0.6,
          metalness: 0.15,
          accentColor: 0x92400e,
          glassColor: 0xbfdbfe,
          slabColor: 0xd4d4d8,
        };
      default:
        return {
          wallColor: 0xc4c7cb,
          roughness: 0.8,
          metalness: 0.1,
          accentColor: 0x2d3748,
          glassColor: 0x93c5fd,
          slabColor: 0xd1d5db,
        };
    }
  };

  // Re-build building 3D geometry
  const buildBuildingGeometry = (scene: THREE.Scene) => {
    if (buildingGroupRef.current) {
      scene.remove(buildingGroupRef.current);
    }

    const buildingGroup = new THREE.Group();
    buildingGroupRef.current = buildingGroup;

    const palette = getMaterialPalette(config.claddingMaterial);

    // Convert plan dimensions (ft) to 3D units (meters)
    // Scale factor: 1 meter = 3.28 ft
    const widthM = planData.dimensions.totalWidthFt / 3.28;
    const lengthM = planData.dimensions.totalLengthFt / 3.28;
    const storyHeight = config.storyHeightMeters;
    const storyCount = Math.min(5, Math.max(1, config.storyCount));

    // Atrium void dimensions
    const courtyardWidthM = planData.courtyard.enabled ? planData.courtyard.widthFt / 3.28 : 0;
    const courtyardLengthM = planData.courtyard.enabled ? planData.courtyard.lengthFt / 3.28 : 0;

    // Common materials
    const wallMat = new THREE.MeshStandardMaterial({
      color: palette.wallColor,
      roughness: palette.roughness,
      metalness: palette.metalness,
      wireframe: config.showWireframe,
      side: THREE.DoubleSide,
    });

    const slabMat = new THREE.MeshStandardMaterial({
      color: palette.slabColor,
      roughness: 0.5,
      metalness: 0.2,
      wireframe: config.showWireframe,
    });

    const glassMat = new THREE.MeshPhysicalMaterial({
      color: palette.glassColor,
      transparent: true,
      opacity: config.glassOpacity,
      roughness: 0.1,
      metalness: 0.9,
      transmission: 0.6,
      ior: 1.5,
      wireframe: config.showWireframe,
    });

    const accentMat = new THREE.MeshStandardMaterial({
      color: palette.accentColor,
      roughness: 0.3,
      metalness: 0.8,
      wireframe: config.showWireframe,
    });

    const glowMat = new THREE.MeshBasicMaterial({
      color: 0xfef08a,
      transparent: true,
      opacity: config.daylightHour < 7 || config.daylightHour > 18 ? 0.85 : 0.2,
    });

    // Outer Ground Foundation Slab
    const groundSlabGeo = new THREE.BoxGeometry(widthM + 2, 0.4, lengthM + 2);
    const groundSlab = new THREE.Mesh(groundSlabGeo, slabMat);
    groundSlab.position.set(0, -0.2, 0);
    groundSlab.receiveShadow = true;
    buildingGroup.add(groundSlab);

    // Build each story (1 to storyCount)
    for (let i = 0; i < storyCount; i++) {
      const storyGroup = new THREE.Group();
      const explodedOffsetY = i * config.explodedDistance * 4.5;
      const storyY = i * storyHeight + explodedOffsetY;

      storyGroup.position.set(0, storyY, 0);

      // Story Floor Slab
      const slabThick = 0.35;
      const floorSlabGeo = new THREE.BoxGeometry(widthM, slabThick, lengthM);
      const floorSlab = new THREE.Mesh(floorSlabGeo, slabMat);
      floorSlab.position.set(0, slabThick / 2, 0);
      floorSlab.castShadow = true;
      floorSlab.receiveShadow = true;
      storyGroup.add(floorSlab);

      // Section cutaway logic
      const wallHeight = storyHeight - slabThick;
      const wallCenterY = slabThick + wallHeight / 2;

      // Outer Facade Perimeter Walls & Glass Bays
      const frontZ = lengthM / 2;
      const backZ = -lengthM / 2;
      const leftX = -widthM / 2;
      const rightX = widthM / 2;

      // Front Glass & Cladding Facade
      const windowRatio = planData.windowToWallRatioPct / 100;
      const glassWidth = widthM * windowRatio;
      const solidWidth = (widthM * (1 - windowRatio)) / 2;

      // Front Left Solid Wall
      if (solidWidth > 0.5) {
        const solidGeo = new THREE.BoxGeometry(solidWidth, wallHeight, 0.3);
        const solidL = new THREE.Mesh(solidGeo, wallMat);
        solidL.position.set(leftX + solidWidth / 2, wallCenterY, frontZ);
        solidL.castShadow = true;
        storyGroup.add(solidL);

        const solidR = new THREE.Mesh(solidGeo, wallMat);
        solidR.position.set(rightX - solidWidth / 2, wallCenterY, frontZ);
        solidR.castShadow = true;
        storyGroup.add(solidR);
      }

      // Front Glass Curtain Wall
      const glassGeo = new THREE.BoxGeometry(glassWidth, wallHeight, 0.1);
      const glassWallFront = new THREE.Mesh(glassGeo, glassMat);
      glassWallFront.position.set(0, wallCenterY, frontZ);
      storyGroup.add(glassWallFront);

      // Interior warm light core
      const lightCoreGeo = new THREE.BoxGeometry(glassWidth * 0.9, wallHeight * 0.9, 0.1);
      const lightCore = new THREE.Mesh(lightCoreGeo, glowMat);
      lightCore.position.set(0, wallCenterY, frontZ - 0.2);
      storyGroup.add(lightCore);

      // Back Facade Wall
      const backWallGeo = new THREE.BoxGeometry(widthM, wallHeight, 0.3);
      const backWall = new THREE.Mesh(backWallGeo, wallMat);
      backWall.position.set(0, wallCenterY, backZ);
      backWall.castShadow = true;
      storyGroup.add(backWall);

      // Left & Right Side Walls with Punched Glass
      const sideWallGeoL = new THREE.BoxGeometry(0.3, wallHeight, lengthM);
      const leftWall = new THREE.Mesh(sideWallGeoL, wallMat);
      leftWall.position.set(leftX, wallCenterY, 0);
      leftWall.castShadow = true;
      storyGroup.add(leftWall);

      const sideWallGeoR = new THREE.BoxGeometry(0.3, wallHeight, lengthM);
      const rightWall = new THREE.Mesh(sideWallGeoR, wallMat);
      rightWall.position.set(rightX, wallCenterY, 0);
      rightWall.castShadow = true;
      storyGroup.add(rightWall);

      // Structural Columns at Corners
      const colGeo = new THREE.BoxGeometry(0.5, wallHeight, 0.5);
      const col1 = new THREE.Mesh(colGeo, accentMat);
      col1.position.set(leftX + 0.25, wallCenterY, frontZ - 0.25);
      storyGroup.add(col1);

      const col2 = new THREE.Mesh(colGeo, accentMat);
      col2.position.set(rightX - 0.25, wallCenterY, frontZ - 0.25);
      storyGroup.add(col2);

      // Balconies on Upper Stories (i > 0)
      if (i > 0 && planData.balconyStyle !== 'none') {
        const balconyDepth = 1.8;
        const balconyWidth = widthM * 0.7;
        const balconySlabGeo = new THREE.BoxGeometry(balconyWidth, 0.2, balconyDepth);
        const balconySlab = new THREE.Mesh(balconySlabGeo, slabMat);
        balconySlab.position.set(0, slabThick + 0.1, frontZ + balconyDepth / 2);
        storyGroup.add(balconySlab);

        // Glass Railings
        const railHeight = 1.1;
        const railGeoF = new THREE.BoxGeometry(balconyWidth, railHeight, 0.05);
        const railF = new THREE.Mesh(railGeoF, glassMat);
        railF.position.set(0, slabThick + 0.2 + railHeight / 2, frontZ + balconyDepth);
        storyGroup.add(railF);
      }

      // Central Courtyard / Atrium Lightwell Void cutout framing
      if (planData.courtyard.enabled && courtyardWidthM > 0) {
        const courtyardGeo = new THREE.BoxGeometry(courtyardWidthM, wallHeight, courtyardLengthM);
        const courtyardEdges = new THREE.EdgesGeometry(courtyardGeo);
        const courtyardLine = new THREE.LineSegments(
          courtyardEdges,
          new THREE.LineBasicMaterial({ color: 0xf43f5e, linewidth: 2 })
        );
        courtyardLine.position.set(0, wallCenterY, 0);
        storyGroup.add(courtyardLine);
      }

      buildingGroup.add(storyGroup);
    }

    // Roof Assembly
    const roofY = storyCount * storyHeight + (storyCount - 1) * config.explodedDistance * 4.5;
    const roofGroup = new THREE.Group();
    roofGroup.position.set(0, roofY, 0);

    if (config.roofStyle === 'hip_valley') {
      // 6:12 Hip and Valley Roof as depicted in user's blueprint
      const roofHeight = widthM * 0.35; // 6:12 pitch proportion
      const hipGeo = new THREE.ConeGeometry(widthM * 0.65, roofHeight, 4);
      const hipRoof = new THREE.Mesh(hipGeo, wallMat);
      hipRoof.rotation.y = Math.PI / 4;
      hipRoof.position.set(0, roofHeight / 2, 0);
      hipRoof.castShadow = true;
      roofGroup.add(hipRoof);

      // Central drainage atrium void cutout indicator
      const scupperGeo = new THREE.BoxGeometry(courtyardWidthM || 3, 0.6, courtyardLengthM || 3);
      const scupperAtrium = new THREE.Mesh(scupperGeo, accentMat);
      scupperAtrium.position.set(0, 0.3, 0);
      roofGroup.add(scupperAtrium);
    } else if (config.roofStyle === 'flat_parapet') {
      // Modern Flat Parapet Roof Terrace
      const parapetHeight = 1.1;
      const roofSlabGeo = new THREE.BoxGeometry(widthM, 0.3, lengthM);
      const roofSlab = new THREE.Mesh(roofSlabGeo, slabMat);
      roofSlab.position.set(0, 0.15, 0);
      roofGroup.add(roofSlab);

      // Parapet Walls
      const parapetFrontGeo = new THREE.BoxGeometry(widthM, parapetHeight, 0.25);
      const parapetF = new THREE.Mesh(parapetFrontGeo, wallMat);
      parapetF.position.set(0, 0.3 + parapetHeight / 2, lengthM / 2);
      roofGroup.add(parapetF);

      const parapetB = new THREE.Mesh(parapetFrontGeo, wallMat);
      parapetB.position.set(0, 0.3 + parapetHeight / 2, -lengthM / 2);
      roofGroup.add(parapetB);
    } else {
      // Butterfly / Sloped Monopitch
      const monoGeo = new THREE.BoxGeometry(widthM, 0.3, lengthM);
      const monoRoof = new THREE.Mesh(monoGeo, wallMat);
      monoRoof.rotation.x = -0.15;
      monoRoof.position.set(0, 1.2, 0);
      roofGroup.add(monoRoof);
    }

    buildingGroup.add(roofGroup);

    // Render 3D Site Access Road (LEFT), Sussex Beach & Atlantic Ocean (FRONT 50M)
    if (config.showAccessRoad || config.showSurroundings) {
      const siteGroup = new THREE.Group();

      // Grass Site Plot Pad
      const plotWidthM = 40;
      const plotLengthM = 35;
      const plotGeo = new THREE.BoxGeometry(plotWidthM, 0.05, plotLengthM);
      const plotMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.9 });
      const plotMesh = new THREE.Mesh(plotGeo, plotMat);
      plotMesh.position.set(0, -0.05, 0);
      plotMesh.receiveShadow = true;
      siteGroup.add(plotMesh);

      // --- 1. LEFT ACCESS ROAD (WEST BOUNDARY, running along Z axis) ---
      const roadWidthM = 7.3; // 24 feet
      const roadLengthM = 60;
      const roadX = -widthM / 2 - 8; // Left side of property
      const roadGeo = new THREE.BoxGeometry(roadWidthM, 0.06, roadLengthM);
      const roadMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.6 });
      const roadMesh = new THREE.Mesh(roadGeo, roadMat);
      roadMesh.position.set(roadX, -0.03, 0);
      roadMesh.receiveShadow = true;
      siteGroup.add(roadMesh);

      // Yellow Center Lane Divider Line on Left Road
      const laneLineGeo = new THREE.BoxGeometry(0.2, 0.07, roadLengthM * 0.9);
      const laneLineMat = new THREE.MeshBasicMaterial({ color: 0xfacc15 });
      const laneLine = new THREE.Mesh(laneLineGeo, laneLineMat);
      laneLine.position.set(roadX, -0.02, 0);
      siteGroup.add(laneLine);

      // Concrete Sidewalk on Left Road (between road and building)
      const sidewalkGeo = new THREE.BoxGeometry(1.8, 0.1, roadLengthM);
      const sidewalkMat = new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.8 });
      const sidewalk = new THREE.Mesh(sidewalkGeo, sidewalkMat);
      sidewalk.position.set(roadX + roadWidthM / 2 + 0.9, -0.01, 0);
      sidewalk.receiveShadow = true;
      siteGroup.add(sidewalk);

      // Driveway Entrance Apron Connecting Left Road (-X) to Building Entrance
      const drivewayWidthZ = 7.0; // 23 feet wide
      const drivewayLengthX = 8.0;
      const drivewayGeo = new THREE.BoxGeometry(drivewayLengthX, 0.06, drivewayWidthZ);
      const drivewayMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.7 });
      const drivewayMesh = new THREE.Mesh(drivewayGeo, drivewayMat);
      drivewayMesh.position.set(-widthM / 2 - drivewayLengthX / 2, -0.03, 0);
      drivewayMesh.receiveShadow = true;
      siteGroup.add(drivewayMesh);

      // --- 2. FRONT 50M SUSSEX BEACH & ATLANTIC OCEAN (FRONT +Z DIRECTION) ---
      const beachFrontZ = lengthM / 2 + 6; // Starts 6m in front of building

      // Sussex Beach Golden Sand Shore
      const sandWidthM = 80;
      const sandLengthM = 20;
      const sandGeo = new THREE.BoxGeometry(sandWidthM, 0.08, sandLengthM);
      const sandMat = new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.95 }); // Golden beach sand
      const sandMesh = new THREE.Mesh(sandGeo, sandMat);
      sandMesh.position.set(0, -0.02, beachFrontZ + sandLengthM / 2);
      sandMesh.receiveShadow = true;
      siteGroup.add(sandMesh);

      // Atlantic Ocean Water Surface
      const oceanWidthM = 120;
      const oceanLengthM = 60;
      const oceanZ = beachFrontZ + sandLengthM + oceanLengthM / 2;
      const oceanGeo = new THREE.BoxGeometry(oceanWidthM, 0.1, oceanLengthM);
      const oceanMat = new THREE.MeshStandardMaterial({
        color: 0x0284c7,
        roughness: 0.1,
        metalness: 0.7,
        transparent: true,
        opacity: 0.88,
      });
      const oceanMesh = new THREE.Mesh(oceanGeo, oceanMat);
      oceanMesh.position.set(0, -0.05, oceanZ);
      siteGroup.add(oceanMesh);

      // Shoreline Foam Line
      const foamGeo = new THREE.BoxGeometry(oceanWidthM, 0.12, 1.5);
      const foamMat = new THREE.MeshBasicMaterial({ color: 0xf8fafc, transparent: true, opacity: 0.8 });
      const foamMesh = new THREE.Mesh(foamGeo, foamMat);
      foamMesh.position.set(0, -0.04, beachFrontZ + sandLengthM);
      siteGroup.add(foamMesh);

      // --- 3. 50M DISTANCE SCALE LINE & OVERLAY ANNOTATION ---
      const distLineMat = new THREE.LineBasicMaterial({ color: 0x38bdf8, linewidth: 3 });
      const distPts = [
        new THREE.Vector3(0, 0.5, lengthM / 2),
        new THREE.Vector3(0, 0.5, beachFrontZ + sandLengthM),
      ];
      const distGeo = new THREE.BufferGeometry().setFromPoints(distPts);
      const distLine = new THREE.Line(distGeo, distLineMat);
      siteGroup.add(distLine);

      // --- 4. TROPICAL PALM TREES (SUSSEX BEACH & LEFT ROAD SHOULDER) ---
      const palmPositions = [
        [-14, beachFrontZ + 4],
        [14, beachFrontZ + 4],
        [-25, beachFrontZ + 12],
        [25, beachFrontZ + 12],
        [roadX - 5, -15],
        [roadX - 5, 15],
      ];
      palmPositions.forEach(([px, pz]) => {
        // Curved Palm Trunk
        const trunkGeo = new THREE.CylinderGeometry(0.25, 0.4, 4.5, 8);
        const trunkMat = new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.9 });
        const trunk = new THREE.Mesh(trunkGeo, trunkMat);
        trunk.position.set(px, 2.25, pz);
        trunk.rotation.z = (Math.random() - 0.5) * 0.2;

        // Tropical Palm Fronds Crown
        const crownGroup = new THREE.Group();
        crownGroup.position.set(px, 4.5, pz);

        for (let i = 0; i < 6; i++) {
          const angle = (i * Math.PI) / 3;
          const frondGeo = new THREE.ConeGeometry(0.8, 3.2, 4);
          const frondMat = new THREE.MeshStandardMaterial({ color: 0x16a34a, roughness: 0.7 });
          const frond = new THREE.Mesh(frondGeo, frondMat);
          frond.rotation.x = Math.PI / 2.5;
          frond.rotation.y = angle;
          frond.position.set(Math.cos(angle) * 0.8, -0.2, Math.sin(angle) * 0.8);
          crownGroup.add(frond);
        }
        siteGroup.add(trunk);
        siteGroup.add(crownGroup);
      });

      // Perimeter Plot Wireframe Boundary Lines
      const boundaryGeo = new THREE.BoxGeometry(plotWidthM, 0.2, plotLengthM);
      const boundaryEdges = new THREE.EdgesGeometry(boundaryGeo);
      const boundaryLines = new THREE.LineSegments(
        boundaryEdges,
        new THREE.LineBasicMaterial({ color: 0x6366f1, linewidth: 2 })
      );
      boundaryLines.position.set(0, 0, 0);
      siteGroup.add(boundaryLines);

      buildingGroup.add(siteGroup);
    }

    // Render 3D Dimension Annotation Overlays if enabled
    if (config.showDimensions) {
      const dimLineMat = new THREE.LineBasicMaterial({ color: 0x38bdf8, linewidth: 3 });

      // Width Dimension (51')
      const widthPts = [
        new THREE.Vector3(-widthM / 2, 0.5, lengthM / 2 + 2),
        new THREE.Vector3(widthM / 2, 0.5, lengthM / 2 + 2),
      ];
      const widthGeo = new THREE.BufferGeometry().setFromPoints(widthPts);
      const widthLine = new THREE.Line(widthGeo, dimLineMat);
      buildingGroup.add(widthLine);

      // Length Dimension (63')
      const lengthPts = [
        new THREE.Vector3(-widthM / 2 - 2, 0.5, -lengthM / 2),
        new THREE.Vector3(-widthM / 2 - 2, 0.5, lengthM / 2),
      ];
      const lengthGeo = new THREE.BufferGeometry().setFromPoints(lengthPts);
      const lengthLine = new THREE.Line(lengthGeo, dimLineMat);
      buildingGroup.add(lengthLine);
    }

    scene.add(buildingGroup);
  };

  // Setup Solar Day/Night Lighting
  const setupLighting = (scene: THREE.Scene) => {
    if (lightsGroupRef.current) {
      scene.remove(lightsGroupRef.current);
    }

    const lightsGroup = new THREE.Group();
    lightsGroupRef.current = lightsGroup;

    const hour = config.daylightHour; // 0..24
    const isNight = hour < 6 || hour > 19;
    const isSunset = (hour >= 6 && hour <= 8) || (hour >= 17 && hour <= 19);

    // Ambient Light
    let ambientIntensity = 0.6;
    let ambientColor = 0xffffff;

    if (isNight) {
      ambientIntensity = 0.15;
      ambientColor = 0x1e1b4b; // Dark blue night skylight
    } else if (isSunset) {
      ambientIntensity = 0.5;
      ambientColor = 0xfed7aa; // Golden warm sunset
    }

    const ambientLight = new THREE.AmbientLight(ambientColor, ambientIntensity);
    lightsGroup.add(ambientLight);

    // Sun Directional Light calculating orbital trajectory
    const sunAngle = ((hour - 6) / 12) * Math.PI; // 6 AM = 0, 12 PM = PI/2, 6 PM = PI
    const sunDist = 50;
    const sunX = Math.cos(sunAngle) * sunDist;
    const sunY = Math.max(2, Math.sin(sunAngle) * sunDist);
    const sunZ = 20;

    let sunColor = 0xfff7ed;
    let sunIntensity = 1.2;

    if (isSunset) {
      sunColor = 0xf97316;
      sunIntensity = 0.9;
    } else if (isNight) {
      sunColor = 0x38bdf8;
      sunIntensity = 0.2;
    }

    const sunLight = new THREE.DirectionalLight(sunColor, sunIntensity);
    sunLight.position.set(sunX, sunY, sunZ);
    sunLight.castShadow = true;
    sunLight.shadow.mapSize.width = 2048;
    sunLight.shadow.mapSize.height = 2048;
    sunLight.shadow.camera.near = 0.5;
    sunLight.shadow.camera.far = 150;
    const shadowSize = 30;
    sunLight.shadow.camera.left = -shadowSize;
    sunLight.shadow.camera.right = shadowSize;
    sunLight.shadow.camera.top = shadowSize;
    sunLight.shadow.camera.bottom = -shadowSize;
    lightsGroup.add(sunLight);

    // Night Accent Architectural Spotlights
    if (isNight || config.accentLighting) {
      const spotLight1 = new THREE.SpotLight(0xfde047, 3, 25, Math.PI / 6, 0.5);
      spotLight1.position.set(0, 0.5, planData.dimensions.totalLengthFt / 3.28 / 2 + 3);
      spotLight1.target.position.set(0, (config.storyCount * config.storyHeightMeters) / 2, 0);
      lightsGroup.add(spotLight1);
      lightsGroup.add(spotLight1.target);
    }

    scene.add(lightsGroup);
  };

  // Initialize Three.js Viewport
  useEffect(() => {
    if (!mountRef.current) return;

    const width = mountRef.current.clientWidth;
    const height = mountRef.current.clientHeight;

    // Scene
    const scene = new THREE.Scene();
    sceneRef.current = scene;
    scene.background = new THREE.Color(config.daylightHour < 6 || config.daylightHour > 19 ? 0x090d16 : 0xf1f5f9);

    // Camera
    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 1000);
    cameraRef.current = camera;

    // Initial position
    updateCameraPosition();

    // Renderer
    const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
    rendererRef.current = renderer;
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    // Clear mount and append
    mountRef.current.innerHTML = '';
    mountRef.current.appendChild(renderer.domElement);

    // Ground Plane Grid
    const gridHelper = new THREE.GridHelper(100, 50, 0x38bdf8, 0xcbd5e1);
    gridHelper.position.y = -0.01;
    scene.add(gridHelper);

    // Initial Geometry and Lighting
    setupLighting(scene);
    buildBuildingGeometry(scene);

    // Animation Loop
    let animationFrameId: number;
    const animate = () => {
      animationFrameId = requestAnimationFrame(animate);
      if (rendererRef.current && sceneRef.current && cameraRef.current) {
        rendererRef.current.render(sceneRef.current, cameraRef.current);
      }
    };
    animate();

    // Resize Handler
    const handleResize = () => {
      if (!mountRef.current || !rendererRef.current || !cameraRef.current) return;
      const newW = mountRef.current.clientWidth;
      const newH = mountRef.current.clientHeight;
      cameraRef.current.aspect = newW / newH;
      cameraRef.current.updateProjectionMatrix();
      rendererRef.current.setSize(newW, newH);
    };

    window.addEventListener('resize', handleResize);

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener('resize', handleResize);
      if (rendererRef.current && rendererRef.current.domElement) {
        rendererRef.current.domElement.remove();
      }
    };
  }, []);

  // Update geometry & lighting when config/planData changes
  useEffect(() => {
    if (sceneRef.current) {
      setupLighting(sceneRef.current);
      buildBuildingGeometry(sceneRef.current);

      if (sceneRef.current.background instanceof THREE.Color) {
        sceneRef.current.background.set(
          config.daylightHour < 6 || config.daylightHour > 19 ? 0x090d16 : 0xf1f5f9
        );
      }
    }
  }, [config, planData]);

  // Update Camera Orbit position
  const updateCameraPosition = () => {
    if (!cameraRef.current) return;
    const { alpha, beta, radius } = cameraAngleRef.current;
    const x = radius * Math.sin(beta) * Math.sin(alpha);
    const y = radius * Math.cos(beta);
    const z = radius * Math.sin(beta) * Math.cos(alpha);

    const centerY = (config.storyCount * config.storyHeightMeters) / 2;
    cameraRef.current.position.set(x, y + centerY, z);
    cameraRef.current.lookAt(0, centerY, 0);
  };

  // Preset Camera Angles
  const setCameraView = (view: Model3DConfig['cameraView']) => {
    onConfigChange((prev) => ({ ...prev, cameraView: view }));

    switch (view) {
      case 'perspective':
        cameraAngleRef.current = { alpha: Math.PI / 4, beta: Math.PI / 4, radius: 45 };
        break;
      case 'front':
        cameraAngleRef.current = { alpha: 0, beta: Math.PI / 2.2, radius: 40 };
        break;
      case 'side':
        cameraAngleRef.current = { alpha: Math.PI / 2, beta: Math.PI / 2.2, radius: 40 };
        break;
      case 'top':
        cameraAngleRef.current = { alpha: 0, beta: 0.1, radius: 55 };
        break;
      case 'isometric':
        cameraAngleRef.current = { alpha: Math.PI / 6, beta: Math.PI / 3, radius: 50 };
        break;
      case 'courtyard':
        cameraAngleRef.current = { alpha: 0, beta: Math.PI / 3, radius: 25 };
        break;
    }
    updateCameraPosition();
  };

  // Mouse drag handlers for Orbiting 3D Viewport
  const handleMouseDown = (e: React.MouseEvent) => {
    isDraggingRef.current = true;
    previousMousePositionRef.current = { x: e.clientX, y: e.clientY };
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDraggingRef.current) return;

    const deltaX = e.clientX - previousMousePositionRef.current.x;
    const deltaY = e.clientY - previousMousePositionRef.current.y;

    cameraAngleRef.current.alpha -= deltaX * 0.008;
    cameraAngleRef.current.beta = Math.max(
      0.1,
      Math.min(Math.PI / 2 - 0.05, cameraAngleRef.current.beta - deltaY * 0.008)
    );

    previousMousePositionRef.current = { x: e.clientX, y: e.clientY };
    updateCameraPosition();
  };

  const handleMouseUp = () => {
    isDraggingRef.current = false;
  };

  const handleWheel = (e: React.WheelEvent) => {
    e.preventDefault();
    cameraAngleRef.current.radius = Math.max(15, Math.min(90, cameraAngleRef.current.radius + e.deltaY * 0.05));
    updateCameraPosition();
  };

  // Take high resolution viewport snapshot
  const captureSnapshot = () => {
    if (rendererRef.current && onCaptureSnapshot) {
      const dataUrl = rendererRef.current.domElement.toDataURL('image/png');
      onCaptureSnapshot(dataUrl);
    }
  };

  return (
    <div className="relative w-full h-full min-h-[520px] bg-slate-950 rounded-2xl overflow-hidden shadow-2xl border border-slate-800 flex flex-col">
      {/* Top 3D Control Bar Overlay */}
      <div className="absolute top-4 left-4 right-4 z-10 flex flex-wrap items-center justify-between gap-3 bg-slate-900/90 backdrop-blur-md px-4 py-3 rounded-xl border border-slate-800 text-slate-200 shadow-xl">
        <div className="flex items-center space-x-3">
          <div className="p-2 bg-indigo-600 text-white rounded-lg shadow-md shadow-indigo-600/30">
            <Box className="w-4 h-4" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <label className="text-[10px] uppercase tracking-widest text-slate-500 font-bold block">
                3D Model Viewport
              </label>
              <span className="px-2 py-0.5 text-[10px] font-mono font-bold bg-indigo-500/20 text-indigo-300 rounded border border-indigo-500/30 uppercase tracking-wider">
                {config.storyCount} {config.storyCount === 1 ? 'LEVEL' : 'LEVELS'} (MAX 5)
              </span>
            </div>
            <p className="text-xs font-bold text-slate-100">
              {planData.dimensions.totalWidthFt}' × {planData.dimensions.totalLengthFt}' Footprint • {planData.roofType.replace('_', ' ').toUpperCase()}
            </p>
          </div>
        </div>

        {/* Preset Camera Views */}
        <div className="flex items-center space-x-1 bg-slate-950 p-1 rounded-lg border border-slate-800 text-xs">
          <button
            onClick={() => setCameraView('perspective')}
            className={`px-2.5 py-1.5 rounded-md font-medium transition-colors ${
              config.cameraView === 'perspective' ? 'bg-indigo-600 text-white font-bold' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            3D Angle
          </button>
          <button
            onClick={() => setCameraView('front')}
            className={`px-2.5 py-1.5 rounded-md font-medium transition-colors ${
              config.cameraView === 'front' ? 'bg-indigo-600 text-white font-bold' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Front
          </button>
          <button
            onClick={() => setCameraView('isometric')}
            className={`px-2.5 py-1.5 rounded-md font-medium transition-colors ${
              config.cameraView === 'isometric' ? 'bg-indigo-600 text-white font-bold' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Iso
          </button>
          <button
            onClick={() => setCameraView('courtyard')}
            className={`px-2.5 py-1.5 rounded-md font-medium transition-colors ${
              config.cameraView === 'courtyard' ? 'bg-rose-600 text-white font-bold' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Atrium
          </button>
        </div>

        {/* Viewport Action Buttons */}
        <div className="flex items-center space-x-2">
          <button
            onClick={captureSnapshot}
            className="flex items-center space-x-1.5 px-3 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-medium rounded-lg border border-indigo-500 transition-all shadow-md shadow-indigo-600/30"
            title="Export High-Res 3D Viewport Snapshot"
          >
            <Maximize2 className="w-3.5 h-3.5" />
            <span>Snapshot</span>
          </button>
        </div>
      </div>

      {/* Main Interactive 3D WebGL Canvas */}
      <div
        ref={mountRef}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
        onWheel={handleWheel}
        className="w-full flex-1 cursor-grab active:cursor-grabbing select-none relative"
      >
        {/* Floating Sussex Beach & Left Access Road Site Overlay Badge */}
        <div className="absolute top-3 left-3 z-10 bg-slate-950/85 backdrop-blur-md px-3 py-1.5 rounded-lg border border-slate-800 text-[11px] font-mono text-slate-200 flex items-center space-x-2.5 shadow-lg pointer-events-none">
          <div className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse" />
          <span className="font-bold text-sky-300">Sussex Beach, Freetown, Sierra Leone</span>
          <span className="text-slate-500">•</span>
          <span className="text-emerald-400 font-semibold">🌊 50m Atlantic Ocean (Front)</span>
          <span className="text-slate-500">•</span>
          <span className="text-amber-400 font-semibold">🛣️ West Road (Left)</span>
        </div>
      </div>

      {/* Floating Solar & Exploded View Controls */}
      <div className="absolute bottom-4 left-4 right-4 z-10 flex flex-wrap items-center justify-between gap-3 bg-slate-900/90 backdrop-blur-md px-4 py-3 rounded-xl border border-slate-800 text-xs shadow-xl">
        {/* Story Count Selector (1 to 5 Stories) */}
        <div className="flex items-center space-x-3">
          <div className="flex items-center space-x-1 text-slate-300 font-medium">
            <Layers className="w-4 h-4 text-indigo-400" />
            <span className="text-[10px] uppercase tracking-wider text-slate-400 font-bold">Stories:</span>
          </div>
          <div className="flex items-center space-x-1 bg-slate-950 p-1 rounded-lg border border-slate-800">
            {[1, 2, 3, 4, 5].map((s) => (
              <button
                key={s}
                onClick={() => onConfigChange((prev) => ({ ...prev, storyCount: s }))}
                className={`w-7 h-7 rounded font-bold text-xs transition-all ${
                  config.storyCount === s
                    ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30 scale-105'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800'
                }`}
              >
                {s}
              </button>
            ))}
          </div>
        </div>

        {/* Solar Daylight Slider */}
        <div className="flex items-center space-x-3">
          <Sun className="w-4 h-4 text-amber-400" />
          <span className="text-[10px] uppercase tracking-wider text-slate-400 font-bold">Solar Time:</span>
          <input
            type="range"
            min="0"
            max="24"
            step="0.5"
            value={config.daylightHour}
            onChange={(e) =>
              onConfigChange((prev) => ({ ...prev, daylightHour: parseFloat(e.target.value) }))
            }
            className="w-24 h-1.5 bg-slate-950 rounded-lg appearance-none cursor-pointer accent-amber-400"
          />
          <span className="font-mono text-amber-300 w-12 text-right font-bold">
            {Math.floor(config.daylightHour)}:{config.daylightHour % 1 === 0 ? '00' : '30'}
          </span>
        </div>

        {/* Exploded View Slider */}
        <div className="flex items-center space-x-3">
          <Sliders className="w-4 h-4 text-emerald-400" />
          <span className="text-[10px] uppercase tracking-wider text-slate-400 font-bold">Explode:</span>
          <input
            type="range"
            min="0"
            max="1"
            step="0.05"
            value={config.explodedDistance}
            onChange={(e) =>
              onConfigChange((prev) => ({ ...prev, explodedDistance: parseFloat(e.target.value) }))
            }
            className="w-24 h-1.5 bg-slate-950 rounded-lg appearance-none cursor-pointer accent-emerald-400"
          />
          <span className="font-mono text-emerald-300 w-8 text-right font-bold">
            {Math.round(config.explodedDistance * 100)}%
          </span>
        </div>

        {/* Dimension, Wireframe & Access Road Toggles */}
        <div className="flex items-center space-x-2">
          <button
            onClick={() => onConfigChange((prev) => ({ ...prev, showAccessRoad: !prev.showAccessRoad }))}
            className={`px-2.5 py-1.5 rounded-lg font-medium text-xs border transition-colors ${
              config.showAccessRoad
                ? 'bg-amber-500/20 border-amber-500 text-amber-300 font-bold'
                : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200'
            }`}
          >
            Access Road
          </button>
          <button
            onClick={() => onConfigChange((prev) => ({ ...prev, showDimensions: !prev.showDimensions }))}
            className={`px-2.5 py-1.5 rounded-lg font-medium text-xs border transition-colors ${
              config.showDimensions
                ? 'bg-indigo-500/20 border-indigo-500 text-indigo-300 font-bold'
                : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200'
            }`}
          >
            Dimensions
          </button>
          <button
            onClick={() => onConfigChange((prev) => ({ ...prev, showWireframe: !prev.showWireframe }))}
            className={`px-2.5 py-1.5 rounded-lg font-medium text-xs border transition-colors ${
              config.showWireframe
                ? 'bg-emerald-500/20 border-emerald-500 text-emerald-300 font-bold'
                : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200'
            }`}
          >
            Wireframe
          </button>
        </div>
      </div>
    </div>
  );
};
