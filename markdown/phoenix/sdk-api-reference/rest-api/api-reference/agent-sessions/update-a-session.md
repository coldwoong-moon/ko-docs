<!-- 원문: https://arize.com/docs/phoenix/sdk-api-reference/rest-api/api-reference/agent-sessions/update-a-session | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# 세션 수정하기

`PATCH /v1/agent_sessions/{session_id}`

저장된 세션의 변경 가능한 필드를 업데이트합니다.

## 경로 매개변수

- **`session_id`** (`string`, 필수)

## 요청 본문

`application/json`: `PatchAgentSessionRequestBody`

저장된 세션에서 업데이트할 필드입니다. 변경하지 않으려면 필드를 생략하세요.

- **`title`** (`string`)

    세션의 새 제목

    제약: `maxLength: 100`

- **`model`** (`CustomProviderModelSelection | BuiltInProviderModelSelection`)

    세션의 새 모델 선택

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

## 응답

### `200`

성공 응답

`application/json`: `PatchAgentSessionResponseBody`

- **`data`** (`AgentSessionData`, 필수)

    - **`id`** (`string`, 필수)

    - **`title`** (`string`, 필수)

    - **`created_at`** (`string<date-time>`, 필수)

    - **`updated_at`** (`string<date-time>`, 필수)

    - **`is_ephemeral`** (`boolean`, 필수)

    - **`model`** (`CustomProviderModelSelection | BuiltInProviderModelSelection`, 필수)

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

    - **`is_active`** (`boolean`, 필수)

        현재 이 세션에서 응답을 스트리밍하고 있는지 여부입니다. 즉 세션의 잠금에 살아 있는(오래되지 않은) 하트비트가 있는지를 나타냅니다.

    - **`last_message_id`** (`string | null`)

        가장 최근에 저장된 트랜스크립트 메시지의 메시지 ID이며, 트랜스크립트가 비어 있으면 null입니다.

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

### `422`

처리할 수 없는 엔터티

`text/plain`: `string`

### `507`

저장 공간 부족

`text/plain`: `string`
