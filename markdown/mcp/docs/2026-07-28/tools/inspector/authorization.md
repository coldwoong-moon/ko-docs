<!-- 원문: https://modelcontextprotocol.io/docs/2026-07-28/tools/inspector/authorization | MCP 2.4.1 | 라이선스: 문서 CC BY 4.0, 명세 Apache-2.0, 일부 MIT | 번역 상태: 완료 -->

# 인가

MCP Inspector가 OAuth를 수행하고, 세션 중에 재인가하고, 클라이언트 간에 토큰을 공유하는 방법

원격 MCP 서버에는 보통 인가가 필요합니다. Inspector는 세 클라이언트 모두에서 전체 [인가](../../../../specification/2026-07-28/basic/authorization/index.md) 흐름을 구현하며, 결과로 얻은 토큰을 디스크에서 공유하므로 한 번 로그인하면 어디서나 사용할 수 있습니다.

## 전체 흐름

### 1. 연결하고 거부당하기

Inspector가 서버 URL에 연결합니다. 서버는 `401`로 응답합니다. 응답에 `WWW-Authenticate` 헤더가 있으면, 이 헤더는 보호된 리소스 메타데이터 URL(`resource_metadata`)과 선택적으로 요청에 필요한 스코프를 가리킵니다.

### 2. 인가 서버 탐색하기

Inspector는 서버의 [보호된 리소스 메타데이터와 인가 서버 메타데이터](../../../../specification/2026-07-28/basic/authorization/authorization-server-discovery.md)를 가져와 엔드포인트와 지원되는 그랜트를 파악합니다.

### 3. 클라이언트 등록 또는 식별하기

