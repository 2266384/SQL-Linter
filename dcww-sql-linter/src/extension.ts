// The module 'vscode' contains the VS Code extensibility API
// Import the module and reference it with the alias vscode in your code below
import * as vscode from 'vscode';

// This method is called when your extension is activated
// Your extension is activated the very first time the command is executed
export function activate(context: vscode.ExtensionContext) {

	// Create a custom output channel for console logs
	const outputChannel = vscode.window.createOutputChannel(
		'DCWW SQL Linter'
	);

	context.subscriptions.push(outputChannel);

	// Use the console to output diagnostic information (console.log) and errors (console.error)
	// This line of code will only be executed once when your extension is activated
	outputChannel.appendLine(
		'DCWW SQL Linter activated'
	);

	// The command has been defined in the package.json file
	// Now provide the implementation of the command with registerCommand
	// The commandId parameter must match the command field in package.json

	// Create a saveListener to check when a Text Document is saved
	const saveListener = vscode.workspace.onDidSaveTextDocument(document => {
		
		// Only trigger if the language is sql
		if (document.languageId === 'sql') {
			outputChannel.appendLine(`SQL file saved: ${document.fileName}`);

			// Call the custom function to lin the current document
			lint(document, outputChannel);
		}
	
	});

	context.subscriptions.push(saveListener);

}

// Function to lint the document being saved
function lint(
	document: vscode.TextDocument,
	outputChannel: vscode.OutputChannel
) {

	const sql = document.getText();

	outputChannel.appendLine(`Linting ${document.fileName}`);
	outputChannel.appendLine(sql);
}


// This method is called when your extension is deactivated
export function deactivate() {}
