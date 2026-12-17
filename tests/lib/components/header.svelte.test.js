
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/svelte';
import Header from '$lib/components/organisms/Header.svelte';

const mockedPageState = vi.hoisted(() => ({ pathname: '/' }));

vi.mock('$app/stores', () => ({
    page: {
        subscribe(run) {
            run({ url: new URL(`http://localhost${mockedPageState.pathname}`) });
            return () => {};
        }
    }
}));

const props = {
    params: {},
    audits: { websites: [] },
    websites: { urls: [] },
    principles: []
};

describe('/header.svelte', () => {
    beforeEach(() => {
        mockedPageState.pathname = '/';
    });

    it('renders skip link and main navigation links', () => {
        render(Header, { props });

        expect(
            screen.getByRole('link', { name: 'Ga direct naar de inhoud' })
        ).toBeTruthy();

        expect(
            screen.getAllByRole('link', { name: 'Home' }).length
        ).toBeGreaterThan(0);

        expect(
            screen.getAllByRole('link', { name: 'Audits' }).length
        ).toBeGreaterThan(0);

        expect(
            screen.getAllByRole('link', { name: 'Info' }).length
        ).toBeGreaterThan(0);

        expect(
            screen.getAllByRole('link', { name: 'Account' }).length
        ).toBeGreaterThan(0);
    });

    it('marks the nav item for the current pathname with aria-current', () => {
        mockedPageState.pathname = '/info';

        render(Header, { props });

        const homeLinks = screen.getAllByRole('link', { name: 'Home' });
        const auditsLinks = screen.getAllByRole('link', { name: 'Audits' });
        const infoLinks = screen.getAllByRole('link', { name: 'Info' });
        const accountLinks = screen.getAllByRole('link', { name: 'Account' });

        homeLinks.forEach(link => {
            expect(link.getAttribute('aria-current')).toBeNull();
        });

        auditsLinks.forEach(link => {
            expect(link.getAttribute('aria-current')).toBeNull();
        });

        infoLinks.forEach(link => {
            expect(link.getAttribute('aria-current')).toBe('page');
        });

        accountLinks.forEach(link => {
            expect(link.getAttribute('aria-current')).toBeNull();
        });
    });
});
