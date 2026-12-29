/*---------------------------------------------------------------------------------------------
 *  Copyright (c) SAEngine contributors. All rights reserved.
 *  Licensed under the AGPL-3.0-only license. See LICENSE in the repository root for license information.
 *--------------------------------------------------------------------------------------------*/

import { Codicon } from '../../../../base/common/codicons.js';
import { localize } from '../../../../nls.js';
import { DataPanelRow } from '../../saengineProject/browser/engineDataPanelRegistry.js';
import { asArray, asBag, asStrings, num, openMepSectionAction, registerMepPanel, str } from './mepDataPanels.js';

registerMepPanel({
	id: 'saengine.mep.coordination.openings',
	title: localize('u3.mep.openings.title', "MEP Opening Checks & Equipment Loads"),
	part: 'mep',
	icon: Codicon.circleLargeOutline,
	help: localize('u3.mep.openings.help', "Evaluates structural beam, slab and wall openings/sleeves, equipment floor loads by story, and MEP IFC clash checks."),
	secondaryActions: openMepSectionAction('coordination', localize('u3.mep.openings.openSec', "Open MEP Coordination")),
	run: async ctx => {
		const raw = asBag(await ctx.engineRequest('mep/report', {
			projectRoot: ctx.project!.root.fsPath,
		}));
		const openings = asArray(raw.openings).map(asBag);
		const equipment = asArray(raw.equipment).map(asBag);
		const stories = asArray(raw.stories).map(asBag);
		const clashes = asArray(raw.clashes).map(asBag);

		const openingRows: DataPanelRow[] = openings.map(o => {
			const checked = o.checked !== false;
			const strengthChecked = checked && (typeof o.strengthChecked === 'boolean' ? o.strengthChecked : true);
			const ok = !checked || o.ok !== false;
			const status = !checked ? 'OK' : !ok ? 'Fail' : !strengthChecked ? 'Warn' : 'Pass';
			return {
				id: str(o.id),
				host: str(o.host, '–'),
				check: str(o.check, '–'),
				utilisation: num(o.utilisation) ?? '–',
				strengthChecked: strengthChecked ? 'Yes' : 'No',
				status,
				note: str(o.note, '–'),
			};
		});

		const equipmentRows: DataPanelRow[] = equipment.map(e => {
			const onGrade = e.onGrade === true;
			const applied = typeof e.applied === 'boolean' ? e.applied : !onGrade;
			return {
				id: str(e.id),
				discipline: str(e.discipline, 'coordination'),
				kind: str(e.kind, '–'),
				story: str(e.story, '–'),
				operatingWeight: num(e.operatingWeight) ?? 0,
				load: num(e.load ?? e.operatingWeight) ?? 0,
				pressure: num(e.pressure) ?? '–',
				host: str(e.host, '–'),
				status: onGrade ? 'OK' : applied ? 'Pass' : 'Warn',
				note: str(e.note, '–'),
			};
		});

		const storyRows: DataPanelRow[] = stories.map(s => ({
			story: str(s.story),
			count: num(s.count) ?? 0,
			load: num(s.load) ?? 0,
			onGrade: num(s.onGrade) ?? 0,
			notApplied: num(s.notApplied) ?? 0,
			note: str(s.note, '–'),
		}));

		const clashRows: DataPanelRow[] = clashes.map(c => ({
			id: str(c.id, '–'),
			discipline: str(c.discipline, '–'),
			element: str(c.mepName || c.mep || c.mepElement, '–'),
			structural: str(c.structural || c.structuralElement, '–'),
			kind: str(c.kind, 'hard'),
			story: str(c.story, '–'),
			size: num(c.size) ?? '–',
			opening: str(c.opening, '–'),
			status: c.status === 'coordinated' ? 'Pass' : 'Warn',
			note: str(c.note, '–'),
		}));

		const failingOpenings = openingRows.filter(r => r.status === 'Fail').length;
		const openClashes = clashes.filter(c => c.status !== 'coordinated' && c.kind !== 'clearance').length;
		return {
			metrics: [
				{ label: localize('u3.mep.openings.mOpenings', "Openings"), value: String(openingRows.length) },
				{ label: localize('u3.mep.openings.mFailing', "Failing Openings"), value: String(failingOpenings), tone: failingOpenings ? 'fail' : 'ok' },
				{ label: localize('u3.mep.openings.mEquip', "Equipment"), value: String(equipmentRows.length) },
				{ label: localize('u3.mep.openings.mClashes', "Open Clashes"), value: String(openClashes), tone: openClashes ? 'warn' : 'ok' },
			],
			tables: [
				{
					id: 'openings',
					title: localize('u3.mep.openings.openingsTab', "Opening Checks"),
					columns: [
						{ key: 'id', title: localize('u3.mep.openings.colOId', "Opening") },
						{ key: 'host', title: localize('u3.mep.openings.colHost', "Host") },
						{ key: 'check', title: localize('u3.mep.openings.colCheck', "Check") },
						{ key: 'utilisation', title: localize('u3.mep.openings.colUtil', "Utilisation"), type: 'number', align: 'right' },
						{ key: 'strengthChecked', title: localize('u3.mep.openings.colStrength', "Strength Checked") },
						{ key: 'status', title: localize('u3.mep.openings.colStatus', "Status"), type: 'status' },
						{ key: 'note', title: localize('u3.mep.openings.colNote', "Note") },
					],
					rows: openingRows,
					emptyMessage: localize('u3.mep.openings.noOpenings', "No sleeves or openings defined in 07 MEP yet."),
				},
				{
					id: 'equipment',
					title: localize('u3.mep.openings.equipTab', "Equipment Loads"),
					columns: [
						{ key: 'id', title: localize('u3.mep.openings.colEId', "Equipment") },
						{ key: 'discipline', title: localize('u3.mep.openings.colEDisc', "Discipline") },
						{ key: 'kind', title: localize('u3.mep.openings.colEKind', "Kind") },
						{ key: 'story', title: localize('u3.mep.openings.colEStory', "Story") },
						{ key: 'operatingWeight', title: localize('u3.mep.openings.colEOp', "Weight [kN]"), type: 'number', align: 'right' },
						{ key: 'load', title: localize('u3.mep.openings.colELoad', "Applied [kN]"), type: 'number', align: 'right' },
						{ key: 'pressure', title: localize('u3.mep.openings.colEPress', "Pressure [kPa]"), type: 'number', align: 'right' },
						{ key: 'host', title: localize('u3.mep.openings.colEHost', "Host") },
						{ key: 'status', title: localize('u3.mep.openings.colEStatus', "Placement"), type: 'status' },
						{ key: 'note', title: localize('u3.mep.openings.colENote', "Note") },
					],
					rows: equipmentRows,
				},
				{
					id: 'stories',
					title: localize('u3.mep.openings.storiesTab', "Story Load Summary"),
					columns: [
						{ key: 'story', title: localize('u3.mep.openings.colSStory', "Story") },
						{ key: 'count', title: localize('u3.mep.openings.colSCount', "Items"), type: 'number', align: 'right' },
						{ key: 'load', title: localize('u3.mep.openings.colSLoad', "On Frame [kN]"), type: 'number', align: 'right' },
						{ key: 'onGrade', title: localize('u3.mep.openings.colSGrade', "On Grade [kN]"), type: 'number', align: 'right' },
						{ key: 'notApplied', title: localize('u3.mep.openings.colSOff', "Off Slab [kN]"), type: 'number', align: 'right' },
						{ key: 'note', title: localize('u3.mep.openings.colSNote', "Note") },
					],
					rows: storyRows,
				},
				{
					id: 'clashes',
					title: localize('u3.mep.openings.clashesTab', "MEP Clashes"),
					columns: [
						{ key: 'id', title: localize('u3.mep.openings.colCId', "Clash") },
						{ key: 'discipline', title: localize('u3.mep.openings.colCDisc', "Discipline") },
						{ key: 'element', title: localize('u3.mep.openings.colCMep', "MEP Element") },
						{ key: 'structural', title: localize('u3.mep.openings.colCStruct', "Structural") },
						{ key: 'kind', title: localize('u3.mep.openings.colCKind', "Kind") },
						{ key: 'story', title: localize('u3.mep.openings.colCStory', "Story") },
						{ key: 'size', title: localize('u3.mep.openings.colCSize', "Size [mm]"), type: 'number', align: 'right' },
						{ key: 'opening', title: localize('u3.mep.openings.colCOpen', "Opening") },
						{ key: 'status', title: localize('u3.mep.openings.colCStatus', "Status"), type: 'status' },
						{ key: 'note', title: localize('u3.mep.openings.colCNote', "Note") },
					],
					rows: clashRows,
				},
			],
			notes: asStrings(raw.notes),
			problems: asStrings(raw.problems),
		};
	},
});

