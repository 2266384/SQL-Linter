import { SelectAST } from "../types/ast";
import { LintViolation } from "../types/lintViolation";
import { getSourceLocation } from "../utils/sourceLocation";


export function checkSelectStar(
    ast: SelectAST,
    sql: string
): LintViolation[] {

    const violations: LintViolation[] = [];

    if (
        ast.type === 'select' &&
        ast.columns?.some(
            column =>
                column.expr?.type === 'column_ref' &&
                column.expr.column === '*'
        )
    ) {

        const position = sql.indexOf('*');

        // Only push the violation if we have a position for the *
        if (position !== -1) {

            const location = getSourceLocation(
                sql,
                position,
                position + 1
            );

            violations.push({
                message: 'Avoid SELECT * Specify columns explicitly',
                severity: 'warning',
                ...location
            });
        }
    }

    return violations;
}