/** Sends something to the backend. Returns nothing if it worked, otherwise a message for the person. */
export async function send(path: string, body?: object, method: 'POST' | 'PUT' | 'DELETE' = 'POST'): Promise<string | null> {
  try {
    const response = await fetch(path, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body ?? {}),
    });
    if (response.ok) return null;

    // The backend explains the problem: for the whole form (detail) or for one field (errors).
    const problem = await response.json();
    const fieldErrors = Object.values(problem.errors ?? {}) as string[][];
    return problem.detail ?? fieldErrors[0]?.[0] ?? somethingWentWrong;
  } catch {
    return somethingWentWrong;
  }
}

const somethingWentWrong = 'Something went wrong. Please try again.';
