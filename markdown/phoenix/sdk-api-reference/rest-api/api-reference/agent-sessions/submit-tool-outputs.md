<!-- 원문: https://arize.com/docs/phoenix/sdk-api-reference/rest-api/api-reference/agent-sessions/submit-tool-outputs | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# 에이전트 세션 도구 출력 제출하기

`POST /v1/agent_sessions/{session_id}/tool_outputs`

세션의 열린 턴에 대해 해결된 클라이언트 도구 출력을 저장합니다.

## 경로 매개변수

- **`session_id`** (`string`, 필수)

## 요청 본문

`application/json`: `SubmitAgentSessionToolOutputsRequestBody`

턴을 이어 가지 않고 해결된 클라이언트 도구 출력을 저장합니다.

- **`toolOutputs`** (`(phoenix__db__types__data_stream_protocol__request_types__ToolOutputAvailablePart | phoenix__db__types__data_stream_protocol__request_types__ToolOutputErrorPart | phoenix__db__types__data_stream_protocol__request_types__DynamicToolOutputAvailablePart | phoenix__db__types__data_stream_protocol__request_types__DynamicToolOutputErrorPart)[]`, 필수)

    마지막 어시스턴트 메시지에서 대기 중인 호출에 대한 클라이언트 도구 결과로, ``toolCallId``로 짝을 맞춥니다. 저장된 출력을 그대로 다시 보내면 아무 작업도 하지 않습니다. 저장된 결과와 다르거나 일치하는 호출이 없는 출력은 HTTP 409와 코드 ``agent_session_tool_outputs_conflict``로 거부됩니다.

    제약: `minItems: 1`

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

- **`lastMessageId`** (`string`, 필수)

    마지막 어시스턴트 메시지의 ID입니다. 일치하지 않으면 제출이 HTTP 409와 코드 ``agent_session_messages_stale``로 거부됩니다.

## 응답

### `200`

성공 응답

`application/json`: `SubmitAgentSessionToolOutputsResponseBody`

제출한 출력이 적용된 마지막 어시스턴트 메시지입니다.

- **`data`** (`PhoenixUIMessage`, 필수)

    메타데이터를 Phoenix 와이어 형태로 좁힌 ``UIMessage``입니다.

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
