"""610/630 分制换算工具。"""

SCALE_610 = 610
SCALE_630 = 630


def to_630(score_610: float | int | None) -> int | None:
    if score_610 is None:
        return None
    return round(float(score_610) * SCALE_630 / SCALE_610)


def equiv_object(record: dict) -> dict:
    out = {}
    for key in ("score", "score_boarding", "score_day"):
        if key in record and record[key] is not None:
            out[key] = to_630(record[key])
    return out
