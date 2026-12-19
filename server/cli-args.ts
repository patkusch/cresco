/**
 * Reads `--name=value` options and `--flag` switches for the npm scripts.
 *
 * The scripts used to read process.argv loosely, so `--forse`, `--onyl=mcp` or
 * `--only mcp` (a space, not =) were quietly ignored and the script did the
 * full default run instead, sometimes writing over the saved results. Anything
 * not on the list now stops the script before it does any work.
 */
export interface OptionSpec { values?: string[]; flags?: string[] }

export function readOptions(argv: string[], spec: OptionSpec): Record<string, string | true> {
  const values = spec.values ?? [];
  const flags = spec.flags ?? [];
  const known = [...values, ...flags].map((n) => `--${n}`).join(', ') || 'none';
  const out: Record<string, string | true> = {};
  for (const arg of argv) {
    if (!arg.startsWith('--')) throw new Error(`unexpected argument "${arg}". Options are: ${known}`);
    const eq = arg.indexOf('=');
    const name = eq === -1 ? arg.slice(2) : arg.slice(2, eq);
    if (values.includes(name)) {
      const value = eq === -1 ? '' : arg.slice(eq + 1);
      if (!value) throw new Error(`--${name} needs a value, written as --${name}=...`);
      out[name] = value;
    } else if (flags.includes(name)) {
      if (eq !== -1) throw new Error(`--${name} takes no value`);
      out[name] = true;
    } else {
      throw new Error(`unknown option --${name}. Options are: ${known}`);
    }
  }
  return out;
}

/** A number above 0 from an option or a setting. Left out or empty means the default. */
export function readNumber(label: string, raw: string | true | undefined, fallback: number, { whole = true } = {}): number {
  if (raw === undefined || raw === '') return fallback;
  const n = Number(raw);
  if (!Number.isFinite(n) || n <= 0 || (whole && !Number.isInteger(n))) {
    throw new Error(`${label} must be a ${whole ? 'whole ' : ''}number above 0, not "${raw}"`);
  }
  return n;
}

/** A comma-separated list of names from an option, every one of them known. Left out means null. */
export function readNames(label: string, raw: string | true | undefined, known: string[]): string[] | null {
  if (raw === undefined) return null;
  const names = String(raw).split(',').map((n) => n.trim()).filter(Boolean);
  for (const n of names) {
    if (!known.includes(n)) throw new Error(`${label} does not know "${n}". Choose from: ${known.join(', ')}`);
  }
  return names;
}

/** For a script: run `read`, and if it throws, print the problem and exit 2. */
export function orStop<T>(read: () => T): T {
  try {
    return read();
  } catch (err) {
    console.error((err as Error).message);
    process.exit(2);
  }
}

/** readOptions for a script: prints the problem and exits 2 instead of throwing. */
export function scriptOptions(spec: OptionSpec, argv = process.argv.slice(2)): Record<string, string | true> {
  return orStop(() => readOptions(argv, spec));
}
