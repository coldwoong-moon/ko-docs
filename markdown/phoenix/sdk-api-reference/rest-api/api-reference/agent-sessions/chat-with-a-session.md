<!-- 원문: https://arize.com/docs/phoenix/sdk-api-reference/rest-api/api-reference/agent-sessions/chat-with-a-session | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# 채팅

`POST /v1/agent_sessions/{session_id}/chat`

## 경로 매개변수

- **`session_id`** (`string`, 필수)

## 요청 본문

`application/json`: `ChatRequestBody`

어시스턴트 채팅 제출 요청 페이로드입니다.

- **`headless`** (`boolean`, 필수)

    브라우저 어시스턴트가 아니라 헤드리스 클라이언트(터미널 또는 스크립트)가 턴을 진행하는지 여부입니다. 턴을 실행할 에이전트 설정을 선택합니다.

- **`contexts`** (`(AppContext | ProjectUIContext | TraceUIContext | SessionUIContext | PromptUIContext | PromptVersionUIContext | SpanUIContext | PlaygroundUIContext | CodeEvaluatorUIContext | LlmEvaluatorUIContext | DatasetUIContext | GraphQLContext | WebAccessContext | SubagentsContext)[]`)

    `AppContext`

    상대적인 시간 요청을 해석하기 위한 턴별 브라우저 시계 컨텍스트입니다.

    - **`type`** (`"app"`, 필수)

    - **`currentDateTime`** (`string`, 필수)

    - **`timeZone`** (`string`, 필수)

    `ProjectUIContext`

    - **`type`** (`"project"`, 필수)

    - **`projectNodeId`** (`string`, 필수)

    - **`spanFilter`** (`string | null`)

    `TraceUIContext`

    - **`type`** (`"trace"`, 필수)

    - **`projectNodeId`** (`string`, 필수)

    - **`otelTraceId`** (`string`, 필수)

        제약: `pattern: ^[0-9a-f]{32}$`

    `SessionUIContext`

    - **`type`** (`"session"`, 필수)

    - **`projectNodeId`** (`string`, 필수)

    - **`sessionNodeId`** (`string`, 필수)

    `PromptUIContext`

    - **`type`** (`"prompt"`, 필수)

    - **`promptNodeId`** (`string`, 필수)

    `PromptVersionUIContext`

    - **`type`** (`"prompt_version"`, 필수)

    - **`promptNodeId`** (`string`, 필수)

    - **`promptVersionNodeId`** (`string`, 필수)

    `SpanUIContext`

    - **`type`** (`"span"`, 필수)

    - **`projectNodeId`** (`string | null`)

    - **`spanNodeId`** (`string | null`)

    - **`otelSpanId`** (`string | null`)

        제약: `pattern: ^[0-9a-f]{16}$`

    `PlaygroundUIContext`

    - **`type`** (`"playground"`, 필수)

    - **`taskKind`** (`string`)

        허용 값: `"prompt"`, `"evaluator"`. 기본값: `"prompt"`

    - **`recordExperiments`** (`boolean`)

        기본값: `true`

    - **`repetitions`** (`integer`)

        기본값: `1`

    - **`nextExperimentScaffold`** (`PlaygroundExperimentScaffoldUIContext | null`)

        - **`name`** (`string | null`)

        - **`description`** (`string | null`)

        - **`hasMetadata`** (`boolean`)

            기본값: `false`

    - **`instances`** (`PlaygroundInstanceUIContext[]`)

        - **`instanceId`** (`integer`, 필수)

        - **`model`** (`PlaygroundBuiltinModelUIContext | PlaygroundCustomProviderModelUIContext | null`)

            `PlaygroundBuiltinModelUIContext`

            - **`type`** (`"builtin"`)

                기본값: `"builtin"`

            - **`provider`** (`string`, 필수)

            - **`modelName`** (`string`, 필수)

            `PlaygroundCustomProviderModelUIContext`

            - **`type`** (`"custom"`)

                기본값: `"custom"`

            - **`customProviderId`** (`string`, 필수)

            - **`customProviderName`** (`string`, 필수)

            - **`provider`** (`string`, 필수)

            - **`modelName`** (`string`, 필수)

        - **`experimentId`** (`string | null`)

        - **`task`** (`PlaygroundPromptTaskUIContext | PlaygroundEvaluatorTaskUIContext | null`)

            `PlaygroundPromptTaskUIContext`

            - **`kind`** (`"prompt"`)

                기본값: `"prompt"`

            `PlaygroundEvaluatorTaskUIContext`

            데이터셋 전체에 대해 심사하는 평가자 초안입니다. 이 초안의 심사자 프롬프트가 인스턴스의 프롬프트입니다.

            - **`kind`** (`"evaluator"`)

                기본값: `"evaluator"`

            - **`evaluatorKind`** (`string`, 필수)

                허용 값: `"LLM"`, `"CODE"`

            - **`name`** (`string`, 필수)

            - **`isDirty`** (`boolean`)

                기본값: `false`

    - **`evaluators`** (`PlaygroundEvaluatorUIContext[]`)

        - **`datasetEvaluatorId`** (`string`, 필수)

        - **`name`** (`string`, 필수)

        - **`kind`** (`string`, 필수)

            허용 값: `"LLM"`, `"CODE"`, `"BUILTIN"`, `"DECISION"`

        - **`isBuiltin`** (`boolean`, 필수)

        - **`isApplied`** (`boolean`, 필수)

    `CodeEvaluatorUIContext`

    - **`type`** (`"code_evaluator"`, 필수)

    - **`evaluatorNodeId`** (`string | null`)

    `LlmEvaluatorUIContext`

    - **`type`** (`"llm_evaluator"`, 필수)

    - **`evaluatorNodeId`** (`string | null`)

    `DatasetUIContext`

    - **`type`** (`"dataset"`, 필수)

    - **`datasetNodeId`** (`string`, 필수)

    - **`datasetVersionNodeId`** (`string | null`)

    `GraphQLContext`

    사용 중단된 GraphQL 뮤테이션 사용 동의입니다.

    - **`type`** (`"graphql"`, 필수)

    - **`mutationsEnabled`** (`boolean`, 필수)

    `WebAccessContext`

    웹 검색/가져오기 도구를 노출하라는 사용자의 턴별 요청입니다.

    - **`type`** (`"web_access"`, 필수)

    - **`enabled`** (`boolean`, 필수)

    `SubagentsContext`

    하위 에이전트 생성 도구를 노출하라는 사용자의 턴별 요청입니다.

    - **`type`** (`"subagents"`, 필수)

    - **`enabled`** (`boolean`, 필수)

