<!-- 원문: https://docs.docker.com/ai/docker-agent/providers/moonshot/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Moonshot AI

_Docker Agent에서 Moonshot AI(Kimi) 모델을 사용합니다._

## 개요

[Moonshot AI](https://www.moonshot.ai/)는 OpenAI 호환 API를 통해 Kimi 모델 제품군을 제공합니다. Kimi K2 모델은 코딩과 에이전트 작업에서 큰 호응을 얻고 있습니다. Docker Agent는 Moonshot AI를 별칭 제공자로 기본 지원합니다.

제공자 ID `moonshotai`를 사용합니다. 레거시 ID인 `moonshot`도 허용됩니다.

## 설정

1. [Moonshot AI 콘솔](https://platform.moonshot.ai/console/api-keys)에서 API 키를 만듭니다.
2. 환경 변수를 설정합니다.

    ```bash
    export MOONSHOT_API_KEY=your-api-key
    ```

## 사용법

### 인라인 구문

Moonshot AI를 사용하는 가장 간단한 방법은 다음과 같습니다.

```yaml
agents:
  root:
    model: moonshotai/kimi-k3
    description: Assistant using Moonshot AI
    instruction: You are a helpful assistant.
```

### 이름이 지정된 모델

매개변수를 더 세밀하게 제어하려면 다음과 같이 하세요.

```yaml
models:
  moonshot_model:
    provider: moonshotai
    model: kimi-k3
    temperature: 0.7
    max_tokens: 8192

agents:
  root:
    model: moonshot_model
    description: Assistant using Moonshot AI
    instruction: You are a helpful assistant.
```

## 사용 가능한 모델

Moonshot AI가 제공하는 Kimi 모델 구성은 공급업체가 관리합니다. 현재 모델 ID, 컨텍스트 제한, 가격은 [Moonshot API 문서](https://platform.moonshot.ai/docs/api)를 확인하세요.

| 모델 | 설명 |
| --- | --- |
| `kimi-k3` | Kimi K3, 범용 채팅, 코딩 및 도구 호출 |
| `kimi-k2-turbo-preview` | 더 높은 처리량에 최적화된 Kimi K2 |
| `kimi-k2-thinking` | Kimi K2 확장 추론 모델 |

> 모델 ID는 대소문자를 구분하며 카탈로그에 나열된 그대로 정확하게 전달해야 합니다.

## 작동 방식

Moonshot AI는 Docker Agent에 내장 별칭으로 구현되어 있습니다.

- **API 유형:** OpenAI 호환(`openai_chatcompletions`)
- **기본 URL:** `https://api.moonshot.ai/v1`
- **토큰 변수:** `MOONSHOT_API_KEY`

## 예제: 코드 어시스턴트

```yaml
agents:
  coder:
    model: moonshotai/kimi-k3
    description: Code assistant using Kimi K2
    instruction: |
      You are an expert programmer.
      Write clean, well-documented code and follow language best practices.
    toolsets:
      - type: filesystem
      - type: shell
      - type: think
```
