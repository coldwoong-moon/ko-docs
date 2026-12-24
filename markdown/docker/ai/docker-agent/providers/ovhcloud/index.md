<!-- 원문: https://docs.docker.com/ai/docker-agent/providers/ovhcloud/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# OVHcloud

_Docker Agent에서 OVHcloud AI Endpoints 모델을 사용합니다._

## 개요

[OVHcloud AI Endpoints](https://endpoints.ai.cloud.ovh.net/)는 EU에서 호스팅되며 OpenAI 호환 API를 통해 오픈 웨이트 모델을 제공합니다. Docker Agent는 OVHcloud를 별칭 제공자로 기본 지원합니다.

## 설정

1. [OVHcloud AI Endpoints 포털](https://endpoints.ai.cloud.ovh.net/)에서 액세스 토큰을 만듭니다.
2. 환경 변수를 설정합니다.

    ```bash
    export OVH_AI_ENDPOINTS_ACCESS_TOKEN=your-access-token
    ```

## 사용법

### 인라인 구문

```yaml
agents:
  root:
    model: ovhcloud/Qwen3.5-397B-A17B
    description: Assistant using OVHcloud
    instruction: You are a helpful assistant.
```

### 이름이 지정된 모델

```yaml
models:
  ovhcloud_model:
    provider: ovhcloud
    model: Qwen3.5-397B-A17B
    temperature: 0.7
    max_tokens: 8192

agents:
  root:
    model: ovhcloud_model
    description: Assistant using OVHcloud
    instruction: You are a helpful assistant.
```

## 사용 가능한 모델

OVHcloud가 호스팅하는 오픈 웨이트 모델 카탈로그는 수시로 바뀝니다. 현재 모델 ID, 컨텍스트 제한, 무료 티어 이용 가능 여부는 [AI Endpoints 카탈로그](https://endpoints.ai.cloud.ovh.net/)를 확인하세요.

| 모델 | 설명 |
| --- | --- |
| `Qwen3.5-397B-A17B` | 대형 Qwen3.5 MoE. 범용 작업, 코딩, 추론에 강함 |
| `Qwen3.6-27B` | 소형 Qwen3.6. 빠르고 효율적 |
| `Qwen3.5-9B` | 작은 Qwen3.5. 가볍고 무료 티어에 적합 |
| `Meta-Llama-3_3-70B-Instruct` | Llama 3.3 70B. 안정적인 범용 채팅 |
| `Mistral-Small-3.2-24B-Instruct-2506` | 소형, 빠름, 도구 호출 |

> 모델 ID는 대소문자를 구분하며 카탈로그에 나열된 그대로 정확하게 전달해야 합니다.

## 작동 방식

OVHcloud는 Docker Agent에 내장 별칭으로 구현되어 있습니다.

- **API 유형:** OpenAI 호환(`openai_chatcompletions`)
- **기본 URL:** `https://oai.endpoints.kepler.ai.cloud.ovh.net/v1`
- **토큰 변수:** `OVH_AI_ENDPOINTS_ACCESS_TOKEN`

일부 OVHcloud 모델은 요청에 시스템 메시지가 두 개 이상 있으면 빈 스트림을 반환하므로, Docker Agent는 OVHcloud에 대해 연속된 시스템 메시지를 자동으로 하나로 합칩니다.

## 무료 티어

OVHcloud는 여러 모델에 대해 속도가 제한된 무료 액세스를 제공합니다. 속도 제한이 심하게 걸리면 엔드포인트가 빈 응답을 반환할 수 있으며, Docker Agent는 이를 실패로 처리하지 않고 경고로 표시합니다. 지속적으로 사용하려면 유료 요금제의 액세스 토큰을 사용하여 무료 티어의 요청 속도 상한을 피하세요.

## 예제: 코드 어시스턴트

```yaml
agents:
  coder:
    model: ovhcloud/Qwen3.5-397B-A17B
    description: Code assistant using Qwen3.5
    instruction: |
      You are an expert programmer.
      Write clean, well-documented code and follow language best practices.
    toolsets:
      - type: filesystem
      - type: shell
      - type: think
```
