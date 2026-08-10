import * as vscode from 'vscode';

// Script to run the different rules
import { SqlAST } from "../types/ast";
import { LintViolation } from "../types/lintViolation";
import { LintRule } from "./rule";

import { checkSelectStar } from "./selectStar";
import { updateWithoutWhere } from "./updateWithoutWhere";


// Array to hold all the line rules to be run
const rules: LintRule[] = [
    checkSelectStar,
    updateWithoutWhere
];


export function runRules(
    ast: SqlAST,
    sql: string,
    fullSql: string,
    statementStartOffset: number,
    outputChannel: vscode.OutputChannel
): LintViolation[] {

    const violations: LintViolation[] = [];

    const statementSql = sql;

    outputChannel.appendLine(`Statement SQL:\n${statementSql}`);


    for (const rule of rules) {

        // Check the rule applies to the type
        if (!rule.appliesTo.includes(ast.type)) {
            continue;
        }

        //outputChannel.appendLine(`Running rule: ${rule.name}`);
        
        const ruleViolations = rule.check(
            ast,
            statementSql,
            fullSql,
            statementStartOffset
        );

        violations.push(...ruleViolations);
    }

    return violations;

}