registerMepPanel({
	id: 'saengine.mep.coordination.checkIds',
	title: localize('u3.mep.ids.title', "IDS Specification Checks"),
	part: 'mep',
	icon: Codicon.checklist,
	help: localize('u3.mep.ids.help', "Validates SAEngine and external IFC models against buildingSMART IDS files via IfcTester and reports failing specifications and elements."),
	secondaryActions: openMepSectionAction('coordination', localize('u3.mep.ids.openSec', "Open MEP Coordination")),
	run: async ctx => {
		const raw = asBag(await ctx.engineRequest('mep/checkIds', {
			projectRoot: ctx.project!.root.fsPath,
		}));
		const results = asArray(raw.results).map(asBag);
		const counts = asBag(raw.counts);
		const specRows: DataPanelRow[] = [];
		const failureRows: DataPanelRow[] = [];

		for (const entry of results) {
			const ids = str(entry.ids);
			const model = str(entry.model);
			for (const spec of asArray(entry.specifications).map(asBag)) {
				const specName = str(spec.name);
				const failed = num(spec.failed) ?? 0;
				const passed = spec.status === true && failed === 0;
				specRows.push({
					ids,
					model,
					name: specName,
					applicable: num(spec.applicable) ?? 0,
					failed,
					status: passed ? 'Pass' : 'Fail',
					description: str(spec.description, '–'),
				});
				for (const f of asArray(spec.failures).map(asBag)) {
					failureRows.push({
						ids,
						model,
						specification: specName,
						globalId: str(f.globalId),
						elementName: str(f.name, '–'),
						ifcClass: str(f.class, '–'),
						reason: str(f.reason, '–'),
					});
				}
			}
		}

		const passedSpecs = specRows.filter(r => r.status === 'Pass').length;
		const failedSpecs = specRows.filter(r => r.status === 'Fail').length;
		return {
			metrics: [
				{ label: localize('u3.mep.ids.mSpecs', "Specifications"), value: String(specRows.length) },
				{ label: localize('u3.mep.ids.mPassed', "Passed"), value: String(passedSpecs), tone: passedSpecs ? 'ok' : 'neutral' },
				{ label: localize('u3.mep.ids.mFailed', "Failed"), value: String(failedSpecs), tone: failedSpecs ? 'fail' : 'ok' },
				{ label: localize('u3.mep.ids.mOpen', "Open Issues"), value: String(num(counts.open) ?? 0) },
			],
			tables: [
				{
					id: 'specifications',
					title: localize('u3.mep.ids.specsTab', "Specifications"),
					columns: [
						{ key: 'ids', title: localize('u3.mep.ids.colIds', "IDS File") },
						{ key: 'model', title: localize('u3.mep.ids.colModel', "IFC Model") },
						{ key: 'name', title: localize('u3.mep.ids.colSpec', "Specification") },
						{ key: 'applicable', title: localize('u3.mep.ids.colApp', "Applicable"), type: 'number', align: 'right' },
						{ key: 'failed', title: localize('u3.mep.ids.colFail', "Failed"), type: 'number', align: 'right' },
						{ key: 'status', title: localize('u3.mep.ids.colStatus', "Status"), type: 'status' },
						{ key: 'description', title: localize('u3.mep.ids.colDesc', "Description") },
					],
					rows: specRows,
					emptyMessage: localize('u3.mep.ids.noSpecs', "No IDS files configured in coordination yet (add an .ids file in 07 MEP Data)."),
				},
				{
					id: 'failures',
					title: localize('u3.mep.ids.failTab', "Failing Elements"),
					columns: [
						{ key: 'ids', title: localize('u3.mep.ids.colFIds', "IDS File") },
						{ key: 'model', title: localize('u3.mep.ids.colFModel', "IFC Model") },
						{ key: 'specification', title: localize('u3.mep.ids.colFSpec', "Specification") },
						{ key: 'globalId', title: localize('u3.mep.ids.colFGuid', "GlobalId") },
						{ key: 'elementName', title: localize('u3.mep.ids.colFName', "Element") },
						{ key: 'ifcClass', title: localize('u3.mep.ids.colFClass', "IFC Class") },
						{ key: 'reason', title: localize('u3.mep.ids.colFReason', "Reason") },
					],
					rows: failureRows,
				},
			],
			notes: asStrings(raw.notes),
			problems: asStrings(raw.problems),
		};
	},
});

