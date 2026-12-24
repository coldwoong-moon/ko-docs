<!-- 원문: https://docs.docker.com/ai/docker-agent/providers/nativ/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Nativ

_Apple Silicon에서 Nativ가 제공하는 로컬 MLX 모델로 Docker Agent를 실행합니다._

## 개요

[Nativ](https://github.com/Blaizzy/nativ)는 MLX 모델을 로컬에서 다운로드하고 제공하는 macOS 앱입니다. Docker Agent는 [제공자 정의](../custom/index.md)를 통해 Nativ의 OpenAI 호환 API에 연결합니다. 내장 `nativ` 별칭이나 추가 제공자 플러그인은 필요하지 않습니다.

Nativ에는 Apple Silicon과 macOS 26 이상이 필요합니다. 모델을 다운로드하려면 네트워크 액세스가 필요하며, 모델을 다운로드한 후에는 추론이 로컬에서 실행됩니다.

## 설정

1. [릴리스](https://github.com/Blaizzy/nativ/releases/latest)에서 또는 Homebrew로 Nativ를 설치합니다.

    ```bash
    $ brew install --cask nativ
    ```

2. Nativ를 실행하고 초기 설정을 완료합니다. **Models**에서 호환되는 언어 모델을 다운로드하고 선택합니다. 처음에 작은 모델을 다운로드하려면 토크나이저 파일을 포함하여 약 **351 MB**인 [`mlx-community/Qwen3-0.6B-4bit`](https://huggingface.co/mlx-community/Qwen3-0.6B-4bit)를 사용하세요.
3. Nativ의 **Developer** 페이지나 메뉴 막대 컨트롤에서 서버를 시작합니다. Docker Agent를 사용하는 동안 Nativ를 계속 실행해 두세요. 기본 OpenAI 기본 URL은 `http://127.0.0.1:8080/v1`입니다. Developer 페이지에는 구성된 호스트, 포트, 엔드포인트, 로그가 표시됩니다.
4. 서버가 응답하는지 확인합니다.

    ```bash
    $ curl http://127.0.0.1:8080/health
    $ curl http://127.0.0.1:8080/v1/models
    ```

서버 인증을 활성화했다면 구성된 Bearer 토큰을 요청에 포함하세요. 아래의 [인증](#authentication)을 참고하세요.

## 구성

다음 내용을 `nativ.yaml`로 저장합니다.

```yaml
providers:
  nativ:
    api_type: openai_chatcompletions
    base_url: http://127.0.0.1:8080/v1
    provider_opts:
      extra_body:
        enable_thinking: false

models:
  tiny:
    provider: nativ
    model: mlx-community/Qwen3-0.6B-4bit
    temperature: 0
    max_tokens: 256

agents:
  root:
    model: tiny
    description: Local chat assistant using Nativ on Apple Silicon
    instruction: You are a concise helpful assistant. Answer directly.
```

짧은 채팅 요청을 실행합니다.

```bash
$ docker agent run nativ.yaml --exec "What is the capital of France? Answer with only the city name."
```

사본은 [`examples/nativ.yaml`](https://github.com/docker/docker-agent/blob/main/examples/nativ.yaml)에 있습니다. 다른 모델을 선택했다면 다운로드한 모델의 저장소 ID를 `models.tiny.model`에 사용하세요. Nativ의 포트를 변경했다면 `base_url`을 업데이트하세요.

`provider_opts.extra_body.enable_thinking: false`는 Nativ의 요청 수준 추론 제어를 서버로 전송합니다. 이렇게 하면 적은 출력 예산을 추론에 소모하지 않습니다. 그대로 전달되는 다른 설정은 [추가 요청 본문](../../configuration/models/index.md#extra-request-body)을 참고하세요.

Nativ는 OpenAI Responses API도 제공합니다. 이를 사용하려면 `providers.nativ.api_type`을 `openai_responses`로 변경하고 기본 URL은 그대로 유지하세요. Docker Agent는 Responses 요청에 `provider_opts.extra_body`를 전달하지 않으므로, 위의 thinking 재정의는 Chat Completions에만 적용됩니다. 이 요청 수준 제어가 필요하면 Chat Completions를 사용하세요. Responses를 사용할 때는 Nativ의 서버 기본값을 확인하고, thinking이 활성화되어 있으면 출력 예산을 더 크게 잡으세요.

## 인증

Nativ에서 서버 API 키를 활성화했다면 `providers.nativ` 아래에 `token_key: NATIV_API_KEY`를 추가하고 해당 환경 변수를 같은 키로 설정하세요.

```bash
$ export NATIV_API_KEY=your-server-api-key
$ curl http://127.0.0.1:8080/v1/models -H "Authorization: Bearer $NATIV_API_KEY"
$ docker agent run nativ.yaml --exec "Hello"
```

`token_key`는 토큰 값 자체가 아니라 환경 변수의 이름을 지정합니다. 서버 인증이 비활성화되어 있으면 생략하세요. Nativ의 서버 키는 접근이 제한된(gated) 모델을 다운로드하는 데 사용하는 Hugging Face 토큰과는 별개입니다.

## 도구 호출

이 예시는 채팅 전용입니다. Nativ의 API는 도구 호출을 지원하지만, 안정성은 모델, 지시문, 도구 스키마에 따라 달라집니다. 0.6B 모델은 연결을 테스트하는 데는 유용하지만 믿고 쓸 만한 코딩 에이전트는 아닙니다. 도구를 사용하라고 지시해도 도구를 무시하거나 잘못된 답을 내놓을 수 있습니다.

파일 시스템 도구나 셸 도구를 추가하기 전에 도구 호출이 가능한 모델을 선택하고, 모델이 올바른 인수로 도구를 호출하고 반환된 결과를 사용하는지 테스트하세요. 도구 설명과 매개변수 스키마를 명확하게 작성하고, 도구 승인을 유지하세요. 구성 방법은 [도구](../../concepts/tools/index.md)를 참고하세요.

## 문제 해결

- **연결 거부됨:** Nativ의 서버를 시작하고 Developer 페이지에서 호스트와 포트를 확인하세요. 앱을 설치하는 것만으로는 API를 사용할 수 없습니다.
- **모델을 찾을 수 없음:** 모델이 다운로드되었는지 확인하고 정확한 저장소 ID를 사용하세요. `/v1/models`와 Nativ의 서버 로그를 확인하세요.
- **인증되지 않음:** `NATIV_API_KEY`를 Nativ에 구성된 서버 키와 일치시키거나, 인증이 비활성화되어 있으면 `token_key`를 제거하세요.
- **토큰 제한 전에 답변이 없음:** 아주 작은 모델에서는 thinking을 비활성화된 상태로 두고, 더 긴 응답이 필요한 모델에서는 `max_tokens`를 늘리세요.
- **Docker Agent가 컨테이너에서 실행됨:** 컨테이너 로컬의 `127.0.0.1`은 Mac을 가리키지 않습니다. Docker Desktop에서는 `http://host.docker.internal:8080/v1`을 사용하고, Nativ가 컨테이너에서 도달할 수 있는 인터페이스에서 수신 대기하는지 확인하세요. 서버를 루프백 너머로 노출하기 전에 인증을 활성화하세요. 바인드 주소를 변경하면 서버가 LAN에 노출될 수 있습니다.

서버 제어와 엔드포인트에 대한 자세한 내용은 Nativ의 [Developer 문서](https://github.com/Blaizzy/nativ/blob/main/Docs/features/developer.md)를 참고하세요.
