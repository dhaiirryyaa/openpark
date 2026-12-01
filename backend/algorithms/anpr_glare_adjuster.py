"""
OpenPark - ANPR Camera Glare & Low-Light Confidence Adjuster
Calibrates license plate OCR confidence under nighttime headlamp glare or rain blur.
"""

from typing import Dict, Any


def adjust_anpr_confidence(
    raw_ocr_confidence: float,
    lux_level: float = 250.0,
    glare_index: float = 0.0,
) -> Dict[str, Any]:
    """
    Applies illumination and specular glare penalties to raw OCR probability.
    Recommends manual/RFID fallback when adjusted confidence drops below 0.72.
    """
    conf = min(1.0, max(0.0, float(raw_ocr_confidence)))
    lux = max(0.0, float(lux_level))
    glare = min(1.0, max(0.0, float(glare_index)))

    low_light_penalty = 0.14 if lux < 35.0 else (0.05 if lux < 100.0 else 0.0)
    glare_penalty = glare * 0.28

    adjusted = round(max(0.0, conf - low_light_penalty - glare_penalty), 3)
    requires_fallback = adjusted < 0.72

    return {
        "adjusted_confidence": adjusted,
        "low_light_penalty": round(low_light_penalty, 3),
        "glare_penalty": round(glare_penalty, 3),
        "requires_fallback": requires_fallback,
    }