- **`editPermission`** (`string`)

    허용 값: `"manual"`, `"bypass"`. 기본값: `"manual"`

- **`requestedSkills`** (`string[]`)

    사용자가 프롬프트의 슬래시 명령 기능으로 명시적으로 요청한 스킬입니다. 서버는 메시지 기록의 끝에 합성한 load_skill 도구 호출/결과를 주입하여 사용 가능한 각 스킬을 강제로 로드합니다. 알 수 없는 이름이나 현재 컨텍스트에서 사용할 수 없는 이름은 무시됩니다.

- **`model`** (`CustomProviderModelSelection | BuiltInProviderModelSelection`, 필수)

    클라이언트가 세션에 설정되어 있다고 여기는 모델입니다. 이 값은 지시가 아니라 전제 조건입니다. 턴은 항상 세션에 저장된 선택으로 실행되며, 일치하지 않으면 예상하지 못한 모델로 조용히 실행하거나 전환하는 대신 HTTP 409와 코드 ``agent_session_model_stale``로 거부됩니다. 세션의 모델은 ``PATCH .../agent_sessions/{session_id}``로 변경하세요.

    `CustomProviderModelSelection`

    저장된 사용자 지정 제공자 레코드를 사용하는 채팅입니다.

    - **`providerType`** (`"custom"`, 필수)

    - **`providerId`** (`string`, 필수)

    - **`modelName`** (`string`, 필수)

    `BuiltInProviderModelSelection`

    Phoenix 내장 제공자를 사용하는 채팅입니다.

    자격 증명과 연결 세부 정보(기본 URL, Azure 엔드포인트, AWS 리전)는 비밀 저장소에서 먼저 확인하고, 그다음 프로세스 환경에서 확인합니다.

    - **`providerType`** (`"builtin"`, 필수)

    - **`provider`** (`ModelProvider`, 필수)

        허용 값: `"OPENAI"`, `"AZURE_OPENAI"`, `"ANTHROPIC"`, `"GOOGLE"`, `"DEEPSEEK"`, `"XAI"`, `"OLLAMA"`, `"AWS"`, `"CEREBRAS"`, `"FIREWORKS"`, `"GROQ"`, `"MOONSHOT"`, `"MINIMAX"`, `"PERPLEXITY"`, `"TOGETHER"`, `"ZAI"`, `"META"`, `"TYPESAFE"`

    - **`modelName`** (`string`, 필수)

- **`trigger`** (`"submit-message"`)

    기본값: `"submit-message"`

- **`id`** (`string`, 필수)

