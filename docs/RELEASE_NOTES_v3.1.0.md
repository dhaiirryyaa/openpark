# OpenPark v3.1.0 Platform Release Notes

## Major Milestone Overview
OpenPark v3.1.0 brings dynamic EV charger load balancing, EWMA occupancy smoothing, subterranean air-quality ventilation telemetry, ANPR glare confidence compensation, and dedicated smart-parking facility UX enhancements.

### Key Highlights
- **EV Load Balancing & Queueing**: Priority-weighted kW distribution (`ev_load_balancer.py`) and frontend queue wait estimator (`ev_queue_estimator.js`).
- **EWMA Occupancy Smoothing**: Noise-resistant live vacancy counter smoothing (`occupancy_ewma.py`).
- **Underground Air Quality & ANPR**: Subterranean CO/CO2 jet-fan duty estimator (`garage_ventilation.py`) and low-light ANPR OCR confidence calibration (`anpr_glare_adjuster.py`).
- **Smart Parking Experience**: Full restoration of OpenPark command island, control center, AI copilot, and smart facility cards in the dark charcoal & mint theme.
- **Cache Invalidation**: Service Worker cache updated to `v77-v3.1.0-release`.
- **Test Suite**: 103 passing automated unit & API tests with 100% pass rate.
