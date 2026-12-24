<!-- 원문: https://docs.docker.com/ai/model-runner/api-reference/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# DMR REST API

Model Runner를 활성화하면 새 API 엔드포인트를 사용할 수 있습니다. 이 엔드포인트를 사용해 프로그래밍 방식으로 모델과 상호 작용할 수 있습니다. Docker Model Runner는 OpenAI, Anthropic, Ollama API 형식과 호환됩니다.

## 기본 URL 확인하기

엔드포인트와 상호 작용하기 위한 기본 URL은 Docker를 실행하는 방식과 사용하는 API 형식에 따라 다릅니다.

=== "Docker Desktop"

    | 접근 위치 | 기본 URL |
    |-------------|----------|
    | 컨테이너 | `http://model-runner.docker.internal` |
    | 호스트 프로세스(TCP) | `http://localhost:12434` |

    !!! note "Note"

        TCP 호스트 접근이 활성화되어 있어야 합니다. [Docker Model Runner 활성화하기](get-started.md#enable-docker-model-runner-in-docker-desktop)를 참고하세요.

=== "Docker Engine"

    | 접근 위치 | 기본 URL |
    |-------------|----------|
    | 컨테이너 | `http://172.17.0.1:12434` |
    | 호스트 프로세스 | `http://localhost:12434` |

    !!! note "Note"

        Compose 프로젝트 내의 컨테이너에서는 기본적으로 `172.17.0.1` 인터페이스를 사용할 수 없는 경우가 있습니다. 이 경우 Compose 서비스 YAML에 `extra_hosts` 지시문을 추가하세요.

        ```yaml
        extra_hosts:
          - "model-runner.docker.internal:host-gateway"
        ```

        그러면 `http://model-runner.docker.internal:12434/`에서 Docker Model Runner API에 접근할 수 있습니다.

### 서드파티 도구의 기본 URL

OpenAI 호환 API를 필요로 하는 서드파티 도구를 구성할 때는 다음 기본 URL을 사용하세요.

| 도구 유형 | 기본 URL 형식 |
|-----------|-----------------|
| OpenAI SDK / 클라이언트 | `http://localhost:12434/engines/v1` |
| Anthropic SDK / 클라이언트 | `http://localhost:12434` |
| Ollama 호환 클라이언트 | `http://localhost:12434` |

구체적인 구성 예제는 [IDE 및 도구 통합](ide-integrations.md)을 참고하세요.

## 지원되는 API

Docker Model Runner는 여러 API 형식을 지원합니다.

| API | 설명 | 사용 사례 |
|-----|-------------|----------|
| [OpenAI API](#openai-compatible-api) | OpenAI 호환 채팅 완성, 임베딩 | 대부분의 AI 프레임워크와 도구 |
| [Anthropic API](#anthropic-compatible-api) | Anthropic 호환 메시지 엔드포인트 | Claude용으로 만들어진 도구 |
| [Ollama API](#ollama-compatible-api) | Ollama 호환 엔드포인트 | Ollama용으로 만들어진 도구 |
| [이미지 생성 API](#image-generation-api-diffusers) | Diffusers 기반 이미지 생성 | 텍스트 프롬프트에서 이미지 생성 |
| [DMR API](#dmr-native-endpoints) | 네이티브 Docker Model Runner 엔드포인트 | 모델 관리 |

## OpenAI 호환 API

DMR은 기존 도구 및 프레임워크와의 호환성을 최대화하기 위해 OpenAI API 사양을 구현합니다.

### 엔드포인트

| 엔드포인트 | 메서드 | 설명 |
|----------|--------|-------------|
| `/engines/v1/models` | GET | [모델 나열](https://platform.openai.com/docs/api-reference/models/list) |
| `/engines/v1/models/{namespace}/{name}` | GET | [모델 가져오기](https://platform.openai.com/docs/api-reference/models/retrieve) |
| `/engines/v1/chat/completions` | POST | [채팅 완성 생성](https://platform.openai.com/docs/api-reference/chat/create) |
| `/engines/v1/completions` | POST | [완성 생성](https://platform.openai.com/docs/api-reference/completions/create) |
| `/engines/v1/embeddings` | POST | [임베딩 생성](https://platform.openai.com/docs/api-reference/embeddings/create) |

!!! note "Note"

    선택적으로 경로에 엔진 이름을 포함할 수 있습니다: `/engines/llama.cpp/v1/chat/completions`. 여러 추론 엔진을 실행할 때 유용합니다.

### 모델 이름 형식

API 요청에서 모델을 지정할 때는 네임스페이스를 포함한 전체 모델 식별자를 사용하세요.

```json
{
  "model": "ai/smollm2",
  "messages": [...]
}
```

일반적인 모델 이름 형식은 다음과 같습니다.

- Docker Hub 모델: `ai/smollm2`, `ai/llama3.2`, `ai/qwen2.5-coder`
- 태그가 지정된 버전: `ai/smollm2:360M-Q4_K_M`
- 사용자 지정 모델: `myorg/mymodel`

### 지원되는 매개변수

다음 OpenAI API 매개변수가 지원됩니다.

| 매개변수 | 유형 | 설명 |
|-----------|------|-------------|
| `model` | string | 필수. 모델 식별자. |
| `messages` | array | 채팅 완성에 필수. 대화 기록. |
| `prompt` | string | 완성에 필수. 프롬프트 텍스트. |
| `max_tokens` | integer | 생성할 최대 토큰 수. |
| `temperature` | float | 샘플링 온도(0.0-2.0). |
| `top_p` | float | 뉴클리어스 샘플링 매개변수(0.0-1.0). |
| `stream` | Boolean | 스트리밍 응답을 활성화합니다. |
| `stop` | string/array | 중지 시퀀스. |
| `presence_penalty` | float | 존재 페널티(-2.0~2.0). |
| `frequency_penalty` | float | 빈도 페널티(-2.0~2.0). |

### 제한 사항 및 OpenAI와의 차이점

DMR의 OpenAI 호환 API를 사용할 때 다음 차이점에 유의하세요.

| 기능 | DMR 동작 |
|---------|--------------|
| API 키 | 필요하지 않습니다. DMR은 `Authorization` 헤더를 무시합니다. |
| 함수 호출 | 호환되는 모델에 대해 llama.cpp에서 지원됩니다. |
| 비전 | 멀티모달 모델(예: LLaVA)에서 지원됩니다. |
| JSON 모드 | `response_format: {"type": "json_object"}`를 통해 지원됩니다. |
| Logprobs | 지원됩니다. |
| 토큰 계산 | 모델의 네이티브 토큰 인코더를 사용하므로 OpenAI와 다를 수 있습니다. |

## Anthropic 호환 API

DMR은 Claude용으로 만들어진 도구와 프레임워크를 위해 [Anthropic Messages API](https://platform.claude.com/docs/en/api/messages) 호환성을 제공합니다.

### 엔드포인트

| 엔드포인트 | 메서드 | 설명 |
|----------|--------|-------------|
| `/anthropic/v1/messages` | POST | [메시지 생성](https://platform.claude.com/docs/en/api/messages/create) |
| `/anthropic/v1/messages/count_tokens` | POST | [토큰 수 계산](https://docs.anthropic.com/en/api/messages-count-tokens) |

### 지원되는 매개변수

다음 Anthropic API 매개변수가 지원됩니다.

| 매개변수 | 유형 | 설명 |
|-----------|------|-------------|
| `model` | string | 필수. 모델 식별자. |
| `messages` | array | 필수. 대화 메시지. |
| `max_tokens` | integer | 생성할 최대 토큰 수. |
| `temperature` | float | 샘플링 온도(0.0-1.0). |
| `top_p` | float | 뉴클리어스 샘플링 매개변수. |
| `top_k` | integer | Top-k 샘플링 매개변수. |
| `stream` | Boolean | 스트리밍 응답을 활성화합니다. |
| `stop_sequences` | array | 사용자 지정 중지 시퀀스. |
| `system` | string | 시스템 프롬프트. |

### 예: Anthropic API로 채팅하기

```bash
curl http://localhost:12434/v1/messages \
  -H "Content-Type: application/json" \
  -d '{
    "model": "ai/smollm2",
    "max_tokens": 1024,
    "messages": [
      {"role": "user", "content": "Hello!"}
    ]
  }'
```

### 예: 스트리밍 응답

```bash
curl http://localhost:12434/v1/messages \
  -H "Content-Type: application/json" \
  -d '{
    "model": "ai/smollm2",
    "max_tokens": 1024,
    "stream": true,
    "messages": [
      {"role": "user", "content": "Count from 1 to 10"}
    ]
  }'
```

## Ollama 호환 API

DMR은 Ollama용으로 만들어진 도구와 프레임워크를 위해 Ollama 호환 엔드포인트도 제공합니다.

### 엔드포인트

| 엔드포인트 | 메서드 | 설명 |
|----------|--------|-------------|
| `/api/tags` | GET | 사용 가능한 모델 나열 |
| `/api/show` | POST | 모델 정보 표시 |
| `/api/chat` | POST | 채팅 완성 생성 |
| `/api/generate` | POST | 완성 생성 |
| `/api/embeddings` | POST | 임베딩 생성 |

### 예: Ollama API로 채팅하기

```bash
curl http://localhost:12434/api/chat \
  -H "Content-Type: application/json" \
  -d '{
    "model": "ai/smollm2",
    "messages": [
      {"role": "user", "content": "Hello!"}
    ]
  }'
```

### 예: 모델 나열하기

```bash
curl http://localhost:12434/api/tags
```

## 이미지 생성 API(Diffusers)

DMR은 Diffusers 백엔드를 통한 이미지 생성을 지원하므로, Stable Diffusion 같은 모델을 사용해 텍스트 프롬프트에서 이미지를 생성할 수 있습니다.

!!! note "Note"

    Diffusers 백엔드는 CUDA를 지원하는 NVIDIA GPU가 필요하며 Linux(x86_64 및 ARM64)에서만 사용할 수 있습니다. 설정 방법은 [추론 엔진](inference-engines.md#diffusers)을 참고하세요.

### 엔드포인트

| 엔드포인트 | 메서드 | 설명 |
|----------|--------|-------------|
| `/engines/diffusers/v1/images/generations` | POST | 텍스트 프롬프트에서 이미지 생성 |

### 지원되는 매개변수

| 매개변수 | 유형 | 설명 |
|-----------|------|-------------|
| `model` | string | 필수. 모델 식별자(예: `stable-diffusion:Q4`). |
| `prompt` | string | 필수. 생성할 이미지에 대한 텍스트 설명. |
| `size` | string | `WIDTHxHEIGHT` 형식의 이미지 크기(예: `512x512`). |

### 응답 형식

API는 생성된 이미지를 base64로 인코딩한 JSON 응답을 반환합니다.

```json
{
  "data": [
    {
      "b64_json": "<base64-encoded-image-data>"
    }
  ]
}
```

### 예: 이미지 생성하기

```bash
curl -s -X POST http://localhost:12434/engines/diffusers/v1/images/generations \
  -H "Content-Type: application/json" \
  -d '{
    "model": "stable-diffusion:Q4",
    "prompt": "A picture of a nice cat",
    "size": "512x512"
  }' | jq -r '.data[0].b64_json' | base64 -d > image.png
```

이 명령은 다음을 수행합니다.

1. Diffusers 이미지 생성 엔드포인트로 POST 요청을 보냅니다.
2. 모델, 프롬프트, 출력 이미지 크기를 지정합니다.
3. `jq`를 사용해 응답에서 base64로 인코딩된 이미지를 추출합니다.
4. base64 데이터를 디코딩해 `image.png`로 저장합니다.

## DMR 네이티브 엔드포인트

다음 엔드포인트는 모델 관리를 위한 Docker Model Runner 전용 엔드포인트입니다.

| 엔드포인트 | 메서드 | 설명 |
|----------|--------|-------------|
| `/models/create` | POST | 모델 풀/생성 |
| `/models` | GET | 로컬 모델 나열 |
| `/models/{namespace}/{name}` | GET | 모델 세부 정보 가져오기 |
| `/models/{namespace}/{name}` | DELETE | 로컬 모델 삭제 |

## REST API 예제

### 컨테이너 내부에서 요청하기

다른 컨테이너 내부에서 `curl`을 사용해 `chat/completions` OpenAI 엔드포인트를 호출하려면 다음과 같이 합니다.

```bash
#!/bin/sh

curl http://model-runner.docker.internal/engines/v1/chat/completions \
    -H "Content-Type: application/json" \
    -d '{
        "model": "ai/smollm2",
        "messages": [
            {
                "role": "system",
                "content": "You are a helpful assistant."
            },
            {
                "role": "user",
                "content": "Please write 500 words about the fall of Rome."
            }
        ]
    }'

```

### 호스트에서 TCP로 요청하기

호스트에서 TCP를 통해 `chat/completions` OpenAI 엔드포인트를 호출하려면 다음과 같이 합니다.

1. Docker Desktop GUI 또는 [Docker Desktop CLI](../../desktop/features/desktop-cli.md)에서 호스트 측 TCP 지원을 활성화합니다. 예: `docker desktop enable model-runner --tcp <port>`.

    Windows에서 실행하는 경우 GPU 기반 추론도 활성화하세요. [Docker Model Runner 활성화하기](get-started.md#enable-docker-model-runner-in-docker-desktop)를 참고하세요.

1. `localhost`와 올바른 포트를 사용해 이전 절에 설명된 대로 상호 작용합니다.

```bash
#!/bin/sh

curl http://localhost:12434/engines/v1/chat/completions \
  -H "Content-Type: application/json" \
  -d '{
      "model": "ai/smollm2",
      "messages": [
          {
              "role": "system",
              "content": "You are a helpful assistant."
          },
          {
              "role": "user",
              "content": "Please write 500 words about the fall of Rome."
          }
      ]
  }'
```

### 호스트에서 Unix 소켓으로 요청하기

호스트에서 `curl`을 사용해 Docker 소켓을 통해 `chat/completions` OpenAI 엔드포인트를 호출하려면 다음과 같이 합니다.

```bash
#!/bin/sh

curl --unix-socket $HOME/.docker/run/docker.sock \
    localhost/exp/vDD4.40/engines/v1/chat/completions \
    -H "Content-Type: application/json" \
    -d '{
        "model": "ai/smollm2",
        "messages": [
            {
                "role": "system",
                "content": "You are a helpful assistant."
            },
            {
                "role": "user",
                "content": "Please write 500 words about the fall of Rome."
            }
        ]
    }'
```

### 스트리밍 응답

스트리밍 응답을 받으려면 `stream: true`를 설정합니다.

```bash
curl http://localhost:12434/engines/v1/chat/completions \
  -H "Content-Type: application/json" \
  -d '{
      "model": "ai/smollm2",
      "stream": true,
      "messages": [
          {"role": "user", "content": "Count from 1 to 10"}
      ]
  }'
```

## OpenAI SDK와 함께 사용하기

### Python

```python
from openai import OpenAI

client = OpenAI(
    base_url="http://localhost:12434/engines/v1",
    api_key="not-needed"  # DMR doesn't require an API key
)

response = client.chat.completions.create(
    model="ai/smollm2",
    messages=[
        {"role": "user", "content": "Hello!"}
    ]
)

print(response.choices[0].message.content)
```

### Node.js

```javascript
import OpenAI from 'openai';

const client = new OpenAI({
  baseURL: 'http://localhost:12434/engines/v1',
  apiKey: 'not-needed',
});

const response = await client.chat.completions.create({
  model: 'ai/smollm2',
  messages: [{ role: 'user', content: 'Hello!' }],
});

console.log(response.choices[0].message.content);
```

## 다음 단계

- [IDE 및 도구 통합](ide-integrations.md) - Cline, Continue, Cursor 및 기타 도구 구성
- [구성 옵션](configuration.md) - 컨텍스트 크기와 런타임 매개변수 조정
- [추론 엔진](inference-engines.md) - llama.cpp, vLLM, Diffusers 옵션 알아보기
