import { mkdir, readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { parse } from 'csv-parse/sync'
import { stringify } from 'csv-stringify/sync'

export type CsvRow = Record<string, string>

export interface CsvTable<T extends CsvRow> {
  readAll(): Promise<T[]>
  /**
   * Appends the row returned by `build`, which receives the current rows (e.g. to compute the
   * next id or check uniqueness). Returning null skips the write.
   */
  insert(build: (rows: T[]) => T | null): Promise<T | null>
}

/**
 * A tiny CSV-backed table. The file is created with `seed` rows if it does not exist.
 * Writes are serialized so concurrent inserts can't overwrite each other.
 */
export function createCsvTable<T extends CsvRow>(
  filePath: string,
  columns: readonly (keyof T & string)[],
  seed: readonly T[] = [],
): CsvTable<T> {
  let writeQueue: Promise<unknown> = Promise.resolve()

  async function writeAll(rows: readonly T[]): Promise<void> {
    await mkdir(path.dirname(filePath), { recursive: true })
    await writeFile(filePath, stringify([...rows], { header: true, columns: [...columns] }), 'utf8')
  }

  async function readAll(): Promise<T[]> {
    let text: string
    try {
      text = await readFile(filePath, 'utf8')
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code !== 'ENOENT') throw error
      await writeAll(seed)
      return [...seed]
    }
    return parse(text, { columns: true, skip_empty_lines: true, bom: true }) as T[]
  }

  function insert(build: (rows: T[]) => T | null): Promise<T | null> {
    const result = writeQueue.then(async () => {
      const rows = await readAll()
      const row = build(rows)
      if (row) await writeAll([...rows, row])
      return row
    })
    writeQueue = result.catch(() => undefined)
    return result
  }

  return { readAll, insert }
}

export function nextId(rows: readonly { id: string }[]): string {
  return String(rows.reduce((max, row) => Math.max(max, Number(row.id) || 0), 0) + 1)
}
