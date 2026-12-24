<!-- 원문: https://arize.com/docs/phoenix/sdk-api-reference/rest-api/api-reference/prompts/create-a-new-prompt | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# 프롬프트 만들기 또는 버전 추가하기

`POST /v1/prompts`

초기 버전과 함께 프롬프트를 만듭니다. `prompt.name`을 가진 프롬프트가 이미 있으면 대신 그 프롬프트에 버전을 추가합니다. 어느 쪽이든 버전이 만들어집니다. 응답은 `Location`에 버전의 URL이 담긴 201이며, `version_number`가 1이면 프롬프트도 새로 만들어졌다는 뜻입니다.

## 요청 본문

`application/json`: `CreatePromptRequestBody`

- **`prompt`** (`PromptData`, 필수)

    - **`name`** (`string`, 필수)

        제약: `pattern: ^[a-z0-9]([_a-z0-9-]*[a-z0-9])?$`

    - **`description`** (`string | null`)

    - **`source_prompt_id`** (`string | null`)

    - **`metadata`** (`object | null`)

- **`version`** (`PromptVersionData`, 필수)

    프롬프트 API와 평가자 API가 공유하는 프롬프트 콘텐츠입니다.

    - **`description`** (`string | null`)

    - **`metadata`** (`object`)

        프롬프트 버전에 대한 임의의 JSON 메타데이터입니다.

    - **`model_provider`** (`ModelProvider`, 필수)

        허용 값: `"OPENAI"`, `"AZURE_OPENAI"`, `"ANTHROPIC"`, `"GOOGLE"`, `"DEEPSEEK"`, `"XAI"`, `"OLLAMA"`, `"AWS"`, `"CEREBRAS"`, `"FIREWORKS"`, `"GROQ"`, `"MOONSHOT"`, `"MINIMAX"`, `"PERPLEXITY"`, `"TOGETHER"`, `"ZAI"`, `"META"`, `"TYPESAFE"`

    - **`model_name`** (`string`, 필수)

    - **`template`** (`PromptChatTemplate | PromptStringTemplate`, 필수)

        `PromptChatTemplate`

        - **`type`** (`"chat"`, 필수)

        - **`messages`** (`PromptMessage[]`, 필수)

            - **`role`** (`string`, 필수)

                허용 값: `"user"`, `"assistant"`, `"model"`, `"ai"`, `"tool"`, `"system"`, `"developer"`

            - **`content`** (`string | (TextContentPart | ToolCallContentPart | ToolResultContentPart)[]`, 필수)

                제약: `minItems: 1`

                `TextContentPart`

                - **`type`** (`"text"`, 필수)

                - **`text`** (`string`, 필수)

                `ToolCallContentPart`

                - **`type`** (`"tool_call"`, 필수)

                - **`tool_call_id`** (`string`, 필수)

                - **`tool_call`** (`ToolCallFunction`, 필수)

                `ToolResultContentPart`

                - **`type`** (`"tool_result"`, 필수)

                - **`tool_call_id`** (`string`, 필수)

                - **`tool_result`** (`boolean | integer | number | string | object | any[] | null`, 필수)

        `PromptStringTemplate`

        - **`type`** (`"string"`, 필수)

        - **`template`** (`string`, 필수)

    - **`template_type`** (`PromptTemplateType`, 필수)

        허용 값: `"STR"`, `"CHAT"`

    - **`template_format`** (`PromptTemplateFormat`, 필수)

        허용 값: `"MUSTACHE"`, `"F_STRING"`, `"NONE"`

    - **`invocation_parameters`** (`PromptOpenAIInvocationParameters | PromptAzureOpenAIInvocationParameters | PromptAnthropicInvocationParameters | PromptGoogleInvocationParameters | PromptDeepSeekInvocationParameters | PromptXAIInvocationParameters | PromptOllamaInvocationParameters | PromptAwsInvocationParameters | PromptCerebrasInvocationParameters | PromptFireworksInvocationParameters | PromptGroqInvocationParameters | PromptMoonshotInvocationParameters | PromptPerplexityInvocationParameters | PromptTogetherInvocationParameters | PromptZAIInvocationParameters | PromptMetaInvocationParameters`, 필수)

        `PromptOpenAIInvocationParameters`

        - **`type`** (`"openai"`, 필수)

        - **`openai`** (`PromptOpenAIInvocationParametersContent`, 필수)

            - **`temperature`** (`number`)

            - **`max_tokens`** (`integer`)

            - **`max_completion_tokens`** (`integer`)

            - **`frequency_penalty`** (`number`)

            - **`presence_penalty`** (`number`)

            - **`top_p`** (`number`)

            - **`seed`** (`integer`)

            - **`stop`** (`string[]`)

            - **`reasoning_effort`** (`string`)

                허용 값: `"none"`, `"minimal"`, `"low"`, `"medium"`, `"high"`, `"xhigh"`

            - **`extra_body`** (`object`)

        `PromptAzureOpenAIInvocationParameters`

        - **`type`** (`"azure_openai"`, 필수)

        - **`azure_openai`** (`PromptAzureOpenAIInvocationParametersContent`, 필수)

            - **`temperature`** (`number`)

            - **`max_tokens`** (`integer`)

            - **`max_completion_tokens`** (`integer`)

            - **`frequency_penalty`** (`number`)

            - **`presence_penalty`** (`number`)

            - **`top_p`** (`number`)

            - **`seed`** (`integer`)

            - **`stop`** (`string[]`)

            - **`reasoning_effort`** (`string`)

                허용 값: `"none"`, `"minimal"`, `"low"`, `"medium"`, `"high"`, `"xhigh"`

            - **`extra_body`** (`object`)

        `PromptAnthropicInvocationParameters`

        - **`type`** (`"anthropic"`, 필수)

        - **`anthropic`** (`PromptAnthropicInvocationParametersContent`, 필수)

            - **`max_tokens`** (`integer`, 필수)

            - **`temperature`** (`number`)

            - **`top_p`** (`number`)

            - **`stop_sequences`** (`string[]`)

            - **`output_config`** (`PromptAnthropicOutputConfig`)

                - **`effort`** (`string`)

                    허용 값: `"low"`, `"medium"`, `"high"`, `"xhigh"`, `"max"`

            - **`thinking`** (`PromptAnthropicThinkingConfigDisabled | PromptAnthropicThinkingConfigEnabled | PromptAnthropicThinkingConfigAdaptive`)

                `PromptAnthropicThinkingConfigDisabled`

                - **`type`** (`"disabled"`, 필수)

                `PromptAnthropicThinkingConfigEnabled`

                - **`type`** (`"enabled"`, 필수)

                - **`budget_tokens`** (`integer`, 필수)

                    제약: `minimum: 1024.0`

                - **`display`** (`string`)

                    허용 값: `"summarized"`, `"omitted"`

                `PromptAnthropicThinkingConfigAdaptive`

                - **`type`** (`"adaptive"`, 필수)

                - **`display`** (`string`)

                    허용 값: `"summarized"`, `"omitted"`

            - **`extra_body`** (`object`)

        `PromptGoogleInvocationParameters`

        - **`type`** (`"google"`, 필수)

        - **`google`** (`PromptGoogleInvocationParametersContent`, 필수)

            - **`temperature`** (`number`)

            - **`max_output_tokens`** (`integer`)

            - **`stop_sequences`** (`string[]`)

            - **`presence_penalty`** (`number`)

            - **`frequency_penalty`** (`number`)

            - **`top_p`** (`number`)

            - **`top_k`** (`integer`)

            - **`thinking_config`** (`PromptGoogleThinkingConfig`)

                - **`thinking_budget`** (`integer`)

                - **`thinking_level`** (`string`)

                    허용 값: `"minimal"`, `"low"`, `"medium"`, `"high"`

                - **`include_thoughts`** (`boolean`)

        `PromptDeepSeekInvocationParameters`

        - **`type`** (`"deepseek"`, 필수)

        - **`deepseek`** (`PromptDeepSeekInvocationParametersContent`, 필수)

            - **`temperature`** (`number`)

            - **`max_tokens`** (`integer`)

            - **`max_completion_tokens`** (`integer`)

            - **`frequency_penalty`** (`number`)

            - **`presence_penalty`** (`number`)

            - **`top_p`** (`number`)

            - **`seed`** (`integer`)

            - **`stop`** (`string[]`)

            - **`reasoning_effort`** (`string`)

                허용 값: `"none"`, `"minimal"`, `"low"`, `"medium"`, `"high"`, `"xhigh"`

            - **`extra_body`** (`object`)

        `PromptXAIInvocationParameters`

        - **`type`** (`"xai"`, 필수)

        - **`xai`** (`PromptXAIInvocationParametersContent`, 필수)

            - **`temperature`** (`number`)

            - **`max_tokens`** (`integer`)

            - **`max_completion_tokens`** (`integer`)

            - **`frequency_penalty`** (`number`)

            - **`presence_penalty`** (`number`)

            - **`top_p`** (`number`)

            - **`seed`** (`integer`)

            - **`stop`** (`string[]`)

            - **`reasoning_effort`** (`string`)

                허용 값: `"none"`, `"minimal"`, `"low"`, `"medium"`, `"high"`, `"xhigh"`

            - **`extra_body`** (`object`)

        `PromptOllamaInvocationParameters`

        - **`type`** (`"ollama"`, 필수)

        - **`ollama`** (`PromptOllamaInvocationParametersContent`, 필수)

            - **`temperature`** (`number`)

            - **`max_tokens`** (`integer`)

            - **`max_completion_tokens`** (`integer`)

            - **`frequency_penalty`** (`number`)

            - **`presence_penalty`** (`number`)

            - **`top_p`** (`number`)

            - **`seed`** (`integer`)

            - **`stop`** (`string[]`)

            - **`reasoning_effort`** (`string`)

                허용 값: `"none"`, `"minimal"`, `"low"`, `"medium"`, `"high"`, `"xhigh"`

            - **`extra_body`** (`object`)

        `PromptAwsInvocationParameters`

        - **`type`** (`"aws"`, 필수)

        - **`aws`** (`PromptAwsInvocationParametersContent`, 필수)

            - **`max_tokens`** (`integer`)

            - **`temperature`** (`number`)

            - **`top_p`** (`number`)

            - **`stop_sequences`** (`string[]`)

        `PromptCerebrasInvocationParameters`

        - **`type`** (`"cerebras"`, 필수)

        - **`cerebras`** (`PromptCerebrasInvocationParametersContent`, 필수)

            - **`temperature`** (`number`)

            - **`max_tokens`** (`integer`)

            - **`max_completion_tokens`** (`integer`)

            - **`frequency_penalty`** (`number`)

            - **`presence_penalty`** (`number`)

            - **`top_p`** (`number`)

            - **`seed`** (`integer`)

            - **`stop`** (`string[]`)

            - **`reasoning_effort`** (`string`)

                허용 값: `"none"`, `"minimal"`, `"low"`, `"medium"`, `"high"`, `"xhigh"`

            - **`extra_body`** (`object`)

        `PromptFireworksInvocationParameters`

        - **`type`** (`"fireworks"`, 필수)

        - **`fireworks`** (`PromptFireworksInvocationParametersContent`, 필수)

            - **`temperature`** (`number`)

            - **`max_tokens`** (`integer`)

            - **`max_completion_tokens`** (`integer`)

            - **`frequency_penalty`** (`number`)

            - **`presence_penalty`** (`number`)

            - **`top_p`** (`number`)

            - **`seed`** (`integer`)

            - **`stop`** (`string[]`)

            - **`reasoning_effort`** (`string`)

                허용 값: `"none"`, `"minimal"`, `"low"`, `"medium"`, `"high"`, `"xhigh"`

            - **`extra_body`** (`object`)

        `PromptGroqInvocationParameters`

        - **`type`** (`"groq"`, 필수)

        - **`groq`** (`PromptGroqInvocationParametersContent`, 필수)

            - **`temperature`** (`number`)

            - **`max_tokens`** (`integer`)

            - **`max_completion_tokens`** (`integer`)

            - **`frequency_penalty`** (`number`)

            - **`presence_penalty`** (`number`)

            - **`top_p`** (`number`)

            - **`seed`** (`integer`)

            - **`stop`** (`string[]`)

            - **`reasoning_effort`** (`string`)

                허용 값: `"none"`, `"minimal"`, `"low"`, `"medium"`, `"high"`, `"xhigh"`

            - **`extra_body`** (`object`)

        `PromptMoonshotInvocationParameters`

        - **`type`** (`"moonshot"`, 필수)

        - **`moonshot`** (`PromptMoonshotInvocationParametersContent`, 필수)

            - **`temperature`** (`number`)

            - **`max_tokens`** (`integer`)

            - **`max_completion_tokens`** (`integer`)

            - **`frequency_penalty`** (`number`)

            - **`presence_penalty`** (`number`)

            - **`top_p`** (`number`)

            - **`seed`** (`integer`)

            - **`stop`** (`string[]`)

            - **`reasoning_effort`** (`string`)

                허용 값: `"none"`, `"minimal"`, `"low"`, `"medium"`, `"high"`, `"xhigh"`

            - **`extra_body`** (`object`)

        `PromptPerplexityInvocationParameters`

        - **`type`** (`"perplexity"`, 필수)

        - **`perplexity`** (`PromptPerplexityInvocationParametersContent`, 필수)

            - **`temperature`** (`number`)

            - **`max_tokens`** (`integer`)

            - **`max_completion_tokens`** (`integer`)

            - **`frequency_penalty`** (`number`)

            - **`presence_penalty`** (`number`)

            - **`top_p`** (`number`)

            - **`seed`** (`integer`)

            - **`stop`** (`string[]`)

            - **`reasoning_effort`** (`string`)

                허용 값: `"none"`, `"minimal"`, `"low"`, `"medium"`, `"high"`, `"xhigh"`

            - **`extra_body`** (`object`)

        `PromptTogetherInvocationParameters`

        - **`type`** (`"together"`, 필수)

        - **`together`** (`PromptTogetherInvocationParametersContent`, 필수)

            - **`temperature`** (`number`)

            - **`max_tokens`** (`integer`)

            - **`max_completion_tokens`** (`integer`)

            - **`frequency_penalty`** (`number`)

            - **`presence_penalty`** (`number`)

            - **`top_p`** (`number`)

            - **`seed`** (`integer`)

            - **`stop`** (`string[]`)

            - **`reasoning_effort`** (`string`)

                허용 값: `"none"`, `"minimal"`, `"low"`, `"medium"`, `"high"`, `"xhigh"`

            - **`extra_body`** (`object`)

        `PromptZAIInvocationParameters`

        - **`type`** (`"zai"`, 필수)

        - **`zai`** (`PromptZAIInvocationParametersContent`, 필수)

            - **`temperature`** (`number`)

            - **`max_tokens`** (`integer`)

            - **`max_completion_tokens`** (`integer`)

            - **`frequency_penalty`** (`number`)

            - **`presence_penalty`** (`number`)

            - **`top_p`** (`number`)

            - **`seed`** (`integer`)

            - **`stop`** (`string[]`)

            - **`reasoning_effort`** (`string`)

                허용 값: `"none"`, `"minimal"`, `"low"`, `"medium"`, `"high"`, `"xhigh"`

            - **`extra_body`** (`object`)

        `PromptMetaInvocationParameters`

        - **`type`** (`"meta"`, 필수)

        - **`meta`** (`PromptMetaInvocationParametersContent`, 필수)

            - **`temperature`** (`number`)

            - **`max_tokens`** (`integer`)

            - **`max_completion_tokens`** (`integer`)

            - **`frequency_penalty`** (`number`)

            - **`presence_penalty`** (`number`)

            - **`top_p`** (`number`)

            - **`seed`** (`integer`)

            - **`stop`** (`string[]`)

            - **`reasoning_effort`** (`string`)

                허용 값: `"none"`, `"minimal"`, `"low"`, `"medium"`, `"high"`, `"xhigh"`

            - **`extra_body`** (`object`)

    - **`tools`** (`PromptTools | null`)

        - **`type`** (`"tools"`, 필수)

        - **`tools`** (`(PromptToolFunction | PromptToolRaw)[]`, 필수)

            제약: `minItems: 1`

            `PromptToolFunction`

            - **`type`** (`"function"`, 필수)

            - **`function`** (`PromptToolFunctionDefinition`, 필수)

                - **`name`** (`string`, 필수)

                - **`description`** (`string`)

                - **`parameters`** (`object`)

                - **`strict`** (`boolean`)

            `PromptToolRaw`

            - **`type`** (`"raw"`, 필수)

            - **`raw`** (`object`, 필수)

        - **`tool_choice`** (`PromptToolChoiceNone | PromptToolChoiceZeroOrMore | PromptToolChoiceOneOrMore | PromptToolChoiceSpecificFunctionTool`)

            `PromptToolChoiceNone`

            - **`type`** (`"none"`, 필수)

            `PromptToolChoiceZeroOrMore`

            - **`type`** (`"zero_or_more"`, 필수)

            `PromptToolChoiceOneOrMore`

            - **`type`** (`"one_or_more"`, 필수)

            `PromptToolChoiceSpecificFunctionTool`

            - **`type`** (`"specific_function"`, 필수)

            - **`function_name`** (`string`, 필수)

        - **`disable_parallel_tool_calls`** (`boolean`)

    - **`response_format`** (`PromptResponseFormatJSONSchema | null`)

        - **`type`** (`"json_schema"`, 필수)

        - **`json_schema`** (`PromptResponseFormatJSONSchemaDefinition`, 필수)

            - **`name`** (`string`, 필수)

            - **`description`** (`string`)

            - **`schema`** (`object`)

            - **`strict`** (`boolean`)

    - **`custom_provider_id`** (`string | null`)

        이 버전의 사용자 지정 모델 제공자의 GlobalID이며, 내장 제공자인 경우 null입니다. 제공자의 SDK는 model_provider와 호환되어야 합니다.