- **`message`** (`PhoenixUIMessage | null`)

    추가할 턴의 새 사용자 메시지입니다. 클라이언트 도구 이어서 실행하기에서는 생략할 수 있으며, 이때는 ``toolOutputs``가 마지막 어시스턴트 메시지의 대기 중인 도구 호출을 대신 해결합니다.

    - **`id`** (`string`, 필수)

    - **`role`** (`string`, 필수)

        허용 값: `"system"`, `"user"`, `"assistant"`

    - **`metadata`** (`MessageMetadata | null`)

        - **`phoenix`** (`PhoenixAssistantMessageMetadata | PhoenixUserMessageMetadata | null`)

            `PhoenixAssistantMessageMetadata`

            어시스턴트 메시지의 ``phoenix`` 메타데이터 네임스페이스입니다.

            - **`type`** (`"assistant"`, 필수)

            - **`sessionId`** (`string`, 필수)

            - **`turnTraceContext`** (`TurnTraceContext | null`)

                - **`traceId`** (`string`, 필수)

                    제약: `pattern: ^[0-9a-f]{32}$`

                - **`rootSpanId`** (`string`, 필수)

                    제약: `pattern: ^[0-9a-f]{16}$`

                - **`startedAt`** (`string<date-time>`, 필수)

            - **`usage`** (`AssistantMessageMetadataUsage | null`)

                - **`tokens`** (`AssistantMessageMetadataUsageTokens`, 필수)

                - **`promptDetails`** (`AssistantMessageMetadataUsageCacheTokenDetails | null`)

            - **`interrupted`** (`boolean`)

                기본값: `false`

            `PhoenixUserMessageMetadata`

            브라우저가 보내는 사용자 메시지에 첨부하는 ``phoenix`` 메타데이터 네임스페이스입니다.

            - **`type`** (`"user"`, 필수)

            - **`currentDateTime`** (`string`, 필수)

                제약: `maxLength: 128`

            - **`timeZone`** (`string`, 필수)

                제약: `maxLength: 128`

            - **`isCompactionMessage`** (`boolean`)

                기본값: `false`

            - **`uiContexts`** (`UIContexts | null`)

                - **`project`** (`ProjectUIContext | null`)

                - **`trace`** (`TraceUIContext | null`)

                - **`session`** (`SessionUIContext | null`)

                - **`span`** (`SpanUIContext | null`)

                - **`prompt`** (`PromptUIContext | null`)

                - **`promptVersion`** (`PromptVersionUIContext | null`)

                - **`dataset`** (`DatasetUIContext | null`)

                - **`playground`** (`PlaygroundUIContext | null`)

                - **`codeEvaluator`** (`CodeEvaluatorUIContext | null`)

                - **`llmEvaluator`** (`LlmEvaluatorUIContext | null`)

            - **`editPermission`** (`string`)

                허용 값: `"manual"`, `"bypass"`. 기본값: `"manual"`

        - **`pydantic_ai`** (`PydanticAIMessageMetadata | null`)

            - **`timestamp`** (`string<date-time> | null`)

    - **`parts`** (`(TextUIPart | ReasoningUIPart | phoenix__db__types__data_stream_protocol__request_types__ToolInputStreamingPart | ToolInputAvailablePart | phoenix__db__types__data_stream_protocol__request_types__ToolOutputAvailablePart | phoenix__db__types__data_stream_protocol__request_types__ToolOutputErrorPart | ToolApprovalRequestedPart | ToolApprovalRespondedPart | ToolOutputDeniedPart | phoenix__db__types__data_stream_protocol__request_types__DynamicToolInputStreamingPart | DynamicToolInputAvailablePart | phoenix__db__types__data_stream_protocol__request_types__DynamicToolOutputAvailablePart | phoenix__db__types__data_stream_protocol__request_types__DynamicToolOutputErrorPart | DynamicToolApprovalRequestedPart | DynamicToolApprovalRespondedPart | DynamicToolOutputDeniedPart | SourceUrlUIPart | SourceDocumentUIPart | FileUIPart | DataUIPart | StepStartUIPart)[]`, 필수)

        `TextUIPart`

        메시지의 텍스트 부분입니다.

        - **`type`** (`"text"`)

            기본값: `"text"`

        - **`text`** (`string`, 필수)

        - **`state`** (`string | null`)

            허용 값: `"streaming"`, `"done"`

        - **`providerMetadata`** (`map<string, object> | null`)

        `ReasoningUIPart`

        메시지의 추론 부분입니다.

        - **`type`** (`"reasoning"`)

            기본값: `"reasoning"`

        - **`id`** (`string | null`)

        - **`text`** (`string`, 필수)

        - **`state`** (`string | null`)

            허용 값: `"streaming"`, `"done"`

        - **`providerMetadata`** (`map<string, object> | null`)

        `phoenix__db__types__data_stream_protocol__request_types__ToolInputStreamingPart`

        input-streaming 상태의 도구 부분입니다.

        - **`type`** (`string`, 필수)

            제약: `pattern: ^tool-`

        - **`toolCallId`** (`string`, 필수)

        - **`title`** (`string | null`)

        - **`state`** (`"input-streaming"`)

            기본값: `"input-streaming"`

        - **`input`** (`any | null`)

        - **`rawInput`** (`string | null`)

        - **`providerExecuted`** (`boolean | null`)

        - **`callProviderMetadata`** (`map<string, object> | null`)

        - **`approval`** (`ToolApprovalRequested | ToolApprovalResponded | null`)

            `ToolApprovalRequested`

            requested 상태의 도구 승인입니다(사용자 응답 대기 중).

            - **`id`** (`string`, 필수)

            `ToolApprovalResponded`

            responded 상태의 도구 승인입니다(사용자가 승인하거나 거부함).

            - **`id`** (`string`, 필수)

            - **`approved`** (`boolean`, 필수)

            - **`reason`** (`string | null`)

        `ToolInputAvailablePart`

        input-available 상태의 도구 부분입니다.

        - **`type`** (`string`, 필수)

            제약: `pattern: ^tool-`

        - **`toolCallId`** (`string`, 필수)

        - **`title`** (`string | null`)

        - **`state`** (`"input-available"`)

            기본값: `"input-available"`

        - **`input`** (`any | null`)

        - **`providerExecuted`** (`boolean | null`)

        - **`callProviderMetadata`** (`map<string, object> | null`)

        - **`approval`** (`ToolApprovalRequested | ToolApprovalResponded | null`)

            `ToolApprovalRequested`

            requested 상태의 도구 승인입니다(사용자 응답 대기 중).

            - **`id`** (`string`, 필수)

            `ToolApprovalResponded`

            responded 상태의 도구 승인입니다(사용자가 승인하거나 거부함).

            - **`id`** (`string`, 필수)

            - **`approved`** (`boolean`, 필수)

            - **`reason`** (`string | null`)

        `phoenix__db__types__data_stream_protocol__request_types__ToolOutputAvailablePart`

        output-available 상태의 도구 부분입니다.

        - **`type`** (`string`, 필수)

            제약: `pattern: ^tool-`

        - **`toolCallId`** (`string`, 필수)

        - **`title`** (`string | null`)

        - **`state`** (`"output-available"`)

            기본값: `"output-available"`

        - **`input`** (`any | null`)

        - **`output`** (`any | null`)

        - **`providerExecuted`** (`boolean | null`)

        - **`callProviderMetadata`** (`map<string, object> | null`)

        - **`resultProviderMetadata`** (`map<string, object> | null`)

        - **`preliminary`** (`boolean | null`)

        - **`approval`** (`ToolApprovalRequested | ToolApprovalResponded | null`)

            `ToolApprovalRequested`

            requested 상태의 도구 승인입니다(사용자 응답 대기 중).

            - **`id`** (`string`, 필수)

            `ToolApprovalResponded`

            responded 상태의 도구 승인입니다(사용자가 승인하거나 거부함).

            - **`id`** (`string`, 필수)

            - **`approved`** (`boolean`, 필수)

            - **`reason`** (`string | null`)

        `phoenix__db__types__data_stream_protocol__request_types__ToolOutputErrorPart`

        output-error 상태의 도구 부분입니다.

        - **`type`** (`string`, 필수)

            제약: `pattern: ^tool-`

        - **`toolCallId`** (`string`, 필수)

        - **`title`** (`string | null`)

        - **`state`** (`"output-error"`)

            기본값: `"output-error"`

        - **`input`** (`any | null`)

        - **`rawInput`** (`any | null`)

        - **`errorText`** (`string`, 필수)

        - **`providerExecuted`** (`boolean | null`)

        - **`callProviderMetadata`** (`map<string, object> | null`)

        - **`resultProviderMetadata`** (`map<string, object> | null`)

        - **`approval`** (`ToolApprovalRequested | ToolApprovalResponded | null`)

            `ToolApprovalRequested`

            requested 상태의 도구 승인입니다(사용자 응답 대기 중).

            - **`id`** (`string`, 필수)

            `ToolApprovalResponded`

            responded 상태의 도구 승인입니다(사용자가 승인하거나 거부함).

            - **`id`** (`string`, 필수)

            - **`approved`** (`boolean`, 필수)

            - **`reason`** (`string | null`)

        `ToolApprovalRequestedPart`

        approval-requested 상태의 도구 부분입니다(사용자 결정 대기 중).

        - **`type`** (`string`, 필수)

            제약: `pattern: ^tool-`

        - **`toolCallId`** (`string`, 필수)

        - **`title`** (`string | null`)

        - **`state`** (`"approval-requested"`)

            기본값: `"approval-requested"`

        - **`input`** (`any | null`)

        - **`providerExecuted`** (`boolean | null`)

        - **`callProviderMetadata`** (`map<string, object> | null`)

        - **`approval`** (`ToolApprovalRequested | ToolApprovalResponded | null`)

            `ToolApprovalRequested`

            requested 상태의 도구 승인입니다(사용자 응답 대기 중).

            - **`id`** (`string`, 필수)

            `ToolApprovalResponded`

            responded 상태의 도구 승인입니다(사용자가 승인하거나 거부함).

            - **`id`** (`string`, 필수)

            - **`approved`** (`boolean`, 필수)

            - **`reason`** (`string | null`)

        `ToolApprovalRespondedPart`

        approval-responded 상태의 도구 부분입니다(사용자가 승인/거부함, 실행 대기 중).

        - **`type`** (`string`, 필수)

            제약: `pattern: ^tool-`

        - **`toolCallId`** (`string`, 필수)

        - **`title`** (`string | null`)

        - **`state`** (`"approval-responded"`)

            기본값: `"approval-responded"`

        - **`input`** (`any | null`)

        - **`providerExecuted`** (`boolean | null`)

        - **`callProviderMetadata`** (`map<string, object> | null`)

        - **`approval`** (`ToolApprovalRequested | ToolApprovalResponded | null`)

            `ToolApprovalRequested`

            requested 상태의 도구 승인입니다(사용자 응답 대기 중).

            - **`id`** (`string`, 필수)

            `ToolApprovalResponded`

            responded 상태의 도구 승인입니다(사용자가 승인하거나 거부함).

            - **`id`** (`string`, 필수)

            - **`approved`** (`boolean`, 필수)

            - **`reason`** (`string | null`)

        `ToolOutputDeniedPart`

        output-denied 상태의 도구 부분입니다(도구가 거부됨, 종료 상태).

        - **`type`** (`string`, 필수)

            제약: `pattern: ^tool-`

        - **`toolCallId`** (`string`, 필수)

        - **`title`** (`string | null`)

        - **`state`** (`"output-denied"`)

            기본값: `"output-denied"`

        - **`input`** (`any | null`)

        - **`providerExecuted`** (`boolean | null`)

        - **`callProviderMetadata`** (`map<string, object> | null`)

        - **`approval`** (`ToolApprovalRequested | ToolApprovalResponded | null`)

            `ToolApprovalRequested`

            requested 상태의 도구 승인입니다(사용자 응답 대기 중).

            - **`id`** (`string`, 필수)

            `ToolApprovalResponded`

            responded 상태의 도구 승인입니다(사용자가 승인하거나 거부함).

            - **`id`** (`string`, 필수)

            - **`approved`** (`boolean`, 필수)

            - **`reason`** (`string | null`)

        `phoenix__db__types__data_stream_protocol__request_types__DynamicToolInputStreamingPart`

        input-streaming 상태의 동적 도구 부분입니다.

        - **`type`** (`"dynamic-tool"`)

            기본값: `"dynamic-tool"`

        - **`toolName`** (`string`, 필수)

        - **`toolCallId`** (`string`, 필수)

        - **`title`** (`string | null`)

        - **`state`** (`"input-streaming"`)

            기본값: `"input-streaming"`

        - **`input`** (`any | null`)

        - **`rawInput`** (`string | null`)

        - **`providerExecuted`** (`boolean | null`)

        - **`callProviderMetadata`** (`map<string, object> | null`)

        - **`approval`** (`ToolApprovalRequested | ToolApprovalResponded | null`)

            `ToolApprovalRequested`

            requested 상태의 도구 승인입니다(사용자 응답 대기 중).

            - **`id`** (`string`, 필수)

            `ToolApprovalResponded`

            responded 상태의 도구 승인입니다(사용자가 승인하거나 거부함).

            - **`id`** (`string`, 필수)

            - **`approved`** (`boolean`, 필수)

            - **`reason`** (`string | null`)

        `DynamicToolInputAvailablePart`

        input-available 상태의 동적 도구 부분입니다.

        - **`type`** (`"dynamic-tool"`)

            기본값: `"dynamic-tool"`

        - **`toolName`** (`string`, 필수)

        - **`toolCallId`** (`string`, 필수)

        - **`title`** (`string | null`)

        - **`state`** (`"input-available"`)

            기본값: `"input-available"`

        - **`input`** (`any`, 필수)

        - **`providerExecuted`** (`boolean | null`)

        - **`callProviderMetadata`** (`map<string, object> | null`)

        - **`approval`** (`ToolApprovalRequested | ToolApprovalResponded | null`)

            `ToolApprovalRequested`

            requested 상태의 도구 승인입니다(사용자 응답 대기 중).

            - **`id`** (`string`, 필수)

            `ToolApprovalResponded`

            responded 상태의 도구 승인입니다(사용자가 승인하거나 거부함).

            - **`id`** (`string`, 필수)

            - **`approved`** (`boolean`, 필수)

            - **`reason`** (`string | null`)

        `phoenix__db__types__data_stream_protocol__request_types__DynamicToolOutputAvailablePart`

        output-available 상태의 동적 도구 부분입니다.

        - **`type`** (`"dynamic-tool"`)

            기본값: `"dynamic-tool"`

        - **`toolName`** (`string`, 필수)

        - **`toolCallId`** (`string`, 필수)

        - **`title`** (`string | null`)

        - **`state`** (`"output-available"`)

            기본값: `"output-available"`

        - **`input`** (`any`, 필수)

        - **`output`** (`any`, 필수)

        - **`providerExecuted`** (`boolean | null`)

        - **`callProviderMetadata`** (`map<string, object> | null`)

        - **`resultProviderMetadata`** (`map<string, object> | null`)

        - **`preliminary`** (`boolean | null`)

        - **`approval`** (`ToolApprovalRequested | ToolApprovalResponded | null`)

            `ToolApprovalRequested`

            requested 상태의 도구 승인입니다(사용자 응답 대기 중).

            - **`id`** (`string`, 필수)

            `ToolApprovalResponded`

            responded 상태의 도구 승인입니다(사용자가 승인하거나 거부함).

            - **`id`** (`string`, 필수)

            - **`approved`** (`boolean`, 필수)

            - **`reason`** (`string | null`)

        `phoenix__db__types__data_stream_protocol__request_types__DynamicToolOutputErrorPart`

        output-error 상태의 동적 도구 부분입니다.

        - **`type`** (`"dynamic-tool"`)

            기본값: `"dynamic-tool"`

        - **`toolName`** (`string`, 필수)

        - **`toolCallId`** (`string`, 필수)

        - **`title`** (`string | null`)

        - **`state`** (`"output-error"`)

            기본값: `"output-error"`

        - **`input`** (`any`, 필수)

        - **`errorText`** (`string`, 필수)

        - **`providerExecuted`** (`boolean | null`)

        - **`callProviderMetadata`** (`map<string, object> | null`)

        - **`resultProviderMetadata`** (`map<string, object> | null`)

        - **`approval`** (`ToolApprovalRequested | ToolApprovalResponded | null`)

            `ToolApprovalRequested`

            requested 상태의 도구 승인입니다(사용자 응답 대기 중).

            - **`id`** (`string`, 필수)

            `ToolApprovalResponded`

            responded 상태의 도구 승인입니다(사용자가 승인하거나 거부함).

            - **`id`** (`string`, 필수)

            - **`approved`** (`boolean`, 필수)

            - **`reason`** (`string | null`)

        `DynamicToolApprovalRequestedPart`

        approval-requested 상태의 동적 도구 부분입니다(사용자 결정 대기 중).

        - **`type`** (`"dynamic-tool"`)

            기본값: `"dynamic-tool"`

        - **`toolName`** (`string`, 필수)

        - **`toolCallId`** (`string`, 필수)

        - **`title`** (`string | null`)

        - **`state`** (`"approval-requested"`)

            기본값: `"approval-requested"`

        - **`input`** (`any`, 필수)

        - **`providerExecuted`** (`boolean | null`)

        - **`callProviderMetadata`** (`map<string, object> | null`)

        - **`approval`** (`ToolApprovalRequested | ToolApprovalResponded | null`)

            `ToolApprovalRequested`

            requested 상태의 도구 승인입니다(사용자 응답 대기 중).

            - **`id`** (`string`, 필수)

            `ToolApprovalResponded`

            responded 상태의 도구 승인입니다(사용자가 승인하거나 거부함).

            - **`id`** (`string`, 필수)

            - **`approved`** (`boolean`, 필수)

            - **`reason`** (`string | null`)

        `DynamicToolApprovalRespondedPart`

        approval-responded 상태의 동적 도구 부분입니다(사용자가 승인/거부함, 실행 대기 중).

        - **`type`** (`"dynamic-tool"`)

            기본값: `"dynamic-tool"`

        - **`toolName`** (`string`, 필수)

        - **`toolCallId`** (`string`, 필수)

        - **`title`** (`string | null`)

        - **`state`** (`"approval-responded"`)

            기본값: `"approval-responded"`

        - **`input`** (`any`, 필수)

        - **`providerExecuted`** (`boolean | null`)

        - **`callProviderMetadata`** (`map<string, object> | null`)

        - **`approval`** (`ToolApprovalRequested | ToolApprovalResponded | null`)

            `ToolApprovalRequested`

            requested 상태의 도구 승인입니다(사용자 응답 대기 중).

            - **`id`** (`string`, 필수)

            `ToolApprovalResponded`

            responded 상태의 도구 승인입니다(사용자가 승인하거나 거부함).

            - **`id`** (`string`, 필수)

            - **`approved`** (`boolean`, 필수)

            - **`reason`** (`string | null`)

        `DynamicToolOutputDeniedPart`

        output-denied 상태의 동적 도구 부분입니다(도구가 거부됨, 종료 상태).

        - **`type`** (`"dynamic-tool"`)

            기본값: `"dynamic-tool"`

        - **`toolName`** (`string`, 필수)

        - **`toolCallId`** (`string`, 필수)

        - **`title`** (`string | null`)

        - **`state`** (`"output-denied"`)

            기본값: `"output-denied"`

        - **`input`** (`any`, 필수)

        - **`providerExecuted`** (`boolean | null`)

        - **`callProviderMetadata`** (`map<string, object> | null`)

        - **`approval`** (`ToolApprovalRequested | ToolApprovalResponded | null`)

            `ToolApprovalRequested`

            requested 상태의 도구 승인입니다(사용자 응답 대기 중).

            - **`id`** (`string`, 필수)

            `ToolApprovalResponded`

            responded 상태의 도구 승인입니다(사용자가 승인하거나 거부함).

            - **`id`** (`string`, 필수)

            - **`approved`** (`boolean`, 필수)

            - **`reason`** (`string | null`)

        `SourceUrlUIPart`

        메시지의 출처 부분입니다.

        - **`type`** (`"source-url"`)

            기본값: `"source-url"`

        - **`sourceId`** (`string`, 필수)

        - **`url`** (`string`, 필수)

        - **`title`** (`string | null`)

        - **`providerMetadata`** (`map<string, object> | null`)

        `SourceDocumentUIPart`

        메시지의 문서 출처 부분입니다.

        - **`type`** (`"source-document"`)

            기본값: `"source-document"`

        - **`sourceId`** (`string`, 필수)

        - **`mediaType`** (`string`, 필수)

        - **`title`** (`string`, 필수)

        - **`filename`** (`string | null`)

        - **`providerMetadata`** (`map<string, object> | null`)

        `FileUIPart`

        메시지의 파일 부분입니다.

        - **`type`** (`"file"`)

            기본값: `"file"`

        - **`mediaType`** (`string`, 필수)

        - **`filename`** (`string | null`)

        - **`url`** (`string`, 필수)

        - **`providerMetadata`** (`map<string, object> | null`)

        `DataUIPart`

        데이터 이름에 따라 타입이 동적으로 정해지는 데이터 부분입니다.

        - **`type`** (`string`, 필수)

            제약: `pattern: ^data-`

        - **`id`** (`string | null`)

        - **`data`** (`any`, 필수)

        `StepStartUIPart`

        메시지의 단계 경계 부분입니다.

        - **`type`** (`"step-start"`)

            기본값: `"step-start"`

