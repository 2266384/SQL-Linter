// Define the LintViolation rule type
import { SqlAST } from "../types/ast";
import { LintViolation } from "../types/lintViolation";


export interface LintRule {
    name: string;

    appliesTo: SqlAST['type'][];

    check(
        ast: SqlAST,
        statementSql: string,
        fullSql: string,
        statementStartOffset: number
    ): LintViolation[];
}