- **`tags`** (`PromptVersionTagData[] | null`)

    - **`name`** (`string`, 필수)

        제약: `pattern: ^[a-z0-9]([_a-z0-9-]*[a-z0-9])?$`

    - **`description`** (`string | null`)

## 응답

### `201`

새로 만든 프롬프트 버전

`application/json`: `CreatePromptResponseBody`

- **`data`** (`PromptVersion`, 필수)

    - **`description`** (`string | null`)

    - **`metadata`** (`object`)

        프롬프트 버전에 대한 임의의 JSON 메타데이터입니다.

    - **`model_provider`** (`ModelProvider`, 필수)

        허용 값: `"OPENAI"`, `"AZURE_OPENAI"`, `"ANTHROPIC"`, `"GOOGLE"`, `"DEEPSEEK"`, `"XAI"`, `"OLLAMA"`, `"AWS"`, `"CEREBRAS"`, `"FIREWORKS"`, `"GROQ"`, `"MOONSHOT"`, `"MINIMAX"`, `"PERPLEXITY"`, `"TOGETHER"`, `"ZAI"`, `"META"`, `"TYPESAFE"`

    - **`model_name`** (`string`, 필수)

    - **`template`** (`PromptChatTemplate | PromptStringTemplate`, 필수)

        `PromptChatTemplate`

        - **`type`** (`"chat"`, 필수)

        - **`messages`** (`PromptMessage[]`, 필수)

            - **`role`** (`string`, 필수)

                허용 값: `"user"`, `"assistant"`, `"model"`, `"ai"`, `"tool"`, `"system"`, `"developer"`

            - **`content`** (`string | (TextContentPart | ToolCallContentPart | ToolResultContentPart)[]`, 필수)

                제약: `minItems: 1`

                `TextContentPart`

                - **`type`** (`"text"`, 필수)

                - **`text`** (`string`, 필수)

                `ToolCallContentPart`

                - **`type`** (`"tool_call"`, 필수)

                - **`tool_call_id`** (`string`, 필수)

                - **`tool_call`** (`ToolCallFunction`, 필수)

                `ToolResultContentPart`

                - **`type`** (`"tool_result"`, 필수)

                - **`tool_call_id`** (`string`, 필수)

                - **`tool_result`** (`boolean | integer | number | string | object | any[] | null`, 필수)

        `PromptStringTemplate`

        - **`type`** (`"string"`, 필수)

        - **`template`** (`string`, 필수)

    - **`template_type`** (`PromptTemplateType`, 필수)

        허용 값: `"STR"`, `"CHAT"`

    - **`template_format`** (`PromptTemplateFormat`, 필수)

        허용 값: `"MUSTACHE"`, `"F_STRING"`, `"NONE"`

    - **`invocation_parameters`** (`PromptOpenAIInvocationParameters | PromptAzureOpenAIInvocationParameters | PromptAnthropicInvocationParameters | PromptGoogleInvocationParameters | PromptDeepSeekInvocationParameters | PromptXAIInvocationParameters | PromptOllamaInvocationParameters | PromptAwsInvocationParameters | PromptCerebrasInvocationParameters | PromptFireworksInvocationParameters | PromptGroqInvocationParameters | PromptMoonshotInvocationParameters | PromptPerplexityInvocationParameters | PromptTogetherInvocationParameters | PromptZAIInvocationParameters | PromptMetaInvocationParameters`, 필수)

        `PromptOpenAIInvocationParameters`

        - **`type`** (`"openai"`, 필수)

        - **`openai`** (`PromptOpenAIInvocationParametersContent`, 필수)

            - **`temperature`** (`number`)

            - **`max_tokens`** (`integer`)

            - **`max_completion_tokens`** (`integer`)

            - **`frequency_penalty`** (`number`)

            - **`presence_penalty`** (`number`)

            - **`top_p`** (`number`)

            - **`seed`** (`integer`)

            - **`stop`** (`string[]`)

            - **`reasoning_effort`** (`string`)

                허용 값: `"none"`, `"minimal"`, `"low"`, `"medium"`, `"high"`, `"xhigh"`

            - **`extra_body`** (`object`)

        `PromptAzureOpenAIInvocationParameters`

        - **`type`** (`"azure_openai"`, 필수)

        - **`azure_openai`** (`PromptAzureOpenAIInvocationParametersContent`, 필수)

            - **`temperature`** (`number`)

            - **`max_tokens`** (`integer`)

            - **`max_completion_tokens`** (`integer`)

            - **`frequency_penalty`** (`number`)

            - **`presence_penalty`** (`number`)

            - **`top_p`** (`number`)

            - **`seed`** (`integer`)

            - **`stop`** (`string[]`)

            - **`reasoning_effort`** (`string`)

                허용 값: `"none"`, `"minimal"`, `"low"`, `"medium"`, `"high"`, `"xhigh"`

            - **`extra_body`** (`object`)

        `PromptAnthropicInvocationParameters`

        - **`type`** (`"anthropic"`, 필수)

        - **`anthropic`** (`PromptAnthropicInvocationParametersContent`, 필수)

            - **`max_tokens`** (`integer`, 필수)

            - **`temperature`** (`number`)

            - **`top_p`** (`number`)

            - **`stop_sequences`** (`string[]`)

            - **`output_config`** (`PromptAnthropicOutputConfig`)

                - **`effort`** (`string`)

                    허용 값: `"low"`, `"medium"`, `"high"`, `"xhigh"`, `"max"`

            - **`thinking`** (`PromptAnthropicThinkingConfigDisabled | PromptAnthropicThinkingConfigEnabled | PromptAnthropicThinkingConfigAdaptive`)

                `PromptAnthropicThinkingConfigDisabled`

                - **`type`** (`"disabled"`, 필수)

                `PromptAnthropicThinkingConfigEnabled`

                - **`type`** (`"enabled"`, 필수)

                - **`budget_tokens`** (`integer`, 필수)

                    제약: `minimum: 1024.0`

                - **`display`** (`string`)

                    허용 값: `"summarized"`, `"omitted"`

                `PromptAnthropicThinkingConfigAdaptive`

                - **`type`** (`"adaptive"`, 필수)

                - **`display`** (`string`)

                    허용 값: `"summarized"`, `"omitted"`

            - **`extra_body`** (`object`)

        `PromptGoogleInvocationParameters`

        - **`type`** (`"google"`, 필수)

        - **`google`** (`PromptGoogleInvocationParametersContent`, 필수)

            - **`temperature`** (`number`)

            - **`max_output_tokens`** (`integer`)

            - **`stop_sequences`** (`string[]`)

            - **`presence_penalty`** (`number`)

            - **`frequency_penalty`** (`number`)

            - **`top_p`** (`number`)

            - **`top_k`** (`integer`)

            - **`thinking_config`** (`PromptGoogleThinkingConfig`)

                - **`thinking_budget`** (`integer`)

                - **`thinking_level`** (`string`)

                    허용 값: `"minimal"`, `"low"`, `"medium"`, `"high"`

                - **`include_thoughts`** (`boolean`)

        `PromptDeepSeekInvocationParameters`

        - **`type`** (`"deepseek"`, 필수)

        - **`deepseek`** (`PromptDeepSeekInvocationParametersContent`, 필수)

            - **`temperature`** (`number`)

            - **`max_tokens`** (`integer`)

            - **`max_completion_tokens`** (`integer`)

            - **`frequency_penalty`** (`number`)

            - **`presence_penalty`** (`number`)

            - **`top_p`** (`number`)

            - **`seed`** (`integer`)

            - **`stop`** (`string[]`)

            - **`reasoning_effort`** (`string`)

                허용 값: `"none"`, `"minimal"`, `"low"`, `"medium"`, `"high"`, `"xhigh"`

            - **`extra_body`** (`object`)

        `PromptXAIInvocationParameters`

        - **`type`** (`"xai"`, 필수)

        - **`xai`** (`PromptXAIInvocationParametersContent`, 필수)

            - **`temperature`** (`number`)

            - **`max_tokens`** (`integer`)

            - **`max_completion_tokens`** (`integer`)

            - **`frequency_penalty`** (`number`)

            - **`presence_penalty`** (`number`)

            - **`top_p`** (`number`)

            - **`seed`** (`integer`)

            - **`stop`** (`string[]`)

            - **`reasoning_effort`** (`string`)

                허용 값: `"none"`, `"minimal"`, `"low"`, `"medium"`, `"high"`, `"xhigh"`

            - **`extra_body`** (`object`)

        `PromptOllamaInvocationParameters`

        - **`type`** (`"ollama"`, 필수)

        - **`ollama`** (`PromptOllamaInvocationParametersContent`, 필수)

            - **`temperature`** (`number`)

            - **`max_tokens`** (`integer`)

            - **`max_completion_tokens`** (`integer`)

            - **`frequency_penalty`** (`number`)

            - **`presence_penalty`** (`number`)

            - **`top_p`** (`number`)

            - **`seed`** (`integer`)

            - **`stop`** (`string[]`)

            - **`reasoning_effort`** (`string`)

                허용 값: `"none"`, `"minimal"`, `"low"`, `"medium"`, `"high"`, `"xhigh"`

            - **`extra_body`** (`object`)

        `PromptAwsInvocationParameters`

        - **`type`** (`"aws"`, 필수)

        - **`aws`** (`PromptAwsInvocationParametersContent`, 필수)

            - **`max_tokens`** (`integer`)

            - **`temperature`** (`number`)

            - **`top_p`** (`number`)

            - **`stop_sequences`** (`string[]`)

        `PromptCerebrasInvocationParameters`

        - **`type`** (`"cerebras"`, 필수)

        - **`cerebras`** (`PromptCerebrasInvocationParametersContent`, 필수)

            - **`temperature`** (`number`)

            - **`max_tokens`** (`integer`)

            - **`max_completion_tokens`** (`integer`)

            - **`frequency_penalty`** (`number`)

            - **`presence_penalty`** (`number`)

            - **`top_p`** (`number`)

            - **`seed`** (`integer`)

            - **`stop`** (`string[]`)

            - **`reasoning_effort`** (`string`)

                허용 값: `"none"`, `"minimal"`, `"low"`, `"medium"`, `"high"`, `"xhigh"`

            - **`extra_body`** (`object`)

        `PromptFireworksInvocationParameters`

        - **`type`** (`"fireworks"`, 필수)

        - **`fireworks`** (`PromptFireworksInvocationParametersContent`, 필수)

            - **`temperature`** (`number`)

            - **`max_tokens`** (`integer`)

            - **`max_completion_tokens`** (`integer`)

            - **`frequency_penalty`** (`number`)

            - **`presence_penalty`** (`number`)

            - **`top_p`** (`number`)

            - **`seed`** (`integer`)

            - **`stop`** (`string[]`)

            - **`reasoning_effort`** (`string`)

                허용 값: `"none"`, `"minimal"`, `"low"`, `"medium"`, `"high"`, `"xhigh"`

            - **`extra_body`** (`object`)

        `PromptGroqInvocationParameters`

        - **`type`** (`"groq"`, 필수)

        - **`groq`** (`PromptGroqInvocationParametersContent`, 필수)

            - **`temperature`** (`number`)

            - **`max_tokens`** (`integer`)

            - **`max_completion_tokens`** (`integer`)

            - **`frequency_penalty`** (`number`)

            - **`presence_penalty`** (`number`)

            - **`top_p`** (`number`)

            - **`seed`** (`integer`)

            - **`stop`** (`string[]`)

            - **`reasoning_effort`** (`string`)

                허용 값: `"none"`, `"minimal"`, `"low"`, `"medium"`, `"high"`, `"xhigh"`

            - **`extra_body`** (`object`)

        `PromptMoonshotInvocationParameters`

        - **`type`** (`"moonshot"`, 필수)

        - **`moonshot`** (`PromptMoonshotInvocationParametersContent`, 필수)

            - **`temperature`** (`number`)

            - **`max_tokens`** (`integer`)

            - **`max_completion_tokens`** (`integer`)

            - **`frequency_penalty`** (`number`)

            - **`presence_penalty`** (`number`)

            - **`top_p`** (`number`)

            - **`seed`** (`integer`)

            - **`stop`** (`string[]`)

            - **`reasoning_effort`** (`string`)

                허용 값: `"none"`, `"minimal"`, `"low"`, `"medium"`, `"high"`, `"xhigh"`

            - **`extra_body`** (`object`)

        `PromptPerplexityInvocationParameters`

        - **`type`** (`"perplexity"`, 필수)

        - **`perplexity`** (`PromptPerplexityInvocationParametersContent`, 필수)

            - **`temperature`** (`number`)

            - **`max_tokens`** (`integer`)

            - **`max_completion_tokens`** (`integer`)

            - **`frequency_penalty`** (`number`)

            - **`presence_penalty`** (`number`)

            - **`top_p`** (`number`)

            - **`seed`** (`integer`)

            - **`stop`** (`string[]`)

            - **`reasoning_effort`** (`string`)

                허용 값: `"none"`, `"minimal"`, `"low"`, `"medium"`, `"high"`, `"xhigh"`

            - **`extra_body`** (`object`)

        `PromptTogetherInvocationParameters`

        - **`type`** (`"together"`, 필수)

        - **`together`** (`PromptTogetherInvocationParametersContent`, 필수)

            - **`temperature`** (`number`)

            - **`max_tokens`** (`integer`)

            - **`max_completion_tokens`** (`integer`)

            - **`frequency_penalty`** (`number`)

            - **`presence_penalty`** (`number`)

            - **`top_p`** (`number`)

            - **`seed`** (`integer`)

            - **`stop`** (`string[]`)

            - **`reasoning_effort`** (`string`)

                허용 값: `"none"`, `"minimal"`, `"low"`, `"medium"`, `"high"`, `"xhigh"`

            - **`extra_body`** (`object`)

        `PromptZAIInvocationParameters`

        - **`type`** (`"zai"`, 필수)

        - **`zai`** (`PromptZAIInvocationParametersContent`, 필수)

            - **`temperature`** (`number`)

            - **`max_tokens`** (`integer`)

            - **`max_completion_tokens`** (`integer`)

            - **`frequency_penalty`** (`number`)

            - **`presence_penalty`** (`number`)

            - **`top_p`** (`number`)

            - **`seed`** (`integer`)

            - **`stop`** (`string[]`)

            - **`reasoning_effort`** (`string`)

                허용 값: `"none"`, `"minimal"`, `"low"`, `"medium"`, `"high"`, `"xhigh"`

            - **`extra_body`** (`object`)

        `PromptMetaInvocationParameters`

        - **`type`** (`"meta"`, 필수)

        - **`meta`** (`PromptMetaInvocationParametersContent`, 필수)

            - **`temperature`** (`number`)

            - **`max_tokens`** (`integer`)

            - **`max_completion_tokens`** (`integer`)

            - **`frequency_penalty`** (`number`)

            - **`presence_penalty`** (`number`)

            - **`top_p`** (`number`)

            - **`seed`** (`integer`)

            - **`stop`** (`string[]`)

            - **`reasoning_effort`** (`string`)

                허용 값: `"none"`, `"minimal"`, `"low"`, `"medium"`, `"high"`, `"xhigh"`

            - **`extra_body`** (`object`)

    - **`tools`** (`PromptTools | null`)

        - **`type`** (`"tools"`, 필수)

        - **`tools`** (`(PromptToolFunction | PromptToolRaw)[]`, 필수)

            제약: `minItems: 1`

            `PromptToolFunction`

            - **`type`** (`"function"`, 필수)

            - **`function`** (`PromptToolFunctionDefinition`, 필수)

                - **`name`** (`string`, 필수)

                - **`description`** (`string`)

                - **`parameters`** (`object`)

                - **`strict`** (`boolean`)

            `PromptToolRaw`

            - **`type`** (`"raw"`, 필수)

            - **`raw`** (`object`, 필수)

        - **`tool_choice`** (`PromptToolChoiceNone | PromptToolChoiceZeroOrMore | PromptToolChoiceOneOrMore | PromptToolChoiceSpecificFunctionTool`)

            `PromptToolChoiceNone`

            - **`type`** (`"none"`, 필수)

            `PromptToolChoiceZeroOrMore`

            - **`type`** (`"zero_or_more"`, 필수)

            `PromptToolChoiceOneOrMore`

            - **`type`** (`"one_or_more"`, 필수)

            `PromptToolChoiceSpecificFunctionTool`

            - **`type`** (`"specific_function"`, 필수)

            - **`function_name`** (`string`, 필수)

        - **`disable_parallel_tool_calls`** (`boolean`)

    - **`response_format`** (`PromptResponseFormatJSONSchema | null`)

        - **`type`** (`"json_schema"`, 필수)

        - **`json_schema`** (`PromptResponseFormatJSONSchemaDefinition`, 필수)

            - **`name`** (`string`, 필수)

            - **`description`** (`string`)

            - **`schema`** (`object`)

            - **`strict`** (`boolean`)

    - **`custom_provider_id`** (`string | null`)

        이 버전의 사용자 지정 모델 제공자의 GlobalID이며, 내장 제공자인 경우 null입니다. 제공자의 SDK는 model_provider와 호환되어야 합니다.

    - **`id`** (`string`, 필수)

    - **`prompt_id`** (`string | null`)

        이 버전이 속한 프롬프트의 GlobalID입니다.

    - **`prompt_name`** (`string | null`)

        프롬프트의 이름입니다.

        제약: `pattern: ^[a-z0-9]([_a-z0-9-]*[a-z0-9])?$`

    - **`version_number`** (`integer | null`)

        프롬프트의 기록에서 1부터 시작하는 버전의 위치입니다. 번호가 1인 버전은 프롬프트의 첫 버전이므로, 만들기 또는 추가 요청이 1을 반환하면 프롬프트를 새로 만든 것입니다.

    - **`tag_names`** (`string[] | null`)

        이 버전을 가리키는 태그의 이름입니다.

    - **`created_at`** (`string<date-time>`, 필수)

        프롬프트 버전의 생성 타임스탬프입니다.

