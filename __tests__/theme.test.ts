import { lightTheme, darkTheme } from '../src/constants/theme';

describe('theme tokens', () => {
  it('light theme exposes warm paper colors', () => {
    expect(lightTheme.isDark).toBe(false);
    expect(lightTheme.colors.background).toBe('#FAF7F2');
    expect(lightTheme.colors.primary).toBe('#C26D3D');
  });

  it('dark theme exposes dark surfaces and light text', () => {
    expect(darkTheme.isDark).toBe(true);
    expect(darkTheme.colors.background).toBe('#1C1614');
    expect(darkTheme.colors.textPrimary).toBe('#FAF7F2');
  });

  it('dark and light themes have readable secondary text', () => {
    expect(darkTheme.colors.textSecondary).not.toBe(lightTheme.colors.textSecondary);
    expect(darkTheme.colors.textMuted.length).toBeGreaterThan(0);
  });
});
