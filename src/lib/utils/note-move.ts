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
 * Whether the open note at `path` is the one a Replace into `newPath` sent to the Trash. Letter case
 * is ignored: on Windows, macOS and Android storage `Note.md` and `note.md` are the same file.
 */
export function replacedBy(path: string | null, newPath: string): boolean {
  const key = (value: string) => value.replace(/\\/g, "/").toLowerCase();
  return !!path && key(path) === key(newPath);
}

/**
 * Move notes one by one. `moved` runs after each move and may return false to stop.
 * `move` is told when the name was already taken by a note moved earlier in this batch: that
 * note must never be replaced, so the caller keeps both.
 * Returns the notes whose name is taken in the destination (left in place), or null when stopped.
 */
export async function moveNotes(
  paths: Iterable<string>,
  move: (path: string, takenInBatch: boolean) => Promise<string>,
  moved: (oldPath: string, newPath: string) => Promise<boolean | void>,
): Promise<string[] | null> {
  const taken: string[] = [];
  const movedNames = new Set<string>();
  const nameOf = (path: string) => displayName(path).toLowerCase();
  for (const path of paths) {
    try {
      const newPath = await move(path, movedNames.has(nameOf(path)));
      movedNames.add(nameOf(newPath));
      if ((await moved(path, newPath)) === false) return null;
    } catch (error) {
      if (isNoteExistsError(error)) taken.push(path);
      else console.error("Failed to move note:", path, error);
    }
  }
  return taken;
}
