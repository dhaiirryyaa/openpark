# ADR-013: Hydraulic Puzzle Stacker Cycle Scheduling and Dimension Checks

## Context
High-density automated puzzle garages stack 2 to 6 vertical tiers and require pre-dispatch clearance validation so oversized SUVs are routed to surface or standard bays without blocking lift shafts.

## Decision
1. **Dimension & Weight Envelope Checks**: Client helper `checkVehicleClearance` (`app/js/utils/vehicle_clearance.js`) validates vehicle height, width, and weight prior to reservation issuance.
2. **Deterministic Lift Cycle Estimator**: `estimate_stacker_cycle_seconds` (`backend/algorithms/hydraulic_stacker.py`) accounts for vertical travel speed, horizontal pallet shifts, and mechanical lock settling time.

## Consequences
- Zero mechanical lift stall events from oversized vehicles.
- Accurate pickup countdown timers for drivers waiting at lobby retrieval kiosks.
