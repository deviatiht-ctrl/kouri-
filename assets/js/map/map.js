/**
 * ======================================================================
 * KOURI — Modern Unified Map Engine (map.js)
 * 100% Free, Zero API Keys, Universal Hardware & Browser Compatibility.
 * - Base layers:
 *   1. Plan (CartoDB Positron - sleek minimal white/grey, ultra-fast)
 *   2. Satelit (Esri World Imagery - high resolution aerial photography)
 *   3. OpenStreetMap (Global open community street data)
 * - Custom SVG Markers: Pickup, Destination, Animated User Dot, Vehicle
 * - Real-time vehicle rotation with bearing/heading
 * - Draggable center pin for location picking
 * - Smooth camera navigation & route bounds fitting
 * ======================================================================
 */

import { createPulsingUserMarker, createPickupMarkerElement, createDestinationMarkerElement, createVehicleMarkerElement, createMapCenterPin } from './markers.js';
import { routingService } from './routing.js';
import { geocodingService } from './geocoding.js';

// Google Maps Tile Providers (100% Free, Crisp rendering, Official Google Maps streets & satellite)
const TILES = {
  streets: {
    url: 'https://{s}.google.com/vt/lyrs=m&x={x}&y={y}&z={z}',
    options: {
      maxZoom: 20,
      subdomains: ['mt0', 'mt1', 'mt2', 'mt3'],
      attribution: '&copy; Google Maps'
    }
  },
  light: {
    url: 'https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png',
    options: {
      maxZoom: 20,
      subdomains: 'abcd',
      attribution: '&copy; CARTO &copy; OpenStreetMap'
    }
  },
  osm: {
    url: 'https://tile.openstreetmap.org/{z}/{x}/{y}.png',
    options: {
      maxZoom: 19,
      attribution: '&copy; OpenStreetMap contributors'
    }
  },
  satellite: {
    url: 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
    overlayUrl: 'https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}',
    options: {
      maxZoom: 19,
      attribution: '&copy; Esri World Imagery'
    }
  }
};

export class KouriMap {
  constructor(containerId = 'map', options = {}) {
    this.containerId = containerId;
    this.container = document.getElementById(containerId);
    this.options = Object.assign({
      center: [18.540, -72.300], // Port-au-Prince [lat, lng]
      zoom: 13,
      preferVector: false
    }, options);

    // Standardize center to [lat, lng]
    if (Array.isArray(this.options.center)) {
      // If passed as [lng, lat] (common in GeoJSON), flip to [lat, lng]
      if (this.options.center[0] < -50 && this.options.center[1] > 0) {
        this.options.center = [this.options.center[1], this.options.center[0]];
      }
    }

    this.map = null;
    this.currentLayerKey = 'streets';
    this.tileLayer = null;

    // Markers
    this.userMarker = null;
    this.userAccuracyCircle = null;
    this.onUserLocateCallback = null;
    this.pickupMarker = null;
    this.destMarker = null;
    this.vehicleMarkers = new Map(); // driverId -> Leaflet.Marker

    // Center pin
    this.centerPin = null;
    this.isCenterPinActive = false;
    this.onCenterPinSelected = null;

    // Lifecycle
    this.isReady = false;
    this.readyCallbacks = [];

    this.init();
  }

  onReady(callback) {
    if (this.isReady && this.map) {
      callback(this.map, this);
    } else {
      this.readyCallbacks.push(callback);
    }
  }

  _triggerReady() {
    if (this.isReady) return;
    this.isReady = true;
    this.removeLoader();
    if (this.map && typeof this.map.invalidateSize === 'function') {
      this.map.invalidateSize();
    }
    while (this.readyCallbacks.length > 0) {
      const cb = this.readyCallbacks.shift();
      try {
        cb(this.map, this);
      } catch (err) {
        console.error('[KOURI Map] onReady callback error:', err);
      }
    }
  }

