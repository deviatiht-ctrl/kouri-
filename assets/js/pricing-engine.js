/**
 * ======================================================================
 * KOURI + — Unified Geo-Zone, Kilometer, Dynamic Surge, Commission &
 * Insurance Pricing Engine (pricing-engine.js)
 * ======================================================================
 */

class KouriPricingEngine {
  constructor() {
    this.loaded = false;
    this.lastLoadedAt = 0;
    this.categories = [];
    this.zones = [];
    this.zonePrices = [];
    this.zoneTypeRules = {};
    this.surgeRules = [];
    this.settings = {
      insurance: {
        enabled: true,
        rate: 0.10,
        description: "Couvre une partie des frais médicaux et dommages en cas d'accident durant la course."
      },
      withdrawals: {
        cycle: 'weekly',
        pos_max_htg: 10000,
        moncash_fee_rate: 0.02,
        natcash_fee_rate: 0.02,
        bureau_fee_rate: 0.0
      },
      credit: {
        enabled: true,
        auto_min_deposit_htg: 5000,
        default_limit_htg: 1500
      },
      points: {
        grace_bonus_min: 5,
        on_time_pts: 10,
        late_penalty_pts: 15,
        star5_pts: 10,
        star4_pts: 5,
        star3_pts: 1,
        low_star_penalty: 10
      }
    };
    this.demandRatio = 0.5;
  }

  async loadConfig({ force = false } = {}) {
    const isStale = (Date.now() - this.lastLoadedAt) > 15000;
    if (this.loaded && !force && !isStale) return this;
    if (!window.db) return this;

    try {
      const [catRes, zRes, zpRes, ztrRes, surgeRes, setRes, reqRes, drvRes] = await Promise.all([
        window.db.from('vehicle_categories').select('*').order('sort_order', { ascending: true }),
        window.db.from('zones').select('*').eq('is_active', true),
        window.db.from('zone_prices').select('*').eq('is_active', true),
        window.db.from('kouriplus_zone_type_rules').select('*'),
        window.db.from('kouriplus_surge_config').select('*'),
        window.db.from('kouriplus_platform_settings').select('*'),
        window.db.from('rides').select('id', { count: 'exact', head: true }).eq('status', 'requested'),
        window.db.from('kouriplus_drivers').select('id', { count: 'exact', head: true }).eq('status', 'online')
      ]);

      if (catRes.data?.length) this.categories = catRes.data;
      if (zRes.data) this.zones = zRes.data;
      if (zpRes.data) this.zonePrices = zpRes.data;

      if (ztrRes.data?.length) {
        this.zoneTypeRules = Object.fromEntries(ztrRes.data.map(r => [r.zone_type, r]));
      }
      if (surgeRes.data?.length) this.surgeRules = surgeRes.data;
      if (setRes.data?.length) {
        setRes.data.forEach(row => {
          if (row.setting_key && row.setting_value) {
            this.settings[row.setting_key] = { ...this.settings[row.setting_key], ...row.setting_value };
          }
        });
      }

      const activeReqs = reqRes.count || 0;
      const onlineDrvs = Math.max(1, drvRes.count || 0);
      this.demandRatio = activeReqs / onlineDrvs;
      this.loaded = true;
      this.lastLoadedAt = Date.now();
    } catch (err) {
      console.warn('[KOURI PricingEngine] Load fallback notice:', err.message);
    }
    return this;
  }

  getZoneTypeLabel(type) {
    const map = {
      quartier: 'Quartier',
      interquartier: 'Inter-Quartier',
      ville: 'Ville',
      interville: 'Inter-Ville',
      aeroport: 'Aéroport',
      zone_restreinte: 'Zone Restreinte'
    };
    return map[type] || 'Zone Standard';
  }

