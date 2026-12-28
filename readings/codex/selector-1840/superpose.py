"""Lossless pitch constraints for the A/084 v1 hypothesis.

A coefficient multiplies an angular displacement, all measured in the same
positive sense. No absolute phase or tooth counts. The two central wheels are
distinct. The plan alone cannot give a complete three-dimensional train.
"""
from fractions import Fraction as Q


def solve(rows):
    """Solve the small set of rotational constraints exactly, rejecting a jam."""
    keys = sorted({var for terms, _ in rows for var in terms})
    matrix = [[Q(terms.get(k, 0)) for k in keys] + [Q(val)] for terms, val in rows]
    rank = 0
    for j in range(len(keys)):
        for r in range(rank, len(matrix)):
            if matrix[r][j]:
                break
        else:
            continue
        matrix[rank], matrix[r] = matrix[r], matrix[rank]
        pivot = matrix[rank][j]
        reduced = matrix[rank] = [v / pivot for v in matrix[rank]]
        for k, row in enumerate(matrix):
            if k != rank and row[j]:
                matrix[k] = [a-row[j]*b for a, b in zip(row, reduced)]
        rank += 1
    if any(not any(row[:-1]) and row[-1] for row in matrix):
        raise ValueError("Incompatible drive constraints")
    if rank != len(keys):
        raise ValueError("Free shaft in transmission")
    return {k: matrix[j][-1] for j, k in enumerate(keys)}


def train(i, j, *, radius=13, reverse_first=False, merge_outputs=False):
    """Two locked input readings. The carrier spins about its axis, the planet
    turns relative to the carrier. Its spin is expressed at the side-wheel scale.
    """
    if radius <= 0:
        raise ValueError("Central radius must be positive")
    equations = [
        ({"R1": 1}, i), ({"R3": 1}, j),
        ({"R1": 1, "idler": 1}, 0),
        ({"idler": -1 if reverse_first else 1, "d4": 3}, 0),
        ({"R3": 1, "f4": 3}, 0),
        ({"d4": 1, "carrier": -1, "planet": 1}, 0),
        ({"f4": 1, "carrier": -1, "planet": -1}, 0),
        ({"carrier": 3, "shaft": 1}, 0),
        ({"shaft": 2, "number": radius}, 0),
        ({"shaft": 2, "intermediate": 1}, 0),
        ({"intermediate": 1, "complement": radius}, 0),
    ]
    if merge_outputs:
        equations.append(({"number": 1, "complement": -1}, 0))
    return solve(equations)
