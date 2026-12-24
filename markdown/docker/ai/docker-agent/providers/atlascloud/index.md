<!-- 원문: https://docs.docker.com/ai/docker-agent/providers/atlascloud/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Atlas Cloud

_Docker Agent에서 Atlas Cloud 모델을 사용합니다._

## 개요

Atlas Cloud는 OpenAI 호환 API를 통해 여러 모델 제품군을 제공합니다. Docker Agent는 Atlas Cloud를 별칭 제공자로 기본 지원합니다.

## 설정

1. [Atlas Cloud API 키를 만듭니다](https://www.atlascloud.ai/docs/api-keys).
2. 환경 변수를 설정합니다.

    ```bash
    export ATLASCLOUD_API_KEY=your-api-key
    ```

## 사용법

### 인라인 구문

모델 ID 앞에 `atlascloud/`를 붙여 Atlas Cloud 모델을 사용합니다.

```yaml
agents:
  root:
    model: atlascloud/qwen/qwen3.8-max
    description: Assistant using Atlas Cloud
    instruction: You are a helpful assistant.
```

Docker Agent는 첫 번째 슬래시에서만 분리하므로, 모델 제품군 접두사가 포함된 모델 ID가 보존됩니다.

### 이름이 지정된 모델

매개변수를 더 세밀하게 제어하려면 다음과 같이 하세요.

```yaml
models:
  atlas_qwen:
    provider: atlascloud
    model: qwen/qwen3.8-max
    temperature: 0.7
    max_tokens: 8192

agents:
  root:
    model: atlas_qwen
    description: Assistant using Atlas Cloud
    instruction: You are a helpful assistant.
```

## 사용 가능한 모델

Atlas Cloud의 카탈로그에는 예제에서 사용하는 다음과 같은 정확한 모델 ID가 포함되어 있습니다.

| 모델 ID | 모델 |
| --- | --- |
| `qwen/qwen3.8-max` | Qwen3.8 Max |

모델 ID는 대소문자를 구분합니다. 현재 ID와 가용성은 [Atlas Cloud 모델 카탈로그](https://www.atlascloud.ai/models)나 실시간 [`/v1/models` 엔드포인트](https://api.atlascloud.ai/v1/models)에서 확인하세요. 카탈로그에 등재되어 있다고 해서 현재 추론을 사용할 수 있다고 보장되지는 않습니다.

Atlas Cloud는 models.dev 카탈로그에 없습니다. Docker Agent는 Atlas Cloud의 모델 목록에서 메타데이터를 가져오지 않으므로, 이 모델들에 대해 카탈로그에서 파생된 가격이나 컨텍스트 제한이 없습니다. 첨부 파일 기능은 보수적으로 텍스트 전용으로 폴백합니다. 이미지와 PDF 첨부 파일은 제외되며 모델당 한 번 경고가 기록됩니다.

선택한 모델과 엔드포인트가 특정 첨부 파일 타입을 받아들이는 것을 확인했다면 `models.<name>.capabilities`를 설정하여 감지를 재정의하세요. 예를 들어 `capabilities: {image: true, pdf: false}`는 이미지 첨부 파일만 활성화합니다. 이는 예제 모델이 이를 지원한다는 뜻이 아닙니다. 엔드포인트가 실제로 받아들이는 타입만 활성화하세요. 지원되는 모든 플래그는 [첨부 파일 기능 재정의](../../configuration/models/index.md#attachment-capability-overrides)를 참고하세요.

## 작동 방식

Atlas Cloud는 Docker Agent에 내장 별칭으로 구현되어 있습니다.

- **API 타입:** OpenAI 호환 Chat Completions(`openai_chatcompletions`)
- **기본 URL:** `https://api.atlascloud.ai/v1`
- **토큰 변수:** `ATLASCLOUD_API_KEY`

Atlas Cloud는 채팅 템플릿이 맨 앞의 여러 시스템 메시지를 거부하는 모델을 서빙할 수 있으므로, Docker Agent는 소스별 시스템 메시지를 하나로 합칩니다.

## 예제: 코드 어시스턴트

```yaml
agents:
  coder:
    model: atlascloud/qwen/qwen3.8-max
    description: Code assistant using Atlas Cloud
    instruction: |
      You are an expert programmer.
      Write clean code and follow language best practices.
    toolsets:
      - type: filesystem
      - type: shell
      - type: think
```
