export interface SourcePosition {
    line: number;
    character: number;
}

export interface LintLocation {
    start: SourcePosition;
    end: SourcePosition;
}

export interface WordPosition {
    start: number;
    end: number;
    value: string;
}

/**
 * Represents a SQL word/token discovered by the scanner
 */
interface SqlToken {
    start: number;
    end: number;
    value: string;
}


/**
 * Scans SQL while understanding SQL comments, strings and identifiers.
 *
 * The scanner deliberately does NOT attempt to understand SQL grammar.
 * Its job is simply to identify pieces of source code that are safe to
 * inspect.
 *
 * It ignores:
 * 
 * - -- single-line comments
 * - /* multi-line comments *\/
 * - 'string literals'
 * - "quoted identifiers"
 * - [bracketed SQL Server identifiers]
 * 
 */
function scanSql(sql: string): SqlToken[] {
    
    const tokens: SqlToken[] = [];

    let i = 0;

    while (i < sql.length) {

        // -----------------------------------------------------------------------------
        // Single-line comment
        // Checks if character at position i and next character are both - and skips
        // otherwise checks for new row
        // -----------------------------------------------------------------------------

        if (sql[i] === '-' && sql[i + 1] === '-') {
            i += 2;

            while (i < sql.length && sql[i] !== '\n') {
                i++;
            }

            continue;
        }

        // -----------------------------------------------------------------------------
        // Multi-line comment
        // -----------------------------------------------------------------------------

        if (sql[i] === '/' && sql[i + 1] === '*') {
            i += 2;

            while (
                i < sql.length &&
                !(sql[i] === '*' && sql[i + 1] === '/')
            ) {
                i++;
            }

            // Skip closing */
            if (i < sql.length) {
                i += 2;
            }

            continue;

        }

        // -----------------------------------------------------------------------------
        // SQL string literal
        // -----------------------------------------------------------------------------

        if (sql[i] === "'") {

            i++;

            while (i < sql.length) {

                // SQL escapes a single quote by doubling it e.g. John''s
                if (sql[i] === "'" && sql[i + 1] === "'") {
                    i += 2;
                    continue;
                }

                if (sql[i] === "'") {
                    i++;
                    break;
                }

                i++;
            }

            continue;
        }

        // -----------------------------------------------------------------------------
        // Double-quoted identifier
        // -----------------------------------------------------------------------------
        if (sql[i] === '"') {
            i++;

            while (i < sql.length) {

                // SQL escaped double quote: ""
                if (sql[i] === '"' && sql[i + 1] === '"') {
                    i += 2;
                    continue;
                }

                if (sql[i] === '"') {
                    i++;
                    break;
                }

                i++;
            }

            continue;
        }


        // -----------------------------------------------------------------------------
        // SQL Server bracketed identifier
        // -----------------------------------------------------------------------------
        if (sql[i] === '[') {
            i++;

            while (i < sql.length) {
                
                // SQL Server escapes ] as ]]
                if (sql[i] === ']' && sql[i + 1] === ']') {
                    i += 2;
                    continue;
                }

                if (sql[i] === ']') {
                    i++;
                    break;
                }

                i++;
            }

            continue;
        }

        // -----------------------------------------------------------------------------
        // SQL Word
        // -----------------------------------------------------------------------------
        if (/[A-Za-z_]/.test(sql[i])) {

            const start = i;

            i++;

            while (
                i < sql.length &&
                /[A-Za-z0-9_$]/.test(sql[i])
            ) {
                i++;
            }

            tokens.push({
                start,
                end: i,
                value: sql.substring(start, i)
            });

            continue;
        }

        // -----------------------------------------------------------------------------
        // Everything else
        // -----------------------------------------------------------------------------

        i++;

    }

    return tokens;

}



/**
 * Finds occurrences of a token while ignoring:
 *
 * - -- single-line comments
 * - /* multi-line comments *\/
 * - 'string literals'
 * - "quoted identifiers"
 * - [bracketed SQL Server identifiers]
 *
 * Matching is case-insensitive.
 */
export function findTokenPositions(
    sql: string,
    token: string
): number[] {
    
    const positions: number[] = [];

    const tokens = scanSql(sql);

    const searchToken = token.toUpperCase();

    for (const sqlToken of tokens) {

        if (sqlToken.value.toUpperCase() === searchToken) {
            positions.push(sqlToken.start);
        }
    }

    return positions;
}


/**
 * Finds SQL words while ignoring comments, strings and quoted identifiers.
 *
 * Used by the SQL formatter and other source-based rules.
 */
export function findWordPositions(
    sql: string
): WordPosition[] {
    return scanSql(sql);
}


/**
 * Converts a character offset into a VS Code-compatible
 * zero-based line/character position
 */
export function getPosition(
    sql: string,
    offset: number
): SourcePosition {

    let line = 0;
    let character = 0;

    for (let i = 0; i < offset; i++) {

        if (sql[i] === '\n') {
            line++;
            character = 0;
        } else {
            character++;
        }
    }

    return {
        line,
        character
    };
}


/**
 * Creates a source location from character offsets
 */
export function getSourceLocation(
    sql: string,
    startOffset: number,
    endOffset: number
): LintLocation {

    const start = getPosition(sql, startOffset);
    const end = getPosition(sql, endOffset);

    return {
        start,
        end
    };
}