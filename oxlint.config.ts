import { fileURLToPath } from 'node:url'

import cloudflare from '@cloudflare/oxlint-config'
import { defineConfig } from 'oxlint'

const localPlugin = (relativePath: string) => fileURLToPath(new URL(relativePath, import.meta.url))
const shadcnPlugin = fileURLToPath(import.meta.resolve('@shadcn/lint'))

const testAndHarnessFiles = [
  '**/__tests__/**',
  '**/__mocks__/**',
  '**/tests/**',
  '**/test_utils/**',
  '**/setupVitest.ts',
  'packages/agent-behavior/src/contract/**',
  'packages/agent-behavior/src/fake/**',
  'scripts/e2e/**',
  'scripts/test-doc2x-e2e.ts',
  'scripts/utility-process-smoke/**',
  'scripts/voice-runtime-smoke/**',
  '**/*.{test,spec}.{js,jsx,ts,tsx,cjs,mjs,cts,mts}'
]

export default defineConfig({
  extends: [cloudflare],
  env: {
    ...cloudflare.env,
    es2022: true
  },
  globals: {},
  jsPlugins: [
    shadcnPlugin,
    localPlugin('./scripts/lint/copy.mjs'),
    localPlugin('./scripts/lint/scroll-area.mjs'),
    localPlugin('./scripts/lint/import-layout.mjs'),
    localPlugin('./scripts/lint/incremental-projection.mjs')
  ],
  ignorePatterns: [
    ...cloudflare.ignorePatterns,
    'build/**',
    'dist/**',
    'out/**',
    'local/**',
    'tests/**',
    '.yarn/**',
    '.gitignore',
    'scripts/cloudflare-worker.js',
    'src/main/services/nutstore/sso/lib/**',
    'src/renderer/ui/**',
    'packages/**/dist',
    'native/system-speech/dist',
    'eslint.config.mjs',
    'scripts/data-classify/**'
  ],
  options: {
    typeAware: true,
    reportUnusedDisableDirectives: 'off'
  },
  overrides: [
    {
      files: ['src/renderer/pages/code/**/*.{ts,tsx}', 'src/shared/ai/localAgent.ts'],
      rules: {
        'no-restricted-imports': [
          'error',
          {
            patterns: [
              {
                regex:
                  '^@cherrystudio/agent-runtime-[^/]+(?:$|/(?:launcher|app-server-client|installer|terminal|v1|v2)(?:/|$))',
                message: "Use the package's browser-safe /cli declarations."
              }
            ]
          }
        ]
      }
    },
    {
      files: [
        'src/main/services/codeCli/{LocalAgentInstallService,installRecipe,installPolicy,installBinary,uninstall}.ts'
      ],
      rules: {
        'no-restricted-imports': [
          'error',
          {
            patterns: [
              {
                regex:
                  '^@agentclientprotocol/sdk(?:/|$)|(?:^|/)runtime/(?:acp|claudeCode|codex|cursor)/|(?:^|/)cli/cliProgram$',
                message: 'Installers use package component declarations and installed CLI discovery.'
              },
              {
                regex: '^@cherrystudio/agent-runtime-[^/]+(?:$|/(?:launcher|app-server-client|terminal|v1|v2)(?:/|$))',
                message: "Use the package's /cli or /installer entry for installation.",
                allowTypeImports: true
              }
            ]
          }
        ]
      }
    },
    {
      files: ['src/main/**/*.{js,mjs,cjs,ts,tsx,mts,cts}'],
      rules: {
        'no-restricted-imports': [
          'error',
          {
            patterns: [
              {
                group: ['@agentclientprotocol/sdk', '@agentclientprotocol/sdk/**'],
                message: 'Use @cherrystudio/agent-runtime-acp/v1 for desktop ACP sessions and host callbacks.'
              }
            ]
          }
        ]
      }
    },
    {
      files: ['src/main/ai/runtime/{claudeCode,codex,cursor}/**/*.{ts,tsx}'],
      rules: {
        'no-restricted-imports': [
          'error',
          {
            patterns: [
              {
                group: ['@agentclientprotocol/sdk', '@agentclientprotocol/sdk/**'],
                message: 'Use the runtime package for protocol operations.'
              },
              {
                group: [
                  '@main/ai/runtime/acp/**',
                  '../acp/**',
                  '../../acp/**',
                  '@cherrystudio/agent-runtime-acp',
                  '@cherrystudio/agent-runtime-acp/**'
                ],
                message: "Use the runtime's own driver and shared desktop host operations."
              }
            ]
          }
        ]
      }
    },
    {
      files: [
        'src/main/ai/agentSession/childTimelines.ts',
        'src/main/ai/agentSession/childArchive.ts',
        'src/main/ai/agentSession/fork/readHistoryActions.ts',
        'src/main/data/api/handlers/agentSessionMessages.ts',
        'src/main/ai/messages/ProjectionSubscriptions.ts'
      ],
      rules: {
        'no-restricted-imports': [
          'error',
          {
            patterns: [
              {
                regex:
                  '(^|/)(application|@application|AgentSessionRuntimeService|durableNativeContext|recoverDurableReplies|PiDurableRuntimeDriver|DurableBackend|pi-durable)(/|$)|/runtime/(pi|claudeCode|piDurable)/',
                message:
                  'Archive reads and subscriptions only access product history, checkpoints and projection sources.'
              },
              {
                regex: '.*',
                importNames: ['application', 'runtimeDriverRegistry', 'createPiDurableRuntime', 'openDurableStorage'],
                message: 'History readers receive only the read capability.'
              }
            ]
          }
        ]
      }
    },
    {
      files: [
        'packages/agent-runtime/src/textPartUpdates.ts',
        'packages/agent-runtime-pi-durable/src/previewTextAppends.ts',
        'packages/agent-runtime-pi-durable/src/toolOutputOps.ts'
      ],
      rules: {
        'no-restricted-imports': [
          'error',
          {
            patterns: [
              {
                regex:
                  '(^|/)(pi-durable|content|projection|runtime|observation|messageObservation|ThreadMessageProjection|RootMessageProjection|ChildThreadProjection)([/.]|$)',
                message:
                  'Preview decoding takes native operations only. Use the projection owner for snapshots and reconciliation.'
              },
              {
                regex: '.*',
                importNames: [
                  'ThreadFeed',
                  'ThreadSnapshot',
                  'RuntimeMessage',
                  'CherryUIMessage',
                  'MessageProjection',
                  'messageObservation',
                  'applyMessageParts'
                ],
                message: 'A part operation takes one target. Reconcile a source in its owner.'
              }
            ]
          }
        ]
      }
    },
    {
      files: ['packages/agent-runtime/src/stagePartUpdate.ts'],
      rules: {
        'no-restricted-imports': [
          'error',
          {
            patterns: [
              { group: ['**', '!ai', '!./contracts', '!./acceptedToolPart', '!./immutable', '!./textPartUpdates'] }
            ],
            paths: [
              { name: 'ai', allowImportNames: ['isToolUIPart'] },
              { name: './contracts', allowImportNames: ['LivePartInput', 'RuntimePart', 'RuntimePartEdit'] },
              { name: './acceptedToolPart', allowImportNames: ['snapshotToolPart'] },
              { name: './immutable', allowImportNames: ['immutable'] },
              { name: './textPartUpdates', allowImportNames: ['partEdits'] }
            ]
          }
        ]
      }
    },
    {
      files: ['packages/agent-runtime/src/observation.ts'],
      rules: {
        'incremental-projection/addressed-writes': ['error', ['publishPart']]
      }
    },
    {
      files: ['packages/agent-runtime-claude-code/src/observation.ts'],
      rules: { 'incremental-projection/addressed-writes': ['error', ['publish']] }
    },
    {
      files: ['src/main/ai/agentSession/ThreadMessageProjection.ts'],
      rules: { 'incremental-projection/addressed-writes': ['error', ['stageParts']] }
    },
    {
      files: ['src/main/ai/streamManager/TopicMessageProjection.ts'],
      rules: { 'incremental-projection/addressed-writes': ['error', ['relayAgentPart']] }
    },
    {
      files: ['packages/agent-runtime-claude-code/src/projection.ts'],
      rules: { 'incremental-projection/addressed-writes': ['error', ['partial', 'applyResult', 'deny', 'spawnCall']] }
    },
    {
      files: ['packages/agent-runtime-pi/src/runtimeProjection.ts'],
      rules: { 'incremental-projection/addressed-writes': ['error', ['delta', 'result', 'nested']] }
    },
    {
      files: ['packages/agent-runtime-pi-durable/src/projection.ts'],
      rules: {
        'incremental-projection/addressed-writes': [
          'error',
          ['appendPreview', 'updatePreviewParts', 'previewTools', 'commitToolResult']
        ]
      }
    },
    {
      files: ['src/main/ai/agentSession/RootMessageProjection.ts'],
      rules: { 'incremental-projection/addressed-writes': ['error', ['changePart']] }
    },
    {
      files: ['src/main/ai/agentSession/ChildThreadProjection.ts'],
      rules: { 'incremental-projection/addressed-writes': ['error', ['applyParts']] }
    },
    {
      files: ['src/main/ai/messages/MessageProjection.ts'],
      rules: {
        'incremental-projection/addressed-writes': ['error', ['queuePart', 'publishParts']]
      }
    },
    {
      files: ['packages/agent-runtime/src/textPartUpdates.ts'],
      rules: {
        'no-restricted-imports': [
          'error',
          {
            patterns: [{ group: ['**', '!./contracts'] }],
            paths: [
              {
                name: './contracts',
                allowImportNames: [
                  'LivePartInput',
                  'MessageObservation',
                  'NativePartUpdate',
                  'RuntimePartEdit',
                  'ObservationPayload',
                  'ProjectionEvents'
                ]
              }
            ]
          }
        ],
        'no-restricted-properties': [
          'error',
          { property: 'snapshot' },
          { property: 'readMessage' },
          { property: 'materialize' },
          { property: 'message' }
        ]
      }
    },
    {
      files: ['src/renderer/hooks/useHistoryReplies.ts', 'src/renderer/hooks/useHistoryRowUpdates.ts'],
      rules: {
        'no-restricted-imports': [
          'error',
          {
            patterns: [
              {
                regex:
                  '(^|/)(swr|DataApiService|useDataApi|useTopicMessages|useAgentSessionParts|useConversationHistoryQuery)(/|$)',
                message: 'Terminal handoff reads one committed reply through ReplyHistory.'
              }
            ]
          }
        ],
        'no-restricted-properties': ['error', { property: 'refresh' }, { property: 'mutate' }]
      }
    },
    {
      files: ['src/renderer/services/aiTransport/MessageProjectionService.ts'],
      rules: { 'incremental-projection/addressed-writes': ['error', ['commitParts']] }
    },
    {
      files: ['src/renderer/components/chat/messages/blocks/MessagePartsRenderer.tsx'],
      rules: {
        'incremental-projection/addressed-writes': [
          'error',
          ['useAddressedMessageParts', 'AddressedProcessHistory', 'AddressedHistoryRun', 'ToolPartView']
        ]
      }
    },
    {
      files: ['src/renderer/services/aiTransport/applyLiveParts.ts'],
      rules: {
        'no-restricted-imports': [
          'error',
          {
            patterns: [
              {
                group: [
                  '**',
                  '!@renderer/types/message',
                  '!@shared/ai/messageProjection',
                  '!@shared/data/types/message'
                ]
              }
            ],
            paths: [
              { name: '@renderer/types/message', allowImportNames: ['MessageTextChange'] },
              {
                name: '@shared/ai/messageProjection',
                allowImportNames: ['LivePartPatch', 'PartPlacement', 'updatedPartValue']
              },
              { name: '@shared/data/types/message', allowImportNames: ['CherryMessagePart'] }
            ]
          }
        ],
        'no-restricted-properties': [
          'error',
          { property: 'snapshot' },
          { property: 'readMessage' },
          { property: 'materialize' }
        ]
      }
    },
    {
      files: ['src/renderer/hooks/agent/useProjectionPart.ts'],
      rules: {
        'no-restricted-imports': [
          'error',
          {
            patterns: [{ group: ['**', '!react', '!@renderer/types/message', '!@shared/data/types/message'] }],
            paths: [
              { name: '@renderer/types/message', allowImportNames: ['ProjectionPartReader'] },
              {
                name: 'react',
                allowImportNames: ['createContext', 'useCallback', 'use', 'useSyncExternalStore']
              },
              { name: '@shared/data/types/message', allowImportNames: ['CherryMessagePart'] }
            ]
          }
        ],
        'no-restricted-properties': [
          'error',
          { property: 'snapshot' },
          { property: 'readMessage' },
          { property: 'materialize' }
        ]
      }
    },
    {
      files: [
        'src/renderer/pages/agents/useAgentChatRuntimeState.ts',
        'src/renderer/services/voice/AutoReadService.ts'
      ],
      rules: {
        'no-restricted-imports': [
          'error',
          {
            patterns: [
              {
                regex: '(^|/)MessageProjectionService(\\.[cm]?[jt]s)?$',
                message: 'Subscribe to execution snapshots and text appends through the overlay.'
              },
              {
                regex: '.*',
                importNames: ['MessageProjectionService', 'messageProjectionService'],
                message: 'Subscribe to execution snapshots and text appends through the overlay.'
              }
            ]
          }
        ]
      }
    },
    {
      files: ['**/*.test.*', '**/*.spec.*', '**/__tests__/**'],
      rules: { 'import/first': 'off' }
    },
    {
      files: [
        '**/*.test.*',
        '**/*.spec.*',
        '**/__tests__/**',
        '**/tests/**',
        'packages/provider-registry/compat/*-validator.mjs'
      ],
      rules: { 'copy/no-json-roundtrip': 'off' }
    },
    {
      files: ['src/renderer/**/*.{ts,tsx}', 'packages/ui/src/**/*.{ts,tsx}', 'packages/file-preview/src/**/*.{ts,tsx}'],
      rules: {
        'cherry-scroll-area/no-container-padding': 'error',
        'shadcn/no-raw-colors': ['off', { allow: ['outline-dot', 'outline-text'] }],
        'shadcn/no-unknown-classes': [
          'off',
          {
            allow: [
              'lucide-custom',
              'selectable',
              'message-content-container',
              'message-thought-container',
              'MessageFooter',
              'message',
              'message-user',
              'message-assistant',
              'in-popover',
              'selected',
              'multi-select-mode',
              'drag',
              'nodrag',
              'clear-context-divider',
              'source-view',
              'mini-app-icon-frame',
              'outline-dot',
              'outline-text'
            ]
          }
        ]
      }
    },
    {
      env: {
        node: true
      },
      files: [
        'src/main/**',
        'resources/scripts/**',
        'scripts/**',
        'playwright.config.ts',
        'electron.vite.config.ts',
        'packages/ui/scripts/**'
      ]
    },
    {
      env: {
        browser: true
      },
      files: [
        'src/renderer/**/*.{ts,tsx}',
        'packages/aiCore/**',
        'packages/extension-table-plus/**',
        'packages/file-preview/src/**',
        'packages/ui/**'
      ]
    },
    {
      env: {
        node: true,
        vitest: true
      },
      files: ['**/__tests__/*.test.{ts,tsx}', 'tests/**']
    },
    {
      env: {
        browser: true,
        node: true
      },
      files: ['src/preload/**']
    },
    {
      files: ['packages/ai-sdk-provider/**'],
      globals: {
        fetch: 'readonly'
      }
    },
    {
      files: testAndHarnessFiles,
      rules: {
        'quality/no-array-filter-map': 'off',
        'quality/no-reduce-accumulator-copy': 'off',
        'quality/no-chained-type-assertions': 'off',
        'quality/no-conditional-empty-object-spread': 'off',
        'quality/no-known-value-widening': 'off',
        'quality/no-object-parameters': 'off',
        'quality/no-reflect-apply': 'off',
        'quality/no-reflect-get': 'off',
        'quality/no-unsafe-dictionary-type': 'off',
        'quality/no-unknown-returns': 'off',
        'quality/no-unknown-type-aliases': 'off',
        'quality/no-widen-then-assert': 'off',
        'oxc/no-accumulating-spread': 'off'
      }
    },
    // Temporary @cloudflare/oxlint-config baseline override (27 TS files pending throw-error cleanup)
    {
      files: ['**/*.{ts,tsx,mts,cts}'],
      rules: {
        'typescript/only-throw-error': 'off'
      }
    },
    // Untouched origin/main baseline debt landed after stack base_0 (clean up incrementally),
    {
      files: [
        'src/main/ai/agentSession/ChildThreadProjection.ts',
        'src/main/ai/agents/agentConfigTool.ts',
        'src/main/ai/agents/prompt/buildAgentPrompt.ts',
        'src/main/ai/agents/prompt/citationInstructions.ts',
        'src/main/ai/runtime/aiSdk/retry/outputTokenRetry.ts',
        'src/main/ai/runtime/pi/PiChildTasks.ts',
        'src/main/ai/runtime/piDurable/DurableBackend.ts',
        'src/main/ai/runtime/piDurable/PiDurableRuntimeDriver.ts',
        'src/main/core/job/JobManager.ts',
        'src/main/data/services/agentSessionRunHistory.ts',
        'src/main/services/conversationImport/claudeCode.ts',
        'src/main/services/conversationImport/dsh.ts',
        'src/renderer/components/composer/variants/shared/ComposerToolbarShortcuts.tsx',
        'src/renderer/components/resourceCatalog/dialogs/create/ResourceCreateResult.tsx',
        'src/renderer/components/resourceCatalog/dialogs/edit/AgentEditDialog.tsx',
        'src/renderer/pages/code/components/LocalAgentDirectory.tsx',
        'src/renderer/pages/code/hooks/useManagedLocalAgentDetails.ts',
        'src/renderer/pages/settings/DataSettings/LocalHistoryImportPopup.tsx',
        'src/renderer/services/codeCliConfig/modelSupport.ts',
        'src/renderer/utils/message/partsHelpers.ts',
        'src/renderer/utils/plantUmlPages.ts'
      ],
      rules: { 'quality/no-array-filter-map': 'off' }
    },
    {
      files: [
        'packages/file-preview/src/plugins/pptd/PptdChartElement.tsx',
        'packages/file-preview/src/plugins/pptd/pptdChart.ts',
        'src/main/ai/runtime/cli/cliModelProfile.ts',
        'src/main/services/conversationImport/codexDatabase.ts'
      ],
      rules: { 'quality/no-chained-type-assertions': 'off' }
    },
    {
      files: [
        'packages/agent-runtime-acp/src/permissionMode.ts',
        'packages/agent-runtime-acp/src/permissions.ts',
        'packages/agent-runtime-amp-acp/src/cli.ts',
        'packages/agent-runtime-antigravity-acp/src/terminal.ts',
        'packages/agent-runtime-claude-code/src/cli.ts',
        'packages/agent-runtime-claude-code/src/contextUsage.ts',
        'packages/agent-runtime-claude-code/src/owner.ts',
        'packages/agent-runtime-codebuddy-acp/src/adapter.ts',
        'packages/agent-runtime-codex/src/configuration.ts',
        'packages/agent-runtime-codex/src/launcher.ts',
        'packages/agent-runtime-cursor/src/adapter.ts',
        'packages/agent-runtime-kiro-acp/src/cli.ts',
        'packages/agent-runtime-pi-acp/src/contextUsage.ts',
        'packages/agent-runtime-pi-durable/src/behavior/history.ts',
        'packages/agent-runtime/src/cliLogin.ts',
        'packages/file-preview/src/plugins/pptd/PptdChartElement.tsx',
        'packages/file-preview/src/plugins/pptd/PptdSlideCanvas.tsx',
        'packages/file-preview/src/plugins/pptd/PptdTextElement.tsx',
        'packages/web-search/src/providers/stepfun.ts',
        'src/main/ai/agentSession/AgentSessionRuntimeService.ts',
        'src/main/ai/agents/agentConfigTool.ts',
        'src/main/ai/mcp/LocalAgentMcpBridgeService.ts',
        'src/main/ai/messages/toolResultRead.ts',
        'src/main/ai/runtime/acp/AcpConnection.ts',
        'src/main/ai/runtime/acp/acpSessionInfo.ts',
        'src/main/ai/runtime/claudeCode/LocalClaudeConnection.ts',
        'src/main/ai/runtime/cli/cliProgram.ts',
        'src/main/ai/streamManager/api/startAgentSessionRun.ts',
        'src/main/ai/streamManager/context/AgentChatContextProvider.ts',
        'src/main/core/window/WindowManager.ts',
        'src/main/data/services/AgentService.ts',
        'src/main/data/services/AgentSessionMessageService.ts',
        'src/main/data/services/AgentSessionService.ts',
        'src/main/data/services/JobService.ts',
        'src/main/data/services/builtinAgentDefaults.ts',
        'src/main/features/apiGateway/adapters/stream/AiSdkToAnthropicSse.ts',
        'src/main/features/apiGateway/adapters/stream/AiSdkToOpenAiResponsesSse.ts',
        'src/main/features/apiGateway/prepareGatewayMessage.ts',
        'src/main/features/apiGateway/utils/anthropicBillingHeader.ts',
        'src/main/services/OpenClawService.ts',
        'src/main/services/codeCli/LocalAgentInstallService.ts',
        'src/main/services/codeCli/localAgentCli.ts',
        'src/main/services/remoteAccess/agentQueries.ts',
        'src/renderer/components/FilePreview/hooks/useOpenFilePreviewTab.ts',
        'src/renderer/components/chat/messages/tools/agent/AgentToolCallCard.tsx',
        'src/renderer/components/chat/messages/tools/useToolResponsePreview.ts',
        'src/renderer/components/chat/messages/utils/messageListItem.ts',
        'src/renderer/components/composer/tools/definitions/permissionModeTool.tsx',
        'src/renderer/components/composer/variants/agent/LocalAgentThoughtControl.tsx',
        'src/renderer/components/feedback/DiagnosticUploadPanel.tsx',
        'src/renderer/components/resourceCatalog/dialogs/components/AgentPromptField.tsx',
        'src/renderer/components/resourceCatalog/dialogs/create/ResourceCreateWizard.tsx',
        'src/renderer/hooks/useMcpSkills.ts',
        'src/renderer/hooks/useTopic.ts',
        'src/renderer/pages/code/components/LocalAgentAdvancedSettings.tsx',
        'src/renderer/pages/code/components/LocalAgentDirectory.tsx',
        'src/renderer/pages/code/components/LocalAgentLogin.tsx',
        'src/renderer/pages/paintings/components/PaintingSettings.tsx',
        'src/renderer/pages/settings/DataSettings/LocalHistoryImportPopup.tsx',
        'src/renderer/services/DirectoryTreeSession.ts',
        'src/renderer/services/markdownImageExport.ts',
        'src/renderer/utils/agent/localAgentLabels.ts',
        'src/renderer/utils/chat/conversationListSort.ts',
        'src/renderer/utils/filePath.ts',
        'src/renderer/utils/message/mergeMessagesById.ts',
        'src/renderer/utils/resourceCatalog/autoConfigure.ts',
        'src/shared/ai/agentCreateCommand.ts',
        'src/shared/ai/assistantCreateDto.ts',
        'src/shared/data/presets/codeCliTools.ts',
        'src/shared/data/presets/localAgents.ts',
        'src/shared/utils/cliConfig/copilot.ts',
        'src/shared/utils/cliConfig/extraAdapters.ts',
        'src/shared/utils/cliConfig/factory.ts',
        'src/shared/utils/cliConfig/vibe.ts'
      ],
      rules: { 'quality/no-conditional-empty-object-spread': 'off' }
    },
    {
      files: [
        'packages/agent-runtime-antigravity-acp/src/terminal.ts',
        'packages/agent-runtime-codex/src/configuration.ts',
        'packages/agent-runtime-pi-durable/src/recovery.ts',
        'packages/agent-runtime/src/acceptedToolPart.ts',
        'packages/agent-runtime/src/stdio.ts',
        'packages/file-preview/src/plugins/pptd/pptdChart.ts',
        'packages/file-preview/src/plugins/pptd/pptdIcon.ts',
        'packages/file-preview/src/plugins/pptd/pptdImage.ts',
        'packages/file-preview/src/plugins/pptd/pptdRichText.tsx',
        'scripts/check-case-sensitive-collisions.ts',
        'src/main/ai/agentSession/RootMessageProjection.ts',
        'src/main/ai/agents/agentConfigTool.ts',
        'src/main/ai/agents/builtin/assistantCommandSafety.ts',
        'src/main/ai/messages/toolResultImageResources.ts',
        'src/main/ai/messages/toolResultRead.ts',
        'src/main/ai/runtime/LocalConnection.ts',
        'src/main/ai/runtime/aiSdk/params/features/providerErrorBoundary.ts',
        'src/main/ai/runtime/claudeCode/ClaudeMessageMetadata.ts',
        'src/main/ai/runtime/cli/launchBinding.ts',
        'src/main/ai/utils/modelParameters.ts',
        'src/main/ai/utils/toolSchema.ts',
        'src/main/data/services/AgentService.ts',
        'src/main/data/services/AgentSessionMessageService.ts',
        'src/main/data/services/agentSessionMessageTree.ts',
        'src/main/data/services/utils/registryLoadFailure.ts',
        'src/main/features/apiGateway/adapters/stream/BaseStreamAdapter.ts',
        'src/main/features/apiGateway/utils/anthropicBillingHeader.ts',
        'src/main/ipc/handlers/ai.ts',
        'src/main/services/OpenClawService.ts',
        'src/main/services/binaryManager/systemToolLocations.ts',
        'src/main/services/conversationImport/workbuddy.ts',
        'src/main/utils/messageOutputProjection.ts',
        'src/main/utils/shellEnv.ts',
        'src/renderer/components/icons/CliIcon.tsx',
        'src/renderer/components/resourceCatalog/dialogs/components/AgentPromptField.tsx',
        'src/renderer/components/resourceCatalog/dialogs/edit/editPages.ts',
        'src/renderer/data/hooks/useDataApi.ts',
        'src/renderer/hooks/useHistoryRowUpdates.ts',
        'src/renderer/pages/code/components/LocalAgentLogin.tsx',
        'src/renderer/pages/knowledge/utils/parseKnowledgeUrls.ts',
        'src/renderer/services/fileObservation/FileObservationService.ts',
        'src/renderer/utils/agent/localAgentError.ts',
        'src/renderer/utils/agent/localAgentLabels.ts',
        'src/renderer/utils/reasoning.ts',
        'src/renderer/windows/selection/action/components/ResultSaveToNotesButton.tsx',
        'src/renderer/workers/plantUmlOpeniconic.ts',
        'src/shared/ai/agentConfigToolKind.ts',
        'src/shared/ai/localAgentModel.ts',
        'src/shared/ai/seedreamImageContract.ts',
        'src/shared/ai/transport/deferredToolResult.ts',
        'src/shared/utils/cliConfig/adapters.ts',
        'src/shared/utils/cliConfig/extraAdapters.ts'
      ],
      rules: { 'quality/no-known-value-widening': 'off' }
    },
    {
      files: ['packages/agent-runtime-codex/src/appServerClient.ts', 'src/renderer/hooks/historyPageLayout.ts'],
      rules: { 'quality/no-object-parameters': 'off' }
    },
    {
      files: [
        'packages/agent-runtime-claude-code/src/cli.ts',
        'packages/agent-runtime-opencode-acp/src/cli.ts',
        'packages/agent-runtime/src/cli.ts'
      ],
      rules: { 'quality/no-reflect-get': 'off' }
    },
    {
      files: [
        'packages/agent-runtime-acp/src/host.ts',
        'packages/agent-runtime-acp/src/stdioLauncher.ts',
        'packages/agent-runtime-minimax-acp/src/accountUsage.ts',
        'packages/agent-runtime-muse-code-acp/src/accountUsage.ts',
        'packages/agent-runtime-pi-durable/src/runtime.ts',
        'packages/agent-runtime/src/acceptedToolPart.ts',
        'packages/agent-runtime/src/immutable.ts',
        'src/main/ai/agentSession/import/AgentImportService.ts',
        'src/main/ai/agentSession/import/deepseekArchive.ts',
        'src/main/ai/agentSession/sessionHistory.ts',
        'src/main/ai/agents/agentConfigTool.ts',
        'src/main/ai/messages/persistedToolOutput.ts',
        'src/main/ai/messages/toolResultImageResources.ts',
        'src/main/ai/messages/toolResultRead.ts',
        'src/main/ai/runtime/acp/AcpManagement.ts',
        'src/main/ai/runtime/acp/AcpProcess.ts',
        'src/main/ai/runtime/acp/acpError.ts',
        'src/main/ai/runtime/aiSdk/params/features/providerErrorBoundary.ts',
        'src/main/ai/runtime/aiSdk/retry/outputTokenRetry.ts',
        'src/main/ai/runtime/claudeCode/ClaudeMessageMetadata.ts',
        'src/main/ai/runtime/cli/launchBinding.ts',
        'src/main/ai/utils/retryError.ts',
        'src/main/ai/utils/toolSchema.ts',
        'src/main/data/services/ArtifactService.ts',
        'src/main/services/codeCli/LocalAgentInstallService.ts',
        'src/renderer/components/chat/messages/tools/agent/resourceIdentityResult.ts',
        'src/renderer/hooks/useConversationTurnController.ts',
        'src/renderer/utils/resourceCatalog/autoConfigure.ts',
        'src/shared/ai/elicitation.ts',
        'src/shared/ai/transport/deferredToolResult.ts'
      ],
      rules: { 'quality/no-unknown-returns': 'off' }
    },
    {
      files: [
        'packages/agent-runtime-acp/src/profile.ts',
        'packages/agent-runtime-antigravity-acp/src/permissions.ts',
        'packages/agent-runtime-antigravity-acp/src/terminal.ts',
        'packages/agent-runtime-claude-code/src/cli.ts',
        'packages/agent-runtime-cline-acp/src/adapter.ts',
        'packages/agent-runtime-codebuddy-acp/src/adapter.ts',
        'packages/agent-runtime-codex/src/appServerClient.ts',
        'packages/agent-runtime-codex/src/approvals.ts',
        'packages/agent-runtime-codex/src/session.ts',
        'packages/agent-runtime-cursor/src/adapter.ts',
        'packages/agent-runtime-glm-acp/src/adapter.ts',
        'packages/agent-runtime-goose-acp/src/adapter.ts',
        'packages/agent-runtime-grok-acp/src/cli.ts',
        'packages/agent-runtime-poolside-acp/src/adapter.ts',
        'packages/agent-runtime/src/acceptedToolPart.ts',
        'packages/agent-runtime/src/cli.ts',
        'packages/agent-runtime/src/contracts.ts',
        'packages/agent-runtime/src/immutable.ts',
        'packages/aiCore/src/core/context/contextOverflow.ts',
        'packages/file-preview/src/plugins/pptd/pptdChart.ts',
        'packages/file-preview/src/plugins/pptd/pptdProject.ts',
        'packages/file-preview/src/plugins/pptd/pptdTable.ts',
        'src/main/ai/agentSession/childArchive.ts',
        'src/main/ai/agents/agentConfigTool.ts',
        'src/main/ai/messages/toolResultRead.ts',
        'src/main/ai/runtime/LocalConnection.ts',
        'src/main/ai/runtime/acp/AcpConnection.ts',
        'src/main/ai/runtime/acp/acpPresets.ts',
        'src/main/ai/runtime/aiSdk/params/features/providerErrorBoundary.ts',
        'src/main/ai/runtime/aiSdk/retry/retryEvents.ts',
        'src/main/ai/runtime/claudeCode/LocalClaudeConnection.ts',
        'src/main/ai/runtime/cli/cliModelProfile.ts',
        'src/main/ai/runtime/cli/cliProgram.ts',
        'src/main/ai/runtime/cli/launchBinding.ts',
        'src/main/ai/toolApproval/builtinToolPolicy.ts',
        'src/main/ai/utils/toolSchema.ts',
        'src/main/data/services/AgentChannelService.ts',
        'src/main/data/services/AiUsageRecordService.ts',
        'src/main/data/services/importedCodexText.ts',
        'src/main/data/services/importedHistoryText.ts',
        'src/main/features/apiGateway/adapters/converters/OpenAiResponsesMessageConverter.ts',
        'src/main/features/apiGateway/claudeCodeReplay.ts',
        'src/main/services/conversationImport/codexDatabase.ts',
        'src/main/services/conversationImport/dshMessages.ts',
        'src/main/services/conversationImport/opencode.ts',
        'src/renderer/components/chat/messages/blocks/MessagePartsRenderer.tsx',
        'src/renderer/components/chat/messages/tools/agent/AcpTool.tsx',
        'src/renderer/components/chat/messages/tools/agent/ReadTool.tsx',
        'src/renderer/components/chat/messages/tools/agent/ReportArtifacts.tsx',
        'src/renderer/components/chat/messages/tools/agent/resourceIdentityResult.ts',
        'src/renderer/components/composer/variants/PermissionRequestComposer.tsx',
        'src/renderer/components/resourceCatalog/dialogs/edit/editPages.ts',
        'src/renderer/pages/paintings/components/PaintingSettings.tsx',
        'src/renderer/services/codeCliConfig/clear.ts',
        'src/renderer/services/codeCliConfig/draftUpdater.ts',
        'src/renderer/utils/filePreview.ts',
        'src/shared/ai/agentSessionDelivery.ts',
        'src/shared/ai/localAgent.ts',
        'src/shared/ai/seedreamImageContract.ts',
        'src/shared/data/api/schemas/agentChannels.ts',
        'src/shared/utils/cliConfig/adapters.ts',
        'src/shared/utils/cliConfig/copilot.ts',
        'src/shared/utils/cliConfig/extraAdapters.ts',
        'src/shared/utils/cliConfig/factory.ts',
        'src/shared/utils/cliConfig/managedKeys.ts',
        'src/shared/utils/cliConfig/vibe.ts'
      ],
      rules: { 'quality/no-unsafe-dictionary-type': 'off' }
    },
    {
      files: [
        'src/main/ai/agents/ArtifactBackfillService.ts',
        'src/main/ai/agents/agentConfigTool.ts',
        'src/main/ai/provider/custom/__tests__/boundary/dashscope.boundary.test.ts',
        'src/main/ai/runtime/localAgentModelMetadata.ts',
        'src/renderer/components/chat/messages/frame/__tests__/MessageMenuBar.exportMarkdown.test.tsx',
        'src/renderer/components/chat/messages/tools/agent/__tests__/ReadTool.test.tsx',
        'src/renderer/components/chat/panes/profile/ProfilePaneSettings.tsx',
        'src/renderer/components/chat/panes/profile/useProfileStarters.ts',
        'src/renderer/components/quickAssistant/home/QuickAssistantView.tsx',
        'src/renderer/components/resourceCatalog/dialogs/components/AgentPromptField.tsx',
        'src/renderer/hooks/useWheelZoom.ts',
        'src/renderer/pages/code/components/LocalAgentDirectory.tsx',
        'src/renderer/pages/code/hooks/useManagedLocalAgentDetails.ts',
        'src/renderer/pages/files/FileContextMenu.tsx',
        'src/renderer/pages/settings/UsageSettings/__tests__/useUsageData.transitions.test.ts',
        'src/renderer/utils/message/__tests__/providerQuotaError.test.ts',
        'src/renderer/utils/message/getTopicMessages.ts',
        'src/renderer/utils/model/tags.ts',
        'src/renderer/windows/selection/action/components/ResultSaveToNotesButton.tsx'
      ],
      rules: { 'typescript/no-unnecessary-type-assertion': 'off' }
    }
  ],
  rules: {
    'copy/no-json-roundtrip': 'error',
    'import/first': 'error',
    'import-layout/no-block-comments-between-imports': 'error',
    'no-array-constructor': 'off',
    'no-caller': 'error',
    'no-eval': 'error',
    'no-fallthrough': 'error',
    'no-restricted-globals': [
      'error',
      {
        name: 'structuredClone',
        message:
          'Avoid synchronous deep copies. Prefer explicit construction or structural sharing; exceptions need a call-site lint suppression with a reason.'
      }
    ],
    'no-restricted-properties': [
      'error',
      {
        object: 'globalThis',
        property: 'structuredClone',
        message:
          'Avoid synchronous deep copies. Prefer explicit construction or structural sharing; exceptions need a call-site lint suppression with a reason.'
      },
      {
        object: 'window',
        property: 'structuredClone',
        message:
          'Avoid synchronous deep copies. Prefer explicit construction or structural sharing; exceptions need a call-site lint suppression with a reason.'
      },
      {
        object: 'self',
        property: 'structuredClone',
        message:
          'Avoid synchronous deep copies. Prefer explicit construction or structural sharing; exceptions need a call-site lint suppression with a reason.'
      },
      {
        object: 'global',
        property: 'structuredClone',
        message:
          'Avoid synchronous deep copies. Prefer explicit construction or structural sharing; exceptions need a call-site lint suppression with a reason.'
      }
    ],
    'no-unassigned-vars': 'error',
    'no-unused-expressions': 'off',
    'no-unused-vars': ['error', { caughtErrors: 'none' }],
    'no-useless-rename': 'error',
    'oxc/bad-array-method-on-arguments': 'error',
    'oxc/bad-char-at-comparison': 'error',
    'oxc/bad-comparison-sequence': 'error',
    'oxc/bad-min-max-func': 'error',
    'oxc/bad-object-literal-comparison': 'error',
    'oxc/bad-replace-all-arg': 'error',
    'oxc/const-comparisons': 'error',
    'oxc/double-comparisons': 'error',
    'oxc/erasing-op': 'error',
    'oxc/missing-throw': 'error',
    'oxc/number-arg-out-of-range': 'error',
    'oxc/only-used-in-recursion': 'off',
    'oxc/uninvoked-array-callback': 'error',
    'typescript/await-thenable': 'warn',
    'typescript/consistent-type-imports': 'error',
    'typescript/no-array-constructor': 'error',
    'typescript/no-array-delete': 'error',
    'typescript/no-base-to-string': 'off',
    'typescript/no-duplicate-enum-values': 'error',
    'typescript/no-duplicate-type-constituents': 'error',
    'typescript/no-empty-object-type': 'off',
    'typescript/no-explicit-any': 'off',
    'typescript/no-extra-non-null-assertion': 'error',
    'typescript/no-floating-promises': 'error',
    'typescript/no-for-in-array': 'error',
    'typescript/no-implied-eval': 'off',
    'typescript/no-meaningless-void-operator': 'error',
    'typescript/no-misused-new': 'error',
    'typescript/no-misused-spread': 'off',
    'typescript/no-namespace': 'error',
    'typescript/no-non-null-asserted-optional-chain': 'off',
    'typescript/no-redundant-type-constituents': 'off',
    'typescript/no-require-imports': 'off',
    'typescript/no-this-alias': 'error',
    'typescript/no-unnecessary-parameter-property-assignment': 'error',
    'typescript/no-unnecessary-type-assertion': 'error',
    'typescript/no-unnecessary-type-constraint': 'error',
    'typescript/no-unsafe-declaration-merging': 'error',
    'typescript/no-unsafe-function-type': 'error',
    'typescript/no-unsafe-unary-minus': 'error',
    'typescript/no-useless-default-assignment': 'error',
    'typescript/no-useless-empty-export': 'error',
    'typescript/no-wrapper-object-types': 'error',
    'typescript/prefer-as-const': 'error',
    'typescript/prefer-namespace-keyword': 'error',
    'typescript/require-array-sort-compare': 'off',
    'typescript/restrict-template-expressions': 'off',
    'typescript/triple-slash-reference': 'error',
    'typescript/unbound-method': 'off',
    'unicorn/no-await-in-promise-methods': 'error',
    'unicorn/no-empty-file': 'off',
    'unicorn/no-invalid-fetch-options': 'error',
    'unicorn/no-invalid-remove-event-listener': 'error',
    'unicorn/no-new-array': 'off',
    'unicorn/no-single-promise-in-promise-methods': 'error',
    'unicorn/no-thenable': 'off',
    'unicorn/no-unnecessary-await': 'error',
    'unicorn/no-useless-fallback-in-spread': 'error',
    'unicorn/no-useless-length-check': 'error',
    'unicorn/no-useless-spread': 'off',
    'unicorn/prefer-set-size': 'error',
    'unicorn/prefer-string-starts-ends-with': 'error',
    // Temporary @cloudflare/oxlint-config baseline disables (enable rule-by-rule per migrate-oxlint-config)
    '@nkzw/no-instanceof': 'off',
    '@nkzw/require-use-effect-arguments': 'off',
    'array-callback-return': 'off',
    curly: 'off',
    eqeqeq: 'off',
    'import/consistent-type-specifier-style': 'off',
    'import/export': 'off',
    'import/no-namespace': 'off',
    'jsx-a11y/alt-text': 'off',
    'no-case-declarations': 'off',
    'no-console': 'off',
    'no-empty': 'off',
    'no-promise-executor-return': 'off',
    'no-regex-spaces': 'off',
    'no-throw-literal': 'off',
    'no-undef': 'off',
    'no-unexpected-multiline': 'off',
    'no-useless-assignment': 'off',
    'object-shorthand': 'off',
    'oxc/bad-bitwise-operator': 'off',
    'prefer-arrow-callback': 'off',
    'prefer-const': 'off',
    'prefer-object-has-own': 'off',
    'prefer-promise-reject-errors': 'off',
    'preserve-caught-error': 'off',
    'react/button-has-type': 'off',
    'react/display-name': 'off',
    'react/exhaustive-deps': 'off',
    'react/globals': 'off',
    'react/immutability': 'off',
    'react/incompatible-library': 'off',
    'react/jsx-no-comment-textnodes': 'off',
    'react/no-children-prop': 'off',
    'react/no-unescaped-entities': 'off',
    'react/no-unknown-property': 'off',
    'react/preserve-manual-memoization': 'off',
    'react/purity': 'off',
    'react/refs': 'off',
    'react/set-state-in-effect': 'off',
    'react/static-components': 'off',
    'react/use-memo': 'off',
    'typescript/array-type': 'off',
    'typescript/ban-ts-comment': 'off',
    'typescript/no-import-type-side-effects': 'off',
    'typescript/no-misused-promises': 'off',
    'typescript/no-non-null-assertion': 'off',
    'typescript/no-unsafe-argument': 'off',
    'typescript/no-unsafe-assignment': 'off',
    'typescript/no-unsafe-call': 'off',
    'typescript/no-unsafe-member-access': 'off',
    'typescript/no-unsafe-return': 'off',
    'typescript/no-unsafe-type-assertion': 'off',
    'typescript/return-await': 'off',
    'typescript/switch-exhaustiveness-check': 'off',
    'typescript/use-unknown-in-catch-callback-variable': 'off',
    'unicorn/catch-error-name': 'off',
    'unicorn/consistent-function-scoping': 'off',
    'unicorn/no-abusive-eslint-disable': 'off',
    'unicorn/no-array-fill-with-reference-type': 'off',
    'unicorn/no-hex-escape': 'off',
    'unicorn/no-magic-array-flat-depth': 'off',
    'unicorn/no-useless-promise-resolve-reject': 'off',
    'unicorn/numeric-separators-style': 'off',
    'unicorn/prefer-array-flat-map': 'off',
    'unicorn/prefer-array-index-of': 'off',
    'unicorn/prefer-at': 'off',
    'unicorn/prefer-dom-node-append': 'off',
    'unicorn/prefer-import-meta-properties': 'off',
    'unicorn/prefer-native-coercion-functions': 'off',
    'unicorn/prefer-node-protocol': 'off',
    'unicorn/prefer-number-properties': 'off',
    'unicorn/prefer-optional-catch-binding': 'off',
    'unicorn/prefer-set-has': 'off',
    'unicorn/prefer-single-call': 'off',
    'unicorn/prefer-string-raw': 'off',
    'unicorn/prefer-string-replace-all': 'off',
    'unicorn/prefer-string-slice': 'off',
    'unicorn/prefer-structured-clone': 'off',
    'unicorn/prefer-top-level-await': 'off',
    'unicorn/text-encoding-identifier-case': 'off'
  },
  settings: {
    shadcn: {
      ui: '@cherrystudio/ui',
      themeImports: ['^@cherrystudio/ui/styles/'],
      note: 'See DESIGN.md and packages/ui/docs/design-token-system.md.'
    },
    jsdoc: {
      augmentsExtendsReplacesDocs: false,
      exemptDestructuredRootsFromChecks: false,
      ignoreInternal: false,
      ignorePrivate: false,
      ignoreReplacesDocs: true,
      implementsReplacesDocs: false,
      overrideReplacesDocs: true,
      tagNamePreference: {}
    },
    'jsx-a11y': {
      attributes: {},
      components: {}
    },
    next: {
      rootDir: []
    },
    react: {
      formComponents: [],
      linkComponents: []
    }
  }
})
