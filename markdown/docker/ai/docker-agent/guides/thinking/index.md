<!-- 원문: https://docs.docker.com/ai/docker-agent/guides/thinking/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Thinking / 추론

_모델이 응답하기 전에 얼마나 추론할지 제어합니다. OpenAI, Anthropic, Google Gemini, AWS Bedrock, Docker Model Runner에서 작동합니다._

## Thinking이란?

여러 최신 모델은 눈에 보이는 출력을 생성하기 전에 진행되는 확장 추론 단계를 지원합니다. 이 단계에서 모델은 계획을 세우고, 선택지를 평가하고, 문제를 풀어 나갑니다. 이 과정은 내부적으로 이루어지며 기본적으로 응답에 표시되지 않습니다. 이렇게 하면 토큰 사용량과 지연 시간이 늘어나는 대신 코딩, 수학, 여러 단계의 계획 같은 복잡한 작업의 정확도가 일반적으로 향상됩니다.

Docker Agent는 이름 있는 모든 모델에서 단일 `thinking_budget` 필드로 이를 제공합니다. 값의 형식은 제공자마다 조금 다르지만 의미는 같습니다. 강도가 높을수록 더 철저하게 추론합니다.

!!! note "Note"

    **think 도구와 thinking 예산 비교**

    [think 도구](../../tools/think/index.md)는 네이티브 추론이 없는 모델을 위한 스크래치패드입니다. 모델이 `thinking_budget`을 지원하면 think 도구가 필요하지 않습니다.

## 빠른 참조

| 제공자            | 형식     | 값                                                                                  | 기본값            |
| ------------------- | ---------- | --------------------------------------------------------------------------------------- | ------------------ |
| OpenAI              | string     | `none`, `minimal`, `low`, `medium`, `high`, `xhigh`, `max`. `xhigh`는 gpt-5.2+, `max`는 gpt-5.6+. API 수준의 `none`은 5.6 이후의 GPT-5.x와 GPT-6 Sol/Luna에서 지원, `minimal`은 gpt-5.6+에서 제거됨 | `medium`(API 기본값) |
| Anthropic           | int 또는 str | 1024~32768 토큰 또는 `minimal`~`max`, `adaptive`, `adaptive/<effort>`, `none`          | 꺼짐                |
| Gemini 2.5          | int        | `0`(꺼짐), `-1`(동적) 또는 토큰 수(최대 24576 / 32768)                           | `-1`(동적)     |
| Gemini 3            | string     | `minimal`, `low`, `medium`, `high`                                                      | API 기본값(모델에 따라 다름) |
| AWS Bedrock         | int 또는 str | 1024~32768 토큰(`minimal`~`max`는 토큰으로 매핑됨). Opus 4.6+에서는 `adaptive`, `adaptive/<effort>`(이전 Claude 모델에서는 거부됨) | 꺼짐                |
| Docker Model Runner | int 또는 str | 토큰 수, `minimal`~`max`(토큰으로 매핑됨), `adaptive`(무제한), `none`         | 엔진 기본값     |

문자열 값은 대소문자를 구분하지 않습니다. 허용되는 전체 문자열은 `none`, `minimal`, `low`, `medium`, `high`, `xhigh`, `max`, `adaptive`, `adaptive/<effort>`이지만, 각 제공자는 위에 나열된 일부만 적용합니다. 지원되지 않는 값은 요청 시점에 실패하거나(OpenAI) 아래의 제공자별 설명에 따라 매핑되거나 무시됩니다.

