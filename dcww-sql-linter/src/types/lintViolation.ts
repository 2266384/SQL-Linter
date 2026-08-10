
export type LintSeverity =
    | 'error'
    | 'warning'
    | 'information';

export interface LintPosition {
    line: number;
    character: number;
}

export interface LintViolation {
    message: string;
    severity: LintSeverity;
    start: LintPosition;
    end: LintPosition;
}