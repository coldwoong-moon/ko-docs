<!-- 원문: https://arize.com/docs/phoenix/sdk-api-reference/rest-api/api-reference/agent-sessions/list-session-messages | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# 세션 메시지 목록 조회

`GET /v1/agent_sessions/{session_id}/messages`

소유한 세션의 저장된 트랜스크립트를 오래된 것부터 페이지 단위로 가져옵니다.

## 경로 매개변수

- **`session_id`** (`string`, 필수)

## 쿼리 매개변수

- **`cursor`** (`string | null`)

    불투명한 페이지네이션 커서입니다.

- **`limit`** (`integer`)

    제약: `maximum: 1000`, `exclusiveMinimum: 0`. 기본값: `100`

## 응답

### `200`

성공 응답

`application/json`: `ListAgentSessionMessagesResponseBody`

- **`data`** (`PhoenixUIMessage[]`, 필수)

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

- **`next_cursor`** (`string | null`, 필수)

### `401`

인증되지 않음

`text/plain`: `string`

### `403`

접근 금지

`text/plain`: `string`

### `404`

찾을 수 없음

`text/plain`: `string`

### `422`

처리할 수 없는 엔터티

`text/plain`: `string`
