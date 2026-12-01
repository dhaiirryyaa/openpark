# ADR-012: Dynamic EV Charger Load Balancing and EWMA Occupancy Smoothing

## Context
Simultaneous fast-charging sessions in high-density urban hubs can exceed transformer feeder ratings, while raw inductive-loop vehicle sensors suffer from transient false-negative pulses.

## Decision
1. **Priority-Weighted Load Balancing**: Allocate total substation feeder capacity proportionally across active bays with a hard `7.4 kW` floor guarantee (`backend/algorithms/ev_load_balancer.py`).
2. **EWMA Telemetry Filtering**: Smooth raw occupancy counts via exponential weighted moving averages (`alpha = 0.35`, `backend/algorithms/occupancy_ewma.py`) to eliminate UI bay count flicker.

## Consequences
- Zero transformer trip events under peak evening demand.
- Stable real-time vacancy percentages in both the Driver Web App and Operator Dashboard.
