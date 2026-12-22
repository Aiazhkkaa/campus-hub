import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { routes } from './app.routes';
import { API_URL } from './core/api';

describe('CampusHub routes', () => {
  beforeEach(() => {
    const storage = new Map<string, string>();
    vi.stubGlobal('localStorage', {
      getItem: (key: string) => storage.get(key) ?? null,
      setItem: (key: string, value: string) => storage.set(key, value),
      removeItem: (key: string) => storage.delete(key),
    });
    TestBed.configureTestingModule({
      providers: [provideRouter(routes), provideHttpClient(), provideHttpClientTesting()],
    });
  });

  afterEach(() => {
    TestBed.inject(HttpTestingController).verify();
    vi.unstubAllGlobals();
  });

  it('lets a visitor use and reset the demo without sending API requests', async () => {
    localStorage.setItem('campushub_token', 'previous-session');
    const harness = await RouterTestingHarness.create('/demo');
    const page = harness.routeNativeElement!;
    const button = (label: string) =>
      Array.from(page.querySelectorAll('button'))
        .find((element) => element.textContent?.includes(label))!;

    expect(page.querySelector('h1')?.textContent).toContain('This week on campus');
    expect(button('Reset demo').disabled).toBe(true);

    button('Reserve a seat').click();
    button('Join group').click();
    button('Follow club').click();
    button('Pitch practice').click();
    harness.detectChanges();

    expect(page.querySelectorAll('.saved li')).toHaveLength(3);
    expect(page.textContent).toContain('22 of 30 seats booked');
    expect(page.textContent).toContain('Votes · 26');
    expect(button('Pitch practice').getAttribute('aria-pressed')).toBe('true');

    button('Product design').click();
    harness.detectChanges();
    expect(page.textContent).toContain('Votes · 26');
    expect(button('Pitch practice').getAttribute('aria-pressed')).toBe('false');
    expect(button('Product design').getAttribute('aria-pressed')).toBe('true');

    button('Reset demo').click();
    harness.detectChanges();

    expect(page.querySelectorAll('.saved li')).toHaveLength(0);
    expect(page.textContent).toContain('21 of 30 seats booked');
    expect(page.textContent).toContain('Votes · 25');
    expect(button('Reset demo').disabled).toBe(true);
    TestBed.inject(HttpTestingController).expectNone(() => true);
  });

  it('still restores the session when opening an authenticated route from the demo', async () => {
    localStorage.setItem('campushub_token', 'previous-session');
    const harness = await RouterTestingHarness.create('/demo');
    const http = TestBed.inject(HttpTestingController);
    const navigation = harness.navigateByUrl('/profile');
    await vi.waitFor(() => {
      http.expectOne(`${API_URL}/auth/me`).flush(null, { status: 401, statusText: 'Unauthorized' });
    });
    await navigation;
    expect(harness.routeNativeElement?.querySelector('h1')?.textContent).toContain('Welcome back');
    expect(localStorage.getItem('campushub_token')).toBeNull();
  });
});
