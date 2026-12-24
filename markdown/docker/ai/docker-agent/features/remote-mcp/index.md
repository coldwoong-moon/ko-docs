<!-- 원문: https://docs.docker.com/ai/docker-agent/features/remote-mcp/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 원격 MCP 서버

_내장 OAuth 인증을 갖춘 원격 MCP 서버를 통해 Docker Agent를 클라우드 서비스에 연결합니다._

## 개요

Docker Agent는 **Streamable HTTP**, **SSE**(Server-Sent Events), **Unix 도메인 소켓**을 통한 원격 MCP 서버 연결을 지원합니다. Streamable HTTP는 현재 대부분의 호스팅된 MCP 서버에 권장되는 전송 방식입니다. 널리 쓰이는 많은 서비스가 OAuth를 사용하는 MCP 엔드포인트를 제공하며, Docker Agent가 인증 흐름을 자동으로 처리합니다.

```yaml
toolsets:
  - type: mcp
    remote:
      url: "https://mcp.linear.app/mcp"
      transport_type: "streamable"
```

## Unix 도메인 소켓

로컬 Unix 소켓에서 수신 대기하는 MCP 서버에 연결하려면 `unix://` URL을 사용하세요. 컨테이너 안에서 Docker Agent를 실행하면서 바인드 마운트한 소켓을 통해 호스트의 MCP 서버를 노출할 때 유용합니다.

```yaml
toolsets:
  - type: mcp
    remote:
      url: "unix:///tmp/mcp-notify.sock"
      transport_type: "streamable"
```

`unix://` 뒤의 경로는 소켓 파일의 절대 경로입니다. 구성된 `headers`는 소켓 연결을 통해 전달됩니다. Unix 소켓 URL에서는 OAuth 검색을 지원하지 않습니다.

!!! tip "Tip"

    **OAuth 흐름**

    OAuth가 필요한 원격 MCP 서버에 연결하면 Docker Agent가 인증을 위해 브라우저를 자동으로 엽니다. 토큰은 이후 세션을 위해 캐시됩니다.

!!! tip "Tip"

    **인증 대화 상자 취소하기**

    OAuth 인증 대화 상자를 닫으면 요청이 깔끔하게 취소되며 프롬프트가 반복해서 나타나지 않습니다. 에이전트는 인증이 거부되었다고 보고합니다. 다시 시도하려면 서버를 다시 활성화하거나 흐름을 시작한 요청을 반복하면 됩니다.

## 구성

```yaml
toolsets:
  - type: mcp
    remote:
      url: "https://mcp.example.com/mcp"
      transport_type: "streamable" # or "sse" for legacy servers
      headers:
        Authorization: "Bearer ${env.MY_TOKEN}" # resolved per request
    # Optional: use only for trusted internal/private MCP or OAuth endpoints.
    allow_private_ips: true
```

전체 구성 세부 정보는 [도구 구성](../../configuration/tools/index.md) 페이지를 참고하세요.

원격 MCP 도구 세트의 `allow_private_ips: true`는 MCP 서버나 그 OAuth 등록/토큰 엔드포인트가 의도적으로 사설, 루프백 또는 링크 로컬 주소로 해석되는 경우에만 설정하세요. 기본값은 SSRF 위험을 줄이기 위해 이러한 OAuth 보조 요청을 차단합니다.

