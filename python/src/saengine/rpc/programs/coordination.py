# SAEngine: Structural Analysis Engine
# Copyright (C) 2026 SAEngine contributors
# SPDX-License-Identifier: AGPL-3.0-only
"""Coordination's JSON-RPC methods (registered by :mod:`saengine.rpc.host`).

- ``mep/report`` ``{projectRoot, outDir?, mepText?}`` -> the MEP coordination report
- ``mep/suggestSleeves`` ``{projectRoot, mepText?, allowance?}`` -> sleeves for the clashes
- ``mep/importIfc`` ``{projectRoot, path, copy?}`` -> what an MEP IFC model holds
- ``mep/coordinate`` ``{projectRoot, mepText?, tests?}`` -> clash tests run, issues merged
- ``mep/exportBcf`` ``{projectRoot, path, mepText?, issues?}`` -> ``{path, topics}`` BCF 3.0
- ``mep/importBcf`` ``{projectRoot, path, mepText?}`` -> ``{coordination, counts}``
- ``mep/checkIds`` ``{projectRoot, mepText?}`` -> IDS checks (IfcTester), issues merged
- ``office/fabrication`` ``{projectRoot, write?}`` -> the MEP runs detailed to LOD 400, the spool
  sheets written (:mod:`saengine.mep.fabrication`; worker)
"""

from __future__ import annotations

from pathlib import Path
from typing import Any

from saengine.rpc.common import _mep_call, register_mep_systems
from saengine.rpc.shared import _first_line


def mep_report(
    project_root: str, out_dir: str | None = None, mep_text: str | None = None
) -> dict[str, Any]:
    """The MEP coordination report (``saengine.mep.mep_report``), or ``{"problems"}``."""
    from saengine.codes.registry import recording_tables
    from saengine.mep import mep_report as report

    # R3: the code pack tables the coordination read (``codeTables``), for its summary's
    # settings stamp (a ramp slope made the MEP "not checked").
    with recording_tables() as read:
        result = _mep_call(lambda: report(project_root, out_dir, mep_text))
    if isinstance(result, dict) and "openings" in result:
        result = {**result, "codeTables": sorted(read)}
    return result


def mep_suggest_sleeves(
    project_root: str, mep_text: str | None = None, allowance: float | None = None
) -> dict[str, Any]:
    """Sleeves and openings that would coordinate the clashes (``{openings, notes}``)."""
    from saengine.mep import mep_suggest_sleeves as suggest

    return _mep_call(
        lambda: suggest(project_root, 25.0 if allowance is None else allowance, mep_text)
    )


def mep_import_ifc(project_root: str, path: str, copy: bool = False) -> dict[str, Any]:
    """What an MEP IFC model holds (its discipline and elements), for 07 MEP's model list."""
    from saengine.mep import mep_import_ifc as inspect

    try:
        return inspect(project_root, path, copy)
    except (OSError, RuntimeError, ValueError) as error:
        return {"problems": [f"{Path(path).name}: {_first_line(error)}"]}


def mep_coordinate(
    project_root: str, mep_text: str | None = None, tests: list[str] | None = None
) -> dict[str, Any]:
    """Runs the clash tests and merges their clashes into the coordination issues
    (``saengine.mep.coordination.coordinate``), or ``{"problems"}``."""
    from saengine.mep.coordination import coordinate

    try:
        return coordinate(project_root, mep_text, tests)
    except (OSError, RuntimeError, ValueError) as error:
        return {"problems": [_first_line(error)]}


def _coordination(project_root: str, mep_text: str | None) -> Any:
    from saengine.library.mep import MEP_FILE, parse
    from saengine.mep.coordination import coordination_of

    if mep_text is None:
        try:
            mep_text = (Path(project_root) / MEP_FILE).read_text(encoding="utf-8")
        except OSError:
            mep_text = None
    mep = parse(mep_text)
    return mep, coordination_of(mep)


