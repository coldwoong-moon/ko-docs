<!-- 원문: https://docs.docker.com/ai/compose/models-and-compose/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Docker Compose 애플리케이션에서 AI 모델 정의하기

Compose를 사용하면 AI 모델을 애플리케이션의 핵심 구성 요소로 정의할 수 있으므로, 모델 의존성을 서비스와 나란히 선언하고 Compose 명세를 지원하는 모든 플랫폼에서 애플리케이션을 실행할 수 있습니다.

## 사전 요구 사항

- [Docker Model Runner(DMR)](https://docs.docker.com/ai/model-runner/#requirements)처럼 Compose 모델을 지원하는 플랫폼

## Compose 모델이란?

Compose `models`는 애플리케이션에서 AI 모델 의존성을 정의하는 표준화된 방법입니다. Compose 파일에서 [`models` 최상위 요소](../../reference/compose-file/models.md)를 사용하면 다음과 같이 할 수 있습니다.

- 애플리케이션에 필요한 AI 모델을 선언합니다.
- 모델 구성과 요구 사항을 지정합니다.
- 애플리케이션을 여러 플랫폼에서 이식할 수 있게 만듭니다.
- 플랫폼이 모델 프로비저닝과 수명 주기 관리를 처리하게 합니다.

## 기본 모델 정의

Compose 애플리케이션에서 모델을 정의하려면 `models` 최상위 요소를 사용합니다.

```yaml
services:
  chat-app:
    image: my-chat-app
    models:
      - llm

models:
  llm:
    model: ai/smollm2
```

이 예는 다음을 정의합니다.

- `llm`이라는 모델을 사용하는 `chat-app` 서비스
- `ai/smollm2` 모델 이미지를 참조하는 `llm`의 모델 정의

## 모델 구성 옵션

모델은 다양한 구성 옵션을 지원합니다.

```yaml
models:
  llm:
    model: ai/smollm2
    context_size: 1024
    runtime_flags:
      - "--a-flag"
      - "--another-flag=42"
```

일반적인 구성 옵션은 다음과 같습니다.

- `model`(필수): 모델의 OCI 아티팩트 식별자입니다. Compose가 모델 러너를 통해 가져와 실행하는 대상입니다.
- `context_size`: 모델의 최대 토큰 컨텍스트 크기를 정의합니다.

    !!! note "Note"

        모델마다 고유한 최대 컨텍스트 크기가 있습니다. 컨텍스트 길이를 늘릴 때는 하드웨어 제약을 고려하세요. 일반적으로 필요한 범위에서 컨텍스트 크기를 최대한 작게 유지하세요.

- `runtime_flags`: 모델을 시작할 때 추론 엔진에 전달하는 원시 명령줄 플래그의 목록입니다. 자주 사용하는 매개변수와 예는 [구성 옵션](https://docs.docker.com/ai/model-runner/configuration/)을 참고하세요.
- 확장 속성 `x-*`를 통해 플랫폼별 옵션을 사용할 수도 있습니다.

!!! tip "Tip"

    더 많은 예는 [일반적인 런타임 구성](#common-runtime-configurations) 절을 참고하세요.

## 서비스와 모델 바인딩

서비스는 짧은 문법과 긴 문법의 두 가지 방식으로 모델을 참조할 수 있습니다.

### 짧은 문법

짧은 문법은 모델을 서비스에 바인딩하는 가장 간단한 방법입니다.

```yaml
services:
  app:
    image: my-app
    models:
      - llm
      - embedding-model

models:
  llm:
    model: ai/smollm2
  embedding-model:
    model: ai/all-minilm
```

짧은 문법을 사용하면 플랫폼이 모델 이름을 바탕으로 환경 변수를 자동으로 생성합니다.

- `LLM_URL` - LLM 모델에 접근하는 URL
- `LLM_MODEL` - LLM 모델의 모델 식별자
- `EMBEDDING_MODEL_URL` - embedding-model에 접근하는 URL
- `EMBEDDING_MODEL_MODEL` - embedding-model의 모델 식별자

### 긴 문법

긴 문법을 사용하면 환경 변수 이름을 사용자 지정할 수 있습니다.

```yaml
services:
  app:
    image: my-app
    models:
      llm:
        endpoint_var: AI_MODEL_URL
        model_var: AI_MODEL_NAME
      embedding-model:
        endpoint_var: EMBEDDING_URL
        model_var: EMBEDDING_NAME

models:
  llm:
    model: ai/smollm2
  embedding-model:
    model: ai/all-minilm
```

이 구성을 사용하면 서비스는 다음을 받습니다.

- LLM 모델의 `AI_MODEL_URL`과 `AI_MODEL_NAME`
- 임베딩 모델의 `EMBEDDING_URL`과 `EMBEDDING_NAME`

## 플랫폼 이식성

Compose 모델을 사용하는 주요 이점 가운데 하나는 Compose 명세를 지원하는 여러 플랫폼 간의 이식성입니다.

### Docker Model Runner

[Docker Model Runner가 활성화](https://docs.docker.com/ai/model-runner/)된 경우는 다음과 같습니다.

```yaml
services:
  chat-app:
    image: my-chat-app
    models:
      llm:
        endpoint_var: AI_MODEL_URL
        model_var: AI_MODEL_NAME

models:
  llm:
    model: ai/smollm2
    context_size: 4096
    runtime_flags:
      - "--no-prefill-assistant"
```

Docker Model Runner는 다음과 같이 합니다.

- 지정한 모델을 로컬에서 가져와 실행합니다.
- 모델에 접근하는 엔드포인트 URL을 제공합니다.
- 서비스에 환경 변수를 주입합니다.

### 클라우드 제공자

Compose models 명세는 이식할 수 있습니다. Compose 명세를 구현하는 플랫폼은 `models` 최상위 요소를 지원할 수 있으므로 같은 Compose 파일을 서로 다른 인프라에서 실행할 수 있습니다. 클라우드별 동작은 확장 속성(`x-*`)으로 구성할 수 있습니다.

```yaml
services:
  chat-app:
    image: my-chat-app
    models:
      - llm

models:
  llm:
    model: ai/smollm2
    # Cloud-specific configurations
    x-cloud-options:
      - "cloud.instance-type=gpu-small"
      - "cloud.region=us-west-2"
```

플랫폼이 모델 정의를 처리하는 방식은 구현에 따라 다릅니다. 플랫폼은 다음과 같이 할 수 있습니다.

- 모델을 로컬에서 실행하는 대신 관리형 AI 서비스를 사용합니다.
- 플랫폼별 최적화와 확장을 적용합니다.
- 추가 모니터링과 로깅 기능을 제공합니다.
- 모델 버전 관리와 업데이트를 자동으로 처리합니다.

## 일반적인 런타임 구성

다음은 다양한 사용 사례에 대한 구성 예입니다.

### 개발

```yaml
services:
  app:
    image: app
    models:
      dev_model:
        endpoint_var: DEV_URL
        model_var: DEV_MODEL

models:
  dev_model:
    model: ai/model
    context_size: 4096
    runtime_flags:
      - "--verbose"                       # Set verbosity level to infinity
      - "--verbose-prompt"                # Print a verbose prompt before generation
      - "--log-prefix"                    # Enable prefix in log messages
      - "--log-timestamps"                # Enable timestamps in log messages
      - "--log-colors"                    # Enable colored logging
```

### 추론을 비활성화한 보수적인 구성

```yaml
services:
  app:
    image: app
    models:
      conservative_model:
        endpoint_var: CONSERVATIVE_URL
        model_var: CONSERVATIVE_MODEL

models:
  conservative_model:
    model: ai/model
    context_size: 4096
    runtime_flags:
      - "--temp"                # Temperature
      - "0.1"
      - "--top-k"               # Top-k sampling
      - "1"
      - "--reasoning-budget"    # Disable reasoning
      - "0"
```

### 무작위성이 높은 창의적인 구성

```yaml
services:
  app:
    image: app
    models:
      creative_model:
        endpoint_var: CREATIVE_URL
        model_var: CREATIVE_MODEL

models:
  creative_model:
    model: ai/model
    context_size: 4096
    runtime_flags:
      - "--temp"                # Temperature
      - "1"
      - "--top-p"               # Top-p sampling
      - "0.9"
```

### 매우 결정적인 구성

```yaml
services:
  app:
    image: app
    models:
      deterministic_model:
        endpoint_var: DET_URL
        model_var: DET_MODEL

models:
  deterministic_model:
    model: ai/model
    context_size: 4096
    runtime_flags:
      - "--temp"                # Temperature
      - "0"
      - "--top-k"               # Top-k sampling
      - "1"
```

### 동시 처리

```yaml
services:
  app:
    image: app
    models:
      concurrent_model:
        endpoint_var: CONCURRENT_URL
        model_var: CONCURRENT_MODEL

models:
  concurrent_model:
    model: ai/model
    context_size: 2048
    runtime_flags:
      - "--threads"             # Number of threads to use during generation
      - "8"
      - "--mlock"               # Lock memory to prevent swapping
```

### 어휘가 풍부한 모델

```yaml
services:
  app:
    image: app
    models:
      rich_vocab_model:
        endpoint_var: RICH_VOCAB_URL
        model_var: RICH_VOCAB_MODEL

models:
  rich_vocab_model:
    model: ai/model
    context_size: 4096
    runtime_flags:
      - "--temp"                # Temperature
      - "0.1"
      - "--top-p"               # Top-p sampling
      - "0.9"
```

### 임베딩

`/v1/embeddings` 엔드포인트에서 임베딩 모델을 사용할 때는 모델이 올바르게 구성되도록 `--embeddings` 런타임 플래그를 포함해야 합니다.

```yaml
services:
  app:
    image: app
    models:
      embedding_model:
        endpoint_var: EMBEDDING_URL
        model_var: EMBEDDING_MODEL

models:
  embedding_model:
    model: ai/all-minilm
    context_size: 2048
    runtime_flags:
      - "--embeddings"          # Required for embedding models
```

## 레퍼런스

- [`models` 최상위 요소](../../reference/compose-file/models.md)
- [`models` 속성](../../reference/compose-file/container-spec.md#models)
- [Docker Model Runner 문서](https://docs.docker.com/ai/model-runner/)
- [구성 옵션](https://docs.docker.com/ai/model-runner/configuration/) - 컨텍스트 크기와 런타임 매개변수
- [추론 엔진](https://docs.docker.com/ai/model-runner/inference-engines/) - llama.cpp와 vLLM 세부 정보
- [API 레퍼런스](https://docs.docker.com/ai/model-runner/api-reference/) - OpenAI 및 Ollama 호환 API
