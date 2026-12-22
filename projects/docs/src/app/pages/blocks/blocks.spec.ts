import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { TwoFactor, type TwoFactorValue } from './authentication/two-factor';
import { AccountSettings } from './dashboard/account-settings';
import { TeamMembers, type TeamInvitation } from './dashboard/team-members';

function type(host: HTMLElement, selector: string, value: string): void {
  const input = host.querySelector<HTMLInputElement>(selector)!;
  input.value = value;
  input.dispatchEvent(new Event('input', { bubbles: true }));
}

describe('Blocks', () => {
  beforeEach(() => TestBed.configureTestingModule({ providers: [provideRouter([])] }));

  it('invites each person once, with the preselected role', async () => {
    const fixture = TestBed.createComponent(TeamMembers);
    const host: HTMLElement = fixture.nativeElement;
    const invited: TeamInvitation[] = [];
    fixture.componentRef.setInput('members', [
      { id: '1', name: 'Mira', email: 'mira@example.com', role: 'Admin' },
    ]);
    fixture.componentRef.setInput('roles', ['Member', 'Admin']);
    fixture.componentRef.setInput('currentUserId', '1');
    fixture.componentInstance.invited.subscribe((value) => invited.push(value));
    await fixture.whenStable();

    const send = async (email: string) => {
      type(host, 'input[type=email]', email);
      host.querySelector<HTMLButtonElement>('button[type=submit]')!.click();
      await fixture.whenStable();
    };

    await send('MIRA@example.com');
    expect(host.textContent).toContain('already on the list');
    await send('new@example.com');
    await send('next@example.com');
    expect(invited).toEqual([
      { email: 'new@example.com', role: 'Member' },
      { email: 'next@example.com', role: 'Member' },
    ]);
  });

  it('sends a complete code by itself and empties the field when it is rejected', async () => {
    const fixture = TestBed.createComponent(TwoFactor);
    const host: HTMLElement = fixture.nativeElement;
    const submitted: TwoFactorValue[] = [];
    fixture.componentInstance.submitted.subscribe((value) => submitted.push(value));
    await fixture.whenStable();

    type(host, 'input', '12345');
    host.querySelector<HTMLButtonElement>('button[type=submit]')!.click();
    expect(submitted).toEqual([]);

    type(host, 'input', '123456');
    expect(submitted).toEqual([{ code: '123456', type: 'app' }]);

    await fixture.whenStable();
    fixture.componentRef.setInput('error', 'Wrong code');
    await fixture.whenStable();
    expect(host.querySelector('input')!.value).toBe('');
  });

  it('marks settings as saved once the new value arrives', async () => {
    const fixture = TestBed.createComponent(AccountSettings);
    const host: HTMLElement = fixture.nativeElement;
    const value = { name: 'Mira', email: 'mira@example.com', productNews: false, securityAlerts: true };
    fixture.componentRef.setInput('value', value);
    fixture.componentInstance.saved.subscribe((saved) => fixture.componentRef.setInput('value', saved));
    await fixture.whenStable();

    type(host, 'input[type=text]', 'Mira Chen');
    await fixture.whenStable();
    expect(host.textContent).toContain('Unsaved changes');

    host.querySelector<HTMLButtonElement>('button[type=submit]')!.click();
    await fixture.whenStable();
    expect(host.textContent).not.toContain('Unsaved changes');
    expect(host.querySelector<HTMLInputElement>('input[type=text]')!.value).toBe('Mira Chen');
  });
});
