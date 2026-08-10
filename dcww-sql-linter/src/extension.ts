// The module 'vscode' contains the VS Code extensibility API
// Import the module and reference it with the alias vscode in your code below
import * as vscode from 'vscode';

import { parseSql } from './parser/sqlParser';
import { runRules } from './rules/runRules';
import { LintViolation } from './types/lintViolation';


// This method is called when your extension is activated
// Your extension is activated the very first time the command is executed
export function activate(context: vscode.ExtensionContext) {

	// Create a custom output channel for console logs
	const outputChannel = vscode.window.createOutputChannel(
		'DCWW SQL Linter'
	);

	// Create a diagnostics collection
	const diagnostics = vscode.languages.createDiagnosticCollection(
		'dcww-sql-linter'
	);

	context.subscriptions.push(
		outputChannel,
		diagnostics
	);

	// Use the console to output diagnostic information (console.log) and errors (console.error)
	// This line of code will only be executed once when your extension is activated
	outputChannel.appendLine(
		'DCWW SQL Linter activated'
	);


	// Create a saveListener to check when a Text Document is saved
	const saveListener = vscode.workspace.onDidSaveTextDocument(document => {
		
		// Only trigger if the language is sql
		if (document.languageId === 'sql') {
			//outputChannel.appendLine(`SQL file saved: ${document.fileName}`);

			// Call the custom function to lint the current document
			lintFile(
				document, 
				outputChannel, 
				diagnostics);
		}
	
	});

	context.subscriptions.push(saveListener);

}

// Function to lint the document being saved
function lintFile(
	document: vscode.TextDocument,
	outputChannel: vscode.OutputChannel,
	diagnostics: vscode.DiagnosticCollection
) {

	// Convert everything to uppercase for comparison
	const sql = document.getText();

	diagnostics.delete(document.uri);

	// -------------------------------------------------------------------------
	// Parse SQL
	// -------------------------------------------------------------------------
	const statements = parseSql(sql, outputChannel);

	if (!statements) {
		outputChannel.appendLine('Unable to parse SQL');
		return;
	}

	//outputChannel.appendLine(JSON.stringify(statements, null, 2));

	outputChannel.appendLine(`Found ${statements.length} SQL statement(s)`);

	// -------------------------------------------------------------------------
	// Run all rules against every statement
	// -------------------------------------------------------------------------
	const violations: LintViolation[] = [];

	for (const [index, statement] of statements.entries()) {

		const statementNumber = index + 1;

		outputChannel.appendLine(
			`Running rules for statement ${statementNumber}: ${statement.ast.type}`
		);

		const statementSql = sql.substring(
			statement.startOffset,
			statement.endOffset
		);

		/*
		outputChannel.appendLine(
			`Statement SQL:\n${statementSql}`
		);

		outputChannel.appendLine(
			`Statement ${index + 1} offsets: ${statement.startOffset} - ${statement.endOffset}`
		);
		*/

		const statementViolations = runRules(
			statement.ast,
			statementSql,
			sql,
			statement.startOffset,
			outputChannel
		);

		outputChannel.appendLine(
			`Statement ${statementNumber} produced ${statementViolations.length} violation(s)`
		);
		

		violations.push(...statementViolations);
	}

	// -------------------------------------------------------------------------
	// Convert LintViolations into VS Code diagnostics
	// -------------------------------------------------------------------------
	const severityMap = {
		error: vscode.DiagnosticSeverity.Error,
		warning: vscode.DiagnosticSeverity.Warning,
		information: vscode.DiagnosticSeverity.Information
	};


	const problems: vscode.Diagnostic[] = violations.map(
		violation => {
		
			const diagnostic = new vscode.Diagnostic(
				new vscode.Range(
					new vscode.Position(
						violation.start.line,
						violation.start.character
					),
					new vscode.Position(
						violation.end.line,
						violation.end.character
					),
				),
				violation.message,
				severityMap[violation.severity]
			);

			diagnostic.source = 'DCWW SQL Linter';

			return diagnostic;
		}
	);


	// -------------------------------------------------------------------------
	// Publish diagnostics
	// -------------------------------------------------------------------------
	diagnostics.set(
		document.uri, 
		problems
	);

}

// This method is called when your extension is deactivated
export function deactivate() {}
