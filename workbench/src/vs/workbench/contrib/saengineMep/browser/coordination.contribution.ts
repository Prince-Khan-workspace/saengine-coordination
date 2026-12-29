/*---------------------------------------------------------------------------------------------
 *  Copyright (c) SAEngine contributors. All rights reserved.
 *  Licensed under the AGPL-3.0-only license. See LICENSE in the repository root for license information.
 *--------------------------------------------------------------------------------------------*/

import './mepDataPanels.contribution.js';
import { Codicon } from '../../../../base/common/codicons.js';
import { localize2 } from '../../../../nls.js';
import { Action2, registerAction2 } from '../../../../platform/actions/common/actions.js';
import { ContextKeyExpr } from '../../../../platform/contextkey/common/contextkey.js';
import { ServicesAccessor } from '../../../../platform/instantiation/common/instantiation.js';
import { registeredMepDisciplines } from './mepDisciplines.js';
import { activeMepEditor, registerMepEditorCommand } from './mepEditorCommands.js';
import { registerOfficeTools } from '../../saengineOffice/browser/officeTools.contribution.js';

registeredMepDisciplines.add('coordination');

/** Opens the MEP editor and asks the backend for the sleeves the MEP IFC models' clashes need. */
export const MEP_SUGGEST_SLEEVES_EDITOR_COMMAND = 'saengine.mep.editor.suggestSleeves';

registerAction2(class extends Action2 {
	constructor() {
		super({
			id: MEP_SUGGEST_SLEEVES_EDITOR_COMMAND,
			title: localize2('saengine.mep.suggestSleevesTitle', "Suggest Sleeves from the MEP Clashes"),
			category: localize2('saengine.category', "SAEngine"),
			icon: Codicon.wand,
			f1: true,
			precondition: ContextKeyExpr.has('saengineProjectOpen'),
		});
	}

	override async run(accessor: ServicesAccessor): Promise<void> {
		await (await activeMepEditor(accessor))?.suggestSleeves();
	}
});

registerAction2(class extends Action2 {
	constructor() {
		super({
			id: 'saengine.mep.editor.importIfc',
			title: localize2('saengine.mep.importIfcTitle', "Import MEP IFC Model..."),
			category: localize2('saengine.category', "SAEngine"),
			icon: Codicon.cloudDownload,
			f1: true,
			precondition: ContextKeyExpr.has('saengineProjectOpen'),
		});
	}

	override async run(accessor: ServicesAccessor): Promise<void> {
		await (await activeMepEditor(accessor))?.importIfc();
	}
});

registerMepEditorCommand('saengine.mep.editor.addShaft', localize2('mep.rib.shaftTitle', "Add MEP Shaft"), Codicon.layers, e => e.addShaft());

registerMepEditorCommand('saengine.mep.editor.recompute', localize2('mep.rib.recomputeTitle', "Check MEP Openings and Clashes Again"), Codicon.refresh, e => e.computeReport());
registerMepEditorCommand('saengine.mep.editor.runClashTests', localize2('mep.rib.runClashTestsTitle', "Run MEP Clash Tests"), Codicon.runAll, e => e.runClashTests());
registerMepEditorCommand('saengine.mep.editor.addExternalModel', localize2('mep.rib.addExternalModelTitle', "Add External IFC Model to MEP Coordination..."), Codicon.add, e => e.addExternalModel());
registerMepEditorCommand('saengine.mep.editor.exportBcf', localize2('mep.rib.exportBcfTitle', "Export MEP Issues to BCF..."), Codicon.export, e => e.exportBcf());
registerMepEditorCommand('saengine.mep.editor.importBcf', localize2('mep.rib.importBcfTitle', "Import MEP Issues from BCF..."), Codicon.cloudDownload, e => e.importBcf());
registerMepEditorCommand('saengine.mep.editor.addIdsFile', localize2('mep.rib.addIdsFileTitle', "Add IDS Specification File..."), Codicon.newFile, e => e.addIdsFile());
registerMepEditorCommand('saengine.mep.editor.recomputeSystems', localize2('mep.rib.recomputeSystemsTitle', "Check MEP Systems"), Codicon.refresh, e => e.computeSystemsReport());
registerMepEditorCommand('saengine.mep.editor.exportSystemBcf', localize2('mep.rib.exportSystemBcfTitle', "Export System Warnings to BCF..."), Codicon.export, e => e.exportSystemIssuesToBcf());

registerOfficeTools('fabrication');
