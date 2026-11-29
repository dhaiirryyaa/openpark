# ADR-011: Multi-Floor Underground RF Attenuation Modeling and Ultrasonic Acoustic Docking

## Context
In deep underground multistory parking garages (e.g. Forum South Bangalore, Phoenix Marketcity B2/B3), GPS signals attenuate completely through reinforced concrete floor slabs ($~14.5\text{ dB}$ per slab). Drivers require micro-clearance assistance when parking in tight, compact mechanical bays with pillars.

## Decision
1. **Concrete RF Path Loss Model**: We adopt an empirical multi-wall path loss equation ($L = 20\log_{10}(d) + 20\log_{10}(f) - 27.55 + N \cdot L_{slab}$) to dynamically weigh BLE and Wi-Fi RSSI signals as vehicles transition across subterranean garage ramps.
2. **Temperature-Compensated Acoustic Docking**: We implement ultrasonic time-of-flight echo processing with dynamic speed-of-sound scaling ($v = 331.3\sqrt{1 + T/273.15}$) to provide sub-centimeter obstacle clearance alerts during tight docking maneuvers.

## Consequences
- Guaranteed smooth subterranean dead-reckoning handoffs.
- Sub-100 millisecond acoustic alarm feedback loop preventing bumper scrapes in confined parking spaces.
