<!-- 원문: https://arize.com/docs/phoenix/sdk-api-reference/rest-api/api-reference/agent-sessions/create-a-session | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# 세션 만들기

`POST /v1/agent_sessions`

요청한 사용자가 소유하는 영구 에이전트 세션을 만듭니다.

## 요청 본문

`application/json`: `CreateAgentSessionRequestBody`

영구 에이전트 세션을 만들기 위한 요청 본문입니다.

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

- **`title`** (`string`)

    선택적 초기 제목입니다.

    제약: `maxLength: 100`. 기본값: `""`

- **`is_ephemeral`** (`boolean`)

    일정 기간 활동이 없으면 세션이 만료되어야 하는지 여부입니다.

    기본값: `false`

## 응답

### `201`

성공 응답

`application/json`: `CreateAgentSessionResponseBody`

- **`data`** (`CreatedAgentSession`, 필수)

    - **`id`** (`string`, 필수)

        세션의 GlobalID로, 채팅 라우트가 요구하는 ``session_id``입니다.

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
