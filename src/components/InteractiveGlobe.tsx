import React, { useRef, useEffect, useState, useCallback } from 'react';
import * as THREE from 'three';
import { useApp } from '../context/AppContext';

export interface GlobeCity {
  id: string;
  name: string;
  country: string;
  lat: number;
  lon: number;
  aqi: number;
  category: string;
  color: string;
  temp: number;
  humidity: number;
  windSpeed: number;
  description: string;
}

export const GLOBE_CITIES: GlobeCity[] = [
  {
    id: 'delhi-anand-vihar',
    name: 'Delhi NCR',
    country: 'India',
    lat: 28.6469,
    lon: 77.3160,
    aqi: 405,
    category: 'Severe',
    color: '#EF4444', // Red
    temp: 19,
    humidity: 68,
    windSpeed: 6.0,
    description: 'Severe winter smog with thermal inversion',
  },
  {
    id: 'bengaluru-indiranagar',
    name: 'Bengaluru',
    country: 'India',
    lat: 12.9784,
    lon: 77.6408,
    aqi: 78,
    category: 'Satisfactory',
    color: '#10B981', // Green
    temp: 24,
    humidity: 52,
    windSpeed: 13.2,
    description: 'Moderate plateau ventilation with steady airflow',
  },
  {
    id: 'mumbai-bkc',
    name: 'Mumbai BKC',
    country: 'India',
    lat: 19.0657,
    lon: 72.8687,
    aqi: 312,
    category: 'Very Poor',
    color: '#EF4444', // Red
    temp: 28,
    humidity: 74,
    windSpeed: 11.0,
    description: 'Coastal humidity with evening sea breeze',
  },
  {
    id: 'kolkata-victoria',
    name: 'Kolkata',
    country: 'India',
    lat: 22.5448,
    lon: 88.3426,
    aqi: 337,
    category: 'Very Poor',
    color: '#EF4444', // Red
    temp: 23,
    humidity: 78,
    windSpeed: 7.0,
    description: 'Gangetic basin winter stagnation',
  },
  {
    id: 'chennai-adyar',
    name: 'Chennai',
    country: 'India',
    lat: 13.0012,
    lon: 80.2565,
    aqi: 70,
    category: 'Satisfactory',
    color: '#10B981', // Green
    temp: 29,
    humidity: 82,
    windSpeed: 18.0,
    description: 'Maritime sea-breeze ventilation',
  },
  {
    id: 'hyderabad-sanathnagar',
    name: 'Hyderabad',
    country: 'India',
    lat: 17.4578,
    lon: 78.4428,
    aqi: 132,
    category: 'Moderate',
    color: '#F59E0B', // Amber
    temp: 26,
    humidity: 55,
    windSpeed: 9.5,
    description: 'Deccan plateau moderate air quality',
  },
  {
    id: 'pune-shivajinagar',
    name: 'Pune',
    country: 'India',
    lat: 18.5308,
    lon: 73.8475,
    aqi: 112,
    category: 'Moderate',
    color: '#F59E0B', // Amber
    temp: 25,
    humidity: 58,
    windSpeed: 8.0,
    description: 'Western Ghats rain-shadow valley',
  },
  {
    id: 'mediterranean',
    name: 'Athens',
    country: 'Greece',
    lat: 37.9838,
    lon: 23.7275,
    aqi: 90,
    category: 'Satisfactory',
    color: '#10B981', // Green
    temp: 22,
    humidity: 48,
    windSpeed: 14.0,
    description: 'Mediterranean coastal breeze',
  },
  {
    id: 'central-africa',
    name: 'Kinshasa',
    country: 'DR Congo',
    lat: -4.4419,
    lon: 15.2663,
    aqi: 78,
    category: 'Satisfactory',
    color: '#10B981', // Green
    temp: 28,
    humidity: 76,
    windSpeed: 8.5,
    description: 'Congo basin tropical circulation',
  },
  {
    id: 'south-africa',
    name: 'Cape Town',
    country: 'South Africa',
    lat: -33.9249,
    lon: 18.4241,
    aqi: 90,
    category: 'Satisfactory',
    color: '#10B981', // Green
    temp: 20,
    humidity: 62,
    windSpeed: 16.0,
    description: 'Atlantic coastal marine layer',
  },
  {
    id: 'jakarta-indonesia',
    name: 'Jakarta',
    country: 'Indonesia',
    lat: -6.2088,
    lon: 106.8456,
    aqi: 78,
    category: 'Satisfactory',
    color: '#10B981',
    temp: 34,
    humidity: 50,
    windSpeed: 13.2,
    description: 'Tropical urban coastal flow',
  },
];

