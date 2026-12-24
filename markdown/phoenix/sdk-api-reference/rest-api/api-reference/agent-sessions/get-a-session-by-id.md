<!-- 원문: https://arize.com/docs/phoenix/sdk-api-reference/rest-api/api-reference/agent-sessions/get-a-session-by-id | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# 세션 조회

`GET /v1/agent_sessions/{session_id}`

소유한 세션의 메타데이터를 가져옵니다.

## 경로 매개변수

- **`session_id`** (`string`, 필수)

## 응답

### `200`

성공 응답

`application/json`: `GetAgentSessionResponseBody`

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

유효성 검사 오류

`application/json`: `HTTPValidationError`

- **`detail`** (`ValidationError[]`)

    - **`loc`** (`(string | integer)[]`, 필수)

    - **`msg`** (`string`, 필수)

    - **`type`** (`string`, 필수)

    - **`input`** (`any`)

    - **`ctx`** (`object`)
