/** Asks the backend which country the person is in, such as "IT". Empty if it can't tell, so they choose it themselves. */
export async function detectCountry(): Promise<string> {
  try {
    const response = await fetch('/api/country');
    return response.ok ? ((await response.json()).countryCode ?? '') : '';
  } catch {
    return '';
  }
}
