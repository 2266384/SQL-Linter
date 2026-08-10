import * as vscode from 'vscode';

import { Parser } from 'node-sql-parser';
import { ParsedStatement, SqlAST } from '../types/ast';

const parser = new Parser();

export function parseSql(
    sql: string,
    outputChannel: vscode.OutputChannel
): ParsedStatement[] | null {

    try {
        const ast = parser.astify(sql, {
            database: 'TransactSQL'
        }) as SqlAST | SqlAST[];
        
        /*
        outputChannel.appendLine(
            JSON.stringify(ast, null, 2)
        );
        */
        
        const statements = Array.isArray(ast)
            ? ast
            : [ast];


        const parsedStatements: ParsedStatement[] = [];
        let searchOffset = 0;
        let index = 0;

        for (const statement of statements) {

            index++;

            //outputChannel.appendLine(`Statement ${index}:`);
            //outputChannel.appendLine(JSON.stringify(statement, null, 2));

            /*
                Find the beginning of the statement

                Use statement type rather than look through the entire
                SQL statement
            */
            const keyword = statement.type.toUpperCase();

            const relativeOffset = sql
                .toUpperCase()
                .indexOf(keyword, searchOffset);

            if (relativeOffset === -1) {
                outputChannel.appendLine(`Unable to locate ${keyword} statement`);
                continue;
            }

            const startOffset = relativeOffset;

            /*
                Find the end of the statement

                For now, use the next semicolon
            */
           const semicolonOffset = sql.indexOf(';', startOffset);

           const endOffset =
                semicolonOffset === -1
                ? sql.length
                : semicolonOffset + 1;

            parsedStatements.push({
                ast: statement,
                startOffset,
                endOffset
            });

            /*
                Make sure the next statmenet searches after
                this statement rather than from the beginning
            */
           searchOffset = endOffset;

        }

        return parsedStatements;

    } catch (error) {

        outputChannel.appendLine(`SQL Parsing failed: ${String(error)}`);

        return null;
    }
}