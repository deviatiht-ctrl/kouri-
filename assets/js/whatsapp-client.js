/**
 * ======================================================================
 * KOURI + — Frontend WhatsApp Notification Helper (whatsapp-client.js)
 * Calls the secure backend proxy to trigger automated French WhatsApp messages.
 * Uses keepalive so triggers fired before navigation are never aborted.
 * Never exposes CVISUAL_WA_API_KEY in the browser!
 * ======================================================================
 */

class WhatsAppClient {
  constructor() {
    this.endpoint = '/api/whatsapp/notify-event';
  }

  async sendEvent(eventType, payload = {}) {
    if (!payload || !payload.phone) {
      console.debug('[KOURI WA] No recipient phone for event:', eventType);
      return false;
    }

    try {
      const res = await fetch(this.endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        keepalive: true,
        body: JSON.stringify({
          event: eventType,
          data: payload
        })
      });

      if (res.ok) {
        const json = await res.json();
        console.log(`[KOURI WA] Dispatched ${eventType} to ${payload.phone}:`, json);
        return json;
      }
    } catch (err) {
      console.warn(`[KOURI WA] Could not reach backend WhatsApp proxy:`, err.message);
    }
    return false;
  }

  // 1. Welcome upon registration (Client or Chauffeur)
  async notifyWelcome(user = {}) {
    const isDriver = user.role === 'driver';
    return this.sendEvent(isDriver ? 'welcome_driver' : 'welcome_rider', {
      phone: user.phone,
      name: user.full_name || (isDriver ? 'Cher chauffeur' : 'Cher client'),
      email: user.email || '',
      status: user.status || (isDriver ? 'pending' : 'approved'),
      vehicle: user.vehicle || '',
      plate: user.plate || ''
    });
  }

  // 2. Admin approves driver dossier
  async notifyDriverApproved(driver = {}) {
    return this.sendEvent('driver_approved', {
      phone: driver.phone,
      name: driver.full_name || 'Cher chauffeur'
    });
  }

  // 3. Admin rejects driver dossier
  async notifyDriverRejected(driver = {}, reason = '') {
    return this.sendEvent('driver_rejected', {
      phone: driver.phone,
      name: driver.full_name || 'Cher chauffeur',
      reason: reason || driver.rejection_reason || ''
    });
  }

  // 4. Rider creates a subscription
  async notifySubscriptionCreated(sub = {}) {
    return this.sendEvent('subscription_created', {
      phone: sub.rider_phone,
      name: sub.rider_name || 'Cher client',
      planName: sub.plan_name,
      planPrice: sub.plan_price,
      ridesTotal: sub.rides_total,
      scheduleSlot: sub.schedule_slot,
      status: sub.status || 'active',
      driverName: sub.driver_name || '',
      driverPhone: sub.driver_phone || '',
      plate: sub.driver_plate || ''
    });
  }

  // 5. Admin activates a pending subscription
  async notifySubscriptionActivated(sub = {}) {
    return this.sendEvent('subscription_activated', {
      phone: sub.rider_phone,
      name: sub.rider_name || 'Cher client',
      planName: sub.plan_name
    });
  }

  // 6. Dedicated driver assigned to subscription (notifies BOTH client and driver)
  async notifySubscriptionDriverAssigned(sub = {}) {
    const calls = [];
    if (sub.rider_phone) {
      calls.push(this.sendEvent('subscription_driver_assigned', {
        phone: sub.rider_phone,
        name: sub.rider_name || 'Cher client',
        planName: sub.plan_name,
        driverName: sub.driver_name,
        driverPhone: sub.driver_phone,
        vehicle: sub.driver_vehicle,
        plate: sub.driver_plate,
        scheduleSlot: sub.schedule_slot
      }));
    }
    if (sub.driver_phone) {
      calls.push(this.sendEvent('driver_subscriber_assigned', {
        phone: sub.driver_phone,
        driverName: sub.driver_name,
        riderName: sub.rider_name,
        riderPhone: sub.rider_phone,
        planName: sub.plan_name,
        scheduleSlot: sub.schedule_slot
      }));
    }
    return Promise.allSettled(calls);
  }

  // 7. Ride Requested / Booked (Client receives PIN code)
  async notifyRideRequested(ride = {}) {
    return this.sendEvent('ride_requested', {
      phone: ride.rider_phone,
      name: ride.rider_name,
      rideId: ride.id,
      tripCode: ride.trip_code || ride.otp_code,
      address: ride.pickup_address,
      destination: ride.destination_address || '',
      fare: ride.fare || ride.estimated_fare || ''
    });
  }

  // 8. Driver Accepts Ride (Notifies BOTH Client & Driver with pickup location & GPS link)
  async notifyRideAccepted(ride = {}, driver = {}) {
    const vehicleLabel = driver.vehicle_make
      ? `${driver.vehicle_make} ${driver.vehicle_model || ''}`.trim()
      : (ride.vehicle_info || 'Véhicule KOURI');
    const driverName = driver.full_name || ride.driver_name || 'Chauffeur KOURI';
    const driverPhone = driver.phone || ride.driver_phone || '';
    const plate = driver.vehicle_plate || ride.vehicle_plate || '';

    const calls = [];
    if (ride.rider_phone) {
      calls.push(this.sendEvent('driver_assigned', {
        phone: ride.rider_phone,
        driverName,
        driverPhone,
        vehicle: vehicleLabel,
        plate,
        tripCode: ride.trip_code || ride.otp_code || ''
      }));
    }
    if (driverPhone) {
      const commRate = Number(ride.commission_rate ?? 0.20);
      const grossFare = Number(ride.fare || ride.estimated_fare || 0);
      const netEarnings = ride.driver_net_fare != null && Number(ride.driver_net_fare) > 0
        ? Math.round(Number(ride.driver_net_fare))
        : (grossFare > 0 ? Math.round(grossFare * (1 - commRate)) : '');
      calls.push(this.sendEvent('driver_ride_accepted', {
        phone: driverPhone,
        driverName,
        riderName: ride.rider_name || 'Passager KOURI',
        riderPhone: ride.rider_phone || '',
        address: ride.pickup_address || '',
        destination: ride.destination_address || '',
        pickupLat: ride.pickup_lat,
        pickupLng: ride.pickup_lng,
        netEarnings
      }));
    }
    return Promise.allSettled(calls);
  }

  // 9. Driver Arrived on pickup spot (Notifies Client)
  async notifyDriverArrived(ride = {}, driver = {}) {
    return this.sendEvent('driver_arrived', {
      phone: ride.rider_phone,
      driverName: driver.full_name || ride.driver_name || 'Votre chauffeur KOURI',
      plate: driver.vehicle_plate || ride.vehicle_plate || '',
      tripCode: ride.trip_code || ride.otp_code || ''
    });
  }

  // 10. Trip Started after PIN check (Notifies Client)
  async notifyRideStarted(ride = {}) {
    return this.sendEvent('ride_started', {
      phone: ride.rider_phone,
      destination: ride.destination_address || ''
    });
  }

  // 11. Trip Completed & Receipt (Notifies BOTH Client & Driver — net-only to driver)
  async notifyRideCompleted(ride = {}, driver = {}) {
    const fare = Number(ride.fare || ride.estimated_fare || 0);
    const commRate = Number(ride.commission_rate ?? 0.20);
    const netEarnings = ride.driver_net_fare != null && Number(ride.driver_net_fare) > 0
      ? Math.round(Number(ride.driver_net_fare))
      : Math.round(fare * (1 - commRate));
    const driverPhone = driver.phone || ride.driver_phone || '';

    const calls = [];
    if (ride.rider_phone) {
      calls.push(this.sendEvent('ride_completed', {
        phone: ride.rider_phone,
        fare,
        distance: ride.distance_km || '',
        destination: ride.destination_address || ''
      }));
    }
    if (driverPhone) {
      calls.push(this.sendEvent('driver_ride_completed', {
        phone: driverPhone,
        driverName: driver.full_name || ride.driver_name || 'Chauffeur',
        netEarnings
      }));
    }
    return Promise.allSettled(calls);
  }

  // 12. SOS Emergency Alert
  async notifySosAlert(payload = {}) {
    return this.sendEvent('sos_alert', {
      phone: payload.phone,
      name: payload.name,
      address: payload.address
    });
  }
}

window.whatsappClient = new WhatsAppClient();