- **`toolOutputs`** (`(phoenix__db__types__data_stream_protocol__request_types__ToolOutputAvailablePart | phoenix__db__types__data_stream_protocol__request_types__ToolOutputErrorPart | phoenix__db__types__data_stream_protocol__request_types__DynamicToolOutputAvailablePart | phoenix__db__types__data_stream_protocol__request_types__DynamicToolOutputErrorPart)[]`)

    트랜스크립트의 마지막 어시스턴트 메시지에서 대기 중인 도구 호출에 대해 클라이언트가 실행한 도구 결과로, ``toolCallId``로 짝을 맞춥니다. 단독으로 제출하면 어시스턴트 턴을 이어 가고, ``message``와 함께 제출하면 새 사용자 턴을 실행하기 전에 미해결 도구 호출을 해결합니다.

    `phoenix__db__types__data_stream_protocol__request_types__ToolOutputAvailablePart`

    output-available 상태의 도구 부분입니다.

    - **`type`** (`string`, 필수)

        제약: `pattern: ^tool-`

    - **`toolCallId`** (`string`, 필수)

    - **`title`** (`string | null`)

    - **`state`** (`"output-available"`)

        기본값: `"output-available"`

    - **`input`** (`any | null`)

    - **`output`** (`any | null`)

    - **`providerExecuted`** (`boolean | null`)

    - **`callProviderMetadata`** (`map<string, object> | null`)

    - **`resultProviderMetadata`** (`map<string, object> | null`)

    - **`preliminary`** (`boolean | null`)

    - **`approval`** (`ToolApprovalRequested | ToolApprovalResponded | null`)

        `ToolApprovalRequested`

        requested 상태의 도구 승인입니다(사용자 응답 대기 중).

        - **`id`** (`string`, 필수)

        `ToolApprovalResponded`

        responded 상태의 도구 승인입니다(사용자가 승인하거나 거부함).

        - **`id`** (`string`, 필수)

        - **`approved`** (`boolean`, 필수)

        - **`reason`** (`string | null`)

    `phoenix__db__types__data_stream_protocol__request_types__ToolOutputErrorPart`

    output-error 상태의 도구 부분입니다.

    - **`type`** (`string`, 필수)

        제약: `pattern: ^tool-`

    - **`toolCallId`** (`string`, 필수)

    - **`title`** (`string | null`)

    - **`state`** (`"output-error"`)

        기본값: `"output-error"`

    - **`input`** (`any | null`)

    - **`rawInput`** (`any | null`)

    - **`errorText`** (`string`, 필수)

    - **`providerExecuted`** (`boolean | null`)

    - **`callProviderMetadata`** (`map<string, object> | null`)

    - **`resultProviderMetadata`** (`map<string, object> | null`)

    - **`approval`** (`ToolApprovalRequested | ToolApprovalResponded | null`)

        `ToolApprovalRequested`

        requested 상태의 도구 승인입니다(사용자 응답 대기 중).

        - **`id`** (`string`, 필수)

        `ToolApprovalResponded`

        responded 상태의 도구 승인입니다(사용자가 승인하거나 거부함).

        - **`id`** (`string`, 필수)

        - **`approved`** (`boolean`, 필수)

        - **`reason`** (`string | null`)

    `phoenix__db__types__data_stream_protocol__request_types__DynamicToolOutputAvailablePart`

    output-available 상태의 동적 도구 부분입니다.

    - **`type`** (`"dynamic-tool"`)

        기본값: `"dynamic-tool"`

    - **`toolName`** (`string`, 필수)

    - **`toolCallId`** (`string`, 필수)

    - **`title`** (`string | null`)

    - **`state`** (`"output-available"`)

        기본값: `"output-available"`

    - **`input`** (`any`, 필수)

    - **`output`** (`any`, 필수)

    - **`providerExecuted`** (`boolean | null`)

    - **`callProviderMetadata`** (`map<string, object> | null`)

    - **`resultProviderMetadata`** (`map<string, object> | null`)

    - **`preliminary`** (`boolean | null`)

    - **`approval`** (`ToolApprovalRequested | ToolApprovalResponded | null`)

        `ToolApprovalRequested`

        requested 상태의 도구 승인입니다(사용자 응답 대기 중).

        - **`id`** (`string`, 필수)

        `ToolApprovalResponded`

        responded 상태의 도구 승인입니다(사용자가 승인하거나 거부함).

        - **`id`** (`string`, 필수)

        - **`approved`** (`boolean`, 필수)

        - **`reason`** (`string | null`)

    `phoenix__db__types__data_stream_protocol__request_types__DynamicToolOutputErrorPart`

    output-error 상태의 동적 도구 부분입니다.

    - **`type`** (`"dynamic-tool"`)

        기본값: `"dynamic-tool"`

    - **`toolName`** (`string`, 필수)

    - **`toolCallId`** (`string`, 필수)

    - **`title`** (`string | null`)

    - **`state`** (`"output-error"`)

        기본값: `"output-error"`

    - **`input`** (`any`, 필수)

    - **`errorText`** (`string`, 필수)

    - **`providerExecuted`** (`boolean | null`)

    - **`callProviderMetadata`** (`map<string, object> | null`)

    - **`resultProviderMetadata`** (`map<string, object> | null`)

    - **`approval`** (`ToolApprovalRequested | ToolApprovalResponded | null`)

        `ToolApprovalRequested`

        requested 상태의 도구 승인입니다(사용자 응답 대기 중).

        - **`id`** (`string`, 필수)

        `ToolApprovalResponded`

        responded 상태의 도구 승인입니다(사용자가 승인하거나 거부함).

        - **`id`** (`string`, 필수)

        - **`approved`** (`boolean`, 필수)

        - **`reason`** (`string | null`)