### `403`

접근 금지

`application/problem+json`: `ProblemDetail`

- **`type`** (`string`, 필수)

    urn:phoenix:problem:&lt;code&gt; 형식입니다. 예: urn:phoenix:problem:conflict.

- **`title`** (`string`, 필수)

    `code`에 대해 고정된 제목입니다. 예: 'Already exists'.

- **`status`** (`integer`, 필수)

- **`detail`** (`string`, 필수)

    무엇이 잘못되었는지와, 가능한 경우 고치는 방법입니다.

- **`code`** (`string`, 필수)

    기계가 읽을 수 있는 안정적인 코드로, validation_error, invalid_argument, not_found, already_exists, conflict, forbidden, insufficient_storage, error 중 하나입니다. 앞으로 코드가 추가될 수 있으므로, 인식하지 못하는 코드는 `status`에 따라 처리하세요.

- **`reason`** (`string | null`)

    `code` 아래의 더 세부적인 조건입니다. 예: still_bound 또는 version_mismatch. 새로운 이유가 나타날 수 있으므로, 인식하지 못하는 이유는 `code`에 따라 처리하세요.

- **`errors`** (`ProblemFieldError[] | null`)

    validation_error인 경우 잘못된 모든 입력입니다.

    - **`field`** (`string`, 필수)

        문제가 된 입력의 정규화된 점 표기 경로입니다. body, query, path 중 하나 뒤에 필드 자체의 경로가 이어집니다(배열 인덱스는 숫자 세그먼트). 구별된 유니언 태그와 검증기 래퍼 이름은 제거됩니다. 예를 들어 body.code.name이 아니라 body.name입니다.

    - **`code`** (`string`, 필수)

        missing, unknown_field, wrong_type, pattern, too_short, too_long, out_of_range, invalid_choice, invalid 중 하나입니다.

    - **`message`** (`string`, 필수)

