<!-- 원문: https://docs.docker.com/reference/cli/docker/model/gateway/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# docker model gateway

| 설명 | OpenAI 호환 LLM 게이트웨이 실행 |
| - | - |
| **사용법** | `docker model gateway` |

## 설명

`docker model gateway`는 구성된 하나 이상의 LLM 공급자로 요청을 라우팅하는 로컬 OpenAI 호환 HTTP 게이트웨이를 시작합니다. Docker Model Runner를 일급 공급자로 지원하며, Ollama, OpenAI, Anthropic, Groq, Mistral, Azure OpenAI와 그 밖의 많은 OpenAI 호환 엔드포인트도 지원합니다.

게이트웨이는 모델 목록, 공급자 라우팅, 부하 분산, 재시도, 폴백을 선언하는 YAML 파일로 구성합니다.

### 구성 파일 형식

```yaml
model_list:
  - model_name: <alias exposed to clients>
    params:
      model: <provider>/<upstream-model-name>
      api_base: <optional base URL override>
      api_key: <optional key or os.environ/VAR_NAME>

general_settings:
  master_key: <optional API key required by clients>
  num_retries: <optional integer, default 0>
  fallbacks:
    - <primary-alias>: [<fallback-alias>, ...]
```

`params` 아래의 `model` 필드는 `provider/model-name` 형식을 사용합니다. 지원되는 공급자 접두사는 `docker_model_runner`, `openai`, `anthropic`, `ollama`, `groq`, `mistral`, `together_ai`, `deepseek`, `fireworks_ai`, `openrouter`, `perplexity`, `xai`, `nvidia_nim`, `cerebras`, `sambanova`, `deepinfra`, `azure`, `azure_ai`, `vllm`, `lm_studio`, `huggingface`입니다.

API 키는 인라인으로, `os.environ/VAR_NAME` 참조로, 또는 `${VAR_NAME}` 참조로 제공할 수 있습니다. 게이트웨이는 잘 알려진 환경 변수(예: `OPENAI_API_KEY`, `ANTHROPIC_API_KEY`)를 자동으로 확인합니다.

## 옵션

| 옵션 | 기본값 | 설명 |
| - | - | - |
| `-c, --config` |  | YAML 구성 파일의 경로 |
| `--host` | `0.0.0.0` | 바인딩할 호스트 주소 |
| `-p, --port` | `4000` | 수신 대기할 포트 |
| `-v, --verbose` |  | 자세한(디버그) 로깅 활성화 |

## 예제

### 요청을 Docker Model Runner로 라우팅하기

```yaml
model_list:
  - model_name: smollm2
    params:
      model: docker_model_runner/ai/smollm2
      api_base: http://localhost:12434/engines/llama.cpp/v1
```

```console
$ docker model gateway --config config.yaml
```

게이트웨이는 `http://0.0.0.0:4000`에서 시작됩니다. OpenAI 호환 클라이언트를 사용해 요청을 보냅니다.

```console
$ curl http://localhost:4000/v1/chat/completions \
    -H "Content-Type: application/json" \
    -d '{
      "model": "smollm2",
      "messages": [{"role": "user", "content": "Hello"}]
    }'
```

### 폴백을 사용해 여러 공급자로 요청 라우팅하기

```yaml
model_list:
  - model_name: fast
    params:
      model: groq/llama-3.1-8b-instant
      api_key: os.environ/GROQ_API_KEY
  - model_name: smart
    params:
      model: openai/gpt-4o
      api_key: os.environ/OPENAI_API_KEY
  - model_name: local
    params:
      model: docker_model_runner/ai/smollm2
      api_base: http://localhost:12434/engines/llama.cpp/v1

general_settings:
  num_retries: 2
  fallbacks:
    - fast: [local]
    - smart: [fast, local]
```

```console
$ docker model gateway --config config.yaml --port 8080
```

### API 키로 게이트웨이 보호하기

```yaml
model_list:
  - model_name: smollm2
    params:
      model: docker_model_runner/ai/smollm2
      api_base: http://localhost:12434/engines/llama.cpp/v1

general_settings:
  master_key: os.environ/GATEWAY_API_KEY
```

```console
$ GATEWAY_API_KEY=my-secret docker model gateway --config config.yaml
```

그러면 클라이언트는 키를 Bearer 토큰으로 또는 `x-api-key` 헤더로 전달해야 합니다.

```console
$ curl http://localhost:4000/v1/chat/completions \
    -H "Content-Type: application/json" \
    -d '{"model": "smollm2", "messages": [{"role": "user", "content": "Hi"}]}'
```

### 사용자 지정 호스트와 포트 사용하기

```console
$ docker model gateway --config config.yaml --host 127.0.0.1 --port 9000
```

### 디버그 로깅 활성화하기

```console
$ docker model gateway --config config.yaml --verbose
```