  init() {
    if (!this.container) return;

    this.showLoader();

    // Check if Leaflet is present
    if (!window.L) {
      console.warn('[KOURI Map] Leaflet library (L) not detected on window.');
      this.renderInitError();
      return;
    }

    try {
      // Create Leaflet Map Instance
      this.map = window.L.map(this.containerId, {
        center: this.options.center,
        zoom: this.options.zoom,
        zoomControl: false, // We use custom modern glassmorphic controls
        attributionControl: false
      });

      // Add default clean Esri World Street Map layer (Zero watermark, 100% Free)
      this.setTileLayer('streets');

      // Add subtle attribution in bottom right
      window.L.control.attribution({
        position: 'bottomright',
        prefix: 'KOURI &copy; Esri &copy; OSM'
      }).addTo(this.map);

      // Setup custom UI controls and location pin
      this.setupControls();
      this.setupCenterPin();
      this.watchUserLocation();

      // Trigger ready once map finishes initial render
      this.map.whenReady(() => {
        setTimeout(() => this._triggerReady(), 50);
      });

      // Invalidate size on multiple cycles to ensure 100% full canvas width/height
      window.addEventListener('resize', () => {
        if (this.map) this.map.invalidateSize();
      });
      setTimeout(() => { if (this.map) this.map.invalidateSize(); }, 150);
      setTimeout(() => { if (this.map) this.map.invalidateSize(); }, 600);
      setTimeout(() => { if (this.map) this.map.invalidateSize(); }, 1500);

    } catch (err) {
      console.error('[KOURI Map] Initialization error:', err);
      this.renderInitError();
    }
  }

  setTileLayer(key) {
    if (!this.map || !TILES[key]) return;
    if (this.tileLayer) {
      this.map.removeLayer(this.tileLayer);
    }
    if (this.satelliteOverlayLayer) {
      this.map.removeLayer(this.satelliteOverlayLayer);
      this.satelliteOverlayLayer = null;
    }
    const cfg = TILES[key];
    this.tileLayer = window.L.tileLayer(cfg.url, cfg.options).addTo(this.map);
    if (typeof this.tileLayer.bringToBack === 'function') {
      this.tileLayer.bringToBack();
    }
    if (key === 'satellite' && cfg.overlayUrl) {
      this.satelliteOverlayLayer = window.L.tileLayer(cfg.overlayUrl, { maxZoom: 19 }).addTo(this.map);
    }
    this.currentLayerKey = key;
  }

  showLoader() {
    if (this.container.querySelector('.map-spinner-overlay')) return;
    const loader = document.createElement('div');
    loader.className = 'map-spinner-overlay';
    loader.innerHTML = `
      <div style="display:flex; flex-direction:column; align-items:center; gap:10px;">
        <div class="map-spinner"></div>
        <span style="font-size:0.8rem; font-weight:600; color:var(--text-muted);">Chargement de la carte KOURI...</span>
      </div>
    `;
    this.container.appendChild(loader);
  }

  removeLoader() {
    const loader = this.container.querySelector('.map-spinner-overlay');
    if (loader) {
      loader.style.opacity = '0';
      loader.style.transition = 'opacity 0.25s ease';
      setTimeout(() => loader.remove(), 250);
    }
  }

  renderInitError() {
    this.container.innerHTML = `
      <div class="map-webgl-error">
        <i data-lucide="map-pin-off" style="width:48px; height:48px; color:#DC2626; margin-bottom:12px;"></i>
        <h3 style="margin-bottom:8px;">La carte n'a pas pu se charger</h3>
        <p style="max-width:400px; color:#64748B;">Veuillez vérifier votre connexion internet et actualiser votre navigateur.</p>
      </div>
    `;
    if (window.lucide) window.lucide.createIcons();
  }