- **`existing_id`** (`string | null`)

    already_exists인 경우 해당 이름을 가진 리소스의 GlobalID입니다.

- **`current_version_id`** (`string | null`)

    version_mismatch인 경우 실제로 현재인 버전의 GlobalID이며, 평가자에 아직 버전이 없으면 null입니다. 다시 시도하기 전에 평가자를 다시 읽고 차이를 조정하세요. 예상 버전을 무작정 바꾸지 마세요.

- **`binding_counts`** (`BindingCounts | null`)

    still_bound인 경우 여전히 삭제를 막고 있는 프로젝트 및 데이터셋 바인딩의 수입니다.

    - **`project`** (`integer`, 필수)

    - **`dataset`** (`integer`, 필수)

### `404`

찾을 수 없음

`application/problem+json`: `ProblemDetail`

- **`type`** (`string`, 필수)

    urn:phoenix:problem:&lt;code&gt; 형식입니다. 예: urn:phoenix:problem:conflict.

- **`title`** (`string`, 필수)

    `code`에 대해 고정된 제목입니다. 예: 'Already exists'.

- **`status`** (`integer`, 필수)

- **`detail`** (`string`, 필수)

    무엇이 잘못되었는지와, 가능한 경우 고치는 방법입니다.

- **`code`** (`string`, 필수)

    기계가 읽을 수 있는 안정적인 코드로, validation_error, invalid_argument, not_found, already_exists, conflict, forbidden, insufficient_storage, error 중 하나입니다. 앞으로 코드가 추가될 수 있으므로, 인식하지 못하는 코드는 `status`에 따라 처리하세요.

