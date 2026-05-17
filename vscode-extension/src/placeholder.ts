import * as vscode from 'vscode';

export function activate(context: vscode.ExtensionContext) {
    console.log('AutoRAG Architect extension is now active!');

    let disposable = vscode.commands.registerCommand('autorag-architect.helloWorld', () => {
        vscode.window.showInformationMessage('Hello from AutoRAG Architect!');
    });

    context.subscriptions.push(disposable);
}

export function deactivate() {}
