<!-- 원문: https://docs.docker.com/ai/docker-agent/features/chat-server/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 채팅 서버

_OpenAI 호환 Chat Completions API로 에이전트를 노출하여, 이미 OpenAI 방식을 지원하는 모든 도구에서 Docker Agent 에이전트를 구동할 수 있게 합니다._

## 개요

`docker agent serve chat` 명령은 하나 이상의 에이전트를 **OpenAI 호환 Chat Completions API**로 `/v1/chat/completions`와 `/v1/models`에 노출하는 HTTP 서버를 시작합니다. [Open WebUI](https://github.com/open-webui/open-webui), `curl`, OpenAI Python SDK, LangChain처럼 이미 OpenAI 프로토콜을 지원하는 클라이언트라면 별도의 맞춤 통합 없이 Docker Agent 에이전트를 구동할 수 있습니다.

```bash
# Single agent — exposed as the model `root`
$ docker agent serve chat agent.yaml

# Multi-agent config — every agent in the team becomes a model
$ docker agent serve chat ./team.yaml

# Pick a specific agent from a multi-agent config
$ docker agent serve chat ./team.yaml --agent reviewer

# Run an agent straight from the registry
$ docker agent serve chat myorg/agent:tag --listen 127.0.0.1:9090

# Require a Bearer token, sourced from an env var
$ docker agent serve chat agent.yaml --api-key-env CHAT_BEARER_TOKEN
```

!!! tip "Tip"

    **채팅 서버와 API 서버 중 무엇을 사용할지**

    Docker Agent를 기존 OpenAI 호환 도구(채팅 UI, IDE 통합, OpenAI SDK 클라이언트)에 연결하려면 **채팅 서버**를 사용하세요. 세션, 에이전트 실행, 도구 호출 확인, 스트리밍되는 런타임 이벤트를 완전히 제어하려면 [API 서버](../api-server/index.md)를 사용하세요.

## 엔드포인트

OpenAI 호환 엔드포인트는 OpenAI API 구성에 맞추어 `/v1` 접두사 아래에 있습니다. OpenAPI 명세는 인증 없이 찾을 수 있도록 최상위 수준에서 제공됩니다.

| 메서드 | 경로                   | 설명                                                                   |
| ------ | ---------------------- | ---------------------------------------------------------------------- |
| `GET`  | `/v1/models`           | 이 서버가 모델로 노출하는 에이전트 목록 표시                           |
| `POST` | `/v1/chat/completions` | 메시지를 보내고 완성 응답 받기(일반 또는 스트리밍)                     |
| `GET`  | `/openapi.json`        | 채팅 서버의 OpenAPI 명세                                               |

`POST /v1/chat/completions`의 모델 식별자는 **에이전트 이름**입니다. 단일 에이전트 구성에서는 보통 `root`이며, 다중 에이전트 구성에서는 이름이 지정된 각 에이전트가 선택 가능한 개별 모델이 됩니다.

## 빠른 시작

```bash
# 1. Start the server
$ docker agent serve chat agent.yaml
Listening on 127.0.0.1:8083
OpenAI-compatible chat completions endpoint: http://127.0.0.1:8083/v1/chat/completions

# 2. List exposed agents (models)
$ curl http://127.0.0.1:8083/v1/models
{"object":"list","data":[{"id":"root","object":"model","owned_by":"docker-agent"}]}

# 3. Send a chat request
$ curl http://127.0.0.1:8083/v1/chat/completions \
    -H 'Content-Type: application/json' \
    -d '{
      "model": "root",
      "messages": [{"role": "user", "content": "Hello!"}]
    }'
```

### 스트리밍

요청 본문에 `"stream": true`를 설정하면 OpenAI 형식의 `chat.completion.chunk` 델타를 Server-Sent Events(SSE) 스트림으로 받습니다.

```bash
$ curl -N http://127.0.0.1:8083/v1/chat/completions \
    -H 'Content-Type: application/json' \
    -d '{
      "model": "root",
      "stream": true,
      "messages": [{"role": "user", "content": "Stream a poem"}]
    }'
```

### OpenAI Python SDK로 구동하기

전송 형식이 OpenAI와 호환되므로, 어떤 OpenAI 클라이언트든 채팅 서버의 `base_url`을 가리키게 하고 에이전트 이름을 모델로 사용하면 됩니다.

```python
from openai import OpenAI

client = OpenAI(
    base_url="http://127.0.0.1:8083/v1",
    api_key="not-needed-when-no-api-key-flag",  # required by the SDK, ignored if no auth
)

resp = client.chat.completions.create(
    model="root",
    messages=[{"role": "user", "content": "Hello!"}],
)
print(resp.choices[0].message.content)
```

## 서버 측 대화 캐싱

기본적으로 서버는 **상태를 저장하지 않습니다**. OpenAI의 API와 똑같이 모든 요청에 전체 메시지 기록이 들어 있어야 합니다. 서버 측 캐싱을 활성화하려면 `--conversations-max`를 양수 값으로 설정한 다음, 각 요청에 변하지 않는 `X-Conversation-Id` 헤더를 보내세요.

```bash
$ docker agent serve chat agent.yaml --conversations-max 100 --conversation-ttl 30m
```

```bash
$ curl http://127.0.0.1:8083/v1/chat/completions \
    -H 'Content-Type: application/json' \
    -H 'X-Conversation-Id: my-thread-1' \
    -d '{
      "model": "root",
      "messages": [{"role": "user", "content": "Remember my name is Alice"}]
    }'

$ curl http://127.0.0.1:8083/v1/chat/completions \
    -H 'Content-Type: application/json' \
    -H 'X-Conversation-Id: my-thread-1' \
    -d '{
      "model": "root",
      "messages": [{"role": "user", "content": "What is my name?"}]
    }'
```

캐시된 대화는 `--conversation-ttl` 동안 활동이 없거나 캐시 항목 수가 `--conversations-max`에 도달하면 제거됩니다(가장 오래된 항목부터 제거).

### 실패에 안전한 캐싱

에이전트 실행이 실패하면(예: 모델이 오류를 반환하거나 `--request-timeout`이 실행을 중단하는 경우) 대화 캐시는 **업데이트되지 않습니다**. 서버는 각 요청을 처리하기 전에 캐시된 세션을 복제하고, 에이전트 실행이 성공적으로 완료된 경우에만 업데이트된 세션을 커밋합니다.

서버는 최종 JSON 응답이나 종료 SSE 이벤트(오류, 종료 이유, 사용량, `[DONE]`)를 보내기 전에 해당 턴을 커밋하거나 롤백하고 대화를 해제합니다. 그러면 같은 `X-Conversation-Id`를 사용하는 후속 요청을 진행할 수 있습니다. 활성 실행과 겹치는 요청은 `409 Conflict`를 받습니다.

실행 실패가 보고되면 캐시된 기록은 변경되지 않으므로, 같은 `X-Conversation-Id`로 재시도하면 마지막으로 성공한 턴에서 시작합니다. 이때 도구의 부수 효과는 되돌려지지 않습니다.

성공한 실행은 응답 쓰기에 실패하거나 클라이언트 연결이 끊어지더라도 커밋됩니다. 응답이 손실되거나, 전송 중에 타임아웃되거나, 불완전하면 클라이언트는 해당 턴이 성공했는지 알 수 없을 수 있습니다. 재시도하면 턴과 그 도구가 다시 실행될 수 있습니다. 대화 ID는 멱등성 키가 아니며, 서버는 정확히 한 번의 실행을 보장하지 않습니다.

## 인증

채팅 서버는 기본적으로 루프백에 바인딩합니다. 루프백이 아닌 `--listen` 주소에는 `--api-key`, `--api-key-env` 또는 명시적인 `--insecure-no-auth` 재정의가 필요합니다. `--api-key-env`로 선택한 환경 변수는 설정되어 있고 비어 있지 않아야 합니다.

Bearer 토큰을 요구하려면 `--api-key`(리터럴 값) 또는 `--api-key-env`(값을 담고 있는 환경 변수의 이름)를 전달하세요.

```bash
$ docker agent serve chat agent.yaml --api-key-env CHAT_BEARER_TOKEN
```

그러면 클라이언트는 `/v1/*`에 대한 모든 요청에 `Authorization: Bearer <token>` 헤더를 보내야 합니다. 키가 설정되면 `/v1/models`와 `/v1/chat/completions`가 모두 보호됩니다.

!!! warning "Warning"

    **공개 노출**

    기본 수신 주소는 `127.0.0.1:8083`입니다. `--api-key`, `--api-key-env` 또는 `--insecure-no-auth`를 제공하지 않으면 루프백이 아닌 바인딩은 거부됩니다. 안전하지 않은 재정의는 신뢰할 수 있는 인증 경계 뒤에서만 사용하세요.

## 도구 안전성

채팅 서버는 `--safety`, 에이전트 구성, 런타임 구성, `restricted` 순서로 안전 정책을 결정합니다. 캐시된 대화는 이전 정책과 서버 정책 중 더 제한적인 쪽을 유지하므로, 서버 정책이 더 엄격해진 뒤에 대화를 이어 가더라도 권한을 다시 얻을 수 없습니다.

## CORS

CORS는 **기본적으로 비활성화**되어 있습니다. 브라우저 기반 클라이언트가 서버를 호출하도록 허용하려면 `--cors-origin`을 허용할 정확한 출처(스킴 + 호스트 + 포트)로 설정하세요.

```bash
$ docker agent serve chat agent.yaml --cors-origin https://my-ui.example.com
```

## CLI 플래그

```bash
docker agent serve chat <agent-file>|<registry-ref> [flags]
```

모든 플래그, 기본값, 공유 런타임 옵션은 [CLI 레퍼런스](../cli/index.md#docker-agent-serve-chat)를 참고하세요.

!!! note "Note"

    **`--max-request-size`가 적용되는 범위와 적용되지 않는 범위**

    이는 직렬화된 인바운드 HTTP 요청 본문 하나에 대한 유한한 프로세스 전체 상한입니다. 모델의 컨텍스트 창 한도가 아니며, 값을 높여도 공급자/모델이 허용하는 양이나 로컬 첨부 파일/프롬프트 파일의 최대 크기가 늘어나지 않습니다. 상한이 크면 인증되지 않았거나 악의적인 클라이언트의 요청마다 서버가 더 많은 메모리를 버퍼에 쓰게 되므로, 배포의 노출 정도를 함께 고려하세요. 이 서버 앞에 리버스 프록시나 게이트웨이가 있으면 이 플래그와 관계없이 자체적으로 더 낮은 상한을 적용할 수 있습니다. 전체 진단 방법은 [문제 해결: HTTP 413](../../guides/troubleshooting/index.md#http-413-request-body-too-large)을 참고하세요.

## 이미지 입력

메시지에는 `text`와 함께 OpenAI 방식의 `image_url` 콘텐츠 부분을 포함할 수 있습니다.

```json
{"type": "image_url", "image_url": {"url": "data:image/png;base64,..."}}
```

`data:` URL은 이미지 바이트를 JSON 본문에 직접 포함하므로, base64로 인코딩된 크기가 다른 요청 콘텐츠와 마찬가지로 위의 `--max-request-size`에 산입됩니다. 원격 `http(s)://` URL은 채팅 서버가 직접 가져오지 않고 선택한 모델 제공자에게 그대로 전달됩니다. 작동 여부는 해당 제공자와 모델에 따라 다릅니다. 원격 URL을 직접 받는 경우도 있고, `data:` URL만 받는 경우도 있으며, 이미지를 지원하지 않는 제공자/모델은 해당 부분을 버립니다. 원격 이미지 URL을 어디서나 가져오거나 렌더링할 것이라고 가정하지 말고, 구성한 특정 제공자/모델에서 확인하세요.

## Open WebUI 통합

Open WebUI는 모든 OpenAI 호환 엔드포인트와 통신할 수 있습니다. Docker Agent를 연결하는 방법은 다음과 같습니다.

1. 채팅 서버를 시작합니다. 필요하면 인증을 사용합니다.

    ```bash
    $ docker agent serve chat agent.yaml \
        --listen 127.0.0.1:8083 \
        --cors-origin http://localhost:3000 \
        --api-key-env OPEN_WEBUI_TOKEN
    ```

2. Open WebUI에서 OpenAI 호환 연결을 추가합니다.

    - **API Base URL:** `http://127.0.0.1:8083/v1`
    - **API Key:** `OPEN_WEBUI_TOKEN`의 값

3. 구성의 각 에이전트가 선택 가능한 모델로 나타납니다.

!!! note "Note"

    **함께 보기**

    Docker Agent 네이티브 HTTP API(세션, 도구 호출 확인, 런타임 이벤트)는 [API 서버](../api-server/index.md)를 참고하세요. 전체 CLI 플래그 문서는 [CLI 레퍼런스](../cli/index.md#docker-agent-serve-chat)를 참고하세요.
