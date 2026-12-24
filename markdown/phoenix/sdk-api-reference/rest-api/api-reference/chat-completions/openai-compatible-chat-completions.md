<!-- 원문: https://arize.com/docs/phoenix/sdk-api-reference/rest-api/api-reference/chat-completions/openai-compatible-chat-completions | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# OpenAI 호환 채팅 완성

`POST /v1/chat/completions`

OpenAI 와이어 형식을 사용하여 채팅 완성을 만들고, 서버에서 확인한 자격 증명(비밀 저장소 먼저, 환경 다음)으로 선택한 제공자에 프록시합니다. 호출자가 제공자 API 키를 다룰 일은 없습니다. 모델은 내장 제공자(anthropic, aws, azure_openai, cerebras, deepseek, fireworks, google, groq, meta, minimax, moonshot, ollama, openai, perplexity, together, xai, zai 중 하나)의 경우 '{provider}:{model_name}', 저장된 사용자 지정 제공자의 경우 'custom:{provider_id}:{model_name}'이어야 합니다. 예: 'openai:gpt-4o' 또는 'anthropic:claude-sonnet-4-5'. `data: [DONE]`으로 끝나는 `chat.completion.chunk` 페이로드의 서버 전송 이벤트를 받으려면 `stream: true`를 설정하세요. 도구 호출은 지원되지 않습니다.

**Phoenix는 AI 게이트웨이가 아닙니다.** 같은 서버가 트레이스 수집 트래픽도 처리하므로, 프로덕션 LLM 호출을 이 서버로 라우팅하면 수집과 경쟁하게 됩니다. 이 엔드포인트는 프로덕션이 아닌 환경에서 다양한 모델을 빠르게 시험해 볼 때만 사용하세요.

## 요청 본문

`application/json`: `CreateChatCompletionRequestBody`

- **`model`** (`string`, 필수)

    모델은 내장 제공자(anthropic, aws, azure_openai, cerebras, deepseek, fireworks, google, groq, meta, minimax, moonshot, ollama, openai, perplexity, together, xai, zai 중 하나)의 경우 '{provider}:{model_name}', 저장된 사용자 지정 제공자의 경우 'custom:{provider_id}:{model_name}'이어야 합니다. 예: 'openai:gpt-4o' 또는 'anthropic:claude-sonnet-4-5'.

- **`messages`** (`ChatCompletionRequestMessage[]`, 필수)

    제약: `minItems: 1`

    - **`role`** (`string`, 필수)

        허용 값: `"system"`, `"developer"`, `"user"`, `"assistant"`

    - **`content`** (`string | ChatCompletionTextPart[]`, 필수)

        - **`type`** (`"text"`, 필수)

        - **`text`** (`string`, 필수)

- **`stream`** (`boolean`)

    기본값: `false`

- **`temperature`** (`number | null`)

- **`top_p`** (`number | null`)

- **`max_tokens`** (`integer | null`)

- **`max_completion_tokens`** (`integer | null`)

- **`stop`** (`string | string[] | null`)

- **`frequency_penalty`** (`number | null`)

- **`presence_penalty`** (`number | null`)

- **`seed`** (`integer | null`)

- **`n`** (`integer | null`)

- **`stream_options`** (`ChatCompletionStreamOptions | null`)

    - **`include_usage`** (`boolean`)

        기본값: `false`

- **`tools`** (`any[] | null`)

- **`tool_choice`** (`any | null`)

- **`response_format`** (`object | null`)

## 응답

### `200`

성공 응답

`application/json`: `ChatCompletion`

- **`id`** (`string`, 필수)

- **`object`** (`"chat.completion"`)

    기본값: `"chat.completion"`

- **`created`** (`integer`, 필수)

- **`model`** (`string`, 필수)

- **`choices`** (`ChatCompletionChoice[]`, 필수)

    - **`index`** (`integer`)

        기본값: `0`

    - **`message`** (`ChatCompletionMessage`, 필수)

        - **`role`** (`"assistant"`)

            기본값: `"assistant"`

        - **`content`** (`string`, 필수)

    - **`finish_reason`** (`string`, 필수)

- **`usage`** (`ChatCompletionUsage`, 필수)

    - **`prompt_tokens`** (`integer`, 필수)

    - **`completion_tokens`** (`integer`, 필수)

    - **`total_tokens`** (`integer`, 필수)

    - **`prompt_tokens_details`** (`ChatCompletionUsagePromptTokensDetails | null`)

        - **`cached_tokens`** (`integer`, 필수)

### `403`

접근 금지

`text/plain`: `string`

### `400`

잘못된 요청

`application/json`: `ChatCompletionErrorResponse`

- **`error`** (`ChatCompletionErrorDetail`, 필수)

    - **`message`** (`string`, 필수)

    - **`type`** (`string`, 필수)

    - **`param`** (`string | null`)

    - **`code`** (`string | null`)

### `404`

찾을 수 없음

`application/json`: `ChatCompletionErrorResponse`

- **`error`** (`ChatCompletionErrorDetail`, 필수)

    - **`message`** (`string`, 필수)

    - **`type`** (`string`, 필수)

    - **`param`** (`string | null`)

    - **`code`** (`string | null`)

### `422`

처리할 수 없는 엔터티

`application/json`: `ChatCompletionErrorResponse`

- **`error`** (`ChatCompletionErrorDetail`, 필수)

    - **`message`** (`string`, 필수)

    - **`type`** (`string`, 필수)

    - **`param`** (`string | null`)

    - **`code`** (`string | null`)
