# EV Charger Queue Orchestration Developer Guide

OpenPark coordinates electric vehicle charging bays and parking availability using client-side wait-time estimation paired with backend grid load balancing.

## Client Wait-Time Helper
```javascript
import { estimateEvQueueWait } from '/app/js/utils/ev_queue_estimator.js';
const est = estimateEvQueueWait(3, 2, 28);
// { estimatedWaitMin: 42, statusLabel: 'Busy Hub' }
```

## Backend Grid Allocation
Use `balance_ev_charger_power` from `backend.algorithms.ev_load_balancer`:
- Validates payloads through `validate_ev_queue_payload`.
- Enforces `min_guarantee_kw = 7.4` while capping total draw below station `total_grid_kw`.
