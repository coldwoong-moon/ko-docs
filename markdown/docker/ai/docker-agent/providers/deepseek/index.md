<!-- 원문: https://docs.docker.com/ai/docker-agent/providers/deepseek/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# DeepSeek

_Docker Agent에서 DeepSeek 모델을 사용합니다._

## 개요

[DeepSeek](https://www.deepseek.com/)는 OpenAI 호환 API를 통해 프런티어 채팅 및 추론 모델을 서빙하며, 코딩과 추론 작업에서 뛰어난 가격 대비 성능을 제공합니다. Docker Agent는 DeepSeek를 별칭 제공자로 기본 지원합니다.

## 설정

1. [DeepSeek Platform](https://platform.deepseek.com/api_keys)에서 API 키를 만듭니다.
2. 환경 변수를 설정합니다.

    ```bash
    export DEEPSEEK_API_KEY=your-api-key
    ```

## 사용법

### 인라인 구문

DeepSeek를 사용하는 가장 간단한 방법은 다음과 같습니다.

```yaml
agents:
  root:
    model: deepseek/deepseek-v4-pro
    description: Assistant using DeepSeek
    instruction: You are a helpful assistant.
```

### 이름이 지정된 모델

매개변수를 더 세밀하게 제어하려면 다음과 같이 하세요.

```yaml
models:
  deepseek_model:
    provider: deepseek
    model: deepseek-v4-pro
    temperature: 0.7
    max_tokens: 8192

agents:
  root:
    model: deepseek_model
    description: Assistant using DeepSeek
    instruction: You are a helpful assistant.
```

## 사용 가능한 모델

DeepSeek는 공급업체가 관리하는 소규모 모델 제품군을 제공합니다. 현재 모델 ID, 컨텍스트 제한, 가격은 [DeepSeek 모델 문서](https://api-docs.deepseek.com/quick_start/pricing)에서 확인하세요.

| 모델 | 설명 |
| --- | --- |
| `deepseek-v4-pro` | DeepSeek V4 Pro, 도구 호출을 지원하는 확장된 추론 모델 |
| `deepseek-v4-flash` | DeepSeek V4 Flash, 도구 호출을 지원하는 빠른 범용 모델 |
| `deepseek-v4-flash-vision-exp` | DeepSeek V4 Flash Vision(실험적), 이미지 입력을 지원하는 멀티모달 모델 |

> 모델 ID는 대소문자를 구분하며 카탈로그에 나열된 그대로 정확하게 전달해야 합니다.

## 작동 방식

DeepSeek는 Docker Agent에 내장 별칭으로 구현되어 있습니다.

- **API 타입:** OpenAI 호환(`openai_chatcompletions`)
- **기본 URL:** `https://api.deepseek.com/v1`
- **토큰 변수:** `DEEPSEEK_API_KEY`

## 예제: 코드 어시스턴트

```yaml
agents:
  coder:
    model: deepseek/deepseek-v4-pro
    description: Code assistant using DeepSeek V4 Pro
    instruction: |
      You are an expert programmer.
      Write clean, well-documented code and follow language best practices.
    toolsets:
      - type: filesystem
      - type: shell
      - type: think
```
