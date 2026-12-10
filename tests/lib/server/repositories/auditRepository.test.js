/**
 * Tests for the AuditRepository class.
 */
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { AuditRepository } from '$lib/server/repositories/auditRepository.js';
import { RepositoryError } from '$lib/server/repositories/baseRepository.js';

describe('AuditRepository', () => {
	let client;
	let repository;

	beforeEach(() => {
		vi.clearAllMocks();
		client = { query: vi.fn() };
		repository = new AuditRepository({ client });
	});

	describe('listAudits', () => {
		it('returns websites, count, and normalized principles', async () => {
			const websites = [{ id: 'w1', title: 'Site' }];
			client.query.mockResolvedValue({
				toolgankelijk_website: websites,
				toolgankelijk_website_aggregated: [{ count: { id: 5 } }],
				toolgankelijk_principle: [
					{
						id: 'p1',
						title: 'P',
						guidelines: [
							{
								toolgankelijk_guideline_id: {
									id: 'g1',
									successcriteria: [{ toolgankelijk_success_criteria_id: { id: 'sc1' } }]
								}
							}
						]
					}
				]
			});

			const result = await repository.listAudits({ limit: 10, offset: 0 });

			expect(result.websites).toEqual(websites);
			expect(result.totalWebsites).toBe(5);
			expect(result.principles).toHaveLength(1);
			expect(result.principles[0].guidelines[0]).toEqual({
				id: 'g1',
				successCriteria: [{ id: 'sc1' }]
			});
		});

		it('throws RepositoryError on error', async () => {
			const spy = vi.spyOn(console, 'error').mockImplementation(() => {});
			client.query.mockRejectedValue(new Error());

			await expect(repository.listAudits()).rejects.toThrow(RepositoryError);
			spy.mockRestore();
		});
	});

	describe('getWebsiteBySlug', () => {
		it('returns website, urls, totalUrls, and principles', async () => {
			const website = {
				id: 'w1',
				urls: [{ id: 'url1' }]
			};
			client.query.mockResolvedValue({
				toolgankelijk_website: [website],
				toolgankelijk_url_aggregated: [{ count: { id: 3 } }],
				toolgankelijk_principle: []
			});

			const result = await repository.getWebsiteBySlug('my-slug');

			expect(result.website).toEqual(website);
			expect(result.urls).toEqual(website.urls);
			expect(result.totalUrls).toBe(3);
			expect(result.principles).toEqual([]);
		});

		it('throws RepositoryError on error', async () => {
			const spy = vi.spyOn(console, 'error').mockImplementation(() => {});
			client.query.mockRejectedValue(new Error());

			await expect(repository.getWebsiteBySlug('x')).rejects.toThrow(RepositoryError);
			spy.mockRestore();
		});
	});
	describe('createAudit', () => {
		it('maps create payload to AuditWebsite', async () => {
			client.query.mockResolvedValue({
				create_toolgankelijk_website_item: {
					id: 'w1',
					title: 'T',
					homepage: 'https://h',
					slug: 's'
				}
			});

			const result = await repository.createAudit({
				name: 'T',
				url: 'https://h',
				slug: 's'
			});

			expect(result).toEqual({
				id: 'w1',
				title: 'T',
				homepage: 'https://h',
				slug: 's'
			});
		});

		it('throws RepositoryError on error', async () => {
			const spy = vi.spyOn(console, 'error').mockImplementation(() => {});
			client.query.mockRejectedValue(new Error());

			await expect(
				repository.createAudit({
					name: 'T',
					url: 'https://h',
					slug: 's'
				})
			).rejects.toThrow(RepositoryError);
			spy.mockRestore();
		});
	});

	describe('updateAuditById', () => {
		it('returns partner with title/homepage from arguments', async () => {
			client.query.mockResolvedValue({
				update_toolgankelijk_website_item: { id: 'w1' }
			});

			const result = await repository.updateAuditById({
				id: 'w1',
				name: 'New',
				url: 'https://n',
				slug: 'ns'
			});

			expect(result).toEqual({
				id: 'w1',
				title: 'New',
				homepage: 'https://n',
				slug: 'ns'
			});
		});

		it('throws RepositoryError on error', async () => {
			const spy = vi.spyOn(console, 'error').mockImplementation(() => {});
			client.query.mockRejectedValue(new Error());

			await expect(
				repository.updateAuditById({
					id: 'w1',
					name: 'N',
					url: 'https://n',
					slug: 'ns'
				})
			).rejects.toThrow(RepositoryError);
			spy.mockRestore();
		});
	});

	describe('deleteAuditById', () => {
		it('returns deleted id', async () => {
			client.query.mockResolvedValue({
				delete_toolgankelijk_website_item: { id: 'w1' }
			});

			await expect(repository.deleteAuditById('w1')).resolves.toEqual({ id: 'w1' });
		});

		it('returns null when delete row missing', async () => {
			client.query.mockResolvedValue({
				delete_toolgankelijk_website_item: null
			});

			await expect(repository.deleteAuditById('w1')).resolves.toBeNull();
		});

		it('throws RepositoryError on error', async () => {
			const spy = vi.spyOn(console, 'error').mockImplementation(() => {});
			client.query.mockRejectedValue(new Error());

			await expect(repository.deleteAuditById('w1')).rejects.toThrow(RepositoryError);
			spy.mockRestore();
		});
	});
});