- **`toolApprovals`** (`ToolApproval[]`)

    마지막 어시스턴트 메시지에서 승인을 기다리는 도구 호출에 대한 응답으로, ``toolCallId``로 짝을 맞춥니다. ``message``와 함께 사용할 수 없습니다.

    - **`toolCallId`** (`string`, 필수)

    - **`approved`** (`boolean`, 필수)

        사용자가 도구 호출을 승인했는지 여부입니다.

- **`lastMessageId`** (`string | null`)

    클라이언트가 렌더링한 마지막 트랜스크립트 메시지의 ID로, 낙관적 동시성 제어에 사용합니다. 세션에 메시지가 없으면 생략하고, 메시지가 생긴 뒤에는 필수이며 저장된 트랜스크립트와 대조하여 검증합니다. 일치하지 않으면 서버가 HTTP 409와 코드 ``agent_session_messages_stale``로 전송을 거부하며, 클라이언트는 다시 시도하기 전에 세션을 다시 가져와야 합니다.

- **`credentials`** (`ChatRequestCredential[]`)

    선택적 통합을 위해 클라이언트가 보유한 자격 증명(예: ``GITHUB_PERSONAL_ACCESS_TOKEN`` 키에 담긴 사용자 본인의 GitHub 개인 액세스 토큰)입니다. 턴이 진행되는 동안에만 사용하고 절대 저장하지 않습니다. 알 수 없는 키는 거부됩니다.

    - **`key`** (`"GITHUB_PERSONAL_ACCESS_TOKEN"`, 필수)

        자격 증명의 비밀 키 이름입니다.

    - **`value`** (`string<password>`, 필수)

