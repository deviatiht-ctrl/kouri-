/**
 * ======================================================================
 * KOURI — Map Markers & SVGs (markers.js)
 * Clean, SVG-only, zero emoji markers:
 * 1. Pickup (Circle with accent core)
 * 2. Destination (Square with accent fill)
 * 3. Driver Vehicle (Rotates with bearing/heading)
 * 4. Pulsing Current User Location Dot
 * ======================================================================
 */

export function createPulsingUserMarker() {
  const el = document.createElement('div');
  el.className = 'marker-user-location';
  el.innerHTML = `
    <div class="marker-user-pulse"></div>
    <div class="marker-user-dot"></div>
  `;
  return el;
}

export function createPickupMarkerElement() {
  const el = document.createElement('div');
  el.className = 'marker-pickup-wrap';
  el.innerHTML = `
    <div class="marker-pickup-pulse"></div>
    <div class="marker-pickup">
      <svg viewBox="0 0 38 44" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M19 2C9.61 2 2 9.61 2 19C2 30.25 19 42 19 42C19 42 36 30.25 36 19C36 9.61 28.39 2 19 2Z" fill="#000000" stroke="#FC5D00" stroke-width="2.5"/>
        <circle cx="19" cy="17.5" r="7.5" fill="#FC5D00"/>
        <circle cx="19" cy="15.5" r="2.6" fill="#FFFFFF"/>
        <path d="M14.5 22.2C15.5 19.9 17.1 19 19 19C20.9 19 22.5 19.9 23.5 22.2" stroke="#FFFFFF" stroke-width="1.8" stroke-linecap="round"/>
      </svg>
    </div>
  `;
  return el;
}

export function createDestinationMarkerElement() {
  const el = document.createElement('div');
  el.className = 'marker-destination-wrap';
  el.innerHTML = `
    <div class="marker-destination">
      <svg viewBox="0 0 38 44" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M19 2C9.61 2 2 9.61 2 19C2 30.25 19 42 19 42C19 42 36 30.25 36 19C36 9.61 28.39 2 19 2Z" fill="#FC5D00" stroke="#FFFFFF" stroke-width="2.5"/>
        <rect x="12" y="11.5" width="14" height="14" rx="3.5" fill="#000000"/>
        <path d="M16 15.5H22V21.5H16V15.5Z" fill="#FFFFFF"/>
      </svg>
    </div>
  `;
  return el;
}

export function createVehicleMarkerElement(category = 'standard', heading = 0, label = '') {
  const el = document.createElement('div');
  el.className = 'marker-vehicle-container';
  el.style.position = 'relative';

  const cat = String(category || 'standard').toLowerCase();
  const badgeHtml = label ? `<div class="marker-vehicle-badge">${label}</div>` : '';

  let vehClass = 'veh-standard';
  let iconSvg = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 17h2c.6 0 1-.4 1-1v-3c0-.9-.7-1.7-1.5-1.9C18.7 10.6 16 10 16 10s-1.3-1.4-2.2-2.3c-.5-.4-1.1-.7-1.8-.7H5c-.6 0-1.1.4-1.4.9l-1.4 2.9A3.7 3.7 0 0 0 2 12v4c0 .6.4 1 1 1h2"/><circle cx="7" cy="17" r="2"/><circle cx="17" cy="17" r="2"/></svg>`;

  if (cat.includes('moto')) {
    vehClass = 'veh-moto';
    iconSvg = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><circle cx="18.5" cy="17.5" r="3"/><circle cx="5.5" cy="17.5" r="3"/><circle cx="15" cy="5.5" r="1.2" fill="currentColor"/><path d="M12 17.5V14l-3-3 4-3 2 3h2.5"/></svg>`;
  } else if (cat.includes('van')) {
    vehClass = 'veh-van';
    iconSvg = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 18V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v11a1 1 0 0 0 1 1h2"/><path d="M15 18H9"/><path d="M19 18h2a1 1 0 0 0 1-1v-3.65a1 1 0 0 0-.22-.624l-3.48-4.35A1 1 0 0 0 17.52 8H14"/><circle cx="17" cy="18" r="2"/><circle cx="7" cy="18" r="2"/></svg>`;
  } else if (cat.includes('comfort')) {
    vehClass = 'veh-comfort';
    iconSvg = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 17h2c.6 0 1-.4 1-1v-3c0-.9-.7-1.7-1.5-1.9C18.7 10.6 16 10 16 10s-1.3-1.4-2.2-2.3c-.5-.4-1.1-.7-1.8-.7H5c-.6 0-1.1.4-1.4.9l-1.4 2.9A3.7 3.7 0 0 0 2 12v4c0 .6.4 1 1 1h2"/><circle cx="7" cy="17" r="2"/><circle cx="17" cy="17" r="2"/><path d="M10 4l.6 1.4L12 6l-1.4.6L10 8l-.6-1.4L8 6l1.4-.6L10 4z" fill="currentColor" stroke="none"/></svg>`;
  }

  el.innerHTML = `
    ${badgeHtml}
    <div class="marker-vehicle" style="transform: rotate(${heading}deg);">
      <div class="marker-vehicle-inner ${vehClass}">
        ${iconSvg}
      </div>
    </div>
  `;
  return el;
}

/**
 * Creates the fixed center pin for "Drag map to pick location" mode
 */
export function createMapCenterPin(container) {
  let pin = container.querySelector('.map-center-pin');
  if (!pin) {
    pin = document.createElement('div');
    pin.className = 'map-center-pin';
    pin.innerHTML = `
      <div class="map-center-pin-bubble" id="center-pin-text">Déplacer la carte ici</div>
      <svg class="map-center-pin-svg" viewBox="0 0 24 24" fill="none">
        <path d="M12 2C8.13 2 5 5.13 5 9C5 14.25 12 22 12 22C12 22 19 14.25 19 9C19 5.13 15.87 2 12 2Z" fill="#000000" stroke="#FC5D00" stroke-width="1.5"/>
        <circle cx="12" cy="9" r="3.5" fill="#FC5D00"/>
      </svg>
      <div class="map-center-pin-shadow"></div>
    `;
    container.appendChild(pin);
  }
  return pin;
}
