<!-- 원문: https://docs.docker.com/ai/docker-agent/providers/api-route/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# API Route

_Docker Agent에서 API Route 모델을 사용합니다._

## 개요

[API Route](https://api-route.com)는 OpenAI 호환 API를 통해 여러 모델 제품군을 제공합니다. Docker Agent에는 글로벌 엔드포인트를 사용하는 API Route가 내장 별칭 제공자로 포함되어 있습니다.

## 설정

1. [API Route 계정](https://api-route.com)에서 API 키를 만듭니다.
2. 환경 변수를 설정합니다.

    ```bash
    export API_ROUTE_API_KEY=your-api-key
    ```

## 사용법

### 인라인 구문

```yaml
agents:
  root:
    model: api-route/gpt-6.1-sol
    description: Assistant using API Route
    instruction: You are a helpful assistant.
```

### 이름이 지정된 모델

```yaml
models:
  api_route_model:
    provider: api-route
    model: gpt-6.1-sol

agents:
  root:
    model: api_route_model
    description: Assistant using API Route
    instruction: You are a helpful assistant.
```

## 사용 가능한 모델

예제에서는 정확한 모델 ID인 `gpt-6.1-sol`을 사용합니다. 다른 모델을 선택하기 전에 계정의 현재 모델 ID를 조회하세요.

```bash
curl https://global.api-route.com/v1/models \
  -H "Authorization: Bearer $API_ROUTE_API_KEY"
```

응답에 있는 ID를 변경하지 않고 `model` 값으로 사용하세요. 카탈로그에 등재되어 있다고 해서 현재 추론을 사용할 수 있다고 보장되지는 않습니다.

API Route는 Docker Agent에 포함된 models.dev 카탈로그에 없습니다. Docker Agent는 API Route의 모델 목록에서 가격, 컨텍스트 제한, 첨부 파일 기능을 가져오지 않습니다. 첨부 파일 감지는 텍스트 전용으로 폴백하므로, 이미지와 PDF 첨부 파일은 경고와 함께 제외됩니다. 선택한 모델과 엔드포인트가 특정 첨부 파일 타입을 지원하는 것을 확인했다면 `models.<name>.capabilities`를 설정하세요. [첨부 파일 기능 재정의](../../configuration/models/index.md#attachment-capability-overrides)를 참고하세요.

## 작동 방식

- **API 타입:** OpenAI 호환 Chat Completions(`openai_chatcompletions`)
- **기본 URL:** `https://global.api-route.com/v1`
- **토큰 변수:** `API_ROUTE_API_KEY`

다른 다중 모델 호스트와 마찬가지로, Docker Agent는 맨 앞에 단일 시스템 메시지를 요구하는 모델과의 호환성을 위해 연속된 시스템 메시지를 결합합니다.

## 예제: 코드 어시스턴트

```yaml
agents:
  coder:
    model: api-route/gpt-6.1-sol
    description: Code assistant using API Route
    instruction: |
      You are an expert programmer.
      Write clean code and follow language best practices.
    toolsets:
      - type: filesystem
      - type: shell
      - type: think
```