> `thinking_budget`은 위에 나열된 제공자에서만 적용됩니다. 다른 OpenAI 호환 제공자(xAI, Mistral, Ollama 등)는 현재 이를 무시합니다. [xAI 및 Mistral](#xai-grok-and-mistral)을 참고하세요.

## OpenAI

OpenAI 추론 모델(o 시리즈, gpt-5, gpt-5-mini, gpt-5.6 제품군, gpt-6 제품군)은 `reasoning_effort` API 매개변수에 매핑되는 문자열 강도 수준을 사용합니다. `xhigh` 수준에는 gpt-5.2+가, `max`에는 gpt-5.6+가 필요합니다. API 수준의 `none`은 5.6 이후의 GPT-5.x와 GPT-6 Sol/Luna에서 지원되지만 Astra에서는 지원되지 않습니다. `minimal`은 gpt-5.6+에서 제거되었습니다.

```yaml
models:
  gpt-thinker:
    provider: openai
    model: gpt-5.6
    thinking_budget: high   # none | minimal | low | medium | high | xhigh | max
```

**강도 수준:**

| 수준     | 설명                                              |
| --------- | -------------------------------------------------------- |
| `none`    | 추론하지 않음. 5.6 이후의 GPT-5.x와 GPT-6 Sol/Luna에서는 그대로 전송됩니다(실제 API 값). Astra와 이전 모델에서는 로컬 `thinking_budget`만 비활성화합니다(API 자체 기본값은 계속 적용됨). |
| `minimal` | 가장 빠름. 가장 가벼운 추론. gpt-5.6+에서는 허용되지 않음(API에서 제거됨). |
| `low`     | 단순한 작업을 위한 빠른 추론.               |
| `medium`  | 균형 잡힌 기본값.                                        |
| `high`    | 더 철저함. 복잡한 작업에 권장.            |
| `xhigh`   | 최대에 가까운 강도. 느리지만 가장 정확함. gpt-5.2+ 필요. |
| `max`     | 최대 강도. gpt-5.6+ 필요.                       |

토큰 수, `adaptive`, `adaptive/<effort>`는 요청 시점에 구성 오류로 거부됩니다. `xhigh`는 gpt-5.2 및 이후 마이너 버전(예: gpt-5.2, gpt-5.4-mini)에서만 지원됩니다. `max`는 gpt-5.6 이상에서 지원됩니다. API 수준의 `none`은 5.6 이후의 GPT-5.x와 GPT-6 Sol/Luna에서 지원되지만 Astra에서는 지원되지 않습니다. `minimal`은 gpt-5.6+에서 허용되지 않습니다. 이전 모델(o1, o3-mini)은 `low`/`medium`/`high`만 허용하며, 지원되지 않는 수준을 보내면 API 오류가 반환됩니다.

!!! warning "Warning"

    **토큰과 max_tokens**

    이전 OpenAI 추론 모델은 항상 내부적으로 추론합니다. `thinking_budget: none`을 설정해도 `max_tokens`에 포함되는 숨겨진 추론 토큰이 있습니다. 5.6 이후의 GPT-5.x와 GPT-6 Sol/Luna에서 `none`은 추론을 실제로 비활성화하는 진짜 API 값입니다. Docker Agent는 숨겨진 추론 때문에 표시되는 텍스트 출력이 부족해지지 않도록 내부의 낮은 강도 호출(예: 제목 생성)에서 출력 토큰 하한을 자동으로 높입니다.

## Anthropic

Anthropic Claude는 **토큰 예산**(이전 모델)과 **적응형 / 강도 기반** thinking(최신 모델)이라는 두 가지 thinking 모드를 지원합니다.

### 토큰 예산(Claude 4 이하)

thinking 토큰 수를 명시적으로 설정합니다(1024~32768). 이 값은 `max_tokens`보다 작아야 합니다.

```yaml
models:
  claude-thinker:
    provider: anthropic
    model: claude-sonnet-4-5
    thinking_budget: 16384   # tokens reserved for internal reasoning
```

thinking 예산을 설정하고 `max_tokens`를 기본값으로 두면 Docker Agent가 `max_tokens`를 자동으로 조정합니다. `max_tokens`를 명시적으로 설정하는 경우에는 `thinking_budget`보다 커야 합니다.

### 적응형 thinking(Opus 4.6+ 및 Sonnet 4.6)

최신 Claude 모델은 얼마나 생각할지 모델이 결정하는 적응형 thinking을 지원합니다. **Claude Opus 4.6, 4.7, 4.8 및 Sonnet 4.6은 적응형 thinking만 지원**하며 토큰 기반 예산을 거부합니다. `adaptive`, `adaptive/<effort>` 또는 단독 강도 수준을 사용하세요. Anthropic에서 `high` 같은 단독 강도 수준은 해당 강도의 적응형 thinking을 나타내는 축약형입니다.

```yaml
models:
  claude-adaptive:
    provider: anthropic
    model: claude-opus-4-6
    thinking_budget: adaptive          # model decides effort (defaults to high)

  claude-adaptive-low:
    provider: anthropic
    model: claude-opus-4-6
    thinking_budget: low               # same as adaptive/low

  claude-adaptive-max:
    provider: anthropic
    model: claude-opus-4-6
    thinking_budget: adaptive/max      # adaptive/low | adaptive/medium | adaptive/high | adaptive/xhigh | adaptive/max
```

**적응형 강도 수준 및 모델별 지원:**

| 수준     | Opus 4.5 | Sonnet 4.5 / Haiku | Sonnet 4.6 | Opus 4.6 | Opus 4.7 / 4.8 | Fable 5 | Mythos 5 | Mythos 프리뷰 |
| --------- | :------: | :----------------: | :--------: | :------: | :------------: | :-----: | :------: | :------------: |
| `low`     | ✓        | ✓                  | ✓          | ✓        | ✓              | ✓       | ✓        | ✓              |
| `medium`  | ✓        | ✓                  | ✓          | ✓        | ✓              | ✓       | ✓        | ✓              |
| `high`    | ✓        | ✓                  | ✓          | ✓        | ✓              | ✓       | ✓        | ✓              |
| `xhigh`   | —        | —                  | —          | —        | ✓              | ✓       | ✓        | —              |
| `max`     | —        | —                  | ✓          | ✓        | ✓              | ✓       | ✓        | ✓              |

`minimal`은 `low`로 처리됩니다(단독 형식만 해당). 강도 수준 없이 `adaptive`를 사용하면 `high`가 기본값입니다.

!!! warning "Warning"

    **강도 문자열에는 적응형 지원 모델이 필요함**

    Anthropic에서 모든 문자열 강도 값은 적응형 thinking(`output_config.effort`)으로 전송되며, 최신 Claude 모델(Opus 4.6+, Sonnet 4.6)만 이를 허용합니다. Sonnet 4.5 같은 이전 모델에서는 대신 정수 토큰 예산을 사용하세요. 반대로 적응형 thinking*만* 지원하는 모델(Opus 4.6, 4.7, 4.8, Sonnet 4.6)에서는 토큰 예산이 자동으로 `adaptive`로 강제 변환됩니다(경고가 로그에 기록됨).

### thinking 비활성화하기(Claude)

```yaml
thinking_budget: none   # or 0
```

### 인터리브 thinking

인터리브 thinking(interleaved thinking)을 사용하면 모델이 도구 호출 사이에 추론할 수 있어 복잡한 에이전트 작업에 유용합니다. Docker Agent는 Claude 모델에 thinking 예산이 구성되어 있으면 이를 자동으로 활성화하므로, 끌 때만 명시적으로 설정하면 됩니다.

```yaml
models:
  claude-interleaved:
    provider: anthropic
    model: claude-sonnet-4-5
    thinking_budget: 16384
    # interleaved_thinking is auto-enabled; disable it explicitly if needed:
    provider_opts:
      interleaved_thinking: false
```

!!! note "Note"

    **temperature와 top_p**

    확장 thinking이 활성화되면 Anthropic은 `temperature=1.0`을 요구합니다. Docker Agent는 구성된 `temperature`나 `top_p` 설정을 자동으로 억제하며, thinking이 활성화되어 있는 동안 이 설정은 조용히 무시됩니다.

### Thinking 표시

최신 Claude 모델(Opus 4.7+, Fable 5)은 기본적으로 API 수준에서 thinking 콘텐츠를 숨깁니다. 추론을 계속 볼 수 있도록 Docker Agent는 명시적인 `thinking_display` 없이 적응형/강도 기반 thinking을 사용할 때 `summarized` thinking을 요청합니다. 재정의하려면 `provider_opts`의 `thinking_display`를 사용하세요.

```yaml
models:
  opus-47:
    provider: anthropic
    model: claude-opus-4-7
    thinking_budget: adaptive
    provider_opts:
      thinking_display: omitted   # summarized | omitted (display: pre-4.6 models only)
```

값 참조와 모델 제한 사항은 [Anthropic: Thinking 표시](../../providers/anthropic/index.md#thinking-display)를 참고하세요. `thinking_display`와 관계없이 전체 thinking 토큰에 대해 요금이 청구됩니다.

### 작업 예산(Anthropic)

`task_budget`은 여러 단계로 이루어진 에이전트 작업 전체의 총 토큰(thinking + 도구 호출 + 출력 합계)을 제한합니다.

```yaml
models:
  opus-bounded:
    provider: anthropic
    model: claude-opus-4-7
    thinking_budget: adaptive
    task_budget: 128000   # total token ceiling for the whole task
```

자세한 내용은 [Anthropic 제공자 페이지](../../providers/anthropic/index.md#task-budget)를 참고하세요.

## Google Gemini

Gemini 2.5와 Gemini 3은 서로 다른 형식을 사용합니다.

### Gemini 2.5(토큰 예산)

```yaml
models:
  gemini-off:
    provider: google
    model: gemini-2.5-flash
    thinking_budget: 0      # disable thinking

  gemini-dynamic:
    provider: google
    model: gemini-2.5-flash
    thinking_budget: -1     # let the model decide (default)

  gemini-fixed:
    provider: google
    model: gemini-2.5-flash
    thinking_budget: 8192   # fixed token budget (max 24576 for Flash, 32768 for Pro)
```

### Gemini 3(수준 기반)

```yaml
models:
  gemini3-flash:
    provider: google
    model: gemini-3-flash
    thinking_budget: medium   # minimal | low | medium | high

  gemini3-pro:
    provider: google
    model: gemini-3-pro
    thinking_budget: high     # low | high (Pro supports fewer levels)
```

## AWS Bedrock(Claude)

Bedrock Claude는 Anthropic처럼 토큰 예산을 사용합니다. 문자열 강도 수준(`minimal`~`max`)은 자동으로 매핑됩니다.

| Effort 수준  | 토큰 예산    |
| ------------ | ------------ |
| `minimal`    | 1,024        |
| `low`        | 2,048        |
| `medium`     | 8,192        |
| `high`       | 16,384       |
| `xhigh`/`max`| 32,768       |

```yaml
models:
  bedrock-claude-thinker:
    provider: amazon-bedrock
    model: global.anthropic.claude-sonnet-4-5-20250929-v1:0
    thinking_budget: 8192   # or use an effort level: medium
    provider_opts:
      region: us-east-1

  bedrock-claude-interleaved:
    provider: amazon-bedrock
    model: global.anthropic.claude-sonnet-4-5-20250929-v1:0
    thinking_budget: high
    provider_opts:
      region: us-east-1
      # interleaved_thinking is auto-enabled when thinking_budget is set
```

**Bedrock의 Claude Opus 4.6+에는 적응형 thinking이 필요합니다.** 이 모델들은 `thinking.type=enabled`(토큰 예산)를 거부합니다. `adaptive` 또는 `adaptive/<effort>`로 구성하세요. Docker Agent는 이 모델들에서 토큰 예산과 강도 수준을 자동으로 강제 변환하고 경고를 표시합니다.

```yaml
models:
  bedrock-opus-adaptive:
    provider: amazon-bedrock
    model: global.anthropic.claude-opus-4-8
    thinking_budget: adaptive/high
    provider_opts:
      region: us-east-1
```

!!! warning "Warning"

    **Bedrock thinking 요구 사항**

    Bedrock Claude에서는 토큰 기반 `thinking_budget` 값이 1024 이상이고 `max_tokens`보다 작아야 합니다. 두 조건 중 하나라도 위반하면 Docker Agent는 경고를 로그에 기록하고 예산을 무시합니다. 인터리브 thinking에는 `interleaved-thinking-2025-05-14` 베타 헤더가 필요하며 Docker Agent가 이를 자동으로 추가합니다. Bedrock에서 호스팅되는 Claude 모델에 토큰 thinking 예산을 설정하면 인터리브 thinking이 자동으로 활성화됩니다(적응형 thinking은 자체적으로 인터리브됨).

## Docker Model Runner(로컬 모델)

로컬 모델에서는 `thinking_budget`이 추론 엔진으로 전달됩니다. 토큰 수와 강도 문자열이 모두 작동합니다. 강도 문자열은 Bedrock과 같은 토큰 척도에 매핑되며(`minimal`=1024 … `xhigh`/`max`=32768), `adaptive`는 무제한을 의미합니다.

```yaml
models:
  local:
    provider: dmr
    model: ai/qwen3
    thinking_budget: medium   # llama.cpp: reasoning-budget=8192; vLLM: thinking_token_budget=8192
```

- **llama.cpp**: 모델 구성 시점에 `reasoning-budget`으로 전송됩니다.
- **vLLM**: 각 요청에서 `thinking_token_budget`으로 전송됩니다.
- **MLX / SGLang**: 추론 예산 설정이 없으며, 값은 조용히 무시됩니다.

자세한 내용은 [Docker Model Runner 제공자 페이지](../../providers/dmr/index.md)를 참고하세요.

## xAI(Grok) 및 Mistral

xAI와 Mistral은 Docker Agent의 OpenAI 호환 클라이언트를 통해 실행되지만, `reasoning_effort` 매개변수는 OpenAI 추론 모델 이름(o 시리즈, gpt-5)에만 전송됩니다. **현재 Grok 또는 Mistral 모델에 `thinking_budget`을 설정해도 아무 효과가 없습니다.** 이 값은 구성 유효성 검사에서는 허용되지만 API로 전송되지 않습니다.

Grok 및 Mistral 추론 모델(예: `grok-3-mini`, `magistral`)은 추론을 스스로 관리합니다. 추론 모델이 아닌 경우에는 대신 [think 도구](../../tools/think/index.md)를 고려하세요.

## Thinking 비활성화하기

<a id="disabling-thinking-1"></a>

`none` 또는 `0`을 사용하여 Docker Agent의 thinking 구성을 지웁니다. 이렇게 했을 때 모델의 추론이 비활성화되는지는 백엔드에 따라 다릅니다.

```yaml
models:
  fast-model:
    provider: openai
    model: gpt-5-mini
    thinking_budget: none

  gemini-no-think:
    provider: google
    model: gemini-2.5-flash
    thinking_budget: 0
```

`none`과 `0`은 Docker Agent의 thinking 구성을 지우므로 thinking 매개변수가 전송되지 않습니다. 그러면 항상 추론하는 모델(OpenAI o 시리즈, gpt-5부터 gpt-5.5까지, GPT-6 Astra, Gemini 3)은 API의 기본 동작으로 돌아가 여전히 내부적으로 추론합니다. 5.6 이후의 GPT-5.x와 GPT-6 Sol/Luna는 추론을 실제로 비활성화하는 진짜 API 값으로 `none`을 전송합니다.

로컬 모델과 다른 OpenAI 호환 백엔드는 `thinking_budget`을 지워도 기본적으로 추론할 수 있습니다. [`provider_opts.extra_body`](../../configuration/models/index.md#extra-request-body)를 사용하여 Chat Completions 요청에 `chat_template_kwargs: {enable_thinking: false}` 같은 백엔드의 명시적인 끄기 스위치를 전송하세요. Docker Model Runner의 엔진과 모델 템플릿이 해당 필드를 지원하면 Docker Model Runner에서도 작동합니다.

## 강도 수준 선택하기

| 작업 복잡도                  | 권장 수준       |
| -------------------------------- | ----------------------- |
| 단순한 사실 질의응답               | `none` / `minimal`      |
| 범용 채팅             | `low` / `medium`        |
| 코딩, 디버깅, 분석      | `medium` / `high`       |
| 복잡한 추론, 계획      | `high` / `xhigh`        |
| 연구, 어려운 수학/논리   | `xhigh` / `max`         |
| 긴 에이전트 작업(Anthropic)   | `adaptive`              |

## 런타임에 thinking 수준 변경하기

TUI에서 실행하는 동안 **Shift+Tab**을 누르면 YAML 구성을 편집하지 않고 현재 모델의 thinking 강도 수준을 순환할 수 있고, `/effort <level>`을 입력하면 특정 수준으로 바로 이동합니다(예: `/effort high`). 인수 없이 `/effort`를 실행하면 현재 모델이 지원하는 수준을 나열하는 선택기가 열립니다.

- 수준은 모델이 지원하는 범위(모델별로 다름)를 단계적으로 이동하며 끝에서 처음으로 돌아갑니다. 예를 들어 OpenAI gpt-5/o 시리즈에서는 `none → minimal → low → medium → high → none`, gpt-5.2+에서는 `none → minimal → low → medium → high → xhigh → none`, gpt-5.6+에서는 `none → low → medium → high → xhigh → max → none`(`minimal` 없음), Anthropic Opus 4.6 및 Sonnet 4.6에서는 `none → low → medium → high → max → none`, Anthropic Opus 4.7+, Fable 5, Mythos 5에서는 `none → low → medium → high → xhigh → max → none`입니다. 토큰 예산만 허용하는 이전 Anthropic 모델(예: Sonnet 4.5)에서는 강도 문자열 순환이 효과가 없으므로, 대신 YAML 구성에서 정수 `thinking_budget`을 사용하세요.
- 현재 수준은 사이드바의 모델 이름 옆에 표시됩니다(예: `openai/gpt-5 • high`).
- 이는 세션 재정의로 적용되며 구성 파일에 저장되지 **않습니다**. 다음 세션은 YAML에 정의된 수준에서 시작합니다.
- 추론을 지원하지 않는 모델과 원격 런타임에서는 Shift+Tab이 아무 동작도 하지 않으며 안내 메시지가 표시됩니다.
- `/effort`는 현재 모델이 지원하는 수준만 허용하며, 지원되지 않는 수준을 요청하면 모델이 지원하는 목록이 표시됩니다. Shift+Tab과 마찬가지로 추론 모델이 아닌 경우와 원격 런타임에서는 사용할 수 없습니다.
- `/effort`와 공백 하나를 입력한 뒤 <kbd>Tab</kbd>을 누르면 현재 모델이 지원하는 범위에서 수준을 자동 완성합니다. 선택기에 표시되는 것과 같은 수준을 나열하며, 선택기와 마찬가지로 추론 모델이 아닌 경우와 원격 런타임에서는 후보를 제공하지 않습니다.

## 여러 모델에서 thinking 구성 공유하기

기본 `thinking_budget`을 가진 제공자를 정의하면 이를 참조하는 모든 모델이 해당 값을 상속합니다.

```yaml
providers:
  deep-anthropic:
    provider: anthropic
    thinking_budget: adaptive/high
    max_tokens: 32768

models:
  claude-smart:
    provider: deep-anthropic
    model: claude-opus-4-6     # inherits thinking_budget: adaptive/high

  claude-faster:
    provider: deep-anthropic
    model: claude-opus-4-6
    thinking_budget: low       # overrides to adaptive/low
```

## 전체 예시

모든 제공자를 다루는 실행 가능한 구성은 [`examples/thinking_budget.yaml`](https://github.com/docker/docker-agent/blob/main/examples/thinking_budget.yaml)을 참고하세요.
