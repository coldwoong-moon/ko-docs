<!-- 원문: https://docs.docker.com/ai/docker-agent/providers/custom/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 제공자 정의

_OpenAI, Anthropic, Google, Bedrock 등 모든 제공자 유형에 대해 공유 기본값을 갖춘 재사용 가능한 제공자 구성을 정의합니다._

## 개요

에이전트 YAML의 `providers` 섹션에서는 모델이 참조할 수 있는 이름 있는 제공자 구성을 정의할 수 있습니다. 다음과 같은 경우에 유용합니다.

- **공유 기본값 묶기**: temperature, max_tokens, thinking_budget을 한 번 설정하고 여러 모델에서 공유합니다.
- **사용자 지정 엔드포인트**: 자체 호스팅 모델, API 프록시, 게이트웨이에 연결합니다.
- **자격 증명 중앙화**: 제공자를 사용하는 모든 모델의 token_key를 한 번만 정의합니다.
- **모든 제공자 유형**: OpenAI, Anthropic, Google, Bedrock 및 모든 OpenAI 호환 API에서 작동합니다.

!!! note "Note"

    **모든 제공자와 작동**

    `providers` 섹션은 `openai`, `anthropic`, `google`, `amazon-bedrock`, `dmr` 및 모든 내장 별칭 등 모든 제공자 유형을 지원합니다. `provider` 필드를 설정하지 않으면 하위 호환성을 위해 `openai`가 기본값이 됩니다.

## 구성

### OpenAI 호환 엔드포인트

```yaml
providers:
  my_gateway:
    base_url: https://api.example.com/v1
    token_key: MY_API_KEY

models:
  my_model:
    provider: my_gateway
    model: gpt-5.6-sol

agents:
  root:
    model: my_model
    instruction: You are a helpful assistant.
```

### 공유 기본값을 사용하는 Anthropic