registerMepPanel({
	id: 'saengine.mep.systems.summary',
	title: localize('u3.mep.sys.title', "MEP Systems & Connectivity Summary"),
	part: 'mep',
	icon: Codicon.typeHierarchy,
	help: localize('u3.mep.sys.help', "Summarizes logical MEP systems derived from connectors, critical path lengths, flow/load totals, and connectivity warnings."),
	secondaryActions: openMepSectionAction('systems', localize('u3.mep.sys.openSec', "Open System Browser")),
	run: async ctx => {
		const raw = asBag(await ctx.engineRequest('mep/systems', {
			projectRoot: ctx.project!.root.fsPath,
		}));
		const summary = asBag(raw.summary);
		const systems = asArray(raw.systems).map(asBag);
		const issues = asArray(raw.issues).map(asBag);

		const systemRows: DataPanelRow[] = systems.map(s => ({
			id: str(s.id),
			name: str(s.name),
			classification: str(s.classificationLabel || s.classification),
			domain: str(s.domain),
			elementCount: num(s.elementCount) ?? 0,
			airFlowLps: num(s.airFlowLps) ?? '–',
			waterFlowLps: num(s.waterFlowLps) ?? '–',
			fixtureUnits: num(s.fixtureUnits) ?? '–',
			electricalLoadKw: num(s.electricalLoadKw) ?? '–',
			criticalPathLength: num(s.criticalPathLength) ?? 0,
			warnings: num(s.warnings) ?? 0,
		}));

		const issueRows: DataPanelRow[] = issues.map(i => ({
			id: str(i.id),
			severity: i.severity === 'error' ? 'Fail' : 'Warn',
			kind: str(i.kind),
			story: str(i.story, '–'),
			elements: asStrings(i.elements).join(', ') || '–',
			message: str(i.message),
		}));

		const warnCount = num(summary.issues) ?? issueRows.length;
		return {
			metrics: [
				{ label: localize('u3.mep.sys.mSystems', "Systems"), value: String(num(summary.systems) ?? systemRows.length) },
				{ label: localize('u3.mep.sys.mElements', "Elements"), value: String(num(summary.elements) ?? 0) },
				{ label: localize('u3.mep.sys.mConns', "Connections"), value: String(num(summary.connections) ?? 0) },
				{ label: localize('u3.mep.sys.mWarnings', "Warnings"), value: String(warnCount), tone: warnCount ? 'warn' : 'ok' },
			],
			tables: [
				{
					id: 'systems',
					title: localize('u3.mep.sys.systemsTab', "Derived MEP Systems"),
					columns: [
						{ key: 'id', title: localize('u3.mep.sys.colId', "System") },
						{ key: 'name', title: localize('u3.mep.sys.colName', "Name") },
						{ key: 'classification', title: localize('u3.mep.sys.colClass', "Classification") },
						{ key: 'domain', title: localize('u3.mep.sys.colDomain', "Domain") },
						{ key: 'elementCount', title: localize('u3.mep.sys.colElems', "Elements"), type: 'number', align: 'right' },
						{ key: 'airFlowLps', title: localize('u3.mep.sys.colAir', "Air [L/s]"), type: 'number', align: 'right' },
						{ key: 'waterFlowLps', title: localize('u3.mep.sys.colWater', "Water [L/s]"), type: 'number', align: 'right' },
						{ key: 'fixtureUnits', title: localize('u3.mep.sys.colFu', "FU"), type: 'number', align: 'right' },
						{ key: 'electricalLoadKw', title: localize('u3.mep.sys.colKw', "Power [kW]"), type: 'number', align: 'right' },
						{ key: 'criticalPathLength', title: localize('u3.mep.sys.colCrit', "Critical Path [m]"), type: 'number', align: 'right' },
						{ key: 'warnings', title: localize('u3.mep.sys.colWarn', "Warnings"), type: 'number', align: 'right' },
					],
					rows: systemRows,
				},
				{
					id: 'issues',
					title: localize('u3.mep.sys.issuesTab', "Connectivity Warnings"),
					columns: [
						{ key: 'id', title: localize('u3.mep.sys.colIId', "Issue") },
						{ key: 'severity', title: localize('u3.mep.sys.colISev', "Severity"), type: 'status' },
						{ key: 'kind', title: localize('u3.mep.sys.colIKind', "Kind") },
						{ key: 'story', title: localize('u3.mep.sys.colIStory', "Story") },
						{ key: 'elements', title: localize('u3.mep.sys.colIElems', "Elements") },
						{ key: 'message', title: localize('u3.mep.sys.colIMsg', "Message") },
					],
					rows: issueRows,
					emptyMessage: localize('u3.mep.sys.noIssues', "No connector or system warnings found."),
				},
			],
			notes: asStrings(raw.notes),
			problems: asStrings(raw.problems),
		};
	},
});
