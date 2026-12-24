<!-- 원문: https://docs.docker.com/ai/docker-agent/providers/nvidia/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# NVIDIA NIM

_Docker Agent에서 NVIDIA NIM 모델을 사용합니다._

## 개요

NVIDIA는 OpenAI 호환 API를 사용하는 [build.nvidia.com](https://build.nvidia.com/)(무료 티어 제공)을 통해 Nemotron과 다른 여러 오픈 웨이트 모델에 대한 액세스를 제공합니다. Docker Agent는 NVIDIA를 별칭 제공자로 기본 지원합니다. `base_url`을 재정의하면 같은 별칭을 자체 호스팅 [NVIDIA NIM](https://docs.nvidia.com/nim/) 배포에도 사용할 수 있습니다.

## 설정

1. [build.nvidia.com](https://build.nvidia.com/)에서 API 키를 받습니다.
2. 환경 변수를 설정합니다.

    ```bash
    export NVIDIA_API_KEY=your-api-key
    ```

## 사용법

### 인라인 구문

NVIDIA NIM을 사용하는 가장 간단한 방법은 다음과 같습니다.

```yaml
agents:
  root:
    model: nvidia/nvidia/nemotron-3.5-super-vl-120b-a12b
    description: Assistant using NVIDIA NIM
    instruction: You are a helpful assistant.
```

### 이름이 지정된 모델

매개변수를 더 세밀하게 제어하려면 다음과 같이 하세요.

```yaml
models:
  nemotron:
    provider: nvidia
    model: nvidia/nemotron-3.5-super-vl-120b-a12b
    temperature: 0.7
    max_tokens: 8192

agents:
  root:
    model: nemotron
    description: Assistant using NVIDIA NIM
    instruction: You are a helpful assistant.
```

## 사용 가능한 모델

NVIDIA NIM은 Nemotron과 함께 다른 여러 오픈 모델(Llama, Qwen, DeepSeek, Mistral 등)을 호스팅합니다. 현재 모델 목록은 [NVIDIA API 카탈로그](https://build.nvidia.com/)를 확인하세요.

| 모델                                       | 설명                       |
| -------------------------------------------- | ---------------------------------- |
| `nvidia/nemotron-3.5-super-vl-120b-a12b`    | Nemotron 3.5 Super VL, 추론 + 도구 호출 |
| `nvidia/nemotron-3-nano-30b-a3b`            | Nemotron 3 Nano, 더 작고 빠름    |
| `meta/llama-3.3-70b-instruct`               | 지시 튜닝된 Llama 3.3 70B    |
| `qwen/qwen3-coder-480b-a35b-instruct`       | Qwen3 Coder, 코드 중심          |

## 온프레미스 / 자체 호스팅 NIM

자체 호스팅 NIM 배포에서는 `base_url`이 호스팅된 `integrate.api.nvidia.com` API 대신 자체 엔드포인트를 가리키게 합니다.

```yaml
models:
  local_nim:
    provider: nvidia
    model: meta/llama-3.3-70b-instruct
    base_url: http://localhost:8000/v1
```

## 작동 방식

NVIDIA는 Docker Agent에 내장 별칭으로 구현되어 있습니다.

- **API 유형:** OpenAI 호환(`openai_chatcompletions`)
- **기본 URL:** `https://integrate.api.nvidia.com/v1`
- **토큰 변수:** `NVIDIA_API_KEY`

NIM이 제공하는 오픈 웨이트 모델은 채팅 템플릿이 시스템 메시지를 하나만 허용하는 경우가 많으므로, Docker Agent는 요청을 보내기 전에 에이전트 지시문과 모든 도구 세트 지시문을 맨 앞의 시스템 메시지 하나로 합칩니다.

## 예제: 코드 어시스턴트

```yaml
agents:
  coder:
    model: nvidia/nvidia/nemotron-3.5-super-vl-120b-a12b
    description: Code assistant using Nemotron
    instruction: |
      You are an expert programmer using NVIDIA Nemotron.
      Write clean, well-documented code.
      Follow best practices for the language being used.
    toolsets:
      - type: filesystem
      - type: shell
      - type: think
```
