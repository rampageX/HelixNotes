// Errors the backend returns when a move would land on a name that is already taken.
export const NOTE_EXISTS_ERROR = "note_exists";
export const NOTEBOOK_EXISTS_ERROR = "notebook_exists";

/** How to resolve a taken note name: trash the existing note, or use a numbered name. */
export type NameConflictChoice = "replace" | "keep_both";

export const isNoteExistsError = (error: unknown) => String(error) === NOTE_EXISTS_ERROR;
export const isNotebookExistsError = (error: unknown) => String(error) === NOTEBOOK_EXISTS_ERROR;

/** Last path segment without a `.md` extension. */
export function displayName(path: string): string {
  const name = path.replace(/[\\/]+$/, "").split(/[\\/]/).pop() ?? path;
  return name.replace(/\.md$/i, "");
}

/**
 * Move notes one by one. `moved` runs after each move and may return false to stop.
 * Returns the notes whose name is taken in the destination (left in place), or null when stopped.
 */
export async function moveNotes(
  paths: Iterable<string>,
  move: (path: string) => Promise<string>,
  moved: (oldPath: string, newPath: string) => Promise<boolean | void>,
): Promise<string[] | null> {
  const taken: string[] = [];
  for (const path of paths) {
    try {
      const newPath = await move(path);
      if ((await moved(path, newPath)) === false) return null;
    } catch (error) {
      if (isNoteExistsError(error)) taken.push(path);
      else console.error("Failed to move note:", path, error);
    }
  }
  return taken;
}
