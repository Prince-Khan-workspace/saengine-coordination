# SAEngine Coordination

An engineer brings the building services together with the structure: imports consultants' IFC models, runs clash tests, tracks issues and manages shafts, sleeves and openings. The program checks openings through beams, slabs and walls, and groups the services into connected systems. It also holds the equipment that loads the floors and the fabrication detailing of routed services.

> **Status: first export, 0.1.0.** This repository holds the code of SAEngine Coordination: its Python modules, its screens, its tests and its program definition; the history of its files comes from [saengine](https://github.com/Prince-Khan-workspace/saengine), at commit `8321d9e94659`. Exported files are edited there and arrive here with the next export; this repository's own files are described in [AGENTS.md](AGENTS.md).

## Tabs

| Tab | What is on it |
| --- | --- |
| **3D Overlay** | Today this is a 2D storey plan with equipment, shafts, sleeves and clash marks, plus the ribbon's view tools. The 3D overlay in the wireframe has no screen of its own in the MEP editor. |
| **Clash Matrix** | Clash tests between element sets, clash results, sleeve suggestions, opening checks, and the clearance and penetration tools. |
| **Issues** | Issues with status, priority, assignee and comments, BCF import and export, and IDS checks. |
| **Systems** | The system browser by classification, system totals, connectivity warnings, and the zoning, balancing, fabrication, commissioning and maintenance tools. |

## What the code already does

These exist in the single app today and move here.

- Finds clashes between imported MEP IFC models and the structure, and treats a crossing as coordinated when a large enough sleeve or opening, or a shaft, is there. ([clash.py](https://github.com/Prince-Khan-workspace/saengine/blob/beta/python/src/saengine/mep/clash.py))
- Runs clash tests between structure, architecture, MEP discipline models and other IFC models, and merges the results into an issue list. ([coordination.py](https://github.com/Prince-Khan-workspace/saengine/blob/beta/python/src/saengine/mep/coordination.py))
- Exports issues as BCF 3.0 and imports BCF 3.0 and 2.1. ([bcf.py](https://github.com/Prince-Khan-workspace/saengine/blob/beta/python/src/saengine/mep/bcf.py))
- Checks models against IDS files when the optional IfcTester package is installed. ([ids.py](https://github.com/Prince-Khan-workspace/saengine/blob/beta/python/src/saengine/mep/ids.py))
- Checks sleeves and openings through concrete beams, slabs and walls, and reports large beam openings as needing a detailed design, which it does not do. ([openings.py](https://github.com/Prince-Khan-workspace/saengine/blob/beta/python/src/saengine/mep/openings.py))
- Connects ducts, pipes, trays and equipment into systems, totals flows and loads, and reports open ends, size mismatches and direction conflicts. ([systems.py](https://github.com/Prince-Khan-workspace/saengine/blob/beta/python/src/saengine/mep/systems.py))
- Turns equipment, tanks and plant weights into loads for the analysis model. ([loads.py](https://github.com/Prince-Khan-workspace/saengine/blob/beta/python/src/saengine/mep/loads.py))
- Details fittings, cut pieces, spools and hangers for routed services and writes DXF spool sheets and CSV lists. ([fabrication.py](https://github.com/Prince-Khan-workspace/saengine/blob/beta/python/src/saengine/mep/fabrication.py))
- Shows clash tests, IFC models, IDS files and issues with their status in the MEP editor. ([coordinationView.ts](https://github.com/Prince-Khan-workspace/saengine/blob/beta/workbench/src/vs/workbench/contrib/saengineMep/browser/coordinationView.ts))

## Project files

**Edits or publishes**

- The storyUses, equipment, openings, shafts, ifcModels, contentsAs and coordination parts of 07 MEP/mep.json, which is one file shared by all five MEP programs today
- Imported service models in 07 MEP/IFC/
- 07 MEP/fabrication.json, opened from the Office Tools window today, and the sheets and lists in 11 Exports/MEP Fabrication
- Registers and reports from ribbon tools, written to 11 Exports or 07 MEP/exports on request
- 07 MEP/mep.results/summary.json, which holds one summary for all the services today; Run All in the Hub also writes it
- To publish: accepted openings and shafts, opening checks, system totals and clash status

**Reads, never edits**

| What | From |
| --- | --- |
| Storeys, beams, slabs, walls and columns (06 BIM/bim.json) | [SAEngine 3D BIM](https://github.com/Prince-Khan-workspace/saengine-bim) |
| Architecture and rooms (05 Floor Plan/architecture.json) | [SAEngine Floor Plan](https://github.com/Prince-Khan-workspace/saengine-floorplan) |
| Object types and materials (04 Objects/objects.json, 03 Materials/materials.json) | [SAEngine Libraries](https://github.com/Prince-Khan-workspace/saengine-libraries) |
| Ground level and code pack (02 Project Settings/project-settings.json) | [SAEngine Codes](https://github.com/Prince-Khan-workspace/saengine-codes) |
| The analysis model and member forces for the opening checks (08 FEM/model.osmodel and 08 FEM/model.results) | [SAEngine FEM](https://github.com/Prince-Khan-workspace/saengine-fem) |
| Foundations for the structural model used in clash tests (09 Substructure/substructure.json) | [SAEngine Substructure](https://github.com/Prince-Khan-workspace/saengine-substructure) |
| Pipes, risers and tanks | [SAEngine Plumbing](https://github.com/Prince-Khan-workspace/saengine-plumbing) |
| Ducts and plant | [SAEngine HVAC](https://github.com/Prince-Khan-workspace/saengine-hvac) |
| Equipment, risers and trays | [SAEngine Electrical](https://github.com/Prince-Khan-workspace/saengine-electrical) |
| Fire mains, risers, pumps and tanks | [SAEngine Fire](https://github.com/Prince-Khan-workspace/saengine-fire) |

## The work, in order

1. Move code_pack, rooms, routing, geometry and uses from the mep package into [SAEngine Core](https://github.com/Prince-Khan-workspace/saengine-core): the discipline programs or the shared data model import them.
2. Split mep.loads: the load distribution goes to [SAEngine Core](https://github.com/Prince-Khan-workspace/saengine-core) for FEM and the exporters to use, and the weights come from each program's published results. Move the system analysis used by the IFC export in saengine.library, and the BCF code that Floor Plan and 3D BIM import, into the core as well.
3. Divide 07 MEP/mep.json by owner in the project store, so that each MEP program is the only editor of its own data and existing projects still open.
4. Define how a discipline program requests a sleeve or opening and how Coordination accepts it, since every service proposes openings today.
5. Include the services designed in the discipline programs in the clash tests; the tests compare imported MEP IFC models today.
6. Move the containment, power, mechanical equipment, drainage and fixture ribbon tools to their own programs. Correct the penetration tools, which read coordination.penetrations, a list the data model does not have.
7. Reduce the MEP editor to the four tabs, move its shared plan, form and results parts to [SAEngine Shell](https://github.com/Prince-Khan-workspace/saengine-shell), add the 3D overlay with the shell's viewer, then move the tests and build the installer.

## Done when

- [ ] The program installs, imports an IFC model and runs a clash test with no other SAEngine program installed.
- [ ] The import check reports no import from the mep package into another program.
- [ ] The sample project gives the same clashes, opening checks and system warnings as the single app.
- [ ] A sleeve requested in Plumbing appears here for acceptance, and the accepted opening is visible to the structural programs.

## What has to be untangled first

26 imports in this program's code reach into another program today.

| With | Imports | Repair |
| --- | ---: | --- |
| [SAEngine FEM](https://github.com/Prince-Khan-workspace/saengine-fem) | 8 | Move the concrete and slab opening rules and equipment seismic forces into [SAEngine Core](https://github.com/Prince-Khan-workspace/saengine-core); read member forces and the model's source stamp from FEM's published results. |
| [SAEngine Plumbing](https://github.com/Prince-Khan-workspace/saengine-plumbing) | 6 | Read tank weights from Plumbing's published results; move the building reader, fixture-unit functions and occupancy tables into [SAEngine Core](https://github.com/Prince-Khan-workspace/saengine-core). |
| [SAEngine Electrical](https://github.com/Prince-Khan-workspace/saengine-electrical) | 5 | Read equipment weights and demand from Electrical's published results; three of the five come from ribbon tools that belong in [SAEngine Electrical](https://github.com/Prince-Khan-workspace/saengine-electrical). |
| [SAEngine HVAC](https://github.com/Prince-Khan-workspace/saengine-hvac) | 4 | Read plant weights and airflows from HVAC's published results; move the HVAC use tables into [SAEngine Core](https://github.com/Prince-Khan-workspace/saengine-core). |
| [SAEngine Fire](https://github.com/Prince-Khan-workspace/saengine-fire) | 1 | Read pump and tank weights from Fire's published results. |
| [SAEngine Hub](https://github.com/Prince-Khan-workspace/saengine-hub) | 1 | Read the analysis source stamp through the project store instead of pipeline.status. |
| [SAEngine Substructure](https://github.com/Prince-Khan-workspace/saengine-substructure) | 1 | Read the foundations through the project store instead of calling substructure.handover. |

<details>
<summary>Code that moves in</summary>

| Path in the single app | What |
| --- | --- |
| [`python/src/saengine/mep`](https://github.com/Prince-Khan-workspace/saengine/tree/beta/python/src/saengine/mep) | Clash, issues, BCF, IDS, openings, systems and fabrication; the helpers shared by several programs go to [SAEngine Core](https://github.com/Prince-Khan-workspace/saengine-core) first |
| [`python/src/saengine/features/mep_clash.py`](https://github.com/Prince-Khan-workspace/saengine/blob/beta/python/src/saengine/features/mep_clash.py) | Ribbon tools for clash detection |
| [`python/src/saengine/features/mep_coordination.py`](https://github.com/Prince-Khan-workspace/saengine/blob/beta/python/src/saengine/features/mep_coordination.py) | Ribbon tools for coordination |
| [`python/src/saengine/features/mep_coordination_clearances.py`](https://github.com/Prince-Khan-workspace/saengine/blob/beta/python/src/saengine/features/mep_coordination_clearances.py) | Ribbon tools for clearances |
| [`python/src/saengine/features/mep_coordination_penetrations.py`](https://github.com/Prince-Khan-workspace/saengine/blob/beta/python/src/saengine/features/mep_coordination_penetrations.py) | Ribbon tools for penetrations and firestops |
| [`python/src/saengine/features/mep_coordination_sequencing.py`](https://github.com/Prince-Khan-workspace/saengine/blob/beta/python/src/saengine/features/mep_coordination_sequencing.py) | Ribbon tools for installation sequence |
| [`python/src/saengine/features/mep_issues.py`](https://github.com/Prince-Khan-workspace/saengine/blob/beta/python/src/saengine/features/mep_issues.py) | Ribbon tools for issues, BCF and IDS |
| [`python/src/saengine/features/mep_browser_batch.py`](https://github.com/Prince-Khan-workspace/saengine/blob/beta/python/src/saengine/features/mep_browser_batch.py) | Ribbon tools for the system browser |
| [`python/src/saengine/features/mep_systems_extra.py`](https://github.com/Prince-Khan-workspace/saengine/blob/beta/python/src/saengine/features/mep_systems_extra.py) | Ribbon tools for systems and connectors |
| [`python/src/saengine/features/mep_systems_zoning.py`](https://github.com/Prince-Khan-workspace/saengine/blob/beta/python/src/saengine/features/mep_systems_zoning.py) | Ribbon tools for system zones |
| [`python/src/saengine/features/mep_systems_balancing.py`](https://github.com/Prince-Khan-workspace/saengine/blob/beta/python/src/saengine/features/mep_systems_balancing.py) | Ribbon tools for air and water balancing |
| [`python/src/saengine/features/mep_systems_maintenance.py`](https://github.com/Prince-Khan-workspace/saengine/blob/beta/python/src/saengine/features/mep_systems_maintenance.py) | Ribbon tools for assets and maintenance |
| [`python/src/saengine/features/mep_fabrication_batch.py`](https://github.com/Prince-Khan-workspace/saengine/blob/beta/python/src/saengine/features/mep_fabrication_batch.py) | Ribbon tools for fabrication |
| [`python/src/saengine/features/mep_commissioning_batch.py`](https://github.com/Prince-Khan-workspace/saengine/blob/beta/python/src/saengine/features/mep_commissioning_batch.py) | Ribbon tools for commissioning |
| [`python/src/saengine/features/mep_views.py`](https://github.com/Prince-Khan-workspace/saengine/blob/beta/python/src/saengine/features/mep_views.py) | Ribbon tools for views and markup |
| [`python/src/saengine/features/mep_remaining_views.py`](https://github.com/Prince-Khan-workspace/saengine/blob/beta/python/src/saengine/features/mep_remaining_views.py) | Fourteen more view tools |
| [`workbench/src/vs/workbench/contrib/saengineMep/browser/coordinationView.ts`](https://github.com/Prince-Khan-workspace/saengine/blob/beta/workbench/src/vs/workbench/contrib/saengineMep/browser/coordinationView.ts) | Clash tests, models and issues |
| [`workbench/src/vs/workbench/contrib/saengineMep/browser/systemBrowserView.ts`](https://github.com/Prince-Khan-workspace/saengine/blob/beta/workbench/src/vs/workbench/contrib/saengineMep/browser/systemBrowserView.ts) | System browser |
| [`workbench/src/vs/workbench/contrib/saengineMep/browser/storyUses.ts`](https://github.com/Prince-Khan-workspace/saengine/blob/beta/workbench/src/vs/workbench/contrib/saengineMep/browser/storyUses.ts) | The storey-use table read by the other services |
| [`workbench/src/vs/workbench/contrib/saengineMep/browser/mepEditor.ts`](https://github.com/Prince-Khan-workspace/saengine/blob/beta/workbench/src/vs/workbench/contrib/saengineMep/browser/mepEditor.ts) | The MEP editor, with its input and contribution files, after the four discipline views are taken out |
| [`workbench/src/vs/workbench/contrib/saengineMep/browser/mepDocument.ts`](https://github.com/Prince-Khan-workspace/saengine/blob/beta/workbench/src/vs/workbench/contrib/saengineMep/browser/mepDocument.ts) | Reads and writes the shared MEP sections |
| [`workbench/src/vs/workbench/contrib/saengineMep/browser/mepDataPanels.contribution.ts`](https://github.com/Prince-Khan-workspace/saengine/blob/beta/workbench/src/vs/workbench/contrib/saengineMep/browser/mepDataPanels.contribution.ts) | Only the data panels for coordination and systems; the panels of each service go to its program |
| [`workbench/src/vs/workbench/contrib/saengineOffice`](https://github.com/Prince-Khan-workspace/saengine/tree/beta/workbench/src/vs/workbench/contrib/saengineOffice) | Only the MEP Fabrication tab of the Office Tools editor |

</details>

## Not here

- Pipe and tank sizing: in [SAEngine Plumbing](https://github.com/Prince-Khan-workspace/saengine-plumbing)
- Duct sizing and cooling loads: in [SAEngine HVAC](https://github.com/Prince-Khan-workspace/saengine-hvac)
- Boards, cables and lighting: in [SAEngine Electrical](https://github.com/Prince-Khan-workspace/saengine-electrical)
- Sprinkler and alarm design: in [SAEngine Fire](https://github.com/Prince-Khan-workspace/saengine-fire)
- IFC export of the building model: in [SAEngine 3D BIM](https://github.com/Prince-Khan-workspace/saengine-bim)
- MEP drawing sheets: in [SAEngine Drawings](https://github.com/Prince-Khan-workspace/saengine-drawings)

## The suite

| | |
| --- | --- |
| Shared | [Core](https://github.com/Prince-Khan-workspace/saengine-core) · [Shell](https://github.com/Prince-Khan-workspace/saengine-shell) |
| Hub | [Hub](https://github.com/Prince-Khan-workspace/saengine-hub) |
| Setup | [Soil](https://github.com/Prince-Khan-workspace/saengine-soil) · [Codes](https://github.com/Prince-Khan-workspace/saengine-codes) · [Libraries](https://github.com/Prince-Khan-workspace/saengine-libraries) |
| Modeling | [Floor Plan](https://github.com/Prince-Khan-workspace/saengine-floorplan) · [3D BIM](https://github.com/Prince-Khan-workspace/saengine-bim) |
| MEP | [Plumbing](https://github.com/Prince-Khan-workspace/saengine-plumbing) · [HVAC](https://github.com/Prince-Khan-workspace/saengine-hvac) · [Electrical](https://github.com/Prince-Khan-workspace/saengine-electrical) · [Fire](https://github.com/Prince-Khan-workspace/saengine-fire) · **Coordination** |
| Analysis | [FEM](https://github.com/Prince-Khan-workspace/saengine-fem) · [Substructure](https://github.com/Prince-Khan-workspace/saengine-substructure) |
| Deliverables | [BOQ](https://github.com/Prince-Khan-workspace/saengine-boq) · [Drawings](https://github.com/Prince-Khan-workspace/saengine-drawings) |

The programs install and run separately. They work on the same project folder.

## Licence

AGPL-3.0. See [LICENSE](LICENSE).
