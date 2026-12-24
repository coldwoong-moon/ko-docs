<!-- 원문: https://docs.docker.com/ai/docker-agent/providers/huggingface/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Hugging Face

_Docker Agent에서 Hugging Face Inference Providers를 사용합니다._

## 개요

[Hugging Face Inference Providers](https://huggingface.co/docs/inference-providers/index)는 단일 OpenAI 호환 엔드포인트를 통해 오픈 모델(Llama, Qwen, DeepSeek, Kimi, GLM 등) 요청을 여러 백엔드로 라우팅합니다. Docker Agent는 Hugging Face를 별칭 제공자로 기본 지원합니다.

## 설정

1. [Hugging Face 토큰 설정](https://huggingface.co/settings/tokens)에서 토큰을 만듭니다.
2. 환경 변수를 설정합니다.

    ```bash
    export HF_TOKEN=your-token
    ```

## 사용법

### 인라인 구문

Hugging Face를 사용하는 가장 간단한 방법은 다음과 같습니다.

```yaml
agents:
  root:
    model: huggingface/meta-llama/Llama-3.3-70B-Instruct
    description: Assistant using Hugging Face Inference Providers
    instruction: You are a helpful assistant.
```

### 이름이 지정된 모델

매개변수를 더 세밀하게 제어하려면 다음과 같이 하세요.

```yaml
models:
  huggingface_model:
    provider: huggingface
    model: meta-llama/Llama-3.3-70B-Instruct
    temperature: 0.7
    max_tokens: 8192

agents:
  root:
    model: huggingface_model
    description: Assistant using Hugging Face Inference Providers
    instruction: You are a helpful assistant.
```

## 사용 가능한 모델

Hugging Face는 폭넓고 계속 변화하는 오픈 웨이트 모델 카탈로그로 라우팅합니다. 현재 모델 ID, 컨텍스트 제한, 가격은 [Hugging Face 모델 페이지](https://huggingface.co/models?inference_provider=all)를 확인하세요.

| 모델 | 설명 |
| --- | --- |
| `meta-llama/Llama-3.3-70B-Instruct` | Llama 3.3 70B, 범용 채팅 및 도구 호출 |
| `Qwen/Qwen3-235B-A22B` | Qwen3 235B 전문가 혼합(mixture-of-experts) instruct 모델 |
| `deepseek-ai/DeepSeek-V3.2` | DeepSeek, 강력한 코딩 및 추론 |

> 모델 ID는 대소문자를 구분하며 카탈로그에 나열된 그대로 정확하게 전달해야 합니다.

## 작동 방식

Hugging Face는 Docker Agent에 내장 별칭으로 구현되어 있습니다.

- **API 유형:** OpenAI 호환(`openai_chatcompletions`)
- **기본 URL:** `https://router.huggingface.co/v1`
- **토큰 변수:** `HF_TOKEN`

Hugging Face가 제공하는 오픈 웨이트 모델 중에는 채팅 템플릿이 맨 앞의 시스템 메시지를 두 개 이상 거부하는 것이 있을 수 있으므로, Docker Agent는 이 제공자에 대해 소스별 시스템 메시지를 하나로 합칩니다.

## 예제: 코드 어시스턴트

```yaml
agents:
  coder:
    model: huggingface/Qwen/Qwen3-Coder-480B-A35B-Instruct
    description: Code assistant using Qwen3 Coder on Hugging Face
    instruction: |
      You are an expert programmer.
      Write clean, well-documented code and follow language best practices.
    toolsets:
      - type: filesystem
      - type: shell
      - type: think
```
