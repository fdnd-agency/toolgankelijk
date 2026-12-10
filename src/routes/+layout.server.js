import { auditRepository } from '$lib/server/index.js';

export async function load({ params, locals }) {
	const { auditUID } = params;

	const auditsData = await auditRepository.listAudits({ limit: 20, offset: 0 });

	const websitesData = auditUID
		? await auditRepository.getWebsiteBySlug(auditUID, { limit: 20, offset: 0 }) //If auditUID is present, get the specific website by slug
		: { website: null, urls: [], totalUrls: 0, principles: auditsData.principles }; //else return the partners data with all principles

	const principlesData = { principles: websitesData.principles };
	return {
		user: locals.user,
		auditsData,
		websitesData,
		principlesData
	};
}
