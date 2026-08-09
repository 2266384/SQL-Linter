
export interface SourceLocation {
    line: number;
    startCharacter: number;
    endCharacter: number;
}

export function getSourceLocation(
    sql: string,
    start: number,
    end: number
): SourceLocation {
    
    const beforeStart = sql.substring(0, start);

    const line = beforeStart.split('\n').length - 1;

    const lastNewLine = beforeStart.lastIndexOf('\n');

    const startCharacter = start - lastNewLine - 1;

    const endCharacter = startCharacter + (end - start);

    return {
        line,
        startCharacter,
        endCharacter
    };
}