Inspector는 설정된 메커니즘으로 인가 서버에 자신을 식별합니다. [동적 클라이언트 등록](../../../../specification/2026-07-28/basic/authorization/client-registration.md#dynamic-client-registration), 사전 등록된 정적 클라이언트(`--client-id` / `--client-secret`), [클라이언트 ID 메타데이터 문서](../../../../specification/2026-07-28/basic/authorization/client-registration.md#client-id-metadata-documents)(`--client-metadata-url`), [기업 관리형 IdP](../../../../extensions/auth/enterprise-managed-authorization.md) 중 하나입니다.

### 4. 브라우저에서 인가하기

Inspector가 인가 URL을 엽니다. 사용자는 로그인하고 동의합니다.

### 5. 콜백 받기

인가 서버가 인가 코드를 담아 Inspector의 콜백 URL로 리디렉션합니다.

### 6. 교환하고 재시도하기

코드를 토큰으로 교환하고, 토큰을 저장하고, 원래의 연결을 다시 시도합니다. [세션 중 챌린지](#mid-session-re-authorization)의 경우 CLI는 거부된 요청을 자동으로 다시 시도하고, 웹 클라이언트는 작업을 다시 시도하도록 요청합니다.

![](../../../../../../mcp/images/inspector/auth-connection-info.png.webp)

## 콜백 URL

웹 앱은 자체 URL에서 OAuth 콜백을 수신하고, CLI와 TUI는 의도적으로 별도의 URL 하나를 공유합니다.

| 인터페이스 | 기본 콜백 | 이유 |
| --- | --- | --- |
| **웹** | `<origin you opened the Inspector at>/oauth/callback`, 기본적으로 `http://127.0.0.1:6274/oauth/callback` | 메인 앱 서버에 이미 HTTP 리스너가 있습니다. Server Settings의 **Redirect URI** 필드에서 정확한 값을 복사하세요. 경로는 변경할 수 있습니다(아래 참고). |
| **CLI** | `http://127.0.0.1:6276/oauth/callback` | 실행 중인 웹 Inspector와 충돌하지 않도록 전용 루프백 리스너를 사용합니다. |
| **TUI** | `http://127.0.0.1:6276/oauth/callback` | CLI와 같은 리스너입니다. |

CLI나 TUI를 사용하기 전에, 사전 등록된 리디렉션 URI가 필요한 모든 IdP에 **`http://127.0.0.1:6276/oauth/callback`을 등록하세요**. 예측 가능한 기본값의 목적이 바로 이것입니다. 한 번 등록하고 재사용합니다.

CLI와 TUI에서는 `--callback-url`이나 `MCP_OAUTH_CALLBACK_URL`로 재정의하세요. 웹 콜백은 항상 페이지의 origin을 따르므로, 여기서도 `localhost`와 `127.0.0.1`은 서로 다른 리디렉션 URI를 만듭니다. **경로**는 설정할 수 있습니다. 등록에 동일 origin의 다른 경로가 있으면(예: `/callback`을 등록한 클라이언트 ID 메타데이터 문서), **Client Settings → OAuth Redirect → Callback path**를 설정하세요. 그러면 웹 클라이언트는 대신 `<origin><path>`를 보내고 그곳에서 수신합니다. 이 값은 `client.json`에 `oauthCallbackPath`로 저장됩니다. `/`로 시작하는 일반 경로여야 하고, `/` 자체이거나, 확장자가 있는 파일 이름으로 끝나거나, `/api`로 시작하거나, `/healthz`이면 안 됩니다.

CLI와 TUI의 리스너는 진행 중인 흐름에만 동작합니다. `state`가 다른 흐름의 것인 콜백, 반복된 콜백, 잘못된 경로에 대한 요청은 무시되며, 브라우저에는 로그인이 완료되었다는 페이지 대신 완료되지 않았다는 페이지가 표시됩니다.

!!! warning "Warning"

    콜백 URL은 **반드시 루프백 호스트**(`localhost`, `127.0.0.0/8`, `[::1]`)에 **바인딩해야 합니다**. 리스너가 평문 `http`로 인가 코드를 받으므로 비루프백 호스트는 오류와 함께 거부되며, 이를 재정의하는 플래그는 없습니다. 브라우저가 다른 컴퓨터에서 실행된다면 콜백 포트를 그 컴퓨터로 전달하거나, 대신 웹 Inspector에서 로그인을 완료하세요. `--print-handoff`(아래)는 웹 Inspector의 포트에 대한 `portForwardCmd`를 출력합니다.

!!! note "Note"

    리디렉션 URI는 등록한 것과 **정확히** 일치해야 합니다. `http://localhost:6276/...`과 `http://127.0.0.1:6276/...`은 같은 리스너에 도달하더라도 인가 서버에는 서로 다른 URI입니다.

    한 번에 하나의 프로세스만 기본 포트를 사용할 수 있으며, 동시에 실행된 두 번째 흐름은 `EADDRINUSE`로 실패합니다. 인스턴스마다 다른 고정 포트를 사용하거나, 인가 서버가 동적 리디렉션 URI 등록을 지원하면 OS가 할당하는 임시 포트를 위해 `http://127.0.0.1:0/oauth/callback`을 사용하세요.

## 자격 증명이 있는 곳

| 파일 | 내용 |
| --- | --- |
| `~/.mcp-inspector/storage/oauth.json` | 정규화된 서버 URL을 키로 하는 비밀이 아닌 OAuth 상태(탐색 메타데이터, PKCE 검증값, 부여된 스코프, 공개 클라이언트 id)입니다. 소유자만 접근할 수 있게 기록됩니다. |
| `~/.mcp-inspector/storage/client.json` | 설치 수준의 클라이언트 설정(클라이언트 메타데이터 URL, 엔터프라이즈 IdP, 웹 콜백 경로)입니다. 웹 클라이언트의 **Client Settings** 대화상자가 쓰는 파일과 같습니다. |
| [카탈로그 파일](configuration.md#catalog-file-format)에 있는 서버의 `oauth` 블록 | 서버별 클라이언트 id/시크릿, 스코프, 기업 관리형 플래그, [DPoP](#dpop-sender-constrained-tokens), [단계적 인가](#mid-session-re-authorization) 정책입니다. |

`oauth.json`의 경로는 `MCP_INSPECTOR_OAUTH_STATE_PATH`, `<MCP_STORAGE_DIR>/oauth.json`([환경 변수](configuration.md#environment-variables) 참고), 위의 기본값 순서로 결정됩니다. 세 클라이언트 모두 같은 방식으로 결정합니다. 명령줄의 `--client-id` / `--client-secret` / `--client-metadata-url`은 `client.json`을 재정의합니다.

시크릿 자체(액세스 및 리프레시 토큰, 클라이언트 시크릿과 개인 키, 등록 액세스 토큰, IdP 세션 토큰, DPoP 키)는 `oauth.json`에 없습니다. [시크릿 저장소](configuration.md#where-secrets-are-stored)에 저장되며, 접근할 수 있으면 OS 키체인을 사용합니다. `MCP_INSPECTOR_PERSIST_TOKENS`는 획득한 토큰 중 어떤 것을 유지할지 제한합니다. `all`(기본값), `access`(리프레시 토큰 제외), `none`(실행마다 재인가)입니다. [시크릿 저장소 변수](configuration.md#secret-store-variables)를 참고하세요.

## 세션 중 재인가

서버는 세션 중에 `401`이나 `403 insufficient_scope`로 *단일* 요청을 거부할 수 있으며, Inspector는 연결을 끊지 않고 둘 다 처리합니다.

- **재인가**: 토큰이 만료되었거나 취소되었습니다. Inspector는 `WWW-Authenticate` 챌린지를 파싱하고(`DPoP` 스킴 챌린지는 `Bearer` 챌린지와 같은 방식으로 읽음) 흐름을 다시 실행한 다음, 실패한 요청을 다시 시도합니다.
- **단계적 인가**: 요청에 현재 토큰에 없는 스코프가 필요합니다. Inspector는 보유한 스코프와 필요한 스코프의 합집합으로 재인가하므로, 새 토큰은 이전 토큰의 모든 스코프에 새로 필요한 스코프를 더한 것을 다룹니다.

**웹** 클라이언트에서 재인가는 **Re-authentication required** 배너를 표시하고, 단계적 인가는 스코프를 나열하는 **Additional permissions required** 대화상자를 열며 **Authorize**로 확인합니다. 각 서버의 **Insufficient-scope response** 설정으로 단계적 인가를 꺼서 `403`이 오류로 표시되게 할 수 있습니다. **CLI**에서 단계적 인가는 stderr에 프롬프트를 표시합니다.

```
Proceed with step-up authorization? [y/N]
```

계속하려면 **y**로 답하세요. 줄바꿈으로 끝나거나 stdin이 닫히기만 하면 파이프 입력(`echo y | ...`)도 동작합니다. **N** 또는 답변 없는 EOF는 거절입니다. 5초 안에 아무것도 보내지 않는 비TTY stdin은 `auth_required`로 실패하며, 이는 명시적 거절과 구별됩니다. 기업 관리형 단계적 인가는 프롬프트 없이 조용히 다시 발급합니다.

## DPoP(발신자가 제한된 토큰)

Inspector는 [SEP-1932](https://github.com/modelcontextprotocol/modelcontextprotocol/pull/1932)로 MCP에 채택된 [DPoP](https://datatracker.ietf.org/doc/html/rfc9449)에 바인딩된 토큰을 요청할 수 있습니다. 기본적으로 꺼져 있으며 서버별로 설정합니다.

| 클라이언트 | 켜는 방법 |
| --- | --- |
| 웹 | Server Settings → OAuth Settings의 **Use DPoP (sender-constrained tokens)** |
| CLI | `--dpop` |
| mcpdo | `mcpdo connect --dpop` |
| TUI | Auth 탭에서 **X** |
| 파일 | [카탈로그 파일](configuration.md#catalog-file-format)의 `"oauth": { "dpop": true }` |

켜져 있으면 Inspector는 서버마다 ES256 키 하나를 생성하고 모든 토큰 요청에 DPoP 증명을 서명합니다. 인가 서버가 `token_type: DPoP`로 응답하면, MCP 서버로 보내는 모든 요청에 새 증명과 함께 `DPoP` 스킴으로 토큰을 제시하며, `use_dpop_nonce` 챌린지에는 한 번 응답합니다. 증명을 무시하고 Bearer 토큰을 반환하는 인가 서버는 영향을 받지 않습니다.

키는 토큰과 함께 저장되고 함께 지워집니다. 개인 키 부분은 `oauth.json`이 아니라 시크릿 저장소에 저장되며, `MCP_INSPECTOR_PERSIST_TOKENS=none`에서는 전혀 저장되지 않습니다. `DPoP` 요청 헤더는 `Authorization`처럼 Network 로그에서 가려집니다.

## OAuth 요청의 사용자 정의 헤더

서버의 사용자 정의 `headers`는 Inspector가 **그 서버 자체의 origin**에 보내는 OAuth 요청에도 전송됩니다. 보호된 리소스 및 인가 서버 탐색, 클라이언트 등록, 코드 교환, 갱신, 취소가 해당합니다. 덕분에 헤더로 라우팅하는 배포(하나의 호스트 이름에서 `X-Environment: staging`으로 테넌트를 선택하는 경우)에서 MCP 엔드포인트와 그 옆의 OAuth 엔드포인트가 일관되게 유지됩니다.

다른 origin에는 절대 전송되지 않습니다. 다른 곳의 인가 서버는 사용자가 아니라 테스트 대상 서버가 지정한 것이고, 사용자 정의 헤더에는 자격 증명이 담기는 경우가 많기 때문입니다. 요청이 이미 설정한 헤더는 절대 대체되지 않으며, `Authorization`, `Cookie`, 프레이밍 및 콘텐츠 협상 헤더는 절대 복사되지 않습니다.

## 발급자 검사

인가 서버 메타데이터에는 가져온 URL과 같은 `issuer`가 있어야 하며([RFC 8414 §3.3](https://datatracker.ietf.org/doc/html/rfc8414#section-3.3)), 그렇지 않으면 탐색이 `Issuer mismatch in authorization server metadata`로 실패합니다. 일부 제공자는 일부러 일치하지 않는 발급자를 게시합니다. Microsoft Entra ID의 멀티 테넌트 `organizations`와 `common` 엔드포인트는 `{tenantid}` 템플릿을 지정합니다. 신뢰하는 인가 서버라면 Server Settings → OAuth Settings에서 **Skip issuer metadata validation**(파일에서는 `oauth.skipIssuerMetadataValidation`)을 선택하세요. 이 설정은 서버별이고, 자동으로 켜지지 않으며, 메타데이터 탐색만 완화합니다. 인가 응답에 대한 [RFC 9207](https://datatracker.ietf.org/doc/html/rfc9207) `iss` 검사는 여전히 실행됩니다.

## 기업 관리형 인가

서버에 **기업 관리형 인가**가 켜져 있으면(`oauth.enterpriseManaged`), Inspector는 Client Settings에 설정된 엔터프라이즈 IdP에서 로그인하고, 그 로그인을 리소스 인가 서버가 알린 발급자를 대상으로 하는 ID-JAG로 교환한 다음, 리소스 인가 서버에서 ID-JAG를 사용합니다. 프로토콜은 [확장](../../../../extensions/auth/enterprise-managed-authorization.md)을 참고하세요.

- **리소스 인가 서버에서의 클라이언트 인증.** **Resource AS Client Private Key**(`oauth.clientPrivateKey`, PKCS#8 PEM 또는 비공개 JWK)가 있으면 `private_key_jwt`([RFC 7523](https://datatracker.ietf.org/doc/html/rfc7523))를 사용하고 클라이언트 시크릿을 보내지 않습니다. 그렇지 않으면 설정된 클라이언트 시크릿을 사용하고, 둘 다 없으면 공개 클라이언트입니다. 이 키는 시크릿이며 클라이언트 시크릿처럼 시크릿 저장소에 보관됩니다.
- **리소스 인가 서버 고정하기.** **Resource AS Expected Issuer**(`oauth.expectedIssuer`)는 해당 클라이언트 자격 증명을 지정한 인가 서버로 제한합니다. 일치하지 않으면 Inspector는 ID-JAG 교환 전에 멈추므로 ID-JAG가 발급되지 않고 클라이언트 자격 증명도 전송되지 않습니다. 이 값이 설정되어 있는 동안에는 해당 서버에서 **Skip issuer metadata validation**이 무시됩니다.
- **트랜스포트 규칙.** 토큰 엔드포인트가 `https`가 아니면(루프백 호스트는 `http`를 사용할 수 있음) 모든 기업 관리형 토큰 요청이 거부되며, 토큰 엔드포인트 자체의 origin에 머무는 리디렉션만 따릅니다.
- **DPoP.** [DPoP](#dpop-sender-constrained-tokens)이 켜져 있으면 ID-JAG 사용이 서명되고 결과 토큰은 증명과 함께 제시됩니다. IdP 로그인과 ID-JAG 교환은 서명되지 않습니다.

## 비대화형 및 CI 실행

대화형 OAuth에는 **stdin 또는 stderr**의 TTY나 [`MCP_AUTO_OPEN_ENABLED=true`](configuration.md#environment-variables)가 필요합니다. `2>&1 | tee`처럼 stderr를 파이프로 리디렉션해도 stdin이 TTY로 남아 있으므로 여전히 동작합니다. 일반적인 CI 형태처럼 둘 다 아니면, CLI는 아무도 완료하지 않을 콜백을 최대 15분 동안 기다리는 대신 `auth_required`로 빠르게 실패합니다.

CI에서는 명시적으로 지정하세요.

```bash
mcp-inspector --cli "$URL" --transport http --stored-auth-only --method tools/list
```

`--stored-auth-only`는 대화형 OAuth나 단계적 인가를 절대 시작하지 않고, 브라우저를 열지 않으며, 공유 저장소에 토큰이 있으면 사용하고, 없으면 즉시 실패합니다.

흐름의 어디에서 문제가 생기는지 보려면 `--oauth-debug`를 추가하세요(CLI 또는 `mcpdo connect`). `--quiet`를 사용해도 각 OAuth 단계가 실행되는 대로 stderr에 출력됩니다. 메타데이터 URL과 상태, 클라이언트 등록 요청과 응답, 인가 URL, 토큰 요청과 응답이 표시됩니다. 토큰, 코드, 검증값, 클라이언트 시크릿은 가려집니다.

## 웹 클라이언트에서 CLI로 인계하기

흔한 경우는 사람이 이 컴퓨터의 웹 Inspector에서 OAuth를 완료했고 이제 스크립트가 그 토큰을 사용하려는 상황입니다.

| 플래그 | 동작 |
| --- | --- |
| `--use-stored-auth` | `--server-url`의 저장된 인증을 읽고 `Authorization: Bearer`를 주입합니다. 리프레시 토큰이 저장되어 있으면 먼저 갱신 그랜트를 실행해 **새** 토큰을 주입하고 교체된 토큰을 저장합니다. 일치하는 것이 없으면 `3`(`no_stored_token`, 저장된 서버 URL 나열)으로 종료합니다. |
| `--wait-for-auth <sec>` | `--server-url`의 토큰이 나타날 때까지 상태 파일을 폴링한 다음 주입합니다. `<sec>`에 타임아웃되면 `3`(`auth_wait_timeout`)으로 종료합니다. 사람에게 로그인을 맡긴 뒤에 사용하세요. |
| `--list-stored-auth` | `{ oauthStatePath, storedServerUrls }`를 출력하고 연결하지 않은 채 종료합니다. |
| `--print-handoff` | `--server-url`에 대한 JSON 블록(`deepLink`, `portForwardCmd`, `oauthStatePath`, `apiToken`)을 출력하고 종료합니다. 원격 스크립트가 브라우저 쪽을 구동하는 데 필요한 모든 것입니다. |
| `--relogin` | 연결하기 전에 이 서버 URL의 저장된 OAuth를 삭제하고 인가 서버에서 권한 부여를 취소합니다(`--no-revoke`로 건너뜀). HTTP/SSE 전용입니다. |

일반적인 원격 VM 절차는 다음과 같습니다. 알려진 `MCP_INSPECTOR_API_TOKEN`으로 VM에서 웹 Inspector가 실행 중이고, 아래 셸에 같은 값이 내보내져 있다고 가정합니다. 이 값이 없으면 인계의 `deepLink`에 `autoConnect` 토큰이 없어 웹 클라이언트가 거부합니다.

```bash
# On the VM: print what the human needs in order to complete OAuth in their browser
mcp-inspector --cli --server-url https://api.example/mcp --print-handoff

# Then block until the token lands, and run the call with it
mcp-inspector --cli --transport http --server-url https://api.example/mcp \
  --wait-for-auth 120 --method tools/list
```

인계 블록의 `deepLink`는 브라우저를 *연결된* Inspector로 바로 이동시킵니다. [딥 링크](web.md#deep-links)를 참고하세요.

!!! note "Note"

    저장된 항목에는 만료 시각이 기록되지 않으므로, 저장된 리프레시 토큰은 `--use-stored-auth`를 실행할 때마다 **매번** 사용됩니다. 교체되는(일회용) 리프레시 토큰을 사용하면 두 가지 좁은 실패 구간이 생깁니다. 같은 상태 파일에 대한 두 동시 호출이 토큰을 두고 경쟁할 수 있고, 갱신 성공과 다시 쓰기 사이에 비정상 종료되면 교체된 토큰이 저장되지 않습니다. 둘 다 가능성은 낮으며, 복구하려면 웹 클라이언트에서 재인가하세요.

## 인증 상태 검사하기

- **웹**: Connection Info 패널이 인가 상태, 클라이언트 등록 유형, 클라이언트 ID, 부여된 스코프, 액세스 토큰을 표시하고, 활성 서버에 대해 **Clear OAuth state and disconnect**를 제공합니다. 자격 증명이 저장된 서버에는 연결 여부와 관계없이 서버 목록의 카드에 **Clear OAuth** 버튼이, 헤더의 **Disconnect** 옆에 **Clear OAuth** 아이콘이 있습니다. 각각 권한 부여도 취소되는지 알려 주며 확인을 요청합니다.
- **TUI**: **Auth** 탭(`a`)은 같은 필드와 함께 액세스 토큰의 디코딩된(검증되지 않은) 클레임인 발급자, 대상, 주체, 스코프, 현재 기준 발급 시각과 만료 시각을 표시합니다. 상태를 지우는 방법은 같습니다.
- **CLI**: `--list-stored-auth`는 디스크에 있는 것을 보여 주고, `--relogin`은 이를 취소하고 버린 뒤 다시 시작합니다.
- **mcpdo**: `mcpdo auth/show <url>`은 디코딩된 액세스 토큰 클레임을 출력하고(토큰은 절대 출력하지 않음), `mcpdo auth/clear`는 저장된 상태를 지웁니다.

웹 클라이언트나 TUI에서 지우면 서버의 **Revoke tokens on clear** 설정이 꺼져 있지 않은 한 인가 서버에서 권한 부여도 취소됩니다([RFC 7009](https://datatracker.ietf.org/doc/html/rfc7009)). 취소에는 탐색으로 얻은 메타데이터를 포함해 OAuth 흐름이 저장한 인가 서버 메타데이터를 사용하며, 엔드포인트가 토큰을 발급한 발급자의 것임을 보일 수 있는 경우에만 권한 부여를 취소합니다. 다른 발급자에 바인딩된 토큰은 발급한 적 없는 서버로 보내지 않고, 취소하지 않은 채 지우며 그렇게 보고합니다.
