<!-- 원문: https://docs.docker.com/ai/docker-agent/providers/opencode-zen/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# OpenCode Zen

_Docker Agent에서 OpenCode Zen 모델을 사용합니다._

## 개요

[OpenCode Zen](https://opencode.ai/docs/zen)은 OpenCode 팀이 테스트하고 검증한 AI 모델을 선별하여 제공하는 게이트웨이입니다. GPT와 Claude부터 오픈 소스 모델까지 다양한 모델을 하나의 API 키로 사용한 만큼 지불하며 이용할 수 있습니다. 무료 모델도 여러 개 제공됩니다.

Docker Agent는 OpenAI 호환 모델에 대해 OpenCode Zen을 별칭 제공자로 기본 지원합니다. Anthropic 및 Google 모델은 사용자 지정 제공자 정의를 통해 지원됩니다.

제공자 ID `opencode`를 사용합니다. 레거시 ID인 `opencode-zen`도 허용됩니다. Claude의 경우 이 별칭은 Messages가 아니라 OpenAI 호환 Chat Completions를 선택합니다. 아래의 사용자 지정 Messages 구성은 별도의 경로이며, 두 경로 모두 Claude API 서명, 베타 지원, 프롬프트 캐시 동작, 가격을 기본적으로 상속하지 않습니다. [Claude 액세스 경로](../anthropic/index.md#claude-access-paths)를 참고하세요.

## 설정

1. [OpenCode Zen](https://opencode.ai/auth)에 로그인하고 결제 정보를 추가한 다음 API 키를 복사합니다.
2. 환경 변수를 설정합니다.

    ```bash
    export OPENCODE_API_KEY=your-api-key
    ```

3. 사용할 수 있는 모델을 확인합니다.

    ```bash
    curl https://opencode.ai/zen/v1/models
    ```

## 사용법

### 인라인 구문

무료 모델로 OpenCode Zen을 사용하는 가장 간단한 방법은 다음과 같습니다.

```yaml
agents:
  root:
    model: opencode/deepseek-v4-flash-free
    description: Assistant using OpenCode Zen (free)
    instruction: You are a helpful assistant.
```

### 이름이 지정된 모델

매개변수를 더 세밀하게 제어하려면 다음과 같이 하세요.

```yaml
models:
  zen_model:
    provider: opencode
    model: gpt-5.5
    temperature: 0.7
    max_tokens: 16384

agents:
  root:
    model: zen_model
    description: Assistant using OpenCode Zen
    instruction: You are a helpful assistant.
```

## 사용 가능한 모델

### 무료 모델

다음 모델은 무료로 사용할 수 있습니다.

| 모델                     | 설명                        |
| ------------------------- | ---------------------------------- |
| `deepseek-v4-flash-free`  | 무료 DeepSeek V4 Flash             |
| `mimo-v2.5-free`          | 무료 MiMo V2.5 모델               |
| `qwen3.6-plus-free`       | 무료 Qwen 3.6 Plus 모델           |
| `minimax-m3-free`         | 무료 MiniMax M3 모델              |
| `nemotron-3-ultra-free`   | 무료 Nemotron 3 Ultra 모델        |
| `north-mini-code-free`    | 무료 North Mini Code 모델         |
| `big-pickle`              | 무료 스텔스 모델                 |

### OpenAI 호환(Chat Completions)

다음 모델은 `/v1/chat/completions` 엔드포인트를 사용하며 `opencode` 제공자로 바로 작동합니다.

| 모델                 | 설명                        |
| --------------------- | ---------------------------------- |
| `deepseek-v4-pro`     | DeepSeek V4 Pro 모델              |
| `deepseek-v4-flash`   | 빠른 DeepSeek V4 모델             |
| `glm-5.2`             | GLM 5.2 모델                      |
| `glm-5.1`             | GLM 5.1 모델                      |
| `glm-5`               | GLM 5 모델                        |
| `kimi-k2.6`           | Kimi K2.6 모델                    |
| `kimi-k2.5`           | Kimi K2.5 모델                    |
| `minimax-m2.7`        | MiniMax M2.7 모델                 |
| `minimax-m2.5`        | MiniMax M2.5 모델                 |
| `grok-build-0.1`      | Grok Build 0.1 모델               |

### OpenAI 호환(Responses API)

다음 모델은 `/v1/responses` 엔드포인트를 사용하며, Docker Agent가 모델 이름을 기준으로 자동 감지합니다.

| 모델                  | 설명                       |
| ---------------------- | --------------------------------- |
| `gpt-5.5`              | 최신 GPT 모델                  |
| `gpt-5.5-pro`          | GPT 5.5 Pro, 최고 성능   |
| `gpt-5.4`              | GPT 5.4 모델                     |
| `gpt-5.4-pro`          | GPT 5.4 Pro 모델                 |
| `gpt-5.4-mini`         | GPT 5.4 Mini 모델                |
| `gpt-5.4-nano`         | GPT 5.4 Nano, 가장 빠름             |
| `gpt-5.3-codex`        | 코딩용 GPT 5.3 Codex          |
| `gpt-5.3-codex-spark`  | GPT 5.3 Codex Spark               |
| `gpt-5.2`              | GPT 5.2 모델                     |
| `gpt-5.2-codex`        | GPT 5.2 Codex                     |
| `gpt-5.1`              | GPT 5.1 모델                     |
| `gpt-5.1-codex`        | GPT 5.1 Codex                     |
| `gpt-5.1-codex-max`    | GPT 5.1 Codex Max                 |
| `gpt-5.1-codex-mini`   | GPT 5.1 Codex Mini                |
| `gpt-5`                | GPT 5 모델                       |
| `gpt-5-codex`          | GPT 5 Codex                       |
| `gpt-5-nano`           | GPT 5 Nano                        |

### Anthropic 호환(Messages API)

다음 모델은 `/v1/messages` 엔드포인트를 사용하며 [사용자 지정 제공자 정의](../custom/index.md)가 필요합니다.

| 모델                   | 설명                   |
| ----------------------- | ----------------------------- |
| `claude-fable-5`        | Claude Fable 5 모델          |
| `claude-opus-4-8`       | Claude Opus 4.8 모델         |
| `claude-opus-4-7`       | Claude Opus 4.7 모델         |
| `claude-opus-4-6`       | Claude Opus 4.6 모델         |
| `claude-opus-4-5`       | Claude Opus 4.5 모델         |
| `claude-opus-4-1`       | Claude Opus 4.1 모델         |
| `claude-sonnet-4-6`     | Claude Sonnet 4.6 모델       |
| `claude-sonnet-4-5`     | Claude Sonnet 4.5 모델       |
| `claude-sonnet-4`       | Claude Sonnet 4 모델         |
| `claude-haiku-4-5`      | Claude Haiku 4.5 모델        |
| `qwen3.7-max`           | Qwen 3.7 Max 모델            |
| `qwen3.7-plus`          | Qwen 3.7 Plus 모델           |
| `qwen3.6-plus`          | Qwen 3.6 Plus 모델           |
| `qwen3.5-plus`          | Qwen 3.5 Plus 모델           |

Anthropic 호환 모델을 사용하려면 다음과 같이 합니다.

```yaml
providers:
  opencode-zen-claude:
    provider: anthropic
    base_url: https://opencode.ai/zen
    token_key: OPENCODE_API_KEY

models:
  claude:
    provider: opencode-zen-claude
    model: claude-sonnet-4-6

agents:
  root:
    model: claude
    description: Assistant using Claude through OpenCode Zen
    instruction: You are a helpful assistant.
```

### Google 호환

다음 모델에는 Google 호환 클라이언트를 사용하는 [사용자 지정 제공자 정의](../custom/index.md)가 필요합니다.

| 모델               | 설명              |
| ------------------- | ------------------------ |
| `gemini-3.5-flash`  | Gemini 3.5 Flash 모델   |
| `gemini-3.1-pro`    | Gemini 3.1 Pro 모델     |
| `gemini-3-flash`    | Gemini 3 Flash 모델     |

Google 모델을 사용하려면 다음과 같이 합니다.

```yaml
providers:
  opencode-zen-gemini:
    provider: google
    base_url: https://opencode.ai/zen
    token_key: OPENCODE_API_KEY

models:
  gemini:
    provider: opencode-zen-gemini
    model: gemini-3.5-flash

agents:
  root:
    model: gemini
    description: Assistant using Gemini through OpenCode Zen
    instruction: You are a helpful assistant.
```

## 작동 방식

OpenCode Zen은 Docker Agent에 내장 별칭으로 구현되어 있습니다.

- **API 유형:** OpenAI 호환(GPT 모델에는 Responses API, 나머지에는 Chat Completions를 자동 감지)
- **기본 URL:** `https://opencode.ai/zen/v1`
- **토큰 변수:** `OPENCODE_API_KEY`

OpenCode Go와 OpenCode Zen은 같은 플랫폼에 속하므로 동일한 API 키가 양쪽에서 작동합니다. Zen은 사용량에 따른 결제 방식을, Go는 정액 구독 방식을 사용합니다.

Anthropic 호환 모델의 경우 Docker Agent는 같은 토큰을 사용하여 `https://opencode.ai/zen`의 Anthropic 클라이언트를 가리키는 사용자 지정 제공자를 사용합니다. Google 모델의 경우 사용자 지정 제공자가 `https://opencode.ai/zen`의 Google 클라이언트를 가리킵니다(Google SDK가 자체 `/v1beta/models/...` 경로 세그먼트를 덧붙임).

### 세션 헤더

OpenCode의 [Go 문서](https://opencode.ai/docs/go/#where-can-i-use-it)는 대화마다 하나의 안정적인 ID를 담은 `x-opencode-session` 헤더를 보내도록 클라이언트에 요청하며, 이를 라우팅과 프롬프트 캐싱을 최적화하는 데 사용합니다. Docker Agent는 모델이 내장 별칭을 거치든 OpenAI, Anthropic, Google 클라이언트의 사용자 지정 제공자를 거치든 Zen을 포함하여 `opencode.ai`로 직접 보내는 모든 요청에 같은 헤더를 전송합니다. 에이전트 세션에서 불투명한 값을 도출하므로, 여러 대화를 다중화하는 `serve api` / `serve chat` 배포를 포함하여 각 대화가 같은 ID를 유지합니다. 모델 게이트웨이를 통해 라우팅되는 요청은 대신 게이트웨이 자체의 세션 헤더를 전달합니다. OpenAI 클라이언트에서 직접 켜는 `transport: websocket` 설정은 OpenCode 모델에서 무시되며, 헤더가 항상 전송되도록 SSE를 유지합니다. OpenAI 클라이언트에서는 `provider_opts.http_headers.x-opencode-session`으로 값을 직접 고정할 수 있습니다. Anthropic 및 Google 클라이언트는 `http_headers`를 읽지 않습니다.

### OpenCode Go와의 차이점

| 항목 | OpenCode Zen | OpenCode Go |
|--------|-------------|-------------|
| 결제 | 사용량 기준 | 월 $10 구독 |
| 모델 | GPT-5.x, Claude, Gemini, 오픈 소스 | 오픈 소스만 |
| 무료 모델 | 있음(7개 모델) | 없음 |
| 기본 URL | `https://opencode.ai/zen/v1` | `https://opencode.ai/zen/go/v1` |

## 사용량 제한 및 가격

OpenCode Zen은 사용량에 따른 결제 방식을 사용합니다. 현재 가격은 [OpenCode Zen 문서](https://opencode.ai/docs/zen)를 참고하세요. 자동 충전과 월간 사용량 제한은 콘솔에서 이용할 수 있습니다.

전체 모델 카탈로그는 언제든지 조회할 수 있습니다.

```bash
curl https://opencode.ai/zen/v1/models
```