- **`reason`** (`string | null`)

    `code` 아래의 더 세부적인 조건입니다. 예: still_bound 또는 version_mismatch. 새로운 이유가 나타날 수 있으므로, 인식하지 못하는 이유는 `code`에 따라 처리하세요.

- **`errors`** (`ProblemFieldError[] | null`)

    validation_error인 경우 잘못된 모든 입력입니다.

    - **`field`** (`string`, 필수)

        문제가 된 입력의 정규화된 점 표기 경로입니다. body, query, path 중 하나 뒤에 필드 자체의 경로가 이어집니다(배열 인덱스는 숫자 세그먼트). 구별된 유니언 태그와 검증기 래퍼 이름은 제거됩니다. 예를 들어 body.code.name이 아니라 body.name입니다.

    - **`code`** (`string`, 필수)

        missing, unknown_field, wrong_type, pattern, too_short, too_long, out_of_range, invalid_choice, invalid 중 하나입니다.

    - **`message`** (`string`, 필수)

- **`existing_id`** (`string | null`)

    already_exists인 경우 해당 이름을 가진 리소스의 GlobalID입니다.

- **`current_version_id`** (`string | null`)

    version_mismatch인 경우 실제로 현재인 버전의 GlobalID이며, 평가자에 아직 버전이 없으면 null입니다. 다시 시도하기 전에 평가자를 다시 읽고 차이를 조정하세요. 예상 버전을 무작정 바꾸지 마세요.