def mep_export_bcf(
    project_root: str, path: str, mep_text: str | None = None, issues: list[str] | None = None
) -> dict[str, Any]:
    """Writes the coordination issues (``issues``: their ids, else all) to the BCF 3.0 file
    ``path``: ``{"path", "topics"}`` or ``{"problems"}``."""
    from saengine.mep.bcf import export_bcf

    try:
        mep, coordination = _coordination(project_root, mep_text)
        files = ["SAEngine model"] + [m.path for m in mep.ifcModels]
        files += [m.path for m in coordination.models]
        Path(path).write_bytes(export_bcf(coordination, files, issues))
    except (OSError, ValueError) as error:
        return {"problems": [_first_line(error)]}
    count = len([i for i in coordination.issues if issues is None or i.id in issues])
    return {"path": path, "topics": count}


def mep_import_bcf(project_root: str, path: str, mep_text: str | None = None) -> dict[str, Any]:
    """Merges the topics of the BCF file ``path`` into the coordination issues:
    ``{"coordination", "counts"}`` or ``{"problems"}``."""
    import zipfile
    from xml.etree.ElementTree import ParseError

    from saengine.mep.bcf import merge_bcf, read_bcf

    try:
        _, coordination = _coordination(project_root, mep_text)
        topics = read_bcf(Path(path).read_bytes())
        merged, counts = merge_bcf(coordination, topics)
    except (OSError, ValueError, zipfile.BadZipFile, ParseError) as error:
        return {"problems": [_first_line(error)]}
    return {
        "coordination": merged.model_dump(mode="json", by_alias=True, exclude_none=True),
        "counts": counts,
    }


def mep_check_ids(project_root: str, mep_text: str | None = None) -> dict[str, Any]:
    """Checks the models against the coordination's IDS files (``saengine.mep.ids``):
    ``{"coordination", "results", "counts", "notes"}`` or ``{"problems"}`` (also when
    IfcTester is not installed)."""
    from saengine.mep.ids import check_ids

    try:
        return check_ids(project_root, mep_text)
    except (OSError, RuntimeError, ValueError) as error:
        return {"problems": [_first_line(error)]}


def fabrication(args: dict[str, Any]) -> dict[str, Any]:
    from saengine.mep.fabrication import run_for_project

    return run_for_project(args["projectRoot"], args.get("write", True) is not False)


def register(server: Any) -> None:
    """Adds Coordination's methods."""
    from saengine.rpc.host import _in_worker, _plain

    register_mep_systems(server)

    @server.feature("mep/report")
    def _mep_report(params: Any) -> dict[str, Any]:
        args = _plain(params)
        return mep_report(args["projectRoot"], args.get("outDir"), args.get("mepText"))

    @server.feature("mep/suggestSleeves")
    def _mep_suggest_sleeves(params: Any) -> dict[str, Any]:
        args = _plain(params)
        return mep_suggest_sleeves(args["projectRoot"], args.get("mepText"), args.get("allowance"))

    @server.feature("mep/importIfc")
    def _mep_import_ifc(params: Any) -> dict[str, Any]:
        args = _plain(params)
        return mep_import_ifc(args["projectRoot"], args["path"], bool(args.get("copy")))

    @server.feature("mep/coordinate")
    @_in_worker
    def _mep_coordinate(params: Any) -> dict[str, Any]:
        args = _plain(params)
        return mep_coordinate(args["projectRoot"], args.get("mepText"), args.get("tests"))

    @server.feature("mep/exportBcf")
    def _mep_export_bcf(params: Any) -> dict[str, Any]:
        args = _plain(params)
        return mep_export_bcf(
            args["projectRoot"], args["path"], args.get("mepText"), args.get("issues")
        )

    @server.feature("mep/importBcf")
    def _mep_import_bcf(params: Any) -> dict[str, Any]:
        args = _plain(params)
        return mep_import_bcf(args["projectRoot"], args["path"], args.get("mepText"))

    @server.feature("mep/checkIds")
    @_in_worker
    def _mep_check_ids(params: Any) -> dict[str, Any]:
        args = _plain(params)
        return mep_check_ids(args["projectRoot"], args.get("mepText"))

    @server.feature("office/fabrication")
    @_in_worker
    def _office_fabrication(params: Any) -> dict[str, Any]:
        return fabrication(_plain(params))
