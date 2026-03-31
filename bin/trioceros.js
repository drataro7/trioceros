#!/usr/bin/env node

/**
 * Trioceros-Viz CLI
 *
 * Usage:
 *   trioceros auth setup          Interactive provider setup
 *   trioceros auth add <provider>  Add a provider key
 *   trioceros auth test [provider] Test stored keys
 *   trioceros auth list            List providers & status
 *   trioceros auth remove <prov>   Remove a provider key
 *   trioceros auth reset           Remove all credentials
 *
 *   trioceros model set <spec>     Set primary model
 *   trioceros model status         Show current config
 *   trioceros model list           Show available models
 *   trioceros model fallback add <spec>    Add fallback
 *   trioceros model fallback remove <spec> Remove fallback
 */

async function main() {
  const args = process.argv.slice(2);
  const group = args[0];
  const action = args[1];
  const arg = args[2];
  const subAction = args[2];
  const subArg = args[3];

  // Check for --key flag
  const keyFlagIdx = args.indexOf('--key');
  const keyFlag = keyFlagIdx !== -1 ? args[keyFlagIdx + 1] : undefined;

  if (!group || group === '--help' || group === '-h') {
    printHelp();
    return;
  }

  try {
    if (group === 'auth') {
      const auth = await importModule('../src/lib/cli/auth');

      switch (action) {
        case 'setup':
          await auth.authSetup();
          break;
        case 'add':
          await auth.authAdd(arg);
          break;
        case 'test':
          await auth.authTest(arg);
          break;
        case 'list':
          await auth.authList();
          break;
        case 'remove':
          await auth.authRemove(arg);
          break;
        case 'reset':
          await auth.authReset();
          break;
        default:
          console.error(`Unknown auth command: ${action}`);
          printHelp();
      }
    } else if (group === 'model') {
      const model = await importModule('../src/lib/cli/model');

      switch (action) {
        case 'set':
          await model.modelSet(arg);
          break;
        case 'status':
          await model.modelStatus();
          break;
        case 'list':
          await model.modelList();
          break;
        case 'fallback':
          if (subAction === 'add') await model.modelFallbackAdd(subArg);
          else if (subAction === 'remove') await model.modelFallbackRemove(subArg);
          else console.error(`Unknown fallback action: ${subAction}`);
          break;
        default:
          console.error(`Unknown model command: ${action}`);
          printHelp();
      }
    } else {
      console.error(`Unknown command group: ${group}`);
      printHelp();
    }
  } catch (err) {
    console.error('Error:', err instanceof Error ? err.message : err);
    process.exit(1);
  }
}

async function importModule(path) {
  const { tsImport } = await import('tsx/esm/api');
  return await tsImport(path + '.ts', import.meta.url);
}

function printHelp() {
  console.log(`
Trioceros-Viz CLI

Usage: trioceros <command> [options]

Auth Commands:
  auth setup              Interactive provider setup
  auth add <provider>     Add a provider API key
  auth test [provider]    Test stored API keys
  auth list               List configured providers
  auth remove <provider>  Remove a provider key
  auth reset              Remove all stored credentials

Model Commands:
  model set <spec>              Set primary model (e.g. anthropic/claude-sonnet-4-20250514)
  model status                  Show current model configuration
  model list                    List all available models
  model fallback add <spec>     Add a fallback model
  model fallback remove <spec>  Remove a fallback model

Examples:
  trioceros auth setup
  trioceros auth add anthropic
  trioceros model set anthropic/claude-sonnet-4-20250514
  trioceros model fallback add openai/gpt-4o-mini
  trioceros model status
`);
}

main().catch((err) => {
  console.error('Fatal error:', err);
  process.exit(1);
});
