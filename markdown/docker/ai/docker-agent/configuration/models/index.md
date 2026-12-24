<!-- 원문: https://docs.docker.com/ai/docker-agent/configuration/models/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 모델 구성

*공급자, 매개변수, 추론 설정으로 모델을 정의하기 위한 전체 레퍼런스입니다.*

## 전체 스키마

```yaml
models:
  model_name:
    first_available: [list] # Optional: candidate model refs, tried in order by available credentials.
                            # Mutually exclusive with other model settings.
    provider: string # Required unless using first_available. One of: openai, anthropic, google, amazon-bedrock,
                     # dmr, mistral, xai, nebius, nvidia, minimax, baseten, daoxe, ovhcloud, groq, fireworks-ai, deepseek, cerebras, togetherai, huggingface, moonshotai, vercel, cloudflare-workers-ai, cloudflare-ai-gateway, requesty, openrouter, api-route, atlascloud,
                     # azure, ollama, github-copilot, or a named provider defined
                     # under the top-level `providers:` section.
    model: string # Required: model identifier
    description: string # Optional: human-readable summary of the model's purpose or strengths
    temperature: float # Optional: 0.0–2.0 (provider-dependent; e.g. Anthropic caps at 1.0)
    max_tokens: integer # Optional: response length limit
    top_p: float # Optional: 0.0–1.0
    frequency_penalty: float # Optional: -2.0–2.0
    presence_penalty: float # Optional: -2.0–2.0
    base_url: string # Optional: custom API endpoint
    token_key: string # Optional: env var for API token
    thinking_budget: string|int # Optional: reasoning effort
    task_budget: int|object # Optional: total task token budget (Anthropic)
    parallel_tool_calls: boolean # Optional: allow parallel tool calls. Omit to use the provider/API default.
    track_usage: boolean # Optional: track token usage
    routing: [list] # Optional: rule-based model routing
    capabilities: # Optional: override attachment (input) capabilities
      image: boolean # Optional: whether the model accepts image attachments
      pdf: boolean # Optional: whether the model accepts PDF attachments
      audio: boolean # Optional: whether the model accepts audio attachments
      video: boolean # Optional: whether the model accepts video attachments
    output_capabilities: # Optional: override generative output capabilities (otherwise detected from models.dev)
      image: boolean # Optional: whether the model can generate image output
    cost: # Optional: explicit token pricing (USD per 1M tokens)
      input: float # Optional: price per 1M input tokens
      output: float # Optional: price per 1M output tokens
      cache_read: float # Optional: price per 1M cached input tokens
      cache_write: float # Optional: price per 1M cache-write tokens
    provider_opts: # Optional: provider-specific options
      key: value
    title_model: string # Optional: model used for session-title generation
    compaction_model: string # Optional: model used for session-compaction (summary generation)
    compaction_threshold: float # Optional: context-window fraction that triggers auto-compaction (0–1, default: 0.9)
    bypass_models_gateway: boolean # Optional: skip the models gateway for this model (implied by a custom base_url)
```

## 속성 레퍼런스