  _pointInRing(lng, lat, ring) {
    let inside = false;
    for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
      const xi = Number(ring[i][0]), yi = Number(ring[i][1]);
      const xj = Number(ring[j][0]), yj = Number(ring[j][1]);
      const intersect = ((yi > lat) !== (yj > lat)) && (lng < ((xj - xi) * (lat - yi)) / ((yj - yi) || 1e-12) + xi);
      if (intersect) inside = !inside;
    }
    return inside;
  }

  pointInPolygon(coord, boundary) {
    if (!Array.isArray(coord) || coord.length < 2 || !boundary) return false;
    let geom = boundary;
    if (typeof geom === 'string') {
      try { geom = JSON.parse(geom); } catch (e) { return false; }
    }
    const lng = Number(coord[0]);
    const lat = Number(coord[1]);
    if (!Number.isFinite(lng) || !Number.isFinite(lat)) return false;

    if (geom.type === 'Polygon' && Array.isArray(geom.coordinates?.[0])) {
      return this._pointInRing(lng, lat, geom.coordinates[0]);
    }
    if (geom.type === 'MultiPolygon' && Array.isArray(geom.coordinates)) {
      return geom.coordinates.some(poly => Array.isArray(poly?.[0]) && this._pointInRing(lng, lat, poly[0]));
    }
    return false;
  }

  detectZone(coord) {
    if (!coord || !this.zones.length) return null;
    const matches = this.zones.filter(z => this.pointInPolygon(coord, z.boundary));
    if (!matches.length) return null;

    const priority = { aeroport: 1, zone_restreinte: 2, quartier: 3, interquartier: 4, ville: 5, interville: 6 };
    matches.sort((a, b) => (priority[a.type] || 99) - (priority[b.type] || 99));
    return matches[0];
  }

  computeActiveSurge({ currentHour = new Date().getHours() } = {}) {
    let multiplier = 1.0;
    const reasons = [];

    const checkHourInRange = (h, startH, endH) => {
      if (startH == null || endH == null) return false;
      if (startH <= endH) return h >= startH && h < endH;
      return h >= startH || h < endH;
    };

    for (const rule of this.surgeRules) {
      const m = Number(rule.multiplier || 1);
      if (m <= 1) continue;

      let applies = false;
      if (rule.rule_key === 'rain') {
        applies = Boolean(rule.is_active);
      } else if (rule.rule_key === 'night') {
        if (rule.is_active) {
          applies = rule.mode === 'manual' ? true : checkHourInRange(currentHour, rule.start_hour, rule.end_hour);
        }
      } else if (rule.rule_key === 'high_demand') {
        if (rule.is_active) {
          applies = rule.mode === 'manual' ? true : (this.demandRatio >= Number(rule.demand_threshold || 1.5));
        }
      } else if (rule.rule_key === 'manual_override') {
        applies = Boolean(rule.is_active);
      }

      if (applies) {
        multiplier = Math.min(2.5, Math.round((multiplier * m) * 100) / 100);
        const pct = Math.round((m - 1) * 100);
        reasons.push(`${rule.label_fr} (+${pct}%)`);
      }
    }

    return {
      multiplier: Math.max(1.0, multiplier),
      reasons
    };
  }

  getCategory(categoryId = 'moto') {
    const found = this.categories.find(c => c.id === categoryId);
    if (found) return found;
    return {
      id: categoryId,
      name: categoryId === 'moto' ? 'Kouri Moto' : 'Kouri',
      base_fare: 100,
      per_km_rate: 35,
      per_minute_rate: 5,
      min_fare: 150,
      commission_rate: 0.20,
      is_active: categoryId === 'moto'
    };
  }

  formatZoneLabel(z) {
    if (!z) return 'Hors Zone Définie';
    return z.zone_number ? `Zone #${z.zone_number} — ${z.name}` : z.name;
  }

  detectCrossedZones(pickupCoord, destCoord, routeCoords = null) {
    const samplePts = [];
    if (Array.isArray(routeCoords) && routeCoords.length >= 2) {
      const step = Math.max(1, Math.floor(routeCoords.length / 14));
      for (let i = 0; i < routeCoords.length; i += step) {
        samplePts.push(routeCoords[i]);
      }
      samplePts.push(routeCoords[routeCoords.length - 1]);
    } else if (Array.isArray(pickupCoord) && Array.isArray(destCoord)) {
      const steps = 14;
      for (let i = 0; i <= steps; i++) {
        const t = i / steps;
        samplePts.push([
          Number(pickupCoord[0]) + (Number(destCoord[0]) - Number(pickupCoord[0])) * t,
          Number(pickupCoord[1]) + (Number(destCoord[1]) - Number(pickupCoord[1])) * t
        ]);
      }
    }

    const seenIds = new Set();
    const zonesCrossed = [];
    for (const pt of samplePts) {
      const z = this.detectZone(pt);
      if (z && !seenIds.has(z.id)) {
        seenIds.add(z.id);
        zonesCrossed.push(z);
      }
    }
    return {
      zonesCrossed,
      zonesCrossedCount: zonesCrossed.length || 1,
      crossedLabels: zonesCrossed.map(z => this.formatZoneLabel(z)).join(' → ')
    };
  }

  calculateTripFare({
    pickupCoord = null,
    destCoord = null,
    routeCoords = null,
    distanceKm = 3.5,
    durationMin = 12,
    categoryId = 'moto',
    includeInsurance = false
  } = {}) {
    const cat = this.getCategory(categoryId);
    const pickupZone = pickupCoord ? this.detectZone(pickupCoord) : null;
    const destZone = destCoord ? this.detectZone(destCoord) : null;
    const crossed = this.detectCrossedZones(pickupCoord, destCoord, routeCoords);
    const km = Math.max(0.3, Number(distanceKm || 0));
    const mins = Math.max(1, Number(durationMin || 0));

    let tripScope = 'quartier';
    let ruleCode = 'km_standard';
    let ruleLabel = 'Tarif kilométrique';
    let baseSubtotal = 0;
    let crossedZonesFee = 0;

    // 1. Same Zone -> Fixed Intra-Zone Price
    if (pickupZone && destZone && pickupZone.id === destZone.id && Number(pickupZone.intra_zone_price) > 0 && crossed.zonesCrossedCount <= 1) {
      tripScope = pickupZone.type;
      const ratioMult = categoryId === 'moto' ? 1 : (Number(cat.per_km_rate || 35) / 35);
      baseSubtotal = Math.round(Number(pickupZone.intra_zone_price) * ratioMult);
      ruleCode = `intra_${pickupZone.type}`;
      ruleLabel = `Trajet interne (${this.formatZoneLabel(pickupZone)}) — Tarif fixe`;
    } else if (pickupZone && destZone) {
      // 2. Check explicit Zone-to-Zone fixed matrix
      const matrixMatch = this.zonePrices.find(zp =>
        zp.category_id === categoryId &&
        ((zp.from_zone_id === pickupZone.id && zp.to_zone_id === destZone.id) ||
         (zp.from_zone_id === destZone.id && zp.to_zone_id === pickupZone.id))
      );

      if (pickupZone.type === 'aeroport' || destZone.type === 'aeroport') tripScope = 'aeroport';
      else if (pickupZone.type === 'zone_restreinte' || destZone.type === 'zone_restreinte') tripScope = 'zone_restreinte';
      else if (pickupZone.type === 'ville' || destZone.type === 'ville' || pickupZone.type === 'interville' || destZone.type === 'interville' || km >= 10) tripScope = 'interville';
      else tripScope = 'interquartier';

      if (matrixMatch && Number(matrixMatch.fixed_price) > 0) {
        baseSubtotal = Number(matrixMatch.fixed_price);
        ruleCode = 'zone_matrix';
        ruleLabel = `Tarif fixe (${this.formatZoneLabel(pickupZone)} → ${this.formatZoneLabel(destZone)})`;
      } else {
        const typeRule = this.zoneTypeRules[tripScope] || {};
        const perKm = Number(typeRule.per_km_rate ?? pickupZone.per_km_rate ?? destZone.per_km_rate ?? cat.per_km_rate ?? 35);
        const baseFare = Number(typeRule.base_fare ?? cat.base_fare ?? 100);
        const perMin = Number(typeRule.per_min_rate ?? cat.per_minute_rate ?? 5);
        const surcharge = Number(typeRule.surcharge_htg ?? Math.max(Number(pickupZone.surcharge_htg ?? 0), Number(destZone.surcharge_htg ?? 0)));
        const perCrossedFee = Number(typeRule.per_crossed_zone_htg ?? 50);
        crossedZonesFee = crossed.zonesCrossedCount > 1 ? (crossed.zonesCrossedCount - 1) * perCrossedFee : 0;
        const minFare = Number(typeRule.min_fare ?? cat.min_fare ?? 150);
        const catMult = categoryId === 'moto' ? 1 : Math.max(1.2, Number(cat.per_km_rate ?? 65) / 35);

        baseSubtotal = Math.max(minFare, Math.round((baseFare + (km * perKm) + (mins * perMin) + surcharge + crossedZonesFee) * catMult));
        ruleCode = `cross_${tripScope}`;
        ruleLabel = crossed.zonesCrossedCount > 1
          ? `${crossed.zonesCrossedCount} zones traversées (+${crossedZonesFee} HTG) • ${km.toFixed(1)} km`
          : `Tarif ${this.getZoneTypeLabel(tripScope)} + distance (${km.toFixed(1)} km)`;
      }
    } else {
      // 3. One or both points outside drawn polygons -> classify by scope & km
      const zOne = pickupZone || destZone;
      if (zOne?.type === 'aeroport') tripScope = 'aeroport';
      else if (zOne?.type === 'zone_restreinte') tripScope = 'zone_restreinte';
      else if (km >= 10) tripScope = 'interville';
      else if (zOne?.type === 'quartier') tripScope = 'interquartier'; // Exiting/entering a quartier
      else if (km >= 3.5) tripScope = 'ville';
      else tripScope = 'quartier';

      const typeRule = this.zoneTypeRules[tripScope] || {};
      const perKm = Number(typeRule.per_km_rate ?? zOne?.per_km_rate ?? cat.per_km_rate ?? 35);
      const baseFare = Number(typeRule.base_fare ?? cat.base_fare ?? 100);
      const perMin = Number(typeRule.per_min_rate ?? cat.per_minute_rate ?? 5);
      const surcharge = Number(typeRule.surcharge_htg ?? zOne?.surcharge_htg ?? 0);
      const perCrossedFee = Number(typeRule.per_crossed_zone_htg ?? 50);
      crossedZonesFee = crossed.zonesCrossedCount > 1 ? (crossed.zonesCrossedCount - 1) * perCrossedFee : 0;
      const minFare = Number(typeRule.min_fare ?? cat.min_fare ?? 150);
      const catMult = categoryId === 'moto' ? 1 : Math.max(1.2, Number(cat.per_km_rate ?? 65) / 35);

      baseSubtotal = Math.max(minFare, Math.round((baseFare + (km * perKm) + (mins * perMin) + surcharge + crossedZonesFee) * catMult));
      ruleCode = `geo_${tripScope}`;
      ruleLabel = zOne
        ? `Sortie/Entrée ${this.formatZoneLabel(zOne)} (${this.getZoneTypeLabel(tripScope)} • ${km.toFixed(1)} km)`
        : `Trajet ${this.getZoneTypeLabel(tripScope)} (${km.toFixed(1)} km)`;
    }

    // 4. Dynamic Surge (Pluie, Nuit, Forte Demande globale + Forte Demande par zone)
    const surge = this.computeActiveSurge();
    const touchedZones = [...crossed.zonesCrossed];
    if (pickupZone && !touchedZones.some(z => z.id === pickupZone.id)) touchedZones.push(pickupZone);
    if (destZone && !touchedZones.some(z => z.id === destZone.id)) touchedZones.push(destZone);

    const highDemandZones = touchedZones.filter(z => z.high_demand && Number(z.demand_multiplier || 1) > 1);
    let zoneDemandMult = 1.0;
    if (highDemandZones.length > 0) {
      highDemandZones.forEach(hz => {
        const m = Number(hz.demand_multiplier || 1.25);
        if (m > zoneDemandMult) zoneDemandMult = m;
        const pct = Math.round((m - 1) * 100);
        surge.reasons.push(`Forte demande ${this.formatZoneLabel(hz)} (+${pct}%)`);
      });
    }
    const finalSurgeMult = Math.min(2.5, Math.round((surge.multiplier * zoneDemandMult) * 100) / 100);
    const grossFare = Math.round((baseSubtotal * finalSurgeMult) / 10) * 10 || baseSubtotal;

    // 5. Commission (Internal Admin/Accounting ONLY — never shown to Driver!) & Driver Net
    const commissionRate = Number(cat.commission_rate ?? 0.20);
    const commissionAmount = Math.round(grossFare * commissionRate);
    const driverNetFare = Math.max(0, grossFare - commissionAmount);

    // 6. Optional Insurance (10% on Rider side only)
    const insCfg = this.settings.insurance || { enabled: true, rate: 0.10 };
    const insuranceRate = insCfg.enabled ? Number(insCfg.rate ?? 0.10) : 0;
    const insuranceFee = (includeInsurance && insCfg.enabled) ? Math.round(grossFare * insuranceRate) : 0;
    const clientTotal = grossFare + insuranceFee;

    const pickupZoneName = pickupZone ? this.formatZoneLabel(pickupZone) : (km < 3.5 ? 'Zone Locale' : 'Hors Zone Définie');
    const pickupZoneType = pickupZone ? pickupZone.type : tripScope;
    const destZoneName = destZone ? this.formatZoneLabel(destZone) : (km < 3.5 ? 'Zone Locale' : 'Hors Zone Définie');
    const destZoneType = destZone ? destZone.type : tripScope;

    return {
      categoryId,
      distanceKm: km,
      durationMin: mins,
      pickupZone,
      destZone,
      pickupZoneName,
      pickupZoneType,
      pickupZoneTypeLabel: this.getZoneTypeLabel(pickupZoneType),
      destZoneName,
      destZoneType,
      destZoneTypeLabel: this.getZoneTypeLabel(destZoneType),
      zonesCrossedCount: crossed.zonesCrossedCount,
      zonesCrossedLabels: crossed.crossedLabels || `${pickupZoneName} → ${destZoneName}`,
      crossedZonesFee,
      tripScope,
      tripScopeLabel: this.getZoneTypeLabel(tripScope),
      ruleCode,
      ruleLabel,
      baseSubtotal,
      surgeMultiplier: finalSurgeMult,
      surgeReasons: surge.reasons,
      grossFare,
      insuranceRate,
      insuranceFee,
      clientTotal,
      commissionRate,
      commissionAmount,
      driverNetFare
    };
  }
}

window.kouriPricingEngine = new KouriPricingEngine();
