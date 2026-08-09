
export interface LintViolation {
    message: string;
    severity: 'warning' | 'error' | 'information';
    line: number,
    startCharacter: number;
    endCharacter: number;
}