import { error, fail } from '@sveltejs/kit';
import { contentRepository, urlRepository } from '$lib/server/index.js';
import { requireAuthenticatedVerifiedUser } from '$lib/server/auth.js';
import { createFilter } from '$lib/utils/filters.js';
/**
 * Derives the currently stored checklist selection for a specific WCAG level.
 *
 * @param {object} toolboardData Full toolboard payload for the current URL/principle.
 * @param {string[]} checkedSuccesscriteria IDs currently checked in the submitted form.
 * @param {FormDataEntryValue | null} level Selected WCAG level (`A`, `AA`, or `AAA`).
 * @returns {{ currentlyStoredForLevel: string[] }} IDs already persisted for the selected level.
 */
function getChecklistSelectionState(toolboardData, checkedSuccesscriteria, level) {
	const levelCriteriaIds = new Set(
		(toolboardData.principle?.guidelines ?? [])
			.flatMap((guideline) => guideline.successCriteria ?? [])
			.filter((successCriteria) => successCriteria.level === level)
			.map((successCriteria) => String(successCriteria.id))
	);
	const currentlyStoredCheckedIds = new Set(
		(toolboardData.url?.checks?.[0]?.successCriteria ?? []).map((successCriteria) =>
			String(successCriteria.id)
		)
	);
	const currentlyStoredForLevel = [...currentlyStoredCheckedIds].filter((id) =>
		levelCriteriaIds.has(id)
	);
	return { currentlyStoredForLevel };
}

/**
 * Synchronizes checklist relation rows for the active level by adding missing checks
 * and removing unchecked ones.
 *
 * @param {object} input
 * @param {string[]} input.checkedSuccesscriteria Checked success-criteria IDs from the form.
 * @param {string[]} input.currentlyStoredForLevel IDs currently stored for this level.
 * @param {(successcriteriumId: string) => Promise<{ success: boolean }>} input.storeCheckedSuccesscriterium
 * Persists a newly checked success criterion.
 * @param {(successcriteriumId: string) => Promise<{ success: boolean }>} input.deleteUncheckedSuccesscriterium
 * Removes an unchecked success criterion.
 * @returns {Promise<string[]>} IDs of the success criteria that could NOT be saved.
 */
async function syncChecklistForLevel({
	checkedSuccesscriteria,
	currentlyStoredForLevel,
	storeCheckedSuccesscriterium,
	deleteUncheckedSuccesscriterium
}) {
	// every criterion that fails to save ends up in this list
	const failedIds = [];

	// Add newly checked items for the current level
	for (const checkedSuccesscriteriumId of checkedSuccesscriteria) {
		if (!currentlyStoredForLevel.includes(checkedSuccesscriteriumId)) {
			const result = await storeCheckedSuccesscriterium(checkedSuccesscriteriumId);
			if (!result?.success) {
				failedIds.push(checkedSuccesscriteriumId);
			}
		}
	}

	// Remove unchecked items that belong to the current level
	for (const storedSuccesscriteriumId of currentlyStoredForLevel) {
		if (!checkedSuccesscriteria.includes(storedSuccesscriteriumId)) {
			const result = await deleteUncheckedSuccesscriterium(storedSuccesscriteriumId);
			if (!result?.success) {
				failedIds.push(storedSuccesscriteriumId);
			}
		}
	}

	return failedIds;
}

/**
 * Turns success-criteria IDs into readable labels, e.g. "Criteria 1.1.1".
 *
 * @param {object} toolboardData Full toolboard payload for the current URL/principle.
 * @param {string[]} ids Success-criteria IDs.
 * @returns {string[]} Labels in the same order as the IDs.
 */
function getCriteriaLabels(toolboardData, ids) {
	const allCriteria = (toolboardData.principle?.guidelines ?? []).flatMap(
		(guideline) => guideline.successCriteria ?? []
	);

	return ids.map((id) => {
		const criterion = allCriteria.find((successCriteria) => String(successCriteria.id) === id);
		return criterion ? `Criteria ${criterion.index}` : `Criteria ${id}`;
	});
}

/**
 * Server load function for the principle toolboard page.
 *
 * Ensures the user is authenticated, validates URL ownership by website slug,
 * and returns toolboard + level data for rendering.
 *
 * @type {import('./$types').PageServerLoad}
 */
