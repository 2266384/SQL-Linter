import { SqlAST } from "../types/ast";
import { LintRule } from "./rule";
import { LintViolation } from "../types/lintViolation";
import { findTokenPositions, getSourceLocation } from "../utils/sourceLocation";



export const updateWithoutWhere: LintRule = {
    name: 'update-without-where',
    appliesTo: ['update'],
    check(
        ast,
        statementSql,
        fullSql,
        statementStartOffset
    ): LintViolation[] {

        const violations: LintViolation[] = [];

        

        // -------------------------------------------------------------
        // Check AST
        // -------------------------------------------------------------
        // This rule only applies to UPDATE statements
        if (
            ast.type !== 'update' ||
            ast.where !== null
        ) {
            return violations;
        }

        // Find UPDATE within this statement
        const positions = findTokenPositions(
            statementSql,
            'UPDATE'
        );

        if (positions.length === 0) {
            return violations;
        }

        const relativePosition = positions[0];

        // Convert statement-relative position in document-relative position
        const absolutePosition =
            statementStartOffset + relativePosition;

        const location = getSourceLocation(
            fullSql,
            absolutePosition,
            absolutePosition + 'UPDATE'.length
        );

        /*
         * If getSourceLocation works against the complete
         * document rather than the statement, use:
         *
         * getSourceLocation(
         *     fullSql,
         *     absolutePosition,
         *     absolutePosition + 'UPDATE'.length
         * )
         */


        violations.push({
            message: 'UPDATE without WHERE',
            severity: 'warning',
            ...location
        });

        return violations;
    }
};