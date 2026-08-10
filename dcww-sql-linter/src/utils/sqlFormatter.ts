import { findWordPositions } from "./sourceLocation";

// Create a new set of uppercase SQL keywords
const SQL_KEYWORDS = new Set([
    'SELECT',
    'FROM',
    'WHERE',
    'UPDATE',
    'SET',
    'DELETE',
    'INSERT',
    'INTO',
    'VALUES',
    'AS',
    'AND',
    'OR',
    'NOT',
    'NULL',
    'JOIN',
    'INNER',
    'LEFT',
    'RIGHT',
    'FULL',
    'OUTER',
    'ON',
    'GROUP',
    'BY',
    'ORDER',
    'HAVING',
    'TOP',
    'DISTINCT',
    'UNION',
    'ALL',
    'CASE',
    'WHEN',
    'THEN',
    'ELSE',
    'END',
    'IS',
    'LIKE',
    'IN',
    'EXISTS',
    'CREATE',
    'ALTER',
    'DROP',
    'TABLE',
    'VIEW',
    'PROCEDURE',
    'FUNCTION',
    'DECLARE',
    'BEGIN',
    'COMMIT',
    'ROLLBACK',
    'TRANSACTION'
]);


// Function to convert the SQL keywords to their uppercase equivalents
export function uppercaseKeywords(sql: string): string {

    const words = findWordPositions(sql);

    let result = sql;

    // Work backwards so offsets remain valid
    for (let i = words.length - 1; i >= 0; i--) {

        const word = words[i];

        if (SQL_KEYWORDS.has(word.value.toUpperCase())) {

            result =
                result.substring(0, word.start) +
                word.value.toUpperCase() +
                result.substring(word.end);
        }
    }

    return result;

}
