
import { LintRule } from "./rule";
import { LintViolation } from "../types/lintViolation";
import { 
    findTokenPositions,
    getSourceLocation 
} from "../utils/sourceLocation";



export const checkSelectStar: LintRule = {
    name: 'select-star',
    appliesTo: ['select'],
    check(
        ast,
        statementSql,
        fullSql,
        statementStartOffset
    ): LintViolation[] {

        const violations: LintViolation[] = [];

        // ---------------------------------------------------------------------
        // Only applies to SELECT statements
        // ---------------------------------------------------------------------
        if (ast.type !== 'select') {
            return violations;
        }


        // ---------------------------------------------------------------------
        // Check whether the AST actually contains SELECT *
        // ---------------------------------------------------------------------
        const hasSelectStar = ast.columns?.some(
                column =>
                    column.expr?.type === 'column_ref' &&
                    column.expr.column === '*'
        );

        if (!hasSelectStar) {
            return violations;
        };

        // ---------------------------------------------------------------------
        // Find * characters in this statement.
        // ---------------------------------------------------------------------
        const positions = findTokenPositions(statementSql, '*');

        for (const position of positions) {

            const absolutePosition = 
            statementStartOffset + position;

            const location = getSourceLocation(
                fullSql,
                absolutePosition,
                absolutePosition + 1
            );

            violations.push({
                message: 'Avoid SELECT * Specify columns explicitly',
                severity: 'warning',
                ...location
            });
        }

        return violations;

    }
};