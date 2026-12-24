<!-- 원문: https://docs.docker.com/ai/docker-agent/providers/opencode-go/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# OpenCode Go

_Docker Agent에서 OpenCode Go 모델을 사용합니다._

## 개요

[OpenCode Go](https://opencode.ai/docs/go)는 인기 있는 오픈 소스 코딩 모델을 안정적으로 이용할 수 있게 해 주는 저렴한 구독 서비스입니다(첫 달 $5, 이후 월 $10). 전 세계에 분산된 엔드포인트에서 OpenAI 호환 API와 Anthropic 호환 API를 모두 통해 모델을 제공합니다.

Docker Agent는 OpenCode Go를 별칭 제공자로 기본 지원합니다.

## 설정

1. [opencode.ai/auth](https://opencode.ai/auth)에서 OpenCode Go를 구독합니다.
2. 콘솔에서 API 키를 복사합니다.
3. 환경 변수를 설정합니다.

    ```bash
    export OPENCODE_API_KEY=your-api-key
    ```

## 사용법

### 인라인 구문

OpenCode Go를 사용하는 가장 간단한 방법은 다음과 같습니다.

```yaml
agents:
  root:
    model: opencode-go/deepseek-v4.1-flash
    description: Assistant using OpenCode Go
    instruction: You are a helpful assistant.
```

### 이름이 지정된 모델

매개변수를 더 세밀하게 제어하려면 다음과 같이 하세요.

```yaml
models:
  my_model:
    provider: opencode-go
    model: deepseek-v4-pro
    temperature: 0.7
    max_tokens: 8192

agents:
  root:
    model: my_model
    description: Assistant using OpenCode Go
    instruction: You are a helpful assistant.
```

## 사용 가능한 모델

전체 최신 모델 목록은 언제든지 조회할 수 있습니다.

```bash
curl https://opencode.ai/zen/go/v1/models
```

### OpenAI 호환

다음 모델은 `/v1/chat/completions` 엔드포인트를 사용하며 `opencode-go` 별칭으로 바로 작동합니다.

| 모델               | 설명                           |
| ------------------- | ------------------------------------- |
| `deepseek-v4.1-flash` | 빠르고 비용 효율적인 DeepSeek 모델 |
| `deepseek-v4-pro`   | 가장 뛰어난 DeepSeek 모델           |
| `kimi-k2.7-code`    | 코드에 최적화된 Kimi K2.7          |
| `kimi-k2.6`         | Kimi K2.6 모델                       |
| `kimi-k2.5`         | Kimi K2.5 모델                       |
| `glm-5.2`           | GLM 5.2 플래그십 모델                |
| `glm-5.1`           | GLM 5.1 모델                         |
| `glm-5`             | GLM 5 모델                           |
| `mimo-v2.5`         | MiMo V2.5 효율형 모델             |
| `mimo-v2.5-pro`     | MiMo V2.5 Pro 모델                   |
| `mimo-v2-pro`       | MiMo V2 Pro 모델                     |
| `mimo-v2-omni`      | MiMo V2 Omni 모델                    |
| `hy3-preview`       | HY3 프리뷰 모델                     |

### Anthropic 호환

다음 모델은 `/v1/messages` 엔드포인트를 사용하며 [사용자 지정 제공자 정의](../custom/index.md)가 필요합니다.

| 모델             | 설명              |
| ----------------- | ------------------------ |
| `minimax-m3`      | MiniMax M3 모델         |
| `minimax-m2.7`    | MiniMax M2.7 모델       |
| `minimax-m2.5`    | MiniMax M2.5 모델       |
| `qwen3.7-max`     | Qwen 3.7 Max 모델       |
| `qwen3.7-plus`    | Qwen 3.7 Plus 모델      |
| `qwen3.6-plus`    | Qwen 3.6 Plus 모델      |
| `qwen3.5-plus`    | Qwen 3.5 Plus 모델      |

Anthropic 호환 모델을 사용하려면 사용자 지정 제공자를 정의합니다.

```yaml
providers:
  opengo-ant:
    provider: anthropic
    base_url: https://opencode.ai/zen/go
    token_key: OPENCODE_API_KEY

models:
  qwen:
    provider: opengo-ant
    model: qwen3.7-max

agents:
  root:
    model: qwen
    description: Assistant using Qwen through OpenCode Go
    instruction: You are a helpful assistant.
```

## 작동 방식

OpenCode Go는 Docker Agent에 내장 별칭으로 구현되어 있습니다.

- **API 유형:** OpenAI 호환(`openai_chatcompletions`)
- **기본 URL:** `https://opencode.ai/zen/go/v1`
- **토큰 변수:** `OPENCODE_API_KEY`

이 별칭은 위의 사용자 지정 Messages 구성이 아니라 OpenAI Chat Completions 클라이언트를 사용합니다. 클라이언트를 재사용한다고 해서 모든 업스트림 기능이 보장되지는 않으며, Messages 서명, 베타 지원, 캐싱, 가격은 기본적으로 이어지지 않습니다. [Claude 액세스 경로](../anthropic/index.md#claude-access-paths)를 참고하세요.

Anthropic 호환 모델(MiniMax, Qwen)의 경우 Docker Agent는 같은 토큰을 사용하여 `https://opencode.ai/zen/go`의 Anthropic 클라이언트를 가리키는 사용자 지정 제공자를 사용합니다.

### 세션 헤더

OpenCode는 대화마다 하나의 안정적인 ID를 담은 `x-opencode-session` 헤더를 보내도록 클라이언트에 요청하며, 이를 라우팅과 프롬프트 캐싱을 최적화하는 데 사용합니다. Docker Agent는 모델이 내장 별칭을 거치든 OpenAI, Anthropic, Google 클라이언트의 사용자 지정 제공자를 거치든 `opencode.ai`로 직접 보내는 모든 요청에 이 헤더를 전송합니다. 에이전트 세션에서 불투명한 값을 도출하므로, 여러 대화를 다중화하는 `serve api` / `serve chat` 배포를 포함하여 각 대화가 같은 ID를 유지합니다. 모델 게이트웨이를 통해 라우팅되는 요청은 대신 게이트웨이 자체의 세션 헤더를 전달합니다. OpenAI 클라이언트에서 직접 켜는 `transport: websocket` 설정은 OpenCode 모델에서 무시되며, 헤더가 항상 전송되도록 SSE를 유지합니다. OpenAI 클라이언트에서는 `provider_opts.http_headers.x-opencode-session`으로 값을 직접 고정할 수 있습니다. Anthropic 및 Google 클라이언트는 `http_headers`를 읽지 않습니다.

## 예제: 코드 어시스턴트

```yaml
agents:
  coder:
    model: opencode-go/deepseek-v4.1-flash
    description: Expert code assistant
    instruction: |
      You are an expert programmer using DeepSeek V4.1 Flash.
      Write clean, efficient, well-documented code.
      Explain your reasoning when helpful.
    toolsets:
      - type: filesystem
      - type: shell
      - type: think
```

## 사용량 제한

OpenCode Go 구독에는 다음과 같은 제한이 있습니다.

- **5시간 롤링 제한**: 사용량 $12
- **주간 제한**: 사용량 $30
- **월간 제한**: 사용량 $60

제한은 달러 금액으로 정의됩니다. 비싼 모델일수록 제한 기간당 허용되는 요청 수가 적습니다. [Zen 잔액을 추가](https://opencode.ai/auth)하여 제한을 넘어 계속 사용할 수도 있습니다.
