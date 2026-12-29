/*---------------------------------------------------------------------------------------------
 *  Copyright (c) SAEngine contributors. All rights reserved.
 *  Licensed under the AGPL-3.0-only license. See LICENSE in the repository root for license information.
 *--------------------------------------------------------------------------------------------*/

import { CommandsRegistry } from '../../../../platform/commands/common/commands.js';
import { IFemSolverService } from '../../../../platform/saengine/common/femSolver.js';
import { resolvePython } from '../../saengineProject/electron-browser/pythonRuntime.js';
import { IMepCommandArgs, problemsOrResult, registerMepService } from '../../saengineProject/electron-browser/engineRequests.js';

/**
 * Part 7 MEP: the coordination report (equipment loads, opening checks, clashes), the sleeves
 * that would coordinate the clashes, and what an MEP IFC model holds. Internal: the MEP editor
 * and Run All call them by id.
 */
CommandsRegistry.registerCommand('saengine.mep.report', async (accessor, args: IMepCommandArgs) => {
	const python = resolvePython(accessor);
	return problemsOrResult(await accessor.get(IFemSolverService).mepReport(python, args.projectRoot, args.mepText), ['equipment', 'openings', 'clashes']);
});

CommandsRegistry.registerCommand('saengine.mep.suggestSleeves', async (accessor, args: IMepCommandArgs) => {
	const python = resolvePython(accessor);
	return problemsOrResult(await accessor.get(IFemSolverService).mepSuggestSleeves(python, args.projectRoot, args.mepText, args.allowance), ['openings']);
});

CommandsRegistry.registerCommand('saengine.mep.importIfc', async (accessor, args: IMepCommandArgs) => {
	const python = resolvePython(accessor);
	return problemsOrResult(await accessor.get(IFemSolverService).mepImportIfc(python, args.projectRoot, args.path ?? ''), ['path', 'elements']);
});

/**
 * Part 7 coordination: the multi-discipline clash tests with the issue workflow, BCF 3.0 export
 * and import, and the IDS checks. Internal: the MEP editor calls them by id.
 */
CommandsRegistry.registerCommand('saengine.mep.coordinate', async (accessor, args: IMepCommandArgs) => {
	const python = resolvePython(accessor);
	return problemsOrResult(await accessor.get(IFemSolverService).mepCoordinate(python, args.projectRoot, args.mepText, args.tests), ['coordination']);
});

CommandsRegistry.registerCommand('saengine.mep.exportBcf', async (accessor, args: IMepCommandArgs) => {
	const python = resolvePython(accessor);
	return problemsOrResult(await accessor.get(IFemSolverService).mepExportBcf(python, args.projectRoot, args.path ?? '', args.mepText, args.issues), ['topics']);
});

CommandsRegistry.registerCommand('saengine.mep.importBcf', async (accessor, args: IMepCommandArgs) => {
	const python = resolvePython(accessor);
	return problemsOrResult(await accessor.get(IFemSolverService).mepImportBcf(python, args.projectRoot, args.path ?? '', args.mepText), ['coordination']);
});

CommandsRegistry.registerCommand('saengine.mep.checkIds', async (accessor, args: IMepCommandArgs) => {
	const python = resolvePython(accessor);
	return problemsOrResult(await accessor.get(IFemSolverService).mepCheckIds(python, args.projectRoot, args.mepText), ['coordination']);
});

registerMepService('saengine.mep.systems', 'mep/systems', ['systems', 'issues']);