이름 있는 Anthropic 제공자를 사용하면 모델 수준의 재정의를 허용하면서 여러 모델에서 설정을 공유할 수 있습니다. 예시와 우선순위 규칙은 [기본값 상속](#default-inheritance)을 참고하세요.

사용자 지정 Anthropic `base_url`은 Messages 클라이언트를 재사용하지만 다른 호스트를 선택합니다. Claude API의 기능, 베타, 가격, 서명 이식성에 대한 보장은 상속하지 않습니다. 중간 매개자가 접두부를 다시 쓰면 서명된 기록이 무효화될 수 있습니다. `azure` 별칭은 네이티브 Azure AI Foundry Claude가 아니라 OpenAI 호환 클라이언트를 사용합니다. 이러한 사용자 지정 구성은 이 가이드에서 실제로 테스트하지 않았습니다. [Claude 액세스 경로](../anthropic/index.md#claude-access-paths)를 참고하세요.

### 공유 temperature를 사용하는 Google

```yaml
providers:
  my_google:
    provider: google
    temperature: 0.3

models:
  gemini:
    provider: my_google
    model: gemini-3.8-flash
    # Inherits temperature: 0.3

agents:
  root:
    model: gemini
    instruction: You are a helpful assistant.
```

## 제공자 속성

| 속성              | 유형       | 설명                                                                           | 기본값                  |
| --------------------- | ---------- | ------------------------------------------------------------------------------------- | ------------------------ |
| `provider`            | string     | 기반 제공자 유형: `openai`, `anthropic`, `google`, `amazon-bedrock`, `dmr` 등. | `openai`                 |
| `api_type`            | string     | API 스키마: `openai_chatcompletions` 또는 `openai_responses`. OpenAI 호환 제공자에만 해당합니다. 생략하면 모델 이름을 기준으로 API 유형이 자동 선택됩니다. 최신 모델(gpt-4.1, o 시리즈, gpt-5, Codex)의 기본값은 `openai_responses`이고, 나머지는 모두 `openai_chatcompletions`입니다. | `auto (model-dependent)` |
| `base_url`            | string     | API 엔드포인트의 기본 URL. OpenAI 호환 제공자에는 필수이고 네이티브 제공자에는 선택 사항입니다. | —                        |
| `token_key`           | string     | API 토큰이 들어 있는 환경 변수 이름.                                   | —                        |
| `unload_api`          | string     | 제공자의 모델 언로드 엔드포인트에 대한 선택적 경로(또는 절대 URL). [`unload`](../../configuration/hooks/index.md#available-built-ins) 내장 훅이 에이전트 전환 사이에 모델 리소스를 해제하는 데 사용합니다. 상대 경로는 `base_url`의 스킴 + 호스트를 기준으로 해석되고, 절대 URL은 그대로 사용됩니다. 현재 이 엔드포인트를 호출하는 제공자는 Docker Model Runner뿐입니다. 클라우드 제공자는 기반 인터페이스를 구현하지 않으며 훅은 이를 조용히 건너뜁니다. | —                        |
| `temperature`         | float      | 기본 샘플링 temperature(0.0~2.0).                                               | —                        |
| `max_tokens`          | int        | 기본 최대 응답 토큰 수.                                                      | —                        |
| `top_p`               | float      | 기본 nucleus 샘플링 임곗값(0.0~1.0).                                         | —                        |
| `frequency_penalty`   | float      | 기본 빈도 페널티(-2.0~2.0).                                                 | —                        |
| `presence_penalty`    | float      | 기본 존재 페널티(-2.0~2.0).                                                  | —                        |
| `parallel_tool_calls` | boolean    | 병렬 도구 호출을 기본적으로 활성화할지 여부. 생략하면 제공자/API 기본값이 사용됩니다.         | —                        |
| `track_usage`         | boolean    | 토큰 사용량을 기본적으로 추적할지 여부.                                              | —                        |
| `thinking_budget`     | string/int | 기본 추론 강도/예산.                                                      | —                        |
| `task_budget`         | int/object | 에이전트 작업의 기본 총 토큰 예산. 구문은 [작업 예산](../../configuration/models/index.md#task-budget)을, 모델 지원 여부는 [Anthropic](../anthropic/index.md#task-budget)을 참고하세요. | —                        |
| `compaction_model`    | string     | 모델이 이 제공자를 사용하는 에이전트에서 세션 압축(요약 생성)에 사용하는 기본 모델. 이름 있는 모델 또는 인라인 `provider/model` 문자열. 에이전트 수준과 모델 수준의 `compaction_model`이 우선합니다. | —                        |
| `provider_opts`       | object     | 클라이언트에 그대로 전달되는 제공자별 옵션.                               | —                        |

## 기본값 상속

제공자를 참조하는 모델은 해당 제공자의 모든 기본값을 상속합니다. 모델 수준의 설정이 항상 우선합니다.

```yaml
providers:
  my_anthropic:
    provider: anthropic
    token_key: MY_ANTHROPIC_KEY
    max_tokens: 16384
    temperature: 0.7
    thinking_budget: high

models:
  # Inherits everything from provider
  claude_default:
    provider: my_anthropic
    model: claude-sonnet-5

  # Overrides temperature and thinking_budget, inherits the rest
  claude_custom:
    provider: my_anthropic
    model: claude-sonnet-5
    temperature: 0.2
    thinking_budget: low
```

`compaction_model`은 조금 다르게 작동합니다. 모델에 병합되지 않고 에이전트별로 결정되며, 에이전트 수준의 `compaction_model`이 모델 수준보다 우선하고, 모델 수준은 제공자 수준 기본값보다 우선합니다.

## 축약 구문

제공자를 정의한 후에는 축약형 `provider_name/model` 구문을 사용할 수 있습니다.

```yaml
agents:
  root:
    model: my_gateway/gpt-5.6-terra  # uses the provider's defaults
  researcher:
    model: my_anthropic/claude-sonnet-5  # uses anthropic provider defaults
```

## API 유형

OpenAI 호환 제공자(`provider`가 `openai`이거나 설정되지 않은 경우)에만 적용됩니다.

- **`openai_chatcompletions`**: 표준 OpenAI Chat Completions API. 대부분의 OpenAI 호환 엔드포인트에서 작동합니다.
- **`openai_responses`**: OpenAI Responses API. Responses API 형식이 필요한 최신 모델에 사용합니다.

> `api_type`을 설정하지 않으면 Docker Agent가 모델 이름을 기준으로 API 유형을 자동 선택합니다. 감지된 기본값을 재정의할 때만 `api_type`을 명시적으로 설정하면 됩니다.

## 예제

### vLLM / Ollama

```yaml
providers:
  local_llm:
    base_url: http://localhost:8000/v1

agents:
  root:
    model: local_llm/llama-3.1-8b
```

!!! note "Note"

    **OpenAI 호환 제공자의 추론 토큰**

    추론을 `delta.reasoning`으로 스트리밍하는 모델(예: OVHcloud AI Endpoints, OpenRouter 또는 자체 호스팅 vLLM / SGLang 배포를 통해 제공되는 Qwen3)은 완전히 지원됩니다. Docker Agent는 스트림에서 `delta.reasoning_content`와 `delta.reasoning` 필드를 모두 읽으므로, 서버가 어느 필드를 사용하든 thinking 블록이 캡처되어 TUI에 표시됩니다.

### API 라우터(Requesty, LiteLLM)

```yaml
providers:
  router:
    base_url: https://router.requesty.ai/v1
    token_key: REQUESTY_API_KEY

agents:
  root:
    model: router/anthropic/claude-sonnet-5
```

### Azure OpenAI

```yaml
models:
  azure_model:
    provider: azure
    model: gpt-5.6-sol
    base_url: https://your-llm.openai.azure.com
    provider_opts:
      api_version: 2024-12-01-preview
```

### Anthropic 팀 설정

여러 에이전트가 같은 이름 있는 제공자를 기반으로 서로 다른 모델을 사용할 수 있습니다. [기본값 상속](#default-inheritance) 예시에서 시작하면 다음과 같습니다.

```yaml
agents:
  root:
    model: claude_default
    instruction: You coordinate the development team.
    sub_agents: [code_reviewer]
  code_reviewer:
    model: claude_custom
    instruction: You review code.
```

각 모델은 제공자 기본값을 독립적으로 상속하며, 한 모델의 재정의는 다른 모델에 영향을 주지 않습니다.

### 공유 기본값을 사용하는 다중 제공자

```yaml
providers:
  fast_openai:
    base_url: https://api.openai.com/v1
    token_key: OPENAI_API_KEY
    temperature: 0.3
    max_tokens: 8192

  smart_anthropic:
    provider: anthropic
    token_key: ANTHROPIC_API_KEY
    max_tokens: 64000
    thinking_budget: high

agents:
  root:
    model: smart_anthropic/claude-sonnet-5
    sub_agents: [helper]
  helper:
    model: fast_openai/gpt-4.1-mini
```

## 전역 제공자(사용자 구성)

에이전트 파일에 정의된 제공자는 해당 파일에만 적용됩니다. 사용자 지정 제공자를 모든 명령(`docker agent run`, `new`, `models`, ...)에서 사용하려면 사용자 구성(`~/.config/cagent/config.yaml`)의 같은 `providers` 키 아래에 한 번 정의하세요.

```yaml
# ~/.config/cagent/config.yaml
providers:
  myprovider:
    base_url: https://llm.corp.example.com/v1
    api_type: openai_chatcompletions
    token_key: MYPROVIDER_API_KEY
```

제공자를 등록하는 가장 쉬운 방법은 대화형 마법사를 사용하는 것입니다.

```bash
docker agent setup
# pick "3. Custom OpenAI-compatible endpoint", then enter the base URL,
# API format, and the environment variable holding the API key
```

등록하면 어디서나 해당 제공자를 사용할 수 있습니다.

```bash
docker agent models --provider myprovider   # list the endpoint's models
docker agent new --model myprovider/mymodel # build agents with it
docker agent run --model myprovider/mymodel # chat with it
```

전역 제공자는 불러오는 모든 에이전트 구성에 병합되며, 에이전트 파일이 같은 이름의 제공자를 정의하면 에이전트 파일이 우선합니다. 자동 모델 선택(`model: auto`)은 사용자 지정 제공자를 선택하지 않으므로, `--model <name>/<model>`이나 `default_model`로 해당 모델을 명시적으로 참조하세요.

## 작동 방식

제공자를 참조하면 다음과 같이 처리됩니다.

1. 제공자의 `provider` 필드에 따라 사용할 API 클라이언트가 결정됩니다(기본값은 `openai`).
2. 제공자의 `base_url`과 `token_key`가 모델에 적용됩니다(모델에 이미 설정되어 있지 않은 경우).
3. 모든 모델 수준 기본값(temperature, max_tokens, thinking_budget 등)이 상속됩니다(모델 설정이 우선).
4. OpenAI 호환 제공자의 경우 `api_type`이 `provider_opts.api_type`에 저장됩니다.
5. 모델이 적절한 API 클라이언트와 함께 사용됩니다.

`base_url`이 있는 제공자를 참조하는 모든 모델에는 `bypass_models_gateway: true`가 암묵적으로 적용됩니다. 사용자가 선택한 엔드포인트는 구성된 모델 게이트웨이를 통해 라우팅되지 않으며, 이러한 모델은 제공자 자체의 자격 증명(`token_key`)으로 인증합니다. [게이트웨이 우회](../../configuration/models/index.md#gateway-bypass)를 참고하세요.