- **`binding_counts`** (`BindingCounts | null`)

    still_bound인 경우 여전히 삭제를 막고 있는 프로젝트 및 데이터셋 바인딩의 수입니다.

    - **`project`** (`integer`, 필수)

    - **`dataset`** (`integer`, 필수)

### `422`

처리할 수 없는 엔터티

`application/problem+json`: `ProblemDetail`

- **`type`** (`string`, 필수)

    urn:phoenix:problem:&lt;code&gt; 형식입니다. 예: urn:phoenix:problem:conflict.

- **`title`** (`string`, 필수)

    `code`에 대해 고정된 제목입니다. 예: 'Already exists'.

- **`status`** (`integer`, 필수)

- **`detail`** (`string`, 필수)

    무엇이 잘못되었는지와, 가능한 경우 고치는 방법입니다.

- **`code`** (`string`, 필수)

    기계가 읽을 수 있는 안정적인 코드로, validation_error, invalid_argument, not_found, already_exists, conflict, forbidden, insufficient_storage, error 중 하나입니다. 앞으로 코드가 추가될 수 있으므로, 인식하지 못하는 코드는 `status`에 따라 처리하세요.

- **`reason`** (`string | null`)

    `code` 아래의 더 세부적인 조건입니다. 예: still_bound 또는 version_mismatch. 새로운 이유가 나타날 수 있으므로, 인식하지 못하는 이유는 `code`에 따라 처리하세요.

