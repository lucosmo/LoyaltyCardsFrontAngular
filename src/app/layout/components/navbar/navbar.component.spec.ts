import { ComponentFixture, TestBed } from '@angular/core/testing';
import { computed } from '@angular/core';
import { provideRouter } from '@angular/router';
import { of } from 'rxjs';

import { AuthStateService } from '../../../core/auth/auth-state.service';
import { AuthApiService } from '../../../features/auth/services/auth-api.service';
import { NavbarComponent } from './navbar.component';

describe('NavbarComponent', () => {
  async function createComponent(role: string | null, isAuthenticated = true): Promise<ComponentFixture<NavbarComponent>> {
    await TestBed.configureTestingModule({
      imports: [NavbarComponent],
      providers: [
        provideRouter([]),
        {
          provide: AuthStateService,
          useValue: {
            isAuthenticated: computed(() => isAuthenticated),
            role: computed(() => role),
            clear: () => undefined
          }
        },
        {
          provide: AuthApiService,
          useValue: {
            logout: () => of(void 0)
          }
        }
      ]
    }).compileComponents();

    const fixture = TestBed.createComponent(NavbarComponent);
    fixture.detectChanges();
    return fixture;
  }

  it('shows the admin link for authenticated admin users', async () => {
    const fixture = await createComponent('Admin');

    expect(fixture.nativeElement.textContent).toContain('Admin');
  });

  it('does not show the admin link for non-admin users', async () => {
    const fixture = await createComponent('User');

    expect(fixture.nativeElement.textContent).not.toContain('Admin');
  });

  it('does not show admin navigation when not authenticated', async () => {
    const fixture = await createComponent(null, false);

    expect(fixture.nativeElement.textContent).not.toContain('Admin');
    expect(fixture.nativeElement.textContent).not.toContain('My Account');
    expect(fixture.nativeElement.textContent).toContain('Login');
  });

  it('shows the my account link for authenticated users', async () => {
    const fixture = await createComponent('User');

    expect(fixture.nativeElement.textContent).toContain('My Account');
  });

  it('toggles the mobile menu open and closed', async () => {
    const fixture = await createComponent('User');
    const component = fixture.componentInstance;

    component.toggleMobileMenu();
    fixture.detectChanges();

    expect(component['mobileMenuOpen']()).toBe(true);
    expect(fixture.nativeElement.querySelector('.links-open')).not.toBeNull();

    component.toggleMobileMenu();
    fixture.detectChanges();

    expect(component['mobileMenuOpen']()).toBe(false);
    expect(fixture.nativeElement.querySelector('.links-closed')).not.toBeNull();
  });

  it('closes the mobile menu after a link action', async () => {
    const fixture = await createComponent('Admin');
    const component = fixture.componentInstance;

    component.toggleMobileMenu();
    fixture.detectChanges();

    component.closeMobileMenu();
    fixture.detectChanges();

    expect(component['mobileMenuOpen']()).toBe(false);
  });
});