export const load = async ({ params, locals, url: pageUrl }) => {
	const { websiteUID, urlUID, principleUID } = params;
	requireAuthenticatedVerifiedUser(locals);

	const url = await urlRepository.getUrl(urlUID);

	if (!url || url.website?.slug !== websiteUID) {
		throw error(404, {
			message: 'Not found'
		});
	}

	const toolboardData = await contentRepository.getToolboard({
		urlSlug: urlUID,
		principleSlug: principleUID
	});
	const levels = await contentRepository.getLevels();
	const levelsData = { levels: levels };

	if (toolboardData.principle === null) {
		throw error(404, {
			message: 'Principe bestaat niet'
		});
	}
	// filters from the url (?beschrijving=officieel&niveau=AA), shown in the subheader
	const description = createFilter(pageUrl, {
		name: 'beschrijving',
		label: 'Beschrijving:',
		options: [
			{ value: 'simpel', label: 'Simpel' },
			{ value: 'officieel', label: 'Officieel' }
		]
	});

	const level = createFilter(pageUrl, {
		name: 'niveau',
		label: 'Selecteer niveau:',
		options: levels.map(({ level }) => ({ value: level, label: `Niveau ${level}` }))
	});

	return {
		toolboardData,
		urlData: { url },
		levelsData: levelsData,
		filters: [description, level]
	};
};

export const actions = {
	/**
	 * Persists checklist selections for the current level by diffing submitted checks
	 * against currently stored checks in the first available check record.
	 *
	 * Returns `fail(400, { statusCode, failedCriteria })` when one or more criteria
	 * could not be saved, so the checklist can show which ones.
	 *
	 * @type {import('./$types').Actions['updateChecklist']}
	 */
	updateChecklist: async ({ request, params }) => {
		// TEST: uncomment to see the error state without breaking the database
		// return fail(400, { statusCode: 400, failedCriteria: ['Criteria 2', 'Criteria 5'] });

		const { websiteUID, urlUID, principleUID } = params;

		/**
		 * Retrieves the first check ID linked to the current URL.
		 *
		 * @returns {Promise<string | null>} The check ID when present, otherwise `null`.
		 */
		async function getCheckId() {
			try {
				return await urlRepository.getFirstCheck({
					websiteSlug: websiteUID,
					urlSlug: urlUID
				});
			} catch (error) {
				console.log(error);
				return null;
			}
		}

		/**
		 * Stores a checked success criterion on the current URL check.
		 *
		 * @param {string} succescriteriumId Success criterion ID to store.
		 * @returns {Promise<{ addCheckId?: string | null; success: boolean }>}
		 */
		async function storeCheckedSuccesscriterium(succescriteriumId) {
			try {
				const checkId = await getCheckId();
				if (!checkId) {
					return { success: false };
				}

				const result = await urlRepository.addSuccessCriteriaToCheck({
					websiteSlug: websiteUID,
					urlSlug: urlUID,
					checkId,
					successCriteriaId: succescriteriumId
				});

				return {
					addCheckId: result?.id ?? null,
					success: Boolean(result)
				};
			} catch (error) {
				console.log(error);
				return { success: false };
			}
		}

		/**
		 * Removes an unchecked success criterion from the current URL check.
		 *
		 * @param {string} succescriteriumId Success criterion ID to remove.
		 * @returns {Promise<{ deletedCheckId?: string | null; success: boolean }>}
		 */
		async function deleteUncheckedSuccesscriterium(succescriteriumId) {
			try {
				const checkId = await getCheckId();
				if (!checkId) {
					return { success: false };
				}

				const result = await urlRepository.removeSuccessCriteriaFromCheck({
					websiteSlug: websiteUID,
					urlSlug: urlUID,
					checkId,
					successCriteriaId: succescriteriumId
				});

				return {
					deletedCheckId: result?.id ?? null,
					success: Boolean(result)
				};
			} catch (error) {
				console.log(error);
				return { success: false };
			}
		}

		let toolboardData;
		try {
			toolboardData = await contentRepository.getToolboard({
				urlSlug: urlUID,
				principleSlug: principleUID
			});
		} catch (error) {
			console.log(error);
			// nothing could be read, so nothing was saved
			return fail(500, { statusCode: 500, failedCriteria: [] });
		}

		const formData = await request.formData();
		const checkedSuccesscriteria = formData.getAll('check').map((value) => String(value)); // Array with Successcriteria ID's of the checked inputs of the form on the opened page
		const level = formData.get('niveau'); // Niveau (A, AA or AAA) of the form on the opened page
		const { currentlyStoredForLevel } = getChecklistSelectionState(
			toolboardData,
			checkedSuccesscriteria,
			level
		);

		const failedIds = await syncChecklistForLevel({
			checkedSuccesscriteria,
			currentlyStoredForLevel,
			storeCheckedSuccesscriterium,
			deleteUncheckedSuccesscriterium
		});

		if (failedIds.length > 0) {
			return fail(400, {
				statusCode: 400,
				failedCriteria: getCriteriaLabels(toolboardData, failedIds)
			});
		}

		return { success: true };
	}
};