- **`errors`** (`ProblemFieldError[] | null`)

    validation_error인 경우 잘못된 모든 입력입니다.

    - **`field`** (`string`, 필수)

        문제가 된 입력의 정규화된 점 표기 경로입니다. body, query, path 중 하나 뒤에 필드 자체의 경로가 이어집니다(배열 인덱스는 숫자 세그먼트). 구별된 유니언 태그와 검증기 래퍼 이름은 제거됩니다. 예를 들어 body.code.name이 아니라 body.name입니다.

    - **`code`** (`string`, 필수)

        missing, unknown_field, wrong_type, pattern, too_short, too_long, out_of_range, invalid_choice, invalid 중 하나입니다.

    - **`message`** (`string`, 필수)

- **`existing_id`** (`string | null`)

    already_exists인 경우 해당 이름을 가진 리소스의 GlobalID입니다.

- **`current_version_id`** (`string | null`)

    version_mismatch인 경우 실제로 현재인 버전의 GlobalID이며, 평가자에 아직 버전이 없으면 null입니다. 다시 시도하기 전에 평가자를 다시 읽고 차이를 조정하세요. 예상 버전을 무작정 바꾸지 마세요.

- **`binding_counts`** (`BindingCounts | null`)

    still_bound인 경우 여전히 삭제를 막고 있는 프로젝트 및 데이터셋 바인딩의 수입니다.

    - **`project`** (`integer`, 필수)

    - **`dataset`** (`integer`, 필수)
