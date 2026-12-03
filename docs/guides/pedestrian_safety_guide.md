# Indoor Pedestrian Crosswalk Safety Scoring Guide

OpenPark monitors enclosed parking ramps and pedestrian lobby crossings using time-to-impact collision risk scoring (`backend/algorithms/pedestrian_safety.py`).

## Alert Tiers
- **clear** (`risk_score < 0.35`): Safe braking distance margin.
- **caution** (`0.35 <= risk_score < 0.70`): Flash overhead yellow crosswalk beacons.
- **critical** (`risk_score >= 0.70`): Trigger audible garage warning and HUD alert.

## Validation
All telemetry events pass through `validate_pedestrian_alert_payload` before ingestion into `PedestrianAlertModel`.