// Helper: Convert lat/lon to 3D Cartesian coordinates on sphere of radius R
function latLonToVector3(lat: number, lon: number, radius: number): THREE.Vector3 {
  const phi = (90 - lat) * (Math.PI / 180);
  const theta = (lon + 180) * (Math.PI / 180);
  const x = -(radius * Math.sin(phi) * Math.cos(theta));
  const z = radius * Math.sin(phi) * Math.sin(theta);
  const y = radius * Math.cos(phi);
  return new THREE.Vector3(x, y, z);
}

export const InteractiveGlobe: React.FC<{
  onExploreCity?: (cityId: string) => void;
  activeView?: "globe" | "map";
  onToggleView?: (view: "globe" | "map") => void;
}> = ({ onExploreCity }) => {
  const { selectedCityId, selectCity } = useApp();
  const [activePinId, setActivePinId] = useState<string>("");
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasMountRef = useRef<HTMLDivElement>(null);

  // Screen-projected positions for HTML markers
  const [markerPositions, setMarkerPositions] = useState<
    Array<{ city: GlobeCity; x: number; y: number; isVisible: boolean }>
  >([]);

  const isDraggingRef = useRef<boolean>(false);
  const dragStartRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });

  // Three.js internal objects
  const sceneRef = useRef<THREE.Scene | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const globeGroupRef = useRef<THREE.Group | null>(null);
  const cloudMeshRef = useRef<THREE.Mesh | null>(null);

  const GLOBE_RADIUS = 2.4;

  // Initialize Three.js scene
  useEffect(() => {
    const container = canvasMountRef.current;
    if (!container) return;

    const width = container.clientWidth;
    const height = container.clientHeight;

    // 1. Scene & Camera
    const scene = new THREE.Scene();
    sceneRef.current = scene;

    const camera = new THREE.PerspectiveCamera(38, width / height, 0.1, 1000);
    camera.position.set(0, 0, 8.65);
    cameraRef.current = camera;

    // 2. WebGL Renderer with High-DPI & Antialiasing
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    container.innerHTML = '';
    container.appendChild(renderer.domElement);
    rendererRef.current = renderer;

    // 3. Globe Group containing Earth, Atmosphere, and Clouds
    const globeGroup = new THREE.Group();
    // Center on India / Himalayas / Southeast Asia / Australia (lon ~82°E, lat ~16°N) matching Target Image 2
    globeGroup.rotation.y = THREE.MathUtils.degToRad(-170);
    globeGroup.rotation.x = THREE.MathUtils.degToRad(16);
    scene.add(globeGroup);
    globeGroupRef.current = globeGroup;

    // 4. Photorealistic Daylight Earth Sphere (Deep Cobalt Oceans + Crisp Green Land)
    const textureLoader = new THREE.TextureLoader();
    const earthGeometry = new THREE.SphereGeometry(GLOBE_RADIUS, 64, 64);
    const baseUrl = import.meta.env.BASE_URL || '/';
    const cleanBase = baseUrl.endsWith('/') ? baseUrl : `${baseUrl}/`;
    
    const earthTexture = textureLoader.load(`${cleanBase}textures/earth-daylight.jpg`);
    earthTexture.colorSpace = THREE.SRGBColorSpace;
    const specularMap = textureLoader.load(`${cleanBase}textures/earth-specular.jpg`);

    const earthMaterial = new THREE.MeshPhongMaterial({
      map: earthTexture,
      specularMap: specularMap,
      specular: new THREE.Color(0x93c5fd),
      emissive: new THREE.Color(0x004499),
      emissiveIntensity: 0.08,
      shininess: 28,
    });
    const earthMesh = new THREE.Mesh(earthGeometry, earthMaterial);
    globeGroup.add(earthMesh);

    // 5. Photorealistic Atmospheric Cloud Layer
    const cloudTexture = textureLoader.load(`${cleanBase}textures/earth-clouds.png`);
    cloudTexture.colorSpace = THREE.SRGBColorSpace;
    const cloudGeometry = new THREE.SphereGeometry(GLOBE_RADIUS * 1.015, 64, 64);
    const cloudMaterial = new THREE.MeshStandardMaterial({
      map: cloudTexture,
      transparent: true,
      opacity: 0.56,
      blending: THREE.AdditiveBlending,
      roughness: 0.85,
    });
    const cloudMesh = new THREE.Mesh(cloudGeometry, cloudMaterial);
    globeGroup.add(cloudMesh);
    cloudMeshRef.current = cloudMesh;

    // 6. Luminous Sky-Cyan Atmospheric Rim Glow
    const glowGeometry = new THREE.SphereGeometry(GLOBE_RADIUS * 1.07, 64, 64);
    const glowMaterial = new THREE.ShaderMaterial({
      uniforms: {
        glowColor: { value: new THREE.Color(0x7dd3fc) },
      },
      vertexShader: `
        varying vec3 vNormal;
        void main() {
          vNormal = normalize(normalMatrix * normal);
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        varying vec3 vNormal;
        uniform vec3 glowColor;
        void main() {
          float intensity = pow(0.66 - dot(vNormal, vec3(0.0, 0.0, 1.0)), 2.8);
          gl_FragColor = vec4(glowColor, intensity * 0.85);
        }
      `,
      blending: THREE.AdditiveBlending,
      side: THREE.BackSide,
      transparent: true,
    });
    const glowMesh = new THREE.Mesh(glowGeometry, glowMaterial);
    globeGroup.add(glowMesh);

    // 7. Ambient Daylight Sky Lighting System
    const ambientLight = new THREE.AmbientLight(0xffffff, 1.2);
    scene.add(ambientLight);

    const hemiLight = new THREE.HemisphereLight(0xffffff, 0x38bdf8, 0.9);
    scene.add(hemiLight);

    // Primary Sun directional light from upper-left
    const sunLight = new THREE.DirectionalLight(0xffffff, 1.15);
    sunLight.position.set(-4, 5, 6);
    scene.add(sunLight);

    // Soft sky fill light on right hemisphere
    const fillLight = new THREE.DirectionalLight(0x7dd3fc, 0.7);
    fillLight.position.set(5, -1, 6);
    scene.add(fillLight);

    // 9. Resize Observer
    const handleResize = () => {
      if (!container || !renderer || !camera) return;
      const w = container.clientWidth;
      const h = container.clientHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };

    window.addEventListener('resize', handleResize);

    // 10. Animation & Render Loop (respecting prefers-reduced-motion)
    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    let animId: number | null = null;
    let frameCount = 0;

    const projectMarkers = () => {
      if (!container || !camera || !globeGroup) return;
      globeGroup.updateMatrixWorld();
      const rect = container.getBoundingClientRect();
      const positions: Array<{ city: GlobeCity; x: number; y: number; isVisible: boolean }> = [];

      GLOBE_CITIES.forEach((city) => {
        const localVec = latLonToVector3(city.lat, city.lon, GLOBE_RADIUS);
        const worldVec = localVec.clone().applyMatrix4(globeGroup.matrixWorld);

        const normal = worldVec.clone().normalize();
        const viewDir = camera.position.clone().sub(worldVec).normalize();
        const dot = normal.dot(viewDir);
        const isVisible = dot > 0.05;

        worldVec.project(camera);
        const screenX = ((worldVec.x + 1) * rect.width) / 2;
        const screenY = ((-worldVec.y + 1) * rect.height) / 2;

        positions.push({ city, x: screenX, y: screenY, isVisible });
      });

      setMarkerPositions(positions);
    };

    const animate = () => {
      animId = requestAnimationFrame(animate);

      // Very gentle restrained idle drift so Asia-Pacific / India stays centered gracefully
      if (!isDraggingRef.current && globeGroup) {
        globeGroup.rotation.y -= 0.0003;
      }
      if (cloudMesh) {
        cloudMesh.rotation.y -= 0.0005;
      }

      // Project 3D City Coordinates onto 2D Canvas Screen Pixels (throttled to every 2nd frame)
      frameCount++;
      if (frameCount % 2 === 0) {
        projectMarkers();
      }

      renderer.render(scene, camera);
    };

    if (prefersReducedMotion) {
      projectMarkers();
      renderer.render(scene, camera);
    } else {
      animate();
    }

    return () => {
      if (animId !== null) cancelAnimationFrame(animId);
      window.removeEventListener('resize', handleResize);
      earthGeometry.dispose();
      cloudGeometry.dispose();
      glowGeometry.dispose();
      earthMaterial.dispose();
      cloudMaterial.dispose();
      glowMaterial.dispose();
      earthTexture.dispose();
      specularMap.dispose();
      cloudTexture.dispose();
      renderer.dispose();
      if (container) container.innerHTML = '';
    };
  }, []);

  // Center Globe on a specific city
  const rotateToCity = useCallback((city: GlobeCity) => {
    if (!globeGroupRef.current) return;
    const targetY = THREE.MathUtils.degToRad(-90 - city.lon);
    const targetX = THREE.MathUtils.degToRad(city.lat * 0.7);

    // Smooth transition
    const startY = globeGroupRef.current.rotation.y;
    const startX = globeGroupRef.current.rotation.x;
    const startTime = performance.now();
    const duration = 600;

    const step = (now: number) => {
      const elapsed = now - startTime;
      const t = Math.min(1, elapsed / duration);
      const ease = t < 0.5 ? 2 * t * t : -1 + (4 - 2 * t) * t;

      if (globeGroupRef.current) {
        globeGroupRef.current.rotation.y = startY + (targetY - startY) * ease;
        globeGroupRef.current.rotation.x = startX + (targetX - startX) * ease;
      }
      if (t < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }, []);

  // Pointer Drag Interaction Handlers
  const handlePointerDown = (e: React.PointerEvent) => {
    isDraggingRef.current = true;
    dragStartRef.current = { x: e.clientX, y: e.clientY };
    (e.target as HTMLElement).setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!isDraggingRef.current || !globeGroupRef.current) return;
    const dx = e.clientX - dragStartRef.current.x;
    const dy = e.clientY - dragStartRef.current.y;

    globeGroupRef.current.rotation.y += dx * 0.005;
    globeGroupRef.current.rotation.x = Math.max(
      -0.85,
      Math.min(0.85, globeGroupRef.current.rotation.x + dy * 0.005)
    );

    dragStartRef.current = { x: e.clientX, y: e.clientY };
  };

  const handlePointerUp = (e: React.PointerEvent) => {
    isDraggingRef.current = false;
    try {
      (e.target as HTMLElement).releasePointerCapture(e.pointerId);
    } catch {}
  };

  return (
    <div
      ref={containerRef}
      className="relative w-full h-full min-h-[300px] select-none flex items-center justify-center"
    >
      {/* 1. Seamless Radial Sky-Blue Atmospheric Glow */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'radial-gradient(circle at 50% 50%, rgba(125, 211, 252, 0.45) 0%, rgba(186, 230, 253, 0.18) 46%, rgba(255, 255, 255, 0) 72%)',
        }}
      />

      {/* Crisp Thin Elliptical White/Cyan Orbital Curves Framing Outside the Earth (Image 2 Match) */}
      <svg
        className="absolute inset-0 w-full h-full pointer-events-none z-20 overflow-visible"
        viewBox="-60 -30 620 560"
        preserveAspectRatio="xMidYMid meet"
        fill="none"
      >
        <defs>
          <filter id="orbitGlow" x="-25%" y="-25%" width="150%" height="150%">
            <feGaussianBlur stdDeviation="2.2" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>
        <ellipse
          cx="250"
          cy="250"
          rx="272"
          ry="152"
          transform="rotate(-24 250 250)"
          stroke="rgba(255, 255, 255, 0.88)"
          strokeWidth="1.4"
          filter="url(#orbitGlow)"
        />
        <ellipse
          cx="250"
          cy="250"
          rx="258"
          ry="136"
          transform="rotate(20 250 250)"
          stroke="rgba(224, 242, 254, 0.78)"
          strokeWidth="1.15"
          filter="url(#orbitGlow)"
        />
      </svg>

      {/* 2. WebGL Canvas Mounting Point */}
      <div
        ref={canvasMountRef}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        className="absolute inset-0 cursor-grab active:cursor-grabbing touch-none z-10"
      />

      {/* 3. Screen-Projected Interactive City Markers & Floating Card */}
      <div className="absolute inset-0 pointer-events-none z-20 overflow-hidden">
        {markerPositions.map(({ city, x, y, isVisible }) => {
          if (!isVisible) return null;
          const isSelected = city.id === selectedCityId;
          const showPopover = activePinId === city.id;
          const isNearLeftEdge = x < 180;

          return (
            <div
              key={city.id}
              style={{
                left: `${x}px`,
                top: `${y}px`,
                transform: 'translate(-50%, -50%)',
              }}
              className="absolute pointer-events-auto cursor-pointer group"
              onClick={(e) => {
                e.stopPropagation();
                setActivePinId(city.id);
                if (city.country === 'India') {
                  selectCity(city.id);
                }
                rotateToCity(city);
              }}
            >
              {/* Minimal Subtle Interactive Dot (Visible gently on hover/select) */}
              <div
                className={`relative w-1.5 h-1.5 rounded-full transition-all ${
                  isSelected || showPopover
                    ? 'scale-150 bg-white ring-2 ring-[#38BDF8] opacity-90 z-30'
                    : 'bg-white/40 opacity-20 group-hover:opacity-100 group-hover:scale-150 group-hover:bg-white'
                }`}
                style={{
                  boxShadow: '0 0 4px rgba(255, 255, 255, 0.65)',
                }}
                title={`${city.name}, ${city.country}`}
              />

              {/* Floating City Info Popover (Light frosted card matching sky-blue design system) */}
              {showPopover && (
                <div
                  className={`absolute bottom-10 ${
                    isNearLeftEdge ? 'left-0 sm:left-4' : 'right-0 sm:right-4'
                  } w-60 sm:w-64 p-3 rounded-2xl bg-white/95 border border-[#CBE0F2] backdrop-blur-xl shadow-elevated text-left pointer-events-auto animate-in fade-in zoom-in-95 duration-200 z-40`}
                >
                  <div className="flex items-center justify-between text-xs font-semibold text-[#5A7896] pb-1.5 border-b border-[#E6F0FA]">
                    <span className="flex items-center space-x-1.5 min-w-0">
                      <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: city.color }} />
                      <span className="font-bold text-[#0F2C4C] truncate">{city.name}, {city.country}</span>
                    </span>
                    <div className="flex items-center space-x-1.5 shrink-0">
                      {city.country === 'India' ? (
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            onExploreCity && onExploreCity(city.id);
                          }}
                          aria-label={`Open air intelligence dashboard for ${city.name}`}
                          className="text-[10px] bg-[#E0F2FE] hover:bg-[#BAE6FD] text-[#0369A1] font-bold px-2 py-0.5 rounded-full cursor-pointer transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0EA5E9]"
                          title="Open City Dashboard"
                        >
                          Open →
                        </button>
                      ) : (
                        <span className="text-[9px] text-[#5A7896] font-mono px-1.5 py-0.5 rounded-full bg-[#F0F7FD] border border-[#CBE0F2]">
                          Reference
                        </span>
                      )}
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setActivePinId('');
                        }}
                        aria-label={`Close details for ${city.name}`}
                        className="text-[#5A7896] hover:text-[#0F2C4C] text-xs px-1 rounded transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0EA5E9]"
                        title="Close popup"
                      >
                        ✕
                      </button>
                    </div>
                  </div>

                  <div className="flex items-center space-x-2 my-2">
                    <span className="text-xs font-black px-2 py-0.5 rounded-md text-white font-mono" style={{ backgroundColor: city.color }}>
                      {city.aqi} AQI
                    </span>
                    <span className="text-xs font-bold text-[#1E4976] truncate">
                      {city.category}
                    </span>
                  </div>

                  <div className="flex items-center justify-between text-[11px] text-[#476788] pt-1.5 border-t border-[#E6F0FA] font-mono">
                    <span>{city.temp}°C</span>
                    <span>{city.humidity}% RH</span>
                    <span>{city.windSpeed} km/h</span>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
