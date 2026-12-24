<!-- 원문: https://docs.docker.com/ai/docker-agent/tools/a2a/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# A2A 도구

_Agent-to-Agent 프로토콜을 통해 원격 에이전트에 연결합니다._

## 개요

A2A 도구는 A2A(Agent-to-Agent) 프로토콜로 노출된 원격 에이전트에 연결합니다. 같은 구성에 선언된 로컬 에이전트만 대상으로 하는 [`handoff`](../handoff/index.md)와 달리, `a2a`는 네트워크에서 실행 중인 에이전트에 접근합니다.

## 구성

```yaml
toolsets:
  - type: a2a
    url: "http://localhost:8082"
    allow_private_ips: true # Only for trusted local or internal agents
    # Optional: prefix for each remote skill's tool name
    name: research_agent
    # Optional: custom HTTP headers (typically for auth)
    headers:
      Authorization: "Bearer ${env.A2A_TOKEN}"
      X-Tenant: "acme"
```

구성된 헤더는 호출 요청을 인증하지만 에이전트 카드를 가져올 때는 전송되지 않습니다. 따라서 현재 도구는 에이전트 카드 엔드포인트까지 보호하는 `docker agent serve a2a --auth-token`으로 보호된 서버를 검색할 수 없습니다.

`url`은 `/.well-known/agent-card.json`을 검색하는 데 사용되는 서버 기본 URL입니다. 로컬 서버와 사설 IP 서버에는 `allow_private_ips: true`가 필요합니다.

이 도구 세트는 A2A 1.0 에이전트 카드와 기존 0.3 카드를 모두 읽습니다. 0.3 카드의 경우 기본 `url`과 완전한 `additionalInterfaces` 항목이 카드의 인터페이스로 취급되며, `url`이나 `transport`가 없는 추가 항목은 건너뜁니다. URL이나 프로토콜 바인딩이 없는 `supportedInterfaces` 항목이 있는 1.0 카드는 형식이 잘못된 것으로 거부됩니다. 호출 헤더의 범위는 호출에 선택된 인터페이스의 출처로 한정됩니다.

## 속성

| 속성       | 타입             | 필수     | 설명                                                                                                     |
| ---------- | ---------------- | -------- | -------------------------------------------------------------------------------------------------------- |
| `url`      | string           | ✓        | A2A 서버 엔드포인트 URL입니다(스킴을 포함해야 함).                                                       |
| `name`     | string           | ✗        | 각 원격 스킬의 도구 이름에 붙는 접두사입니다. 없으면 스킬 ID나 이름을 사용하고, 스킬이 없는 카드는 에이전트 이름을 사용합니다. |
| `headers`  | map\[string\]string | ✗     | 에이전트 카드 검색이 아니라 호출 요청과 함께 보내는 추가 HTTP 헤더입니다(인증, 테넌트 선택, 추적에 유용). |

`allow_private_ips`는 선택적 불리언이며 기본값은 `false`입니다. 공개되지 않은 IP 주소에 대한 에이전트 카드 요청과 호출 요청을 허용하므로, 신뢰할 수 있는 내부 에이전트에만 활성화하세요.

Docker Desktop이 실행 중이면 조건에 맞는 요청은 환경 프록시 설정보다 먼저 Docker Desktop의 PAC 어댑터를 사용합니다. 표준 `HTTP_PROXY`, `HTTPS_PROXY`, `ALL_PROXY`, `NO_PROXY` 라우팅을 복원하려면 `DOCKER_AGENT_DISABLE_DESKTOP_PROXY=1`(또는 `true`, `yes`, `on`)로 설정하세요. `NO_PROXY`는 Docker Desktop PAC 선택을 우회하지 않습니다. Docker Agent는 PAC 파일이나 URL을 직접 평가하지 않습니다. [Docker Desktop 프록시](../fetch/index.md#docker-desktop-proxy)를 참고하세요.

## 시작 실패 동작

도구 세트를 시작하면 원격 에이전트의 카드(`/.well-known/agent-card.json`)를 가져옵니다. 이 요청이 정해진 재시도 가능 HTTP 상태(429 Too Many Requests, 408 Request Timeout, 500/502/503/504, 529(Anthropic 방식의 "overloaded")) 중 하나로 실패하면, Docker Agent는 에이전트 턴마다 카드를 다시 가져오는 대신 원격 MCP와 RAG 임베딩 호출이 사용하는 것과 같은 [제한된 지수 백오프 게이트](../rag/index.md#indexing-failures-retries-and-backoff)로 다음 시작 시도의 간격을 조절합니다. 이는 전체 5xx 범위가 아니라 고정된 목록입니다. 501, 505나 Cloudflare 520~527 계열처럼 덜 흔한 코드는 게이트를 작동시키지 않습니다. 서버가 제공한 `Retry-After` 헤더가 있으면 이를 따릅니다.

그 밖의 모든 경우는 빠르게 실패하며 인위적인 지연 없이 턴마다 다시 시도됩니다. DNS 실패, 연결 거부, SSRF로 차단된 사설 IP 대상(`allow_private_ips: true`가 설정되지 않은 경우), 형식이 잘못되었거나 파싱할 수 없는 에이전트 카드, 400/401/403/404/501 같은 재시도 불가능한 HTTP 상태가 여기에 해당합니다. 시작 중의 에이전트 카드 가져오기만 간격이 조절되며, 이미 시작된 도구 세트의 호출별 `SendStreamingMessage` 요청 실패는 조절되지 않습니다.

!!! tip "Tip"

    **함께 보기**

    A2A 프로토콜과 에이전트를 A2A 엔드포인트로 제공하는 방법에 대한 자세한 내용은 [A2A 프로토콜](../../features/a2a/index.md)을 참고하세요.