  setupControls() {
    // 1. Floating Controls Container
    let ctrlGroup = this.container.querySelector('.map-controls-group');
    let layerMenu = this.container.querySelector('#map-layers-menu');
    if (!ctrlGroup) {
      const isFr = (window.i18n?.getLang?.() || 'fr') === 'fr';
      const isEn = window.i18n?.getLang?.() === 'en';
      const tLayer = isFr ? 'Changer de vue' : (isEn ? 'Change map layer' : 'Chanje kouch kat la');
      const tLocate = isFr ? 'Ma position' : (isEn ? 'My location' : 'Pozisyon mwen');
      const tZoomIn = isFr ? 'Zoom avant' : (isEn ? 'Zoom in' : 'Rale pi pre');
      const tZoomOut = isFr ? 'Zoom arrière' : (isEn ? 'Zoom out' : 'Rale pi lwen');

      const optPlan = isFr ? 'Plan Moderne' : (isEn ? 'Modern Streets' : 'Plan Modèn');
      const optMinimal = isFr ? 'Minimaliste' : (isEn ? 'Minimal' : 'Minimal (Uber Style)');
      const optOsm = isFr ? 'Rues (OSM)' : (isEn ? 'Streets (OSM)' : 'Lari (OSM)');
      const optSat = isFr ? 'Satellite' : (isEn ? 'Satellite' : 'Satelit + Wout');

      ctrlGroup = document.createElement('div');
      ctrlGroup.className = 'map-controls-group';
      ctrlGroup.innerHTML = `
        <button type="button" class="map-control-btn" id="btn-layer-switch" title="${tLayer}">
          <i data-lucide="layers"></i>
        </button>
        <button type="button" class="map-control-btn" id="btn-locate-me" title="${tLocate}">
          <i data-lucide="crosshair"></i>
        </button>
        <button type="button" class="map-control-btn" id="btn-zoom-in" title="${tZoomIn}">
          <i data-lucide="plus"></i>
        </button>
        <button type="button" class="map-control-btn" id="btn-zoom-out" title="${tZoomOut}">
          <i data-lucide="minus"></i>
        </button>
      `;
      this.container.appendChild(ctrlGroup);

      // Layer Menu Dropdown
      layerMenu = document.createElement('div');
      layerMenu.className = 'map-layers-menu';
      layerMenu.id = 'map-layers-menu';
      layerMenu.innerHTML = `
        <button type="button" class="map-layer-opt active" data-layer="streets">
          <i data-lucide="map"></i> ${optPlan}
        </button>
        <button type="button" class="map-layer-opt" data-layer="light">
          <i data-lucide="sun"></i> ${optMinimal}
        </button>
        <button type="button" class="map-layer-opt" data-layer="osm">
          <i data-lucide="navigation"></i> ${optOsm}
        </button>
        <button type="button" class="map-layer-opt" data-layer="satellite">
          <i data-lucide="globe"></i> ${optSat}
        </button>
      `;
      this.container.appendChild(layerMenu);

      if (window.L?.DomEvent) {
        window.L.DomEvent.disableClickPropagation(ctrlGroup);
        window.L.DomEvent.disableScrollPropagation(ctrlGroup);
        window.L.DomEvent.disableClickPropagation(layerMenu);
        window.L.DomEvent.disableScrollPropagation(layerMenu);
      }

      if (window.lucide) window.lucide.createIcons({ root: this.container });
    }

    // Event Listeners for Controls
    const btnLayer = this.container.querySelector('#btn-layer-switch');
    layerMenu = this.container.querySelector('#map-layers-menu');
    const btnLocate = this.container.querySelector('#btn-locate-me');
    const btnZoomIn = this.container.querySelector('#btn-zoom-in');
    const btnZoomOut = this.container.querySelector('#btn-zoom-out');

    btnLayer?.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      layerMenu?.classList.toggle('active');
    });

    layerMenu?.querySelectorAll('.map-layer-opt').forEach(opt => {
      opt.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        const layerKey = opt.getAttribute('data-layer');
        this.switchBaseLayer(layerKey);
        layerMenu.classList.remove('active');
        layerMenu.querySelectorAll('.map-layer-opt').forEach(o => o.classList.remove('active'));
        opt.classList.add('active');
      });
    });

    document.addEventListener('click', () => layerMenu?.classList.remove('active'));

    btnLocate?.addEventListener('click', (e) => {
      e.stopPropagation();
      this.locateUser();
    });
    btnZoomIn?.addEventListener('click', (e) => {
      e.stopPropagation();
      this.map.zoomIn();
    });
    btnZoomOut?.addEventListener('click', (e) => {
      e.stopPropagation();
      this.map.zoomOut();
    });
  }

  switchBaseLayer(layerKey) {
    this.setTileLayer(layerKey);
  }

  async locateUser() {
    try {
      const pos = await geocodingService.getBestPosition({
        desiredAccuracyM: 40,
        maxWaitMs: 5000,
        onUpdate: (fix) => {
          this.setUserLocation(fix.lat, fix.lng, fix.accuracy);
        }
      });
      this.setUserLocation(pos.lat, pos.lng, pos.accuracy);
      const targetZoom = pos.accuracy <= 500 ? 16 : 14;
      this.map.flyTo([pos.lat, pos.lng], targetZoom, { animate: true, duration: 0.8 });
      if (typeof this.onUserLocateCallback === 'function') {
        this.onUserLocateCallback(pos);
      }
      return pos;
    } catch(err) {
      console.warn('[KOURI Map] Could not retrieve GPS location:', err);
      return null;
    }
  }

  setUserLocation(lat, lng, accuracy = null) {
    if (!this.map || !window.L) return;
    const el = createPulsingUserMarker();
    const icon = window.L.divIcon({
      html: el,
      className: '',
      iconSize: [24, 24],
      iconAnchor: [12, 12]
    });

    if (!this.userMarker) {
      this.userMarker = window.L.marker([lat, lng], { icon }).addTo(this.map);
    } else {
      this.userMarker.setLatLng([lat, lng]);
      this.userMarker.setIcon(icon);
    }

    if (typeof accuracy === 'number' && accuracy > 15) {
      const displayRadius = Math.min(accuracy, 3000);
      if (!this.userAccuracyCircle) {
        this.userAccuracyCircle = window.L.circle([lat, lng], {
          radius: displayRadius,
          color: '#2563EB',
          weight: 1,
          opacity: 0.45,
          fillColor: '#3B82F6',
          fillOpacity: 0.12
        }).addTo(this.map);
      } else {
        this.userAccuracyCircle.setLatLng([lat, lng]);
        this.userAccuracyCircle.setRadius(displayRadius);
      }
    } else if (this.userAccuracyCircle) {
      this.map.removeLayer(this.userAccuracyCircle);
      this.userAccuracyCircle = null;
    }
  }

  watchUserLocation() {
    if ('geolocation' in navigator) {
      navigator.geolocation.getCurrentPosition((pos) => {
        this.setUserLocation(pos.coords.latitude, pos.coords.longitude, pos.coords.accuracy);
      }, () => {}, { enableHighAccuracy: true, maximumAge: 0, timeout: 12000 });
    }
  }

  setPickupPoint(lat, lng, options = {}) {
    if (!this.map || !window.L) return;
    const { draggable = false, onDragEnd = null } = options || {};
    if (this.pickupMarker) {
      this.map.removeLayer(this.pickupMarker);
      this.pickupMarker = null;
    }
    const el = createPickupMarkerElement();
    const icon = window.L.divIcon({
      html: el,
      className: '',
      iconSize: [32, 32],
      iconAnchor: [16, 16]
    });
    this.pickupMarker = window.L.marker([lat, lng], {
      icon,
      zIndexOffset: 100,
      draggable: Boolean(draggable)
    }).addTo(this.map);

    if (draggable && typeof onDragEnd === 'function') {
      this.pickupMarker.on('dragend', () => {
        const ll = this.pickupMarker.getLatLng();
        onDragEnd({ lat: ll.lat, lng: ll.lng });
      });
    }
  }

  setDestinationPoint(lat, lng) {
    if (!this.map || !window.L) return;
    if (this.destMarker) {
      this.map.removeLayer(this.destMarker);
      this.destMarker = null;
    }
    const el = createDestinationMarkerElement();
    const icon = window.L.divIcon({
      html: el,
      className: '',
      iconSize: [32, 32],
      iconAnchor: [16, 16]
    });
    this.destMarker = window.L.marker([lat, lng], { icon, zIndexOffset: 100 }).addTo(this.map);
  }

  fitBounds(coordA, coordB) {
    if (!this.map || !window.L) return;
    // Handle both [lng, lat] and [lat, lng]
    const p1 = coordA[0] < -50 ? [coordA[1], coordA[0]] : [coordA[0], coordA[1]];
    const p2 = coordB[0] < -50 ? [coordB[1], coordB[0]] : [coordB[0], coordB[1]];

    const bounds = window.L.latLngBounds([p1, p2]);
    this.map.fitBounds(bounds, {
      padding: [60, 60],
      maxZoom: 16,
      animate: true
    });
  }

  // Draggable Center Pin for Location Picking
  setupCenterPin() {
    this.centerPin = createMapCenterPin(this.container);

    this.map.on('movestart', () => {
      if (this.isCenterPinActive) {
        this.centerPin.classList.add('pin-dragging');
      }
    });

    this.map.on('moveend', async () => {
      if (this.isCenterPinActive) {
        this.centerPin.classList.remove('pin-dragging');
        const center = this.map.getCenter();
        const address = await geocodingService.reverseGeocode(center.lat, center.lng);
        const bubble = this.centerPin.querySelector('#center-pin-text');
        if (bubble) bubble.textContent = address;

        if (typeof this.onCenterPinSelected === 'function') {
          this.onCenterPinSelected({ lat: center.lat, lng: center.lng, address });
        }
      }
    });
  }

  enableCenterPin(onSelectCallback) {
    this.isCenterPinActive = true;
    this.onCenterPinSelected = onSelectCallback;
    this.centerPin.classList.add('active');
  }

  disableCenterPin() {
    this.isCenterPinActive = false;
    this.centerPin.classList.remove('active');
  }

  // Driver navigation mode
  updateDriverNavigation(lat, lng, heading = 0) {
    if (!this.map) return;
    this.map.panTo([lat, lng], { animate: true, duration: 0.8 });
  }

  // Fleet Rendering for Realtime drivers on map
  updateFleet(drivers = []) {
    if (!this.map || !window.L) return;
    const activeIds = new Set();

    drivers.forEach(d => {
      activeIds.add(d.id);
      const lat = d.lat;
      const lng = d.lng;

      if (this.vehicleMarkers.has(d.id)) {
        const marker = this.vehicleMarkers.get(d.id);
        marker.setLatLng([lat, lng]);
        const el = marker.getElement();
        if (el) {
          const innerEl = el.querySelector('.marker-vehicle') || el;
          innerEl.style.transform = `rotate(${d.heading || 0}deg)`;
        }
      } else {
        const el = createVehicleMarkerElement(d.category_id || 'standard', d.heading || 0, d.label || d.name || '');
        const icon = window.L.divIcon({
          html: el,
          className: '',
          iconSize: [44, 44],
          iconAnchor: [22, 22]
        });
        const marker = window.L.marker([lat, lng], { icon, zIndexOffset: 500 }).addTo(this.map);
        this.vehicleMarkers.set(d.id, marker);
      }
    });

    // Remove stale drivers
    for (const [id, marker] of this.vehicleMarkers.entries()) {
      if (!activeIds.has(id)) {
        this.map.removeLayer(marker);
        this.vehicleMarkers.delete(id);
      }
    }
  }
}