- **`recordLocalTraces`** (`boolean`)

    기본값: `false`

- **`exportRemoteTraces`** (`boolean`)

    기본값: `false`

- **`instrumentUserId`** (`boolean`)

    true이고 요청이 PhoenixUser로 인증된 경우, 이 요청에서 추적되는 모든 작업에 사용자의 이메일을 OpenInference ``user.id`` 스팬 어트리뷰트로 첨부합니다.

    기본값: `false`

## 응답

### `200`

성공 응답

`application/json`: `any`

### `409`

요청이 세션의 현재 상태와 충돌합니다. 본문의 ``code`` 필드가 충돌 내용을 알려 줍니다.

`application/json`: `AgentSessionConflictError`

에이전트 세션 라우트가 반환하는 모든 HTTP 409의 본문입니다.

- ``agent_session_busy``: 다른 턴이 세션의 턴 잠금을 보유하고 있습니다.
- ``agent_session_model_stale``: 요청이 명시한 모델이 더 이상 세션에 설정된 모델이 아닙니다. 다시 시도하기 전에 세션을 다시 가져오세요.
- ``agent_session_messages_stale``: 전송의 ``lastMessageId``가 저장된 트랜스크립트와 더 이상 일치하지 않습니다. 다른 클라이언트가 메시지를 추가한 것이므로 트랜스크립트를 다시 가져와 재시도하세요.
- ``agent_session_tool_outputs_conflict``: 제출한 ``toolOutputs``가 트랜스크립트의 마지막 어시스턴트 메시지와 일치하지 않습니다(이어 갈 마지막 어시스턴트 메시지가 없거나, ``toolCallId``를 알 수 없거나, 도구 이름이 일치하지 않음). ``agent_session_messages_stale``과 달리 동시 작성자 간의 경합이 아니라 일관성이 없는 요청이므로, 재시도하지 말고 클라이언트를 수정하세요.
- ``agent_session_tool_approvals_conflict``: 제출한 ``toolApprovals``가 트랜스크립트의 마지막 어시스턴트 메시지와 일치하지 않습니다(응답할 마지막 어시스턴트 메시지가 없거나, ``toolCallId``를 알 수 없거나, 승인을 기다리지 않는 호출이거나, 이미 저장된 응답을 뒤집음). 도구 출력 충돌과 마찬가지로 동시 작성자 간의 경합이 아니라 일관성이 없는 요청이므로, 재시도하지 말고 클라이언트를 수정하세요.
- ``agent_session_already_compact``: 압축할 완료된 턴이 없습니다. 트랜스크립트의 최신 체크포인트 이후 새로 완료된 것이 없거나, 동시에 실행된 요청의 체크포인트가 이미 그 턴들을 포함합니다. 재시도할 수 없으며, 대화는 이미 최대한 압축된 상태입니다.
- ``agent_session_compaction_conflict``: 대화를 압축하는 동안 대화가 변경되었습니다. 다시 시도하세요.

- **`code`** (`string`, 필수)

    요청이 충돌한 이유를 기계가 읽을 수 있는 형태로 나타낸 값입니다.

    허용 값: `"agent_session_busy"`, `"agent_session_model_stale"`, `"agent_session_messages_stale"`, `"agent_session_tool_outputs_conflict"`, `"agent_session_tool_approvals_conflict"`, `"agent_session_already_compact"`, `"agent_session_compaction_conflict"`

- **`message`** (`string | null`)

    충돌에 대해 사람이 읽을 수 있는 선택적 부연 설명입니다.

### `400`

잘못된 요청

`text/plain`: `string`

### `401`

인증되지 않음

`text/plain`: `string`

### `403`

접근 금지

`text/plain`: `string`

### `404`

찾을 수 없음

`text/plain`: `string`

### `507`

저장 공간 부족

`text/plain`: `string`

### `422`

유효성 검사 오류

`application/json`: `HTTPValidationError`

- **`detail`** (`ValidationError[]`)

    - **`loc`** (`(string | integer)[]`, 필수)

    - **`msg`** (`string`, 필수)

    - **`type`** (`string`, 필수)

    - **`input`** (`any`)

    - **`ctx`** (`object`)
