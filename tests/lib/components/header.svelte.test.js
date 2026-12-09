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
    partners: { websites: [] },
    websites: { urls: [] },
    principles: []
};

describe('/header.svelte', () => {
    beforeEach(() => {
        mockedPageState.pathname = '/';
    });

    it('renders skip link and main navigation links', () => {
        render(Header, { props });

        expect(screen.getByRole('link', { name: 'Ga direct naar de inhoud' })).toBeTruthy();
        expect(screen.getByRole('link', { name: 'Home' })).toBeTruthy();
        expect(screen.getByRole('link', { name: 'Audits' })).toBeTruthy();
        expect(screen.getByRole('link', { name: 'Info' })).toBeTruthy();
        expect(screen.getByRole('link', { name: 'Account' })).toBeTruthy();
    });

    it('marks the nav item for the current pathname with aria-current', () => {
        mockedPageState.pathname = '/info';

        render(Header, { props });

        const homeLink = screen.getByRole('link', { name: 'Home' });
        const auditsLink = screen.getByRole('link', { name: 'Audits' });
        const infoLink = screen.getByRole('link', { name: 'Info' });
        const accountLink = screen.getByRole('link', { name: 'Account' });

        expect(homeLink.getAttribute('aria-current')).toBeNull();
        expect(auditsLink.getAttribute('aria-current')).toBeNull();
        expect(infoLink.getAttribute('aria-current')).toBe('page');
        expect(accountLink.getAttribute('aria-current')).toBeNull();
    });

    it('marks the Account label for the login transition', () => {
        render(Header, { props });

        const label = screen
            .getByRole('link', { name: 'Account' })
            .querySelector('.nav-account-label');
        expect(label?.textContent).toBe('Account');
        expect(
            screen.getByRole('link', { name: 'Home' }).querySelector('.nav-account-label')
        ).toBeNull();
    });
});