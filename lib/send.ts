type Method = 'POST' | 'PUT' | 'DELETE';

/** Sends something to the backend. Returns nothing if it worked, otherwise a message for the person. */
export async function send(path: string, body?: object, method: Method = 'POST'): Promise<string | null> {
  return (await sendAndRead(path, body, method)).problem;
}

/** The same, for when we also need the answer. There is an answer or a problem, never both. */
export async function sendAndRead<T>(path: string, body?: object, method: Method = 'POST'): Promise<{ answer: T | null; problem: string | null }> {
  try {
    const response = await fetch(path, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body ?? {}),
    });
    if (response.ok) {
      const text = await response.text();
      return { answer: text ? (JSON.parse(text) as T) : null, problem: null };
    }

    // The backend explains the problem: for the whole form (detail) or for one field (errors).
    const problem = await response.json();
    const fieldErrors = Object.values(problem.errors ?? {}) as string[][];
    return { answer: null, problem: problem.detail ?? fieldErrors[0]?.[0] ?? somethingWentWrong };
  } catch {
    return { answer: null, problem: somethingWentWrong };
  }
}

const somethingWentWrong = 'Something went wrong. Please try again.';