| 속성              | 타입       | 필수 | 설명                                                                           |
| --------------------- | ---------- | -------- | ------------------------------------------------------------------------------------- |
| `first_available`     | array      | ✗        | 순서대로 시도하는 후보 모델 참조. 자격 증명이 구성된 첫 번째 모델을 선택합니다. 다른 모델 설정과 함께 사용할 수 없습니다. |
| `provider`            | string     | ✓/✗      | 일반 모델 정의에는 필수이며, `first_available` 선택자에서는 생략합니다. 공급자: `openai`, `anthropic`, `google`, `amazon-bedrock`, `dmr`, `mistral`, `xai`, `nebius`, `nvidia`, `minimax`, `baseten`, `daoxe`, `ovhcloud`, `groq`, `fireworks-ai`, `deepseek`, `cerebras`, `togetherai`, `huggingface`, `moonshotai`, `vercel`, `cloudflare-workers-ai`, `cloudflare-ai-gateway`, `requesty`, `openrouter`, `api-route`, `atlascloud`, `azure`, `ollama`, `github-copilot`, `chatgpt`, `opencode`, `opencode-go` 또는 임의의 [이름 있는 공급자](../../providers/custom/index.md). |
| `model`               | string     | ✓/✗      | 일반 모델 정의에는 필수이며, `first_available` 선택자에서는 생략합니다. 모델 이름(예: `gpt-4o`, `claude-sonnet-4-5`, `gemini-3.5-flash`) |
| `description`         | string     | ✗        | 모델의 용도나 강점을 사람이 읽을 수 있게 요약한 참고용 정보(예: "빠르고 저렴하며 요약에 적합"). 모델에는 전송되지 않습니다. `first_available`과 함께 사용할 수 있습니다(선택자가 확인될 때 선택자의 설명이 유지됨). |
| `temperature`         | float      | ✗        | 샘플링 무작위성. 범위는 공급자에 따라 다르며, 일반적으로 `0.0–2.0`입니다(Anthropic은 최대 `1.0`). `0.0`은 결정적입니다. |
| `max_tokens`          | int        | ✗        | 최대 응답 길이(토큰)                                                     |
| `top_p`               | float      | ✗        | 뉴클리어스 샘플링 임계값(`0.0–1.0`)                                                |
| `frequency_penalty`   | float      | ✗        | 반복되는 토큰에 페널티 부여(`-2.0–2.0`)                                                 |
| `presence_penalty`    | float      | ✗        | 주제 다양성 유도(`-2.0–2.0`)                                                |
| `base_url`            | string     | ✗        | 사용자 지정 API 엔드포인트 URL(셀프 호스팅 또는 프록시 엔드포인트용)                        |
| `token_key`           | string     | ✗        | API 토큰을 담은 환경 변수 이름(공급자 기본값 재정의)       |
| `thinking_budget`     | string/int | ✗        | 추론 노력 제어. [사고 예산](#thinking-budget)을 참고하세요.                    |
| `task_budget`         | int/object | ✗        | 에이전트 작업의 총 토큰 예산(Anthropic 전용). [작업 예산](#task-budget)을 참고하세요. |
| `parallel_tool_calls` | boolean    | ✗        | 모델이 여러 도구를 한 번에 호출하도록 허용합니다. 생략하면 Docker Agent는 이 설정을 지정하지 않으므로 선택한 공급자나 API가 자체 기본값을 적용할 수 있습니다. |
| `track_usage`         | boolean    | ✗        | 이 모델의 토큰 사용량 추적 및 보고                                           |
| `routing`             | array      | ✗        | 규칙에 따라 다른 모델로 라우팅합니다. [모델 라우팅](../routing/index.md)을 참고하세요. |
| `capabilities`        | object     | ✗        | 이 모델의 첨부(입력) 기능을 재정의합니다. [첨부 기능 재정의](#attachment-capability-overrides)를 참고하세요. |
| `output_capabilities` | object     | ✗        | 이미지 생성 등 이 모델의 생성 출력 기능을 재정의합니다. 생략된 플래그는 models.dev에서 감지하며 명시적인 값이 우선합니다. `first_available`과 함께 사용할 수 없습니다. [출력 기능](#output-capabilities)을 참고하세요. |
| `cost`                | object     | ✗        | 100만 토큰당 USD 단위의 명시적 토큰 가격으로, 내장 카탈로그를 재정의합니다. [사용자 지정 토큰 가격](#custom-token-pricing)을 참고하세요. |
| `provider_opts`       | object     | ✗        | 공급자별 옵션(공급자 페이지 참고)                                        |
| `title_model`         | string     | ✗        | 세션 제목 생성에 사용하는 모델. `models:` 섹션의 이름 있는 모델 또는 인라인 `provider/model` 문자열을 사용할 수 있습니다. 생략하면 에이전트의 기본 모델이 제목을 생성합니다. `first_available`과 함께 사용할 수 없습니다. |
| `compaction_model`    | string     | ✗        | 세션 압축(요약 생성)에 사용하는 모델. 이름 있는 모델 또는 인라인 `provider/model` 문자열을 사용할 수 있습니다. 에이전트 수준의 `compaction_model`이 이 값보다 우선하고, 이 값은 공급자 수준 기본값보다 우선합니다. 아무것도 설정하지 않으면 기본 모델이 압축합니다. `first_available`과 함께 사용할 수 없습니다. [컨텍스트 및 압축 가이드](../../guides/compaction/index.md)를 참고하세요. |
| `compaction_threshold` | float     | ✗        | 이 모델을 실행하는 에이전트에서 사전 자동 압축이 트리거되는 컨텍스트 윈도우의 비율. `0`보다 크고 `1` 이하여야 합니다. 에이전트 수준의 `compaction_threshold`보다 우선합니다. `first_available`과 함께 사용할 수 없습니다. 기본값: `0.9`. [컨텍스트 및 압축 가이드](../../guides/compaction/index.md)를 참고하세요. |
| `bypass_models_gateway` | boolean  | ✗        | `true`이면 모델 게이트웨이(`--models-gateway` / `DOCKER_AGENT_MODELS_GATEWAY`)가 구성되어 있어도 이 모델은 공급자에 직접 연결합니다. 사용자 지정 `base_url`을 설정하면 암시적으로 적용됩니다. [게이트웨이 우회](#gateway-bypass)를 참고하세요. |

내장 공급자 ID는 models.dev의 이름인 `fireworks-ai`, `togetherai`, `moonshotai`, `opencode`를 사용합니다. `fireworks`, `together`, `moonshot`, `opencode-zen`을 사용하는 기존 구성은 경고 없이 계속 동작합니다. 표준 ID를 사용하는 새 구성에는 해당 ID를 지원하는 버전이 필요합니다. 명시적으로 이름을 지정한 사용자 지정 공급자는 여전히 우선합니다.

## 첨부 기능 재정의

사용자 지정 OpenAI 호환 공급자, 로컬 모델(Ollama, DMR), 내장 카탈로그에 없는 모든 모델의 경우, Docker Agent는 엔드포인트가 이미지, PDF, 오디오, 비디오 첨부를 허용하는지 자동으로 감지할 수 없습니다. 모델이 카탈로그에 없으면 Docker Agent는 진단 메시지를 기록하고 텍스트 전용으로 대체하며, 첨부는 아무런 알림 없이 제거합니다. `chatgpt` 공급자의 경우 항목이 없으면 **이미지 입력에 한해** 먼저 일치하는 `openai` 항목으로 대체합니다. PDF, 오디오, 비디오는 추론하지 않습니다.

`capabilities`를 선언하면 모델의 첨부 지원 여부가 확정되고 카탈로그 조회를 완전히 건너뜁니다.

```yaml
models:
  llava-local:
    provider: ollama
    model: llava
    capabilities:
      image: true   # accepts image attachments
      pdf: false    # does not accept PDFs

  proxy-vision:
    provider: vision-proxy
    model: gpt-4o
    capabilities:
      image: true
      pdf: true

  proxy-multimodal:
    provider: vision-proxy
    model: gemini-2.5-pro
    capabilities:
      image: true
      pdf: true
      audio: true
      video: true
```

| 필드                  | 타입    | 설명                                       |
| ---------------------- | ------- | -------------------------------------------------- |
| `capabilities.image`   | boolean | 모델이 이미지 첨부를 허용하는지 여부       |
| `capabilities.pdf`     | boolean | 모델이 PDF 첨부를 허용하는지 여부         |
| `capabilities.audio`   | boolean | 모델이 오디오 첨부를 허용하는지 여부       |
| `capabilities.video`   | boolean | 모델이 비디오 첨부를 허용하는지 여부       |

플래그는 엔드포인트가 실제로 허용하는 항목과 일치해야 합니다. 엔드포인트가 지원하지 않는 모달리티를 선언하면 공급자 측 API 오류가 발생합니다. `capabilities`를 생략하면 입력 지원 여부는 카탈로그, 위에서 설명한 ChatGPT 이미지 한정 폴백, 또는 보수적인 텍스트 전용 폴백에 따라 결정됩니다.

### 지원되지 않는 미디어는 호출 전에 제거됨

각 모델 호출 전에 Docker Agent는 공급자가 전체 요청을 실패 처리하게 두는 대신, 활성 모델의 확인된 기능이 지원하지 않는 이미지, 오디오, 비디오 메시지 부분을 제거합니다. 인접한 텍스트(및 PDF) 부분은 원래 순서대로 보존되며, 제거된 각 부분은 미디어 종류 및 이유와 함께 디버그 로그(`--debug`)에 보고됩니다.

제거 결정에는 첨부 라우팅과 같은 기능 확인 과정을 사용합니다. 명시적인 `capabilities` 선언이 최종 기준이므로, `audio: true`로 선언된 모델은 카탈로그의 내용이 다르더라도 오디오 부분을 유지합니다. 카탈로그에 없는 모델(재정의도 없는 경우)은 보수적인 텍스트 전용 기본값으로 확인되어 미디어 부분이 제거됩니다.

전체 예제는 [`examples/capability-overrides.yaml`](https://github.com/docker/docker-agent/blob/main/examples/capability-overrides.yaml)을 참고하고, 재정의가 있을 때와 없을 때의 제거 동작을 보여 주는 픽스처는 [`examples/strip-unsupported-media.yaml`](https://github.com/docker/docker-agent/blob/main/examples/strip-unsupported-media.yaml)을 참고하세요.

### 출력 기능

`output_capabilities`는 모델이 생성할 수 있는 항목을 재정의하며, 입력으로 허용하는 항목을 재정의하는 `capabilities`와 대비됩니다. 확인 과정은 하나의 우선순위 체인을 따릅니다. 명시적인 `false`, 명시적인 `true`, 그다음으로 `Modalities.Output`에 `image`가 포함된 정확히 일치하는 models.dev 레코드 순입니다. 따라서 이미지 플래그를 생략하면(`output_capabilities: {}` 포함) 카탈로그 메타데이터를 사용하며, 알 수 없는 모델이거나 카탈로그를 사용할 수 없으면 이미지 출력은 비활성화된 상태로 유지됩니다. Docker Agent는 모델 이름으로 이 기능을 추론하지 않습니다.

```yaml
models:
  gemini-image:
    provider: google
    model: gemini-2.5-flash-image
    output_capabilities:
      image: true # this model is declared able to generate image output
```

| 필드                       | 타입    | 설명                                                  |
| --------------------------- | ------- | -------------------------------------------------------------|
| `output_capabilities.image` | boolean | 모델이 이미지 출력을 생성할 수 있다고 선언되었는지 여부  |

`output_capabilities`를 생략하거나, 빈 블록을 사용하거나, `image`를 생략하면 가능한 경우 정확히 해당하는 모델의 models.dev 메타데이터를 사용합니다. `image`를 명시적으로 설정하면 카탈로그를 재정의합니다. 명시적인 `false`는 우선순위가 가장 높으며, 카탈로그에 이미지 출력이 나열되어 있어도 이미지 응답 모달리티를 비활성화합니다. 이미지 출력을 활성화하면 모델이 해당 기능에 따라 달라지는 동작(예: 공급자별 이미지 출력 요청 규약)을 사용하게 될 뿐이며, 공급자가 이미지를 반환한다고 보장하지는 않습니다.

어떤 요청이 이미지 출력을 요구하는지, 그리고 이미지 출력이 활성화되었을 때 어떤 요청 형태가 거부되는지는 공급자마다 다릅니다. [Google Gemini: 생성된 이미지](../../providers/google/index.md#generated-images)를 참고하세요. 반환된 이미지가 저장되는 위치와 렌더링 방식은 [생성된 미디어 파일](../../features/sessions/index.md#generated-media-files)과 TUI의 [생성된 미디어](../../features/tui/index.md#generated-media)에서 다룹니다.

!!! warning "Warning"

    **제약 조건**

    `output_capabilities`는 `first_available` 모델 선택과 함께 사용할 수 없으며, 이 조합은 유효성 검사 시 거부됩니다. 대신 구체적인 후보 모델에 선언하세요.

전체 예제는 [`examples/gemini_image_output.yaml`](https://github.com/docker/docker-agent/blob/main/examples/gemini_image_output.yaml)을 참고하세요.

## 사용자 지정 토큰 가격

Docker Agent는 긴 컨텍스트 요금 구간을 포함한 [models.dev](https://models.dev/) 카탈로그를 기준으로 각 모델 호출의 가격을 계산합니다. 전체 프롬프트(새 입력, 캐시된 입력, 캐시에 쓴 입력)가 구간의 임계값을 초과하면 해당 요금이 호출 전체에 적용됩니다. 임계값은 모델마다 다릅니다. 예를 들어 GPT-5.4는 272k 토큰, Gemini 2.5 Pro는 200k 토큰을 사용합니다. 카탈로그에 없는 모델(사용자 지정 OpenAI 호환 공급자, 로컬 모델, 비공개 배포)은 "가격 미지정" 상태입니다. 토큰을 소비해도 모든 호출이 $0로 기록되며 로그 경고만 남습니다.

모델의 가격을 **100만 토큰당 USD** 단위로 명시적으로 지정하려면 `cost`를 선언합니다. 설정하면 카탈로그보다 우선하며, 카탈로그에 없는 모델에도 가격이 지정됩니다.

```yaml
models:
  internal-gpt:
    provider: internal-llm
    model: gpt-4o
    cost:
      input: 1.25 # USD per 1M input tokens
      output: 5.00 # USD per 1M output tokens
      cache_read: 0.125 # USD per 1M cached input tokens
      cache_write: 1.5625 # USD per 1M cache-write tokens

  # Also works for catalogued models, e.g. a negotiated enterprise discount:
  discounted-sonnet:
    provider: anthropic
    model: claude-sonnet-4-5
    cost:
      input: 2.4
      output: 12.0
```

| 필드              | 타입  | 설명                             |
| ------------------ | ----- | --------------------------------------- |
| `cost.input`       | float | 입력 토큰 100만 개당 USD 가격           |
| `cost.output`      | float | 출력 토큰 100만 개당 USD 가격          |
| `cost.cache_read`  | float | 캐시된 입력 토큰 100만 개당 USD 가격    |
| `cost.cache_write` | float | 캐시 쓰기 토큰 100만 개당 USD 가격     |

선언된 가격은 턴별 비용 계산, 세션 비용 추적, `/model` 선택기, [`after_llm_call` 훅](../hooks/index.md)의 `cost` 필드에 사용됩니다. 가격은 음수일 수 없으며, 생략된 필드의 기본값은 `0`입니다. 모든 값이 0인 표는 "가격이 지정된 무료"를 의미하며, `cost`를 완전히 생략한 경우(가격 미지정)와는 다릅니다. `first_available`과 함께 사용할 수 없습니다(대신 후보 모델에 설정하세요).

전체 예제는 [`examples/custom-pricing.yaml`](https://github.com/docker/docker-agent/blob/main/examples/custom-pricing.yaml)을 참고하세요.

## 세션 제목 생성 위임하기

`title_model` 필드를 사용하면 무거운 기본 모델이 비용이 적은 제목 생성 호출을 더 작고 빠른 모델에 넘길 수 있습니다.

```yaml
model: anthropic/claude-opus-4-7
title_model: anthropic/claude-haiku-4-5
```

값은 `models` 절의 이름 있는 항목 또는 인라인 `provider/model` 문자열일 수 있습니다. 생략하면 에이전트의 기본 모델이 제목을 생성합니다.

!!! warning "Warning"

    **제약 조건**

    `title_model`은 `first_available` 모델 선택과 함께 사용할 수 없으며, 이 조합은 유효성 검사 시 거부됩니다.

## 세션 압축 위임하기

!!! tip "Tip"

    **전체 가이드**

    자동 압축과 주문형 압축의 비교, 도구 결과 잘라내기, 컨텍스트 게이지 읽기에 대한 작업 중심 안내는 [컨텍스트 및 압축 관리하기](../../guides/compaction/index.md)를 참고하세요. 이 섹션에서는 `compaction_model` 및 `compaction_threshold` 필드 자체를 다룹니다.

`compaction_model` 필드를 사용하면 무거운 기본 모델이 비용이 많이 드는 압축(요약 생성) 호출을 더 작고 빠른 모델에 넘길 수 있습니다.

```yaml
models:
  primary:
    provider: anthropic
    model: claude-sonnet-4-5
    compaction_model: fast
  fast:
    provider: anthropic
    model: claude-haiku-4-5
```

값은 `models` 절의 이름 있는 항목 또는 인라인 `provider/model` 문자열일 수 있습니다. 확인 우선순위는 에이전트 수준의 `compaction_model`이 가장 높고, 그다음은 모델 수준 값, 그다음은 `providers` 섹션에 설정된 공급자 수준 기본값입니다. 아무것도 설정하지 않으면 기본 모델이 압축합니다. 여러 모델을 나열한 에이전트(`model: a,b`)의 경우, 해당 수준에서는 값을 설정한(또는 공급자가 기본값을 설정한) 첫 번째 모델이 우선합니다.

```yaml
providers:
  my_anthropic:
    provider: anthropic
    # Default for every agent whose model uses this provider.
    compaction_model: anthropic/claude-haiku-4-5
```

압축 모델의 **컨텍스트 윈도우가** 기본 모델보다 **작으면**, Docker Agent는 요약 호출이 항상 전체 대화를 받아들일 수 있도록 더 작은 윈도우를 기준으로 압축을 트리거합니다. 사전 트리거를 기본 모델의 윈도우에 맞추려면 윈도우가 기본 모델 이상으로 큰 압축 모델을 함께 사용하세요.

기본적으로 사전 트리거는 예상 토큰 사용량이 컨텍스트 윈도우의 **90%** 선을 넘으면 실행됩니다. `compaction_threshold` 필드는 이 비율을 조정합니다(`0`보다 크고 `1` 이하). 값이 낮으면 더 일찍 압축하여 요청 크기를 작게 유지하고, 값이 높으면 더 늦게 압축하여 원문 그대로의 기록을 더 많이 유지합니다. 모델에 설정하거나(위와 같으며, 이 값이 우선함) 에이전트에 설정할 수 있고, `session_compaction: false`를 사용하면 에이전트별로 자동 압축을 완전히 비활성화할 수 있습니다. [에이전트 구성](../agents/index.md#properties-reference)을 참고하세요.

```yaml
models:
  primary:
    provider: anthropic
    model: claude-sonnet-4-5
    compaction_model: fast
    # Compact at 80% of the window instead of the default 90%.
    compaction_threshold: 0.8
```

!!! warning "Warning"

    **제약 조건**

    `compaction_model`은 `first_available` 모델 선택과 함께 사용할 수 없으며, 이 조합은 유효성 검사 시 거부됩니다.

전체 예제는 [`examples/compaction_model.yaml`](https://github.com/docker/docker-agent/blob/main/examples/compaction_model.yaml)과 [`examples/compaction_threshold.yaml`](https://github.com/docker/docker-agent/blob/main/examples/compaction_threshold.yaml)을 참고하세요.

## 게이트웨이 우회

모델 게이트웨이(`--models-gateway` / `DOCKER_AGENT_MODELS_GATEWAY`)가 구성되어 있으면 사용자 지정 `base_url`이 없는 모델은 기본적으로 게이트웨이를 통해 라우팅됩니다. 특정 모델이 대신 공급자에 직접 연결하도록 하려면 해당 모델에 `bypass_models_gateway: true`를 설정합니다.

```yaml
models:
  gateway-model:
    provider: openai
    model: gpt-5

  direct-model:
    provider: anthropic
    model: claude-sonnet-4-5
    bypass_models_gateway: true  # uses ANTHROPIC_API_KEY directly
```

우회된 모델은 게이트웨이의 단기 토큰이 아니라 공급자 자체의 자격 증명(`OPENAI_API_KEY`, `ANTHROPIC_API_KEY`, `token_key` 등)으로 인증합니다. 에이전트의 나머지 모델은 이전과 같이 게이트웨이를 통해 계속 라우팅됩니다.

우회 설정은 라우터 모델을 통해 투명하게 전파됩니다. 우회 플래그가 설정된 라우팅 모델은 라우팅되는 모든 대상에 플래그를 자동으로 전달합니다.

!!! warning "Warning"

    **보안 참고 사항**

    신뢰할 수 없는 구성에서는 악의적인 `base_url`이 `bypass_models_gateway: true`와 결합되어 공급자 자격 증명을 공격자가 제어하는 엔드포인트로 보낼 수 있습니다. 직접 제어하는 구성에서만 이 설정을 활성화하세요.

!!! warning "Warning"

    **제약 조건**

    `bypass_models_gateway: true`는 `first_available`과 함께 사용할 수 없으며, 이 조합은 유효성 검사 시 거부됩니다.

전체 예제는 [`examples/bypass_models_gateway.yaml`](https://github.com/docker/docker-agent/blob/main/examples/bypass_models_gateway.yaml)을 참고하세요.

## 사용 가능한 첫 번째 모델

현재 환경에서 사용할 수 있는 공급자 자격 증명이 무엇이든 같은 에이전트가 동작해야 할 때 `first_available`을 사용합니다. Docker Agent는 로드할 때 후보를 순서대로 확인하고, 필수 환경 변수가 구성된 첫 번째 후보로 선택자를 대체합니다.

```yaml
models:
  smart:
    first_available:
      - anthropic/claude-sonnet-4-6
      - openai/gpt-5
      - google/gemini-3.5-flash
      - dmr/ai/qwen3 # local fallback; no API key required

agents:
  root:
    model: smart
    instruction: You are a helpful assistant.
```

후보는 인라인 `provider/model` 참조이거나 같은 `models:` 섹션의 이름일 수 있습니다. `dmr`과 `ollama` 같은 로컬 공급자에는 자격 증명이 필요 없으므로 최종 폴백으로 유용합니다.

자격 증명이 구성된 후보가 하나도 없으면 Docker Agent는 누락된 환경 변수를 후보별로 묶어 보고합니다. 목록의 모든 공급자가 아니라 자격 증명 그룹 하나만 구성하면 됩니다.

`first_available` 모델은 선택자일 뿐입니다. 참고용 `description`을 제외하면 `provider`, `model`, `routing`, `token_key`, 예산, 샘플링 옵션 및 기타 모델 설정과 함께 사용할 수 없습니다. 이러한 설정은 대신 이름 있는 후보 모델에 지정하세요.

```yaml
models:
  claude:
    provider: anthropic
    model: claude-sonnet-4-6
    max_tokens: 64000

  gpt:
    provider: openai
    model: gpt-5
    thinking_budget: low

  smart:
    first_available:
      - claude
      - gpt
      - dmr/ai/qwen3
```

전체 예제는 [`examples/first_available.yaml`](https://github.com/docker/docker-agent/blob/main/examples/first_available.yaml)을 참고하세요.

## 사고 예산

`thinking_budget`(문자열 또는 정수)으로 모델이 응답하기 전에 얼마나 추론할지 제어합니다. 허용되는 값과 기본값은 공급자와 모델에 따라 다릅니다. 비교와 노력 수준 선택 방법은 [사고/추론 가이드](../../guides/thinking/index.md#quick-reference)를 참고하세요.

```yaml
models:
  claude:
    provider: anthropic
    model: claude-sonnet-4-5
    max_tokens: 32768
    thinking_budget: 16384
```

### OpenAI

문자열 노력 수준을 사용합니다. 지원되는 수준과 모델 제한 사항은 [OpenAI 사고 예산](../../providers/openai/index.md#thinking-budget)을 참고하세요.

### Anthropic

모델에 따라 정수 토큰 예산 또는 적응형 노력 설정을 사용합니다. 허용되는 값, `max_tokens` 제약, 모델 제한 사항은 [Anthropic 사고 예산](../../providers/anthropic/index.md#thinking-budget)을 참고하세요.

### Google Gemini 2.5

정수 토큰 예산을 사용합니다. 기본값, 한도, 동적 사고는 [Gemini 사고 예산](../../providers/google/index.md#thinking-budget)을 참고하세요.

### Google Gemini 3

문자열 노력 수준을 사용합니다. 지원되는 값과 예제는 [Gemini 사고 예산](../../providers/google/index.md#thinking-budget)을 참고하세요.

### 사고 비활성화하기

```yaml
thinking_budget: none # or 0
```

`none`과 `0`은 모두 Docker Agent의 로컬 사고 구성을 지웁니다(`thinking_budget`을 생략해도 효과가 같음). 이 값이 실제 "끄기" 스위치로 API에 전달되는지는 모델에 따라 다릅니다. 가이드의 [사고 비활성화하기](../../guides/thinking/index.md#disabling-thinking)를 참고하세요.

## 작업 예산

**Anthropic 전용입니다.**

`task_budget`은 모델이 여러 단계로 이루어진 에이전트 작업 전체에서 사용할 수 있는 토큰의 **총** 개수를 제한하며, 여기에는 사고, 도구 호출, 최종 출력이 모두 합산됩니다. Docker Agent는 모델 이름으로 이 필드를 제한하지 않습니다. 어떤 Claude 모델이 이 필드를 적용하거나 거부하는지, API에 어떻게 전달되는지는 [Anthropic 공급자 페이지](../../providers/anthropic/index.md#task-budget)에서 다룹니다.

### 정수 축약 표기

```yaml
models:
  opus:
    provider: anthropic
    model: claude-opus-4-7
    task_budget: 128000 # total tokens for the whole task
    thinking_budget: adaptive # works nicely together
```

### 객체 형식

위와 동등하며, 향후 추가될 예산 타입과도 호환됩니다.

```yaml
models:
  opus:
    provider: anthropic
    model: claude-opus-4-7
    task_budget:
      type: tokens # only "tokens" is supported today
      total: 128000
```

`task_budget: 0`으로 설정하거나 필드를 생략하면 이 기능이 비활성화되고, 모델은 공급자의 기본 동작으로 돌아갑니다.

상속 가능한 다른 모델 설정과 마찬가지로 `task_budget`은 [공급자 정의](../../providers/custom/index.md)에도 선언할 수 있으며, 해당 공급자를 참조하는 모든 모델이 이를 상속합니다.

전체 예제는 [`examples/task_budget.yaml`](https://github.com/docker/docker-agent/blob/main/examples/task_budget.yaml)을 참고하세요.

## 인터리브 사고

`provider_opts.interleaved_thinking`은 Claude 모델에서 도구 호출 사이의 추론을 제어합니다. 자동 활성화, 비활성화 구문, 베타 헤더 처리는 [Anthropic](../../providers/anthropic/index.md#interleaved-thinking) 또는 [Bedrock](../../providers/bedrock/index.md#interleaved-thinking-claude-on-bedrock)을 참고하세요.

## 사고 표시(Anthropic)

`provider_opts.thinking_display`는 응답에 반환되는 사고 내용을 제어합니다. 허용되는 값, 기본값, 재정의 예제, 시작 시 유효성 검사는 [Anthropic: 사고 표시](../../providers/anthropic/index.md#thinking-display)를 참고하세요.

## 추가 요청 본문

OpenAI 호환 공급자와 Docker Model Runner의 경우 `provider_opts.extra_body`는 **Chat Completions** 요청 본문에 임의의 최상위 필드를 추가합니다. Docker Agent가 직접 제공하지 않는 백엔드별 옵션에 사용하세요.

```yaml
models:
  local:
    provider: openai
    model: mlx-community/Qwen3.6-35B-A3B-8bit
    base_url: http://localhost:8080/v1
    provider_opts:
      extra_body:
        chat_template_kwargs:
          enable_thinking: false
```

서버가 지원하는 스위치를 선택하세요. 다른 백엔드는 대신 `extra_body: {reasoning_effort: none}` 또는 `extra_body: {thinking: {type: disabled}}`를 허용할 수 있습니다. Docker Agent는 이러한 옵션을 변환하거나 `thinking_budget: none`에서 추론하지 않습니다.

`extra_body`는 객체여야 하며, 다른 값을 사용하면 요청 오류가 발생합니다. 내용은 `extra_body` 래퍼 없이 최상위 수준에서 병합됩니다. 중첩된 객체는 깊은 병합이 아니라 대체됩니다. 명시적인 값은 샘플링 매개변수, 토큰 한도, 내부 사고 비활성화 설정을 포함하여 생성된 필드를 재정의합니다. 이러한 재정의는 제목 생성, 압축, OpenAI 클라이언트 재순위화가 구성된 모델의 Chat Completions 엔드포인트를 사용할 때도 적용됩니다. 스트리밍 호출은 `extra_body`와 관계없이 항상 `stream: true`를 강제합니다. 서버가 허용하는 필드만 설정하고, `messages` 같은 요청 구조는 재정의하지 마세요.

이 옵션은 Responses API, 임베딩, DMR의 모델 전체 `_configure` 엔드포인트에는 적용되지 않습니다. 다른 `provider_opts` 키는 명시적으로 지원되지 않는 한 클라이언트 측에만 머뭅니다.

전체 로컬 서버 구성은 [`examples/extra_body.yaml`](https://github.com/docker/docker-agent/blob/main/examples/extra_body.yaml)을 참고하세요.

## 사용자 지정 HTTP 헤더

OpenAI 호환 공급자(`openai`, `github-copilot`, `mistral`, `xai`, `nebius`, `nvidia`, `minimax`, `baseten`, `daoxe`, `ovhcloud`, `groq`, `fireworks-ai`, `deepseek`, `cerebras`, `togetherai`, `huggingface`, `moonshotai`, `vercel`, `cloudflare-workers-ai`, `cloudflare-ai-gateway`, `requesty`, `openrouter`, `atlascloud`, `ollama` 및 OpenAI API를 사용하는 모든 사용자 지정 공급자)의 경우, `provider_opts.http_headers`는 나가는 모든 요청에 임의의 HTTP 헤더를 추가합니다.

```yaml
models:
  my_model:
    provider: openai
    model: gpt-4o
    provider_opts:
      http_headers:
        X-Request-Source: docker-agent
        X-Tenant-Id: my-team
```

헤더 이름은 대소문자를 구분하지 않고 일치시킵니다. `github-copilot` 공급자는 `Copilot-Integration-Id: copilot-developer-cli`를 자동으로 설정합니다. 자세한 내용은 [GitHub Copilot 공급자 페이지](../../providers/github-copilot/index.md)를 참고하세요.

## 공급자별 예제

```yaml
models:
  # OpenAI
  gpt:
    provider: openai
    model: gpt-5

  # Anthropic
  claude:
    provider: anthropic
    model: claude-sonnet-4-5
    max_tokens: 64000

  # Google Gemini
  gemini:
    provider: google
    model: gemini-3.5-flash
    temperature: 0.5

  # AWS Bedrock
  bedrock:
    provider: amazon-bedrock
    model: global.anthropic.claude-sonnet-4-5-20250929-v1:0
    provider_opts:
      region: us-east-1

  # OpenRouter
  openrouter:
    provider: openrouter
    model: meta-llama/llama-3.3-70b-instruct

  # Docker Model Runner (local)
  local:
    provider: dmr
    model: ai/qwen3
    max_tokens: 8192
```

자세한 공급자 설정은 [모델 공급자](../../providers/overview/index.md) 섹션을 참고하세요.

## 사용자 지정 엔드포인트

사용자 지정 또는 셀프 호스팅 엔드포인트를 가리키려면 `base_url`을 사용합니다.

```yaml
models:
  # Azure OpenAI
  azure_gpt:
    provider: openai
    model: gpt-4o
    base_url: https://my-resource.openai.azure.com/openai/deployments/gpt-4o
    token_key: AZURE_OPENAI_API_KEY

  # Self-hosted vLLM
  local_llama:
    provider: openai # vLLM is OpenAI-compatible
    model: meta-llama/Llama-3.2-3B-Instruct
    base_url: http://localhost:8000/v1

  # Proxy or gateway
  proxied:
    provider: openai
    model: gpt-4o
    base_url: https://proxy.internal.company.com/openai/v1
    token_key: INTERNAL_API_KEY
```

`model` 및 `base_url` 필드는 `${env.VAR}`(또는 `${VAR}`) 참조를 허용하며, 모델을 로드할 때 환경의 값으로 치환됩니다. 따라서 Docker Compose / DMR 설정처럼 환경에서 모델 ID나 엔드포인트를 제공하는 경우 이를 구성에 넣지 않아도 됩니다.

```yaml
models:
  nemotron3:
    provider: dmr
    model: "${env.NEMOTRON3_MODEL}"
    base_url: "${env.DMR_BASE_URL}"
```

전체 필드 목록과 지원되는 구문은 [구성 필드의 변수 확장](../overview/index.md#variable-expansion-in-config-fields)을 참고하세요.

사용자 지정 엔드포인트의 더 많은 예제는 [로컬 모델](../../providers/local/index.md)을 참고하세요.

## 공급자 정의에서 상속하기

모델은 이름 있는 공급자를 참조하여 공유 기본값을 상속할 수 있습니다. 모델 수준 설정이 우선합니다. 전체 예제와 `compaction_model`의 특별한 우선순위 규칙은 [기본값 상속](../../providers/custom/index.md#default-inheritance)을, 상속 가능한 필드는 [공급자 속성](../../providers/custom/index.md#provider-properties)을 참고하세요.
