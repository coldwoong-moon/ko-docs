<!-- 원문: https://docs.docker.com/ai/docker-agent/providers/local/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 로컬 모델(Ollama, vLLM, LocalAI, Nativ)

_개인 정보 보호, 오프라인 사용 또는 비용 절감을 위해 로컬에서 호스팅되는 모델로 Docker Agent를 실행합니다._

## 개요

Docker Agent는 모든 OpenAI 호환 로컬 모델 서버에 연결할 수 있습니다. 이 가이드에서는 가장 널리 쓰이는 옵션을 다룹니다.

- **Ollama**: 사용하기 쉬운 로컬 모델 실행기
- **vLLM**: 고성능 추론 서버
- **LocalAI**: 다양한 백엔드를 위한 OpenAI 호환 API
- [**Nativ**](../nativ/index.md): Apple Silicon의 로컬 MLX 모델

!!! tip "Tip"

    **Docker Model Runner**

    로컬 모델을 가장 쉽게 사용하려면 Docker Desktop에 내장되어 있어 추가 설정이 필요 없는 [Docker Model Runner](../dmr/index.md)를 고려하세요.

## Ollama

Ollama는 LLM을 로컬에서 실행하는 데 널리 쓰이는 도구입니다. Docker Agent에는 쉽게 구성할 수 있도록 `ollama` 별칭이 내장되어 있습니다.

### 설정

1. [ollama.ai](https://ollama.ai/)에서 Ollama를 설치합니다.
2. 모델을 가져옵니다.

    ```bash
    ollama pull llama3.2
    ollama pull qwen2.5-coder
    ```

3. Ollama 서버를 시작합니다(보통 자동으로 실행됩니다).

    ```bash
    ollama serve
    ```

### 구성

내장 `ollama` 별칭을 사용합니다.

```yaml
agents:
  root:
    model: ollama/llama3.2
    description: Local assistant
    instruction: You are a helpful assistant.
```

`ollama` 별칭은 자동으로 다음을 사용합니다.

- **기본 URL:** `http://localhost:11434/v1`
- **API 유형:** OpenAI 호환
- **API 키 불필요**

### 사용자 지정 포트 또는 호스트

Ollama가 다른 호스트나 포트에서 실행되는 경우에는 다음과 같이 합니다.

```yaml
models:
  my_ollama:
    provider: ollama
    model: llama3.2
    base_url: http://192.168.1.100:11434/v1

agents:
  root:
    model: my_ollama
    description: Remote Ollama assistant
    instruction: You are a helpful assistant.
```

### 인기 있는 Ollama 모델

| 모델            | 크기 | 적합한 용도              |
| ---------------- | ---- | --------------------- |
| `llama3.2`       | 3B   | 범용, 빠름 |
| `llama3.1`       | 8B   | 더 나은 추론      |
| `qwen2.5-coder`  | 7B   | 코드 생성       |
| `mistral`        | 7B   | 범용       |
| `codellama`      | 7B   | 코드 작업            |
| `deepseek-coder` | 6.7B | 코드 생성       |

## vLLM

vLLM은 처리량에 최적화된 고성능 추론 서버입니다.

### 설정

```bash
# Install vLLM
pip install vllm

# Start the server
python -m vllm.entrypoints.openai.api_server \
  --model meta-llama/Llama-3.2-3B-Instruct \
  --port 8000
```

### 구성

```yaml
providers:
  vllm:
    api_type: openai_chatcompletions
    base_url: http://localhost:8000/v1

agents:
  root:
    model: vllm/meta-llama/Llama-3.2-3B-Instruct
    description: vLLM-powered assistant
    instruction: You are a helpful assistant.
```

## LocalAI

LocalAI는 다양한 백엔드와 함께 작동하는 OpenAI 호환 API를 제공합니다.

### 설정

```bash
# Run with Docker
docker run -p 8080:8080 --name local-ai \
  -v ./models:/models \
  localai/localai:latest-cpu
```

### 구성

```yaml
providers:
  localai:
    api_type: openai_chatcompletions
    base_url: http://localhost:8080/v1

agents:
  root:
    model: localai/gpt4all-j
    description: LocalAI assistant
    instruction: You are a helpful assistant.
```

## 일반 사용자 지정 제공자

모든 OpenAI 호환 서버에는 다음과 같이 합니다.

```yaml
providers:
  my_server:
    api_type: openai_chatcompletions
    base_url: http://localhost:8000/v1
    # token_key: MY_API_KEY  # if auth required

agents:
  root:
    model: my_server/model-name
    description: Custom server assistant
    instruction: You are a helpful assistant.
```

## 성능 팁

!!! note "Note"

    **로컬 모델 고려 사항**

    - **메모리:** 모델이 클수록 더 많은 RAM/VRAM이 필요합니다. 7B 모델에는 일반적으로 8~16GB의 RAM이 필요합니다.
    - **GPU:** GPU 가속은 속도를 크게 향상합니다. 서버의 GPU 지원 여부를 확인하세요.
    - **컨텍스트 길이:** 로컬 모델은 클라우드 모델보다 컨텍스트 윈도가 작은 경우가 많습니다.
    - **도구 호출:** 모든 로컬 모델이 함수/도구 호출을 지원하는 것은 아닙니다. 모델의 기능을 테스트하세요.

## 예시: 오프라인 개발 에이전트

```yaml
agents:
  developer:
    model: ollama/qwen2.5-coder
    description: Offline code assistant
    instruction: |
      You are a software developer working offline.
      Focus on code quality and clear explanations.
    max_iterations: 20
    toolsets:
      - type: filesystem
      - type: shell
      - type: think
      - type: todo
```

## 문제 해결

### 연결 거부됨

모델 서버가 실행 중이고 액세스할 수 있는지 확인하세요.

```bash
curl http://localhost:11434/v1/models  # Ollama
curl http://localhost:8000/v1/models   # vLLM
```

### 모델을 찾을 수 없음

모델이 다운로드되어 사용할 수 있는지 확인하세요.

```bash
ollama list  # List available Ollama models
```

### 느린 응답

- GPU 가속이 활성화되어 있는지 확인합니다.
- 더 작은 모델을 사용해 봅니다.
- 구성에서 `max_tokens`를 줄입니다.