Docker Desktop이 실행 중이면 조건에 맞는 OAuth 검색, 등록, 토큰 교환, 갱신, 보조 요청은 환경 프록시 설정보다 Docker Desktop의 PAC 어댑터를 먼저 사용합니다. 원격 MCP의 Streamable HTTP/SSE 전송에는 적용되지 않습니다. 표준 `HTTP_PROXY`, `HTTPS_PROXY`, `ALL_PROXY`, `NO_PROXY` 라우팅으로 되돌리려면 `DOCKER_AGENT_DISABLE_DESKTOP_PROXY=1`(또는 `true`, `yes`, `on`)을 설정하세요. `NO_PROXY`는 Desktop의 PAC 선택을 우회하지 않습니다. Docker Agent는 PAC 파일이나 URL을 직접 평가하지 않습니다. [Docker Desktop 프록시](../../tools/fetch/index.md#docker-desktop-proxy)를 참고하세요.

!!! note "Note"

    **OAuth 검색 중 전달되는 헤더**

    구성된 `headers`는 MCP 서버 자체의 호스트로 향하는 OAuth 보호 리소스 메타데이터 검색 요청에 전달되며, 제3자 인증 서버에는 전달되지 않습니다. 이를 통해 검색 요청에 라우팅 헤더(예: `X-Grafana-URL`)가 필요한 Grafana Cloud 같은 서비스가 OAuth 흐름의 범위를 올바르게 지정할 수 있습니다. 헤더는 `remote.url`에 있는 호스트가 아닌 다른 호스트로는 절대 전송되지 않습니다.

!!! note "Note"

    **요청별 헤더 템플릿 확장**

    `remote.headers`의 헤더 값은 `${env.VAR}`와 `${headers.NAME}` 자리표시자를 지원합니다. 둘 다 초기화할 때 한 번만이 아니라 나가는 모든 HTTP 요청에서 해석되므로, 수명이 짧은 자격 증명과 전달된 호출자 헤더에 항상 최신 값이 반영됩니다.

    - `${env.VAR}`: 이름이 지정된 환경 변수를 읽습니다. 프로세스 안에서 자격 증명을 교체하는 시크릿 관리자에 저장된 자격 증명에 유용합니다.
    - `${headers.NAME}`: 호출자가 보낸 수신 HTTP 요청에서 이름이 지정된 헤더를 전달합니다. Docker Agent가 API 서버(`docker agent serve api`)로 실행 중이고, 업스트림 MCP 서버도 받아들이는 인증 헤더를 클라이언트가 전달할 때만 의미가 있습니다.

!!! note "Note"

    **유휴 타임아웃 후 자동 재연결**

    원격 MCP 연결(Streamable HTTP / SSE)은 서버가 유휴 연결을 닫은 후 자동으로 다시 연결되며, 별도의 구성은 필요하지 않습니다. Notion과 Linear 같은 서비스는 유휴 연결을 주기적으로 닫습니다. Docker Agent는 정상적인 종료를 감지하고 지수 백오프로 다시 연결합니다. 재연결 동작을 조정하거나 재연결을 완전히 비활성화하려면 [`lifecycle` 블록](../../configuration/tools/index.md#toolset-lifecycle)을 사용하세요.

!!! note "Note"

    **취소되거나 교체된 OAuth 토큰에서 자동 복구**

    원격 MCP 서버가 캐시된 토큰을 `401 invalid_token` 오류로 거부하면(예: 서버 측에서 토큰이 취소되거나 교체된 경우) Docker Agent가 실패를 자동으로 처리합니다.

    - **자동 갱신:** 갱신 토큰을 사용할 수 있으면 Docker Agent가 알림 없이 이를 새 액세스 토큰으로 교환하고 요청을 다시 보냅니다. 사용자 상호 작용은 필요하지 않습니다.
    - **재인증 프롬프트:** 갱신 토큰이 없거나 갱신 토큰도 만료되었으면 도구 세트가 "재인증 필요" 상태로 전환되고 다음 메시지에서 OAuth 프롬프트를 표시합니다(처음 인증할 때의 흐름과 똑같음).

    어느 쪽이든 에이전트가 인증 실패에 재연결 시도 5회를 낭비하는 일은 없습니다. 빠르게 실패한 다음 알림 없이 갱신하거나 대화형 재인증으로 미룹니다. 다음 메시지를 기다리지 않고 즉시 재인증을 시작하려면 TUI에서 `/toolset-restart <name>`을 실행하세요.

### Dynamic Client Registration이 없는 서버의 OAuth

OAuth가 필요한 대부분의 원격 MCP 서버는 [Dynamic Client Registration(RFC 7591)](https://datatracker.ietf.org/doc/html/rfc7591)을 지원합니다. 구성은 필요하지 않으며 Docker Agent가 흐름을 처리합니다.

DCR을 지원하지 **않는** 서버에서는 Docker Agent가 자동으로 폴백합니다.

1. **대화형 자격 증명 프롬프트**: Docker Agent가 `client_id`(필수)와 선택적으로 `client_secret`을 묻는 대화 상자를 표시합니다. 미리 등록된 앱 자격 증명이 필요하지만 DCR을 통해 이를 알리지 않는 서버가 여기에 해당합니다.
2. **명시적인 `oauth:` 블록**(자격 증명을 미리 알고 있을 때 권장): 아래에서 설명하는 블록을 추가하면 대화형 프롬프트를 건너뛰고 구성에서 자격 증명을 직접 제공할 수 있습니다.

```yaml
toolsets:
  - type: mcp
    remote:
      url: "https://mcp.example.com/mcp"
      transport_type: "streamable"
      oauth:
        clientId: "my-app-client-id"
        clientSecret: "my-app-client-secret" # optional (public clients may omit)
        callbackPort: 8765                   # optional; picks a free port otherwise
        scopes:                              # optional; server-specific
          - read
          - write
```

| 필드           | 타입            | 필수     | 설명                                                                                             |
| -------------- | --------------- | -------- | ------------------------------------------------------------------------------------------------ |
| `clientId`     | string          | ✗        | 원격 MCP 서버에 등록된 OAuth 클라이언트 ID. 생략하면 Docker Agent가 Dynamic Client Registration을 사용하거나 대화형으로 묻습니다. |
| `clientSecret` | string          | ✗        | OAuth 클라이언트 시크릿. `clientId`가 필요합니다. PKCE를 사용하는 공개 클라이언트에서는 생략하세요.                    |
| `callbackPort` | integer         | ✗        | OAuth 리디렉션을 받을 로컬 포트. 생략하면 Docker Agent가 사용 가능한 포트를 무작위로 선택합니다.    |
| `scopes`       | array[string]   | ✗        | 인증 단계에서 요청할 범위. 값은 서버마다 다릅니다.                     |
| `callbackRedirectURL` | string   | ✗        | 사용자 지정 OAuth 리디렉션 URI. 인증 서버가 HTTPS나 미리 등록된 URL을 요구할 때 유용합니다. 리터럴 자리표시자 `${callbackPort}`는 실제 로컬 콜백 포트로 대체됩니다. 아래를 참고하세요.            |

시크릿은 커밋하지 말고 자격 증명 도우미나 환경 변수에 저장해야 합니다. 보간 패턴은 [시크릿](../../guides/secrets/index.md)을 참고하세요.

!!! tip "Tip"

    `oauth:` 블록은 `clientId` **없이도** 작동합니다. Docker Agent가 Dynamic Client Registration(또는 대화형 프롬프트)을 통해 클라이언트 ID를 얻도록 하면서 콜백 포트를 고정하거나, 특정 범위를 요청하거나, 사용자 지정 리디렉션 URL을 설정할 때 사용하세요.

### 사용자 지정 리디렉션 URI(`callbackRedirectURL`)

일부 인증 서버는 OAuth `redirect_uri`가 HTTPS이거나 앱을 만들 때 미리 등록한 URL과 일치하도록 요구합니다. 두 경우 모두 `http://127.0.0.1:8765/callback`처럼 로컬에 바인딩된 루프백 주소와는 잘 맞지 않습니다.

이 문제를 해결하려면 `callbackRedirectURL`을 로컬 콜백 서버로 다시 리디렉션하는 공개 URL로 설정하세요. 리터럴 자리표시자 `${callbackPort}`는 로컬 콜백 서버가 수신 대기하는 실제 포트(`callbackPort`가 설정된 경우 그 값, 그렇지 않으면 무작위로 할당된 포트)로 대체됩니다.

```yaml
toolsets:
  - type: mcp
    remote:
      url: "https://mcp.example.com/mcp"
      transport_type: "streamable"
      oauth:
        clientId: "my-app-client-id"
        callbackPort: 8765
        # Advertise this URL to the authorization server. The external
        # service at redirect.example.com is expected to 302-redirect the
        # browser to http://127.0.0.1:8765/callback preserving the query
        # string (code, state, …).
        callbackRedirectURL: "https://redirect.example.com/cb?port=${callbackPort}"
```

로컬 콜백 서버는 여전히 루프백 인터페이스의 `callbackPort`에서 수신 대기하며, 인증 서버에 알리는 `redirect_uri`만 변경됩니다.

**유효성 검사 규칙:**

- `${callbackPort}`를 대체한 후의 URL은 절대 URL(스킴 + 호스트)이어야 합니다.
- `http`와 `https` 스킴만 허용됩니다.
- `http`는 호스트가 루프백 주소(`127.0.0.1`, `::1`, `localhost`)일 때만 허용됩니다. 그 밖의 호스트는 인증 `code`가 네트워크에 노출되지 않도록 `https`를 사용해야 합니다(RFC 8252 §7.3).

### 비관리형 OAuth 흐름(서버 모드)

`docker agent serve api`를 실행할 때(로컬 브라우저와 콜백 서버가 없음) 런타임은 MCP 정보 요청(elicitation)을 통해 연결된 클라이언트에 OAuth 과정을 위임합니다. `--mcp-oauth-redirect-uri` 플래그로 선택하는 두 가지 하위 동작이 있습니다.

- **`--mcp-oauth-redirect-uri=<URL>` 설정됨**(Docker Desktop 같은 호스트에 권장): 런타임이 `state` + PKCE + (선택적) Dynamic Client Registration을 프로세스 안에서 생성하고, 전체 인증 URL을 만든 다음, `Meta`에 다음 항목이 포함된 정보 요청을 내보냅니다.

    | 키                           | 값                                                               |
    | ---------------------------- | ---------------------------------------------------------------- |
    | `docker-agent/type`                | `"oauth_flow"`                                                   |
    | `docker-agent/server_url`          | MCP 서버 URL(표시 / 파비콘용)                                    |
    | `docker-agent/authorize_url`       | 클라이언트가 사용자의 브라우저에서 열어야 하는 전체 URL         |
    | `docker-agent/state`               | 클라이언트가 응답할 때 그대로 돌려보내야 하는 `state` 값        |
    | `auth_server`                | 인증 서버의 발급자                                               |
    | `auth_server_metadata`       | RFC 8414 인증 서버 메타데이터 문서                               |
    | `resource_metadata`          | RFC 9728 보호 리소스 메타데이터 문서                             |

    클라이언트는 `docker-agent/authorize_url` 메타 필드에 제공된 URL로 브라우저를 열고, 구성된 `redirect_uri`가 해석되는 엔드포인트(보통 딥링크로 302 리디렉션하는, 호스트가 제어하는 중계 지점)에서 OAuth 콜백을 받은 다음, 정보 요청에 `accept`와 `Content = {"code": "...", "state": "..."}`로 응답합니다. 런타임은 `state`를 검증하고, 토큰 엔드포인트에서 `code`를 교환하고(RFC 6749 §4.1.3 바인딩을 위해 같은 `redirect_uri` 사용), 토큰을 저장한 다음, `Authorization: Bearer ...`와 함께 원래 MCP 요청을 다시 보냅니다.

- **플래그가 설정되지 않음**(클라이언트 주도): 런타임은 아래의 정보 요청 메타를 내보내고, 클라이언트가 OAuth 흐름을 직접 진행하여(PKCE, DCR, 토큰 교환) `Content = {"access_token": "...", "refresh_token": "...", ...}`로 응답할 것을 기대합니다.

    | 키                           | 값                                                               |
    | ---------------------------- | ---------------------------------------------------------------- |
    | `docker-agent/type`          | `"oauth_flow"`                                                   |
    | `docker-agent/server_url`    | MCP 서버 URL(표시 / 파비콘용)                                    |
    | `auth_server`                | 인증 서버의 발급자                                               |
    | `auth_server_metadata`       | RFC 8414 인증 서버 메타데이터 문서                               |
    | `resource_metadata`          | RFC 9728 보호 리소스 메타데이터 문서                             |

클라이언트 주도의 `{access_token, ...}` 응답 형태는 `--mcp-oauth-redirect-uri` 경로에서도 여전히 허용됩니다. 교환을 직접 수행하려는 클라이언트는 `docker-agent/authorize_url`/`docker-agent/state` 키를 무시하면 됩니다.

도구 세트별 `callbackRedirectURL`(YAML에 지정)은 해당 도구 세트에서 런타임 전체의 `--mcp-oauth-redirect-uri`를 재정의합니다.

!!! warning "Warning"

    **보안 참고 사항**

    `POST /api/mcp-oauth/callback` 경로는 `--auth-token`이 설정되지 않았을 때 기본적으로 열려 있습니다(인증 불필요). state 값은 128비트 불투명 토큰이므로 무차별 대입은 현실적으로 불가능하지만, 유출된 state 값(예: 디버그 로그나 침해된 호스트를 통해)은 공격자가 code를 주입하는 데 악용될 수 있습니다. 루프백이 아닌 TCP 리스너에는 `--auth-token`이 필요합니다. 브라우저의 교차 출처 게시는 Bearer 인증이 설정되지 않은 경우에도 거부됩니다. `--auth-token`을 설정하면 이 콜백 엔드포인트를 포함한 모든 API 경로에 Bearer 토큰 인증이 강제됩니다.

## 프로젝트 관리 및 협업

| 서비스    | URL                                | 전송 방식 | 설명                           |
| ---------- | ---------------------------------- | --------- | ------------------------------------- |
| Asana      | `https://mcp.asana.com/sse`        | sse       | 작업 및 프로젝트 관리           |
| Atlassian  | `https://mcp.atlassian.com/v1/mcp/authv2` | streamable | Jira, Confluence 통합          |
| Linear     | `https://mcp.linear.app/mcp`       | streamable | 이슈 추적 및 프로젝트 관리 |
| Monday.com | `https://mcp.monday.com/sse`       | sse       | 업무 관리 플랫폼              |
| Intercom   | `https://mcp.intercom.com/sse`     | sse       | 고객 커뮤니케이션 플랫폼       |

## 개발 및 인프라

| 서비스                  | URL                                            | 전송 방식  | 설명                       |
| ------------------------ | ---------------------------------------------- | ---------- | --------------------------------- |
| GitHub                   | `https://api.githubcopilot.com/mcp`            | sse        | 버전 관리 및 협업 |
| Buildkite                | `https://mcp.buildkite.com/mcp`                | streamable | CI/CD 플랫폼                    |
| Netlify                  | `https://netlify-mcp.netlify.app/mcp`          | streamable | 웹 호스팅 및 배포        |
| Vercel                   | `https://mcp.vercel.com/`                      | sse        | 웹 배포 플랫폼           |
| Cloudflare Bindings      | `https://bindings.mcp.cloudflare.com/sse`      | sse        | 엣지 컴퓨팅 리소스          |
| Cloudflare Observability | `https://observability.mcp.cloudflare.com/sse` | sse        | 모니터링 및 분석          |
| Grafbase                 | `https://api.grafbase.com/mcp`                 | streamable | GraphQL 백엔드 플랫폼          |
| Neon                     | `https://mcp.neon.tech/sse`                    | sse        | 서버리스 Postgres 데이터베이스      |
| Prisma                   | `https://mcp.prisma.io/mcp`                    | streamable | 데이터베이스 ORM 및 도구 모음          |
| Sentry                   | `https://mcp.sentry.dev/sse`                   | sse        | 오류 추적 및 모니터링     |

## 콘텐츠 및 미디어

| 서비스    | URL                                               | 전송 방식  | 설명                       |
| ---------- | ------------------------------------------------- | ---------- | --------------------------------- |
| Canva      | `https://mcp.canva.com/mcp`                       | streamable | 디자인 및 그래픽 플랫폼      |
| Miro       | `https://mcp.miro.com/`                           | streamable | 협업 화이트보드 플랫폼(Enterprise 요금제 필요. [공식 문서](https://developers.miro.com/docs/miro-mcp) 참고) |
| Cloudinary | `https://asset-management.mcp.cloudinary.com/sse` | sse        | 미디어 관리 및 최적화 |
| InVideo    | `https://mcp.invideo.io/sse`                      | sse        | 동영상 제작 플랫폼           |
| Webflow    | `https://mcp.webflow.com/sse`                     | sse        | 웹사이트 빌더 및 CMS           |
| Wix        | `https://mcp.wix.com/sse`                         | sse        | 웹사이트 빌더 플랫폼          |
| Notion     | `https://mcp.notion.com/mcp`                      | streamable | 문서화 및 지식 베이스  |

## 커뮤니케이션 및 음성

| 서비스     | URL                                 | 전송 방식  | 설명                 |
| ----------- | ----------------------------------- | ---------- | --------------------------- |
| Fireflies   | `https://api.fireflies.ai/mcp`      | streamable | 회의 전사       |
| Listenetic  | `https://mcp.listenetic.com/v1/mcp` | streamable | 오디오 인텔리전스 플랫폼 |
| Carbonvoice | `https://mcp.carbonvoice.app`       | sse        | 음성 커뮤니케이션 도구   |
| Telnyx      | `https://api.telnyx.com/v2/mcp`     | streamable | 커뮤니케이션 플랫폼     |
| Dialer      | `https://getdialer.app/sse`         | sse        | 전화 커뮤니케이션 도구   |

## 스토리지 및 파일 관리

| 서비스 | URL                                 | 전송 방식 | 설명              |
| ------- | ----------------------------------- | --------- | ------------------------ |
| Box     | `https://mcp.box.com`               | sse       | 클라우드 콘텐츠 관리 |
| Egnyte  | `https://mcp-server.egnyte.com/sse` | sse       | 기업용 파일 공유  |

## 비즈니스 및 금융

| 서비스       | URL                                       | 전송 방식  | 설명                |
| ------------- | ----------------------------------------- | ---------- | -------------------------- |
| PayPal        | `https://mcp.paypal.com/sse`              | sse        | 결제 처리         |
| Plaid         | `https://api.dashboard.plaid.com/mcp/sse` | sse        | 금융 데이터 통합 |
| Square        | `https://mcp.squareup.com/sse`            | sse        | 결제 처리         |
| Close         | `https://mcp.close.com/mcp`               | streamable | CRM 플랫폼               |
| Dodo Payments | `https://mcp.dodopayments.com/sse`        | sse        | 결제 처리         |

## 분석 및 데이터

| 서비스     | URL                                     | 전송 방식  | 설명                    |
| ----------- | --------------------------------------- | ---------- | ------------------------------ |
| ThoughtSpot | `https://agent.thoughtspot.app/mcp`     | streamable | 분석 및 BI 플랫폼      |
| Meta Ads    | `https://mcp.pipeboard.co/meta-ads-mcp` | streamable | Facebook 광고 분석 |

## 유틸리티 및 도구

| 서비스       | URL                                | 전송 방식  | 설명                     |
| ------------- | ---------------------------------- | ---------- | ------------------------------- |
| Apify         | `https://mcp.apify.com`            | sse        | 웹 스크레이핑 및 자동화     |
| SimpleScraper | `https://mcp.simplescraper.io/mcp` | streamable | 웹 스크레이핑 도구               |
| GlobalPing    | `https://mcp.globalping.dev/sse`   | sse        | 네트워크 진단             |
| Jam           | `https://mcp.jam.dev/mcp`          | streamable | 버그 보고 및 협업 |

## 예제: 다중 서비스 에이전트

하나의 에이전트에 여러 원격 MCP 서버를 결합합니다.

```yaml
agents:
  root:
    model: anthropic/claude-sonnet-4-5
    instruction: |
      You help manage projects and deployments.
    toolsets:
      - type: mcp
        remote:
          url: "https://mcp.linear.app/mcp"
          transport_type: "streamable"
        instruction: Use Linear for issue tracking.
      - type: mcp
        remote:
          url: "https://api.githubcopilot.com/mcp"
          transport_type: "sse"
        instruction: Use GitHub for code and PRs.
      - type: mcp
        remote:
          url: "https://mcp.vercel.com/"
          transport_type: "sse"
        instruction: Use Vercel for deployments.
```

!!! note "Note"

    **계속 늘어나는 목록**

    이 목록은 더 많은 서비스가 MCP 지원을 추가함에 따라 업데이트됩니다. 사용하는 서비스가 목록에 없다면 해당 서비스의 문서를 확인하세요. 많은 제공자가 정기적으로 MCP 엔드포인트를 추가하고 있습니다.
