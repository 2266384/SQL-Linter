// The module 'vscode' contains the VS Code extensibility API
// Import the module and reference it with the alias vscode in your code below
import * as vscode from 'vscode';

import { parseSql } from './parser/sqlParser';
import { checkSelectStar } from './rules/selectStar';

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
			outputChannel.appendLine(`SQL file saved: ${document.fileName}`);

			// Call the custom function to lin the current document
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

	const sql = document.getText();

	diagnostics.delete(document.uri);

	//outputChannel.appendLine(`Linting ${document.fileName}`);

	// Create the Abstract Syntax Tree so we can analyse the request easier
	const ast = parseSql(sql);

	if (!ast) {
		outputChannel.appendLine(
			'Unable to parse SQL'
		);

		return;
	}

	const violations = checkSelectStar(ast, sql);



	// Convert violations into VSCode Diagnostics
	const problems: vscode.Diagnostic[] = [];

	// Map the LintViolations warning to vscode Diagnostic Severity Levels
	const severityMap = {
		error: vscode.DiagnosticSeverity.Error,
		warning: vscode.DiagnosticSeverity.Warning,
		information: vscode.DiagnosticSeverity.Information
	};


	for (const violation of violations) {
		
		const diagnostic = new vscode.Diagnostic(
			new vscode.Range(
				new vscode.Position(
					violation.line,
					violation.startCharacter),
				new vscode.Position(
					violation.line,
					violation.endCharacter)
			),
			violation.message,
			severityMap[violation.severity]
		);

		diagnostic.source = 'DCWW SQL Linter';

		problems.push(diagnostic);
	}

	diagnostics.set(document.uri, problems);
}



// This method is called when your extension is deactivated
export function deactivate() {}
