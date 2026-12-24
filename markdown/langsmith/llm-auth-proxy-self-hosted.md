<!-- 원문: https://docs.langchain.com/langsmith/llm-auth-proxy-self-hosted | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# LLM 인증 프록시 설정하기

LangSmith가 서명한 JWT를 검증하고 LLM 요청을 업스트림 제공자나 게이트웨이로 라우팅하는 Envoy 기반 인증 프록시를 배포합니다.

LLM 인증 프록시를 사용하면 LangSmith에서 이루어지는 모든 모델 호출에 조직 자체의 인증 흐름을 적용할 수 있습니다. 따라서 제공자 자격 증명이 최종 사용자에게 노출되지 않고, 모든 요청을 특정 행위자까지 추적할 수 있습니다.

LLM 인증 프록시는 [Envoy](https://www.envoyproxy.io/) 기반 구성 요소로, 사용자 환경에서 실행되며 LangSmith와 업스트림 LLM 제공자 또는 게이트웨이(OpenAI, Anthropic, LiteLLM 같은 내부 LLM 게이트웨이 등) 사이에 위치합니다. LangSmith는 수명이 짧은 JWT(JSON Web Token)로 모든 요청에 서명합니다. 프록시는 JWT를 검증하고, 선택적으로 제공자 자격 증명을 주입하거나 요청 및 응답 본문을 변환한 다음, 요청을 업스트림으로 전달합니다. [SaaS](cloud.md)와 [셀프 호스팅](self-hosted.md) LangSmith 고객 모두 사용할 수 있습니다.

!!! info

    LLM 인증 프록시에는 LangSmith Enterprise 요금제가 필요합니다. 자세한 내용은 [요금](https://www.langchain.com/pricing)을 참고하거나 [영업팀에 문의](https://www.langchain.com/contact-sales)하세요.

다음이 필요할 때 LLM 인증 프록시를 사용하세요.

- [플레이그라운드](custom-endpoint.md#use-the-model-in-the-playground)나 [LLM 판정자 평가](evaluation.md) 요청을 자체 제공자 게이트웨이에 인증합니다.
- 제공자별 API 키나 인증 헤더를 최종 사용자에게 노출하지 않고 주입합니다.
- 요청이나 응답 본문을 변환합니다(예: OpenAI 형식과 사용자 지정 게이트웨이 형식 간의 변환).

특히 OAuth2 `client_credentials`의 경우, [모델 구성의 OAuth 클라이언트 자격 증명](model-configurations.md#oauth-client-credentials)이 인증 프록시를 구축하지 않고도 워크스페이스 관리자가 설정할 수 있는 구성별 셀프서비스 대안입니다. 라우팅은 구성 수준에서 상호 배타적이므로, OAuth가 활성화된 구성은 인증 프록시를 거치지 않습니다.

## 작동 방식

LangSmith의 각 요청은 프록시에서 다음 단계를 거칩니다.

1. JWT를 검증합니다(서명, 발급자, 대상).
2. [`ext_authz`](https://www.envoyproxy.io/docs/envoy/latest/intro/arch_overview/security/ext_authz_filter) 서비스를 호출합니다. 이 서비스는 검증된 JWT를 받아 헤더로 주입할 제공자 자격 증명을 반환합니다.
3. 선택적으로 [`ext_proc`](https://www.envoyproxy.io/docs/envoy/latest/configuration/http/http_filters/ext_proc_filter) 변환기를 호출합니다. 변환기는 요청과 응답 본문을 다시 쓸 수 있습니다(예: OpenAI 형식과 사용자 지정 게이트웨이 형식 간의 변환).
4. 사용자 지정 헤더(정적 또는 동적)와 함께 요청을 업스트림 제공자로 전달합니다.

`ext_authz` 서비스와 변환기는 모두 고객이 배포하는 구성 요소이며 사용자 환경에서 프록시와 함께 실행됩니다. [사용 사례에 따라](#when-to-use-ext_proc-vs-ext_authz) 둘 중 하나 또는 둘 다 활성화할 수 있습니다.

![LangSmith가 셀프 호스팅 인증 프록시에 서명된 JWT를 발급하고, 프록시가 JWT를 검증하고 고객이 정의한 인증을 적용한 뒤 요청을 업스트림 모델 제공자로 전달하는 과정을 보여 주는 아키텍처 다이어그램.](../../langsmith/img/llm-auth-proxy-architecture-light.png.webp)

## 사전 준비 사항

- LangSmith Enterprise 요금제(SaaS 또는 버전 0.13.33 이상의 셀프 호스팅)
- Helm 3이 있는 Kubernetes 클러스터
- Envoy v1.37 이상(Helm 차트의 기본값은 `envoyproxy/envoy:v1.37-latest`)
- 업스트림 LLM 제공자 또는 게이트웨이의 URL(프록시가 요청을 전달할 대상)

!!! note

    인증 프록시는 현재 [플레이그라운드](prompt-engineering-concepts.md), [평가](evaluation.md), [Fleet](https://docs.langchain.com/langsmith/fleet), [Engine 채팅](https://docs.langchain.com/langsmith/ask-engine), [Insights](insights.md) 기능을 지원합니다.
    플레이그라운드와 평가는 v0.13.33 이상에서 사용할 수 있습니다. Engine 채팅과 Insights는 v0.13.39 이상에서 사용할 수 있습니다.

## 1. JWT 서명 구성하기(셀프 호스팅 LangSmith만 해당)

LangSmith SaaS에서는 이 단계를 건너뛰세요. JWT 서명이 이미 구성되어 있습니다.

[서명 JWKS 구성하기](kubernetes.md#configure-a-signing-jwks)를 따라 공유 Ed25519 키를 생성하고 LangSmith Helm 차트에 제공하세요. 개인 키는 각 요청에 서명하고, 인증 프록시는 LangSmith에서 공개 키만 가져옵니다.

LangSmith `values.yaml`에 LLM 인증 프록시 토큰의 발급자를 설정하세요.

```yaml
config:
  llmAuthProxyIssuer: "langsmith"
```

`config.llmAuthProxyIssuer`는 서명된 JWT의 `iss` 클레임을 설정합니다. SaaS 기본값과 맞추려면 `langsmith`를, 설치를 구분하려면 `langsmith:self-hosted:<short_identifier>` 같은 사용자 지정 식별자를 사용하세요. 이 값은 [4단계](#4-install-the-auth-proxy-helm-chart)의 인증 프록시 차트에 있는 `jwtIssuer`와 일치해야 합니다.

## 2. 조직에서 LLM 인증 프록시 활성화하기

=== "Self-hosted"

    **옵션 A:** 특정 조직에서 활성화하기

    LangSmith UI에서 **Settings** 페이지로 이동해 왼쪽 위의 **Organizations** 옆에 있는 조직 ID를 복사하세요.

    LangSmith PostgreSQL 데이터베이스에서 다음을 실행하세요.

    ```sql
    UPDATE organizations
    SET config = config || '{"can_use_llm_auth_proxy": true}'
    WHERE id = '<organization_id>';
    ```

    **옵션 B:** 설치의 모든 조직에서 활성화하기

    [LangSmith `values.yaml`](https://github.com/langchain-ai/helm/blob/main/charts/langsmith/values.yaml)의 `commonEnv`에 다음을 추가하세요.

    ```yaml
    commonEnv:
      - name: DEFAULT_ORG_FEATURE_CAN_USE_LLM_AUTH_PROXY
        value: "true"
    ```

    !!! note

        이 설정은 Personal 조직에는 효과가 없습니다.

=== "SaaS"

    조직에서 LLM 인증 프록시를 활성화하려면 [지원 포털](https://support.langchain.com)을 통해 기술 지원팀에 문의하세요.

## 3. LangSmith에서 조직 설정 구성하기

LangSmith UI에서 **Settings** > **General**로 이동해 다음을 구성하세요.

1. **JWT audience:** 프록시가 검증할 `aud` 클레임 값(예: `example-audience`). [4단계](#4-install-the-auth-proxy-helm-chart)의 인증 프록시 차트에 있는 `jwtAudiences`와 일치해야 합니다.
2. **Enable LLM auth proxy:** 조직에서 켭니다.
3. **Allowed URLs:** LangSmith가 JWT를 보낼 호스트를 제어합니다. 의도하지 않은 호스트로 자격 증명이 전달되는 것을 막습니다. 세 가지 옵션 중 하나를 선택하세요.

    - **Allow all**(기본값): 모든 업스트림 URL로의 JWT 전달을 허용합니다. 제한이 없는 것과 같습니다.
    - **Block all:** 모든 URL로의 JWT 전달을 차단합니다.
    - **Custom:** `llm-proxy.example.com`이나 `*.example.com`처럼 LangSmith가 JWT를 보낼 수 있는 호스트 이름을 나열합니다. `*.` 패턴은 해당 도메인과 모든 하위 도메인에 일치합니다. 스킴, 포트, 경로 없이 호스트 이름만 입력하세요. `https://llm-proxy.example.com:10000` 같은 항목은 아무것과도 일치하지 않습니다. 빈 문자열과 단독 `*`는 허용되지 않습니다. LLM 인증 프록시 토글이 꺼져 있으면 이 컨트롤은 비활성화됩니다.

    ![Enable LLM auth proxy 확인란, JWT audience 필드, Allow all이 선택된 Allowed URLs 라디오 버튼을 보여 주는 LangSmith의 LLM Auth Proxy 설정.](../../langsmith/img/llm-auth-proxy-settings-light.png.webp)

## 4. 인증 프록시 Helm 차트 설치하기

LangChain Helm 저장소를 추가하세요.

```bash
helm repo add langchain https://langchain-ai.github.io/helm/
helm repo update
```

업스트림 URL과 JWT 검증 설정이 담긴 `values.yaml`을 만드세요. JWKS 구성에는 두 가지 옵션이 있습니다.

- **`jwksUri`(권장):** LangSmith 인스턴스의 `/.well-known/jwks.json` 엔드포인트를 가리킵니다. Envoy가 공개 키를 자동으로 가져와 캐시하므로 키를 매끄럽게 순환할 수 있습니다.
- **`jwksJson`(인라인):** JWKS JSON을 `values.yaml`에 직접 붙여 넣습니다. 테스트하거나, 인증 프록시에서 LangSmith로의 아웃바운드 네트워크 접근이 없는 에어갭 환경에서 사용하세요. 키를 순환하려면 차트를 업데이트해야 합니다. 공개 키 구성 요소만 포함하고 `d` 필드(개인 키)는 생략하세요.

둘 다 설정하면 `jwksUri`가 우선합니다.

```yaml
authProxy:
  upstream: "https://gateway.example.com"
  jwtIssuer: "langsmith" # must match config.llmAuthProxyIssuer in LangSmith values.yaml
  jwtAudiences:
    - "example-audience" # must match the org setting in LangSmith

  # Option A: remote JWKS (recommended for production)
  # Envoy fetches and caches public keys from LangSmith's /.well-known/jwks.json.
  jwksUri: "https://langsmith.example.com/.well-known/jwks.json"       # self-hosted
  # jwksUri: "https://api.smith.langchain.com/.well-known/jwks.json"   # SaaS
  jwksCacheDurationSeconds: 300

  # Option B: inline JWKS (testing or air-gapped environments only)
  # Omit the "d" field (private key); include public key components only.
  # jwksJson: '{"keys": [{"kty": "OKP", "crv": "Ed25519", "x": "<base64url-public-key>", "use": "sig", "alg": "EdDSA"}]}'
```

차트를 설치하세요.

```bash
helm install langsmith-auth-proxy langchain/langsmith-auth-proxy \
  --namespace <your-namespace> \
  -f values.yaml
```

## `ext_authz` 서비스 작성하기

JWT의 신원을 기준으로 제공자 API 키를 주입하는 경우처럼 인가 헤더를 추가, 제거, 편집해야 할 때 `ext_authz`를 사용하세요. 서비스는 검증된 JWT와 선택적으로 요청 본문을 받아 업스트림에 주입할 헤더를 반환합니다. 이는 Envoy의 [HTTP `ext_authz` 필터](https://www.envoyproxy.io/docs/envoy/latest/configuration/http/http_filters/ext_authz_filter)를 사용합니다(gRPC가 아님).

`values.yaml`에서 활성화하세요.

```yaml
authProxy:
  extAuthz:
    enabled: true
    serviceUrl: "http://my-auth-service:8080"
    timeout: "10s"
```

### 동작 방식

각 요청을 전달하기 전에 Envoy는 원래 요청과 같은 HTTP 메서드로 `<serviceUrl>/check<original_path>`에서 서비스를 호출합니다. 서비스는 `x-langsmith-llm-auth` 헤더로 검증된 JWT를 받습니다.

서비스는 일반 HTTP 응답을 반환합니다.

- **`2xx`:** 요청을 허용합니다. `allowedUpstreamHeaders` 패턴(기본값: `authorization` 및 `x-*`)과 일치하는 헤더가 업스트림 요청에 주입됩니다. 전달하기 전에 JWT를 제거하려면 응답에 `x-envoy-auth-headers-to-remove: x-langsmith-llm-auth`를 포함하세요.
- **`2xx` 이외:** 요청을 거부합니다. 상태 코드와, `allowedClientHeaders` 패턴(기본값: `www-authenticate` 및 `x-*`)과 일치하는 헤더가 클라이언트에 반환됩니다.

### 배포 옵션

`ext_authz` 서비스는 두 가지 방식으로 실행할 수 있습니다.

- **사이드카:** 프록시와 같은 파드에서 서비스를 실행합니다. `values.yaml`의 `authProxy.deployment.sidecars` 아래에 컨테이너를, `authProxy.deployment.volumes` 아래에 필요한 볼륨을 추가하세요. `localhost` URL을 사용하세요. 예를 들면 `http://localhost:10002`입니다.
- **별도 배포:** 서비스를 독립적으로 배포하고 `extAuthz.serviceUrl`이 이를 가리키게 합니다. `http://my-auth-service.my-namespace.svc.cluster.local:8080` 같은 클러스터 내부 DNS 이름을 사용하거나, 서비스에 자체 인그레스가 있으면 외부 HTTPS URL을 사용하세요.

### 배포 예시

아래 예제는 OAuth2 클라이언트 자격 증명 토큰 교환을 수행하는 최소한의 Python `ext_authz` 서비스입니다. 요청마다 새 액세스 토큰이 담긴 캐시된 `Authorization` 헤더를 반환하며, 토큰이 만료되기 전에 구성된 토큰 엔드포인트에서 갱신합니다. 전체 예제는 차트 저장소의 [e2e/oauth/](https://github.com/langchain-ai/helm/tree/main/charts/langsmith-auth-proxy/e2e/oauth)를 참고하세요.

??? note "ext-authz-oauth.py"

    ```python
    """ext_authz service that performs an OAuth2 client-credentials token exchange.

    Runs as a sidecar (or standalone service) alongside the main auth-proxy component.
    On each ext_authz check request it returns a cached OAuth access token,
    refreshing it from the configured token endpoint when expired.

    Environment variables:
      OAUTH_TOKEN_URL    – Token endpoint (e.g. https://login.example.com/oauth/token)
      OAUTH_CLIENT_ID    – Client ID for the credentials grant
      OAUTH_CLIENT_SECRET– Client secret for the credentials grant
      OAUTH_SCOPE        – (optional) Space-separated scopes to request
      LISTEN_PORT        – (optional) Port to listen on, default 10002
    """

    from http.server import HTTPServer, BaseHTTPRequestHandler
    import json
    import os
    import sys
    import threading
    import time
    import urllib.request
    import urllib.parse

    # ---------------------------------------------------------------------------
    # Configuration
    # ---------------------------------------------------------------------------
    TOKEN_URL = os.environ["OAUTH_TOKEN_URL"]
    CLIENT_ID = os.environ["OAUTH_CLIENT_ID"]
    CLIENT_SECRET = os.environ["OAUTH_CLIENT_SECRET"]
    SCOPE = os.environ.get("OAUTH_SCOPE", "")
    LISTEN_PORT = int(os.environ.get("LISTEN_PORT", "10002"))

    # Refresh the token this many seconds before it actually expires.
    EXPIRY_BUFFER_SECONDS = 30

    # ---------------------------------------------------------------------------
    # Token cache (thread-safe)
    # ---------------------------------------------------------------------------
    _lock = threading.Lock()
    _cached_token: str | None = None
    _token_expiry: float = 0  # epoch seconds

    def _fetch_token() -> tuple[str, float]:
        """Perform a client_credentials grant and return (access_token, expiry_epoch)."""
        data = urllib.parse.urlencode({
            "grant_type": "client_credentials",
            "client_id": CLIENT_ID,
            "client_secret": CLIENT_SECRET,
            **({"scope": SCOPE} if SCOPE else {}),
        }).encode()

        req = urllib.request.Request(
            TOKEN_URL,
            data=data,
            headers={"Content-Type": "application/x-www-form-urlencoded"},
            method="POST",
        )
        with urllib.request.urlopen(req, timeout=10) as resp:
            body = json.loads(resp.read())

        access_token = body["access_token"]
        expires_in = int(body.get("expires_in", 3600))
        expiry = time.time() + expires_in - EXPIRY_BUFFER_SECONDS
        return access_token, expiry

    def get_token() -> str:
        """Return a valid access token, refreshing if necessary."""
        global _cached_token, _token_expiry
        with _lock:
            if _cached_token and time.time() < _token_expiry:
                return _cached_token
        # Fetch outside the lock so other requests aren't blocked on I/O.
        token, expiry = _fetch_token()
        with _lock:
            _cached_token = token
            _token_expiry = expiry
        print(f"Refreshed OAuth token (expires in {int(expiry - time.time())}s)", flush=True)
        return token

    # ---------------------------------------------------------------------------
    # ext_authz HTTP handler
    # ---------------------------------------------------------------------------
    class Handler(BaseHTTPRequestHandler):
        def do_any(self):
            try:
                token = get_token()
            except Exception as exc:
                print(f"OAuth token fetch failed: {exc}", flush=True)
                self.send_response(500)
                self.send_header("Content-Type", "text/plain")
                self.end_headers()
                self.wfile.write(b"OAuth token exchange failed")
                return

            self.send_response(200)
            # Replace the header name as needed - this header will be forwarded to the upstream LLM provider / gateway.
            self.send_header("Authorization", f"Bearer {token}")
            self.end_headers()

        # Handle every method Envoy might send for ext_authz checks.
        do_GET = do_POST = do_PUT = do_DELETE = do_PATCH = do_HEAD = do_OPTIONS = do_any

        def log_message(self, format, *args):
            # Quieter logs — only print errors.
            pass

    if __name__ == "__main__":
        server = HTTPServer(("0.0.0.0", LISTEN_PORT), Handler)
        print(f"ext-authz-oauth listening on :{LISTEN_PORT}", flush=True)
        print(f"  token_url={TOKEN_URL} client_id=<redacted>", flush=True)
        server.serve_forever()
    ```

`extAuthz` 매개변수의 전체 목록은 [Helm 차트 README](https://github.com/langchain-ai/helm/tree/main/charts/langsmith-auth-proxy#readme)를 참고하세요.

## `ext_proc` 변환기 작성하기

OpenAI 형식과 사용자 지정 게이트웨이 형식 간에 변환하거나 요청 페이로드에 필드를 추가로 주입하는 경우처럼 요청이나 응답 본문을 다시 써야 할 때 `ext_proc`를 사용하세요. 이는 Envoy의 [`ext_proc` 필터](https://www.envoyproxy.io/docs/envoy/latest/configuration/http/http_filters/ext_proc_filter)를 사용합니다.

`ext_authz`(HTTP)와 달리 `ext_proc`는 양방향 gRPC 스트림을 사용합니다. Envoy는 처리 단계(요청 헤더, 요청 본문, 응답 헤더, 응답 본문)마다 변환기 서비스에 메시지 하나를 보내고, 서비스는 각 단계에 대한 변경 사항으로 응답합니다. 변환기는 `envoy.service.ext_proc.v3.ExternalProcessor` gRPC 서비스를 구현해야 합니다. Go 구현 예시는 차트 저장소의 [e2e/transformer/](https://github.com/langchain-ai/helm/tree/main/charts/langsmith-auth-proxy/e2e/transformer)를 참고하세요.

### `ext_proc`와 `ext_authz` 중 선택하기

| 기능 | `ext_authz` | `ext_proc` |
|-----------|-----------|----------|
| 요청 헤더 수정 | 예 | 예 |
| 응답 헤더 수정 | 아니요 | 예 |
| 요청 본문 수정 | 아니요 | 예 |
| 응답 본문 수정 | 아니요 | 예 |
| 프로토콜 | HTTP | gRPC |

API 키처럼 인증 헤더만 주입하면 된다면 `ext_authz`를 사용하세요. 본문을 다시 써야 한다면 `ext_proc`를 사용하세요. 둘을 동시에 활성화할 수 있습니다.

`values.yaml`에서 `ext_proc`를 활성화하세요.

```yaml
authProxy:
  transformer:
    enabled: true
    serviceUrl: "grpc://my-transformer:50051"
    timeout: "10s"
    failureModeAllow: false
    processingMode:
      requestHeaderMode: "SEND"
      requestBodyMode: "BUFFERED"
      responseHeaderMode: "SKIP"
      responseBodyMode: "NONE"
```

변환기를 사용할 수 없을 때 요청을 통과시키려면 `failureModeAllow: true`를 설정하세요. 기본값(`false`)은 요청을 거부합니다.

### 처리 모드

`processingMode`로 변환기에 보낼 단계를 제어하세요. 사용하지 않는 단계를 비활성화하면 지연 시간이 줄어드므로 필요한 단계만 활성화하세요.

| 필드 | 옵션 | 설명 |
|-------|---------|-------------|
| `requestHeaderMode` | `SEND`, `SKIP`, `DEFAULT` | 요청 헤더를 전달할지 여부. |
| `responseHeaderMode` | `SEND`, `SKIP`, `DEFAULT` | 응답 헤더를 전달할지 여부. |
| `requestBodyMode` | `NONE`, `BUFFERED`, `STREAMED`, `BUFFERED_PARTIAL` | 요청 본문을 보내는 방식. |
| `responseBodyMode` | `NONE`, `BUFFERED`, `STREAMED`, `BUFFERED_PARTIAL` | 응답 본문을 보내는 방식. |
| `requestTrailerMode` | `SEND`, `SKIP` | 요청 트레일러를 전달할지 여부. |
| `responseTrailerMode` | `SEND`, `SKIP` | 응답 트레일러를 전달할지 여부. |

- 요청 본문을 다시 쓸 때는 `BUFFERED`를 사용하세요. 보내기 전에 전체 본문을 버퍼링하며 JSON을 다시 쓰기에 가장 간단합니다.
- 스트리밍 LLM 응답 본문을 다시 쓸 때는 `STREAMED`를 사용하세요. 청크가 도착하는 대로 보내므로 지연 시간은 짧지만 구현이 더 복잡합니다.
- 단계를 완전히 건너뛰려면 `NONE`을 사용하세요.

!!! warning

    본문을 변경할 때 `ext_proc` 서비스는 `HeaderMutation`을 통해 `content-length` 헤더도 새 본문 크기에 맞게 업데이트해야 합니다. Envoy는 `content-length`가 변경된 본문과 일치하지 않는 응답을 거부합니다.

### 요청 흐름

헤더 주입과 본문 다시 쓰기를 위해 `ext_proc`를 활성화한 예시는 다음과 같습니다.

```
curl -H "X-LangSmith-LLM-Auth: <JWT>" -d '{"model":"gpt-6.1-sol",...}'
  -> Envoy(:10000)
  -> built-in Envoy JWT filter (validate sig, iss, aud)
  -> `ext_proc` filter -> transformer:50051 (gRPC)
    <- phase 1: request_headers -> mutate headers (inject Authorization)
    <- phase 2: request_body   -> mutate body (rewrite JSON) + update content-length
  -> upstream LLM provider or gateway
```

### 배포 예시

아래 예제는 최소한의 Go 변환기를 Kubernetes Deployment로 배포합니다. 요청 헤더에서 JWT를 읽고, `Authorization` 헤더를 주입하고, 요청 본문을 OpenAI 형식에서 사용자 지정 형식으로 다시 씁니다.

??? note "transformer-configmap.yaml"

    ```yaml
    apiVersion: v1
    kind: ConfigMap
    metadata:
      name: transformer-source
    data:
      main.go: |
        package main

        import (
            "encoding/json"
            "fmt"
            "io"
            "log"
            "net"
            "strings"

            core "github.com/envoyproxy/go-control-plane/envoy/config/core/v3"
            ext_proc "github.com/envoyproxy/go-control-plane/envoy/service/ext_proc/v3"
            "google.golang.org/grpc"
        )

        type server struct {
            ext_proc.UnimplementedExternalProcessorServer
        }

        func (s *server) Process(stream ext_proc.ExternalProcessor_ProcessServer) error {
            for {
                req, err := stream.Recv()
                if err == io.EOF {
                    return nil
                }
                if err != nil {
                    return err
                }

                var resp *ext_proc.ProcessingResponse
                switch v := req.Request.(type) {
                case *ext_proc.ProcessingRequest_RequestHeaders:
                    resp = handleRequestHeaders(v.RequestHeaders)
                case *ext_proc.ProcessingRequest_RequestBody:
                    resp = handleRequestBody(v.RequestBody)
                default:
                    resp = &ext_proc.ProcessingResponse{}
                }

                if err := stream.Send(resp); err != nil {
                    return err
                }
            }
        }

        func handleRequestHeaders(headers *ext_proc.HttpHeaders) *ext_proc.ProcessingResponse {
            var jwtValue string
            for _, h := range headers.Headers.Headers {
                if strings.EqualFold(h.Key, "x-langsmith-llm-auth") {
                    if len(h.RawValue) > 0 {
                        jwtValue = string(h.RawValue)
                    } else {
                        jwtValue = h.Value
                    }
                    break
                }
            }

            resp := &ext_proc.ProcessingResponse{
                Response: &ext_proc.ProcessingResponse_RequestHeaders{
                    RequestHeaders: &ext_proc.HeadersResponse{},
                },
            }

            if jwtValue != "" {
                // TODO: Replace with your auth logic, e.g. exchange JWT for a
                // provider-specific token, call a secrets manager, etc.
                providerKey := "Bearer your-provider-key"

                headerResp := resp.GetRequestHeaders()
                headerResp.Response = &ext_proc.CommonResponse{
                    HeaderMutation: &ext_proc.HeaderMutation{
                        SetHeaders: []*core.HeaderValueOption{
                            {
                                Header: &core.HeaderValue{
                                    Key:      "Authorization",
                                    RawValue: []byte(providerKey),
                                },
                            },
                        },
                    },
                }
            }
            return resp
        }

        func handleRequestBody(body *ext_proc.HttpBody) *ext_proc.ProcessingResponse {
            resp := &ext_proc.ProcessingResponse{
                Response: &ext_proc.ProcessingResponse_RequestBody{
                    RequestBody: &ext_proc.BodyResponse{},
                },
            }

            var original map[string]interface{}
            if err := json.Unmarshal(body.Body, &original); err != nil {
                log.Printf("Body parse failed, passing through: %v", err)
                return resp
            }

            // TODO: Replace with your transformation logic.
            // This example wraps the OpenAI-format body in a custom envelope.
            transformed := map[string]interface{}{
                "custom_model":    original["model"],
                "custom_messages": original["messages"],
                "metadata":        map[string]string{"source": "langsmith"},
            }

            newBody, err := json.Marshal(transformed)
            if err != nil {
                log.Printf("Body marshal failed, passing through: %v", err)
                return resp
            }

            // IMPORTANT: update content-length to match the new body size.
            bodyResp := resp.GetRequestBody()
            bodyResp.Response = &ext_proc.CommonResponse{
                Status: ext_proc.CommonResponse_CONTINUE_AND_REPLACE,
                HeaderMutation: &ext_proc.HeaderMutation{
                    SetHeaders: []*core.HeaderValueOption{
                        {
                            Header: &core.HeaderValue{
                                Key:      "content-length",
                                RawValue: []byte(fmt.Sprintf("%d", len(newBody))),
                            },
                        },
                    },
                },
                BodyMutation: &ext_proc.BodyMutation{
                    Mutation: &ext_proc.BodyMutation_Body{
                        Body: newBody,
                    },
                },
            }
            return resp
        }

        func main() {
            lis, err := net.Listen("tcp", ":50051")
            if err != nil {
                log.Fatalf("failed to listen: %v", err)
            }
            s := grpc.NewServer()
            ext_proc.RegisterExternalProcessorServer(s, &server{})
            log.Println("transformer listening on :50051")
            if err := s.Serve(lis); err != nil {
                log.Fatalf("failed to serve: %v", err)
            }
        }
      go.mod: |
        module transformer

        go 1.23

        require (
            github.com/envoyproxy/go-control-plane/envoy v1.32.4
            google.golang.org/grpc v1.72.1
        )
    ```

??? note "transformer-deployment.yaml"

    ```yaml
    apiVersion: apps/v1
    kind: Deployment
    metadata:
      name: transformer
      labels:
        app: transformer
    spec:
      replicas: 1
      selector:
        matchLabels:
          app: transformer
      template:
        metadata:
          labels:
            app: transformer
        spec:
          initContainers:
            - name: build
              image: golang:1.23
              command: ["sh", "-c"]
              args:
                - |
                  cp /src/main.go /src/go.mod /build/ &&
                  cd /build &&
                  go mod tidy &&
                  CGO_ENABLED=0 go build -o /build/transformer ./main.go
              volumeMounts:
                - name: source
                  mountPath: /src
                  readOnly: true
                - name: binary
                  mountPath: /build
          containers:
            - name: transformer
              image: gcr.io/distroless/static-debian12:nonroot
              command: ["/app/transformer"]
              ports:
                - containerPort: 50051
              volumeMounts:
                - name: binary
                  mountPath: /app
                  readOnly: true
          volumes:
            - name: source
              configMap:
                name: transformer-source
            - name: binary
              emptyDir: {}
    ---
    apiVersion: v1
    kind: Service
    metadata:
      name: transformer
      labels:
        app: transformer
    spec:
      selector:
        app: transformer
      ports:
        - port: 50051
          targetPort: 50051
          protocol: TCP
    ```

!!! note

    프로덕션에서는 초기화 컨테이너에서 컴파일하지 말고 컨테이너 이미지를 미리 빌드하세요. 다단계 빌드 예시는 [Helm 차트 저장소](https://github.com/langchain-ai/helm/tree/main/charts/langsmith-auth-proxy)의 `e2e/transformer/Dockerfile`을 참고하세요.

## 추가 구성

### HTTP 프록시

Envoy는 `HTTP_PROXY`, `HTTPS_PROXY`, `NO_PROXY` 환경 변수를 따르지 않습니다. HTTP 프록시를 명시적으로 구성하세요.

```yaml
authProxy:
  httpProxy:
    enabled: true
    host: "proxy.example.com"
    port: 3128
    noProxy:
      - "internal.corp"
      - ".internal.corp"
```

### 공개 인그레스 없이 배포하기

인증 프록시에 공개 인그레스가 없고 내부 Kubernetes 네트워킹을 통해서만 접근할 수 있다면, 프라이빗 IP 주소로의 아웃바운드 요청을 허용하도록 LangSmith 서비스를 구성해야 합니다. 이 설정이 없으면 내장 SSRF 보호가 프라이빗 IP로의 요청을 차단합니다.

[LangSmith `values.yaml`](https://github.com/langchain-ai/helm/blob/main/charts/langsmith/values.yaml)에 다음 환경 변수를 추가하세요.

- **`SSRF_ALLOW_K8S_INTERNAL`**: LLM 호출을 수행하는 모든 서비스에 필요합니다. `commonEnv`를 지원하는 서비스에는 `commonEnv`에, 지원하지 않는 서비스에는 각 서비스의 `extraEnv`에 추가하세요.
- **`SSRF_ALLOW_PRIVATE_IPS_PLAYGROUND`**: `playground` 서비스에만 필요합니다. `playground.deployment.extraEnv`에 추가하세요.

```yaml
# Allow all LLM-calling services to reach the auth proxy on private IPs
commonEnv:
  - name: SSRF_ALLOW_K8S_INTERNAL
    value: "true"

# Allow the playground service to reach the auth proxy on private IPs
playground:
  deployment:
    extraEnv:
      - name: SSRF_ALLOW_K8S_INTERNAL
        value: "true"
      - name: SSRF_ALLOW_PRIVATE_IPS_PLAYGROUND
        value: "true"
```

배포에서 `commonEnv`가 필요한 모든 서비스에 적용되지 않는다면, LLM 호출을 수행하는 각 서비스의 `extraEnv`로 `SSRF_ALLOW_K8S_INTERNAL`을 개별 설정하세요.

### 기타 옵션

인그레스, 오토스케일링, 리소스 제한, 그 밖의 구성 옵션은 [Helm 차트 README](https://github.com/langchain-ai/helm/tree/main/charts/langsmith-auth-proxy#readme)를 참고하세요.

!!! tip

    프로덕션 안정성을 위해 `authProxy.autoscaling.hpa.minReplicas`를 `3` 이상으로 설정하세요.

## 전체 구성 예시

```yaml
authProxy:
  upstream: "https://gateway.example.com"   # your LLM gateway or provider
  jwtIssuer: "langsmith"                    # must match config.llmAuthProxyIssuer on LangSmith
  jwtAudiences:
    - "example-audience"                    # must match org setting in LangSmith

  # Option A: remote JWKS (recommended for production)
  # Envoy fetches and caches public keys from LangSmith's /.well-known/jwks.json endpoint.
  jwksUri: "https://langsmith.example.com/.well-known/jwks.json"   # self-hosted
  # jwksUri: "https://api.smith.langchain.com/.well-known/jwks.json"  # SaaS
  jwksCacheDurationSeconds: 300             # how long Envoy caches the JWKS (default 5 min)

  # Option B: inline JWKS (testing or air-gapped environments only)
  # jwksJson: '{"keys": [...]}'

  # ext_authz: header-only auth logic (include only if needed)
  # Use this to inject, remove, or modify authorization headers.
  # Your service receives an HTTP request at /check with the validated JWT
  # in the x-langsmith-llm-auth header and responds with headers to inject upstream.
  extAuthz:
    enabled: true
    serviceUrl: "http://localhost:10002"    # sidecar URL
    # serviceUrl: "http://ext-authz.<namespace>.svc.cluster.local:10002"  # separate deployment
    sendBody: false                         # set true to include request body

  # transformer: request/response body transformation (include only if needed)
  # Use this when you need to rewrite request or response bodies (e.g. OpenAI -> custom format).
  # Can be enabled alongside ext_authz.
  transformer:
    enabled: true
    serviceUrl: "grpc://transformer.<namespace>.svc.cluster.local:50051"
    timeout: "10s"
    failureModeAllow: false                 # reject if transformer is unavailable
    processingMode:
      requestHeaderMode: "SEND"             # forward request headers (read JWT, inject auth)
      responseHeaderMode: "SKIP"            # skip response headers
      requestBodyMode: "BUFFERED"           # buffer full body for JSON rewriting
      responseBodyMode: "NONE"              # skip response body
      requestTrailerMode: "SKIP"
      responseTrailerMode: "SKIP"
```

## JWT 클레임 레퍼런스

LangSmith는 **Ed25519(EdDSA)**를 사용해 JWT에 서명합니다. 공개 키는 `/.well-known/jwks.json`에서 제공되며 프록시가 자동으로 가져옵니다. 인증 프록시는 이 공개 키로 서명을 검증합니다.

| 클레임 | 설명 |
|-------|-------------|
| `iat`, `exp`, `jti`, `nbf` | 표준 JWT 클레임(발급 시각, 만료, JWT ID, 유효 시작 시각) |
| `iss` | 발급자. SaaS는 `langsmith`, 셀프 호스팅은 `config.llmAuthProxyIssuer`로 설정 |
| `aud` | 대상. LangSmith 조직 설정의 JWT audience와 일치 |
| `sub` | 행위자 식별자(사용자 ID, 평가자 ID, 어시스턴트 ID, API 키 ID) |
| `actor_type` | 다음 중 하나: `user`, `evaluator`, `agent-builder`, `insights`, `polly`, `api_key:pat`(개인 액세스 토큰), `api_key:service`(서비스 계정 키) |
| `workspace_id` | 워크스페이스 ID |
| `workspace_name` | 워크스페이스 이름 |
| `organization_id` | 조직 ID |
| `organization_name` | 조직 이름 |
| `request_id` | 요청 상관관계 ID |
| `ls_user_id` | LangSmith 사용자 ID(요청에 연결된 사용자가 있으면 항상 존재) |

!!! warning

    최종 사용자를 식별하려면 `ls_user_id`를 사용하세요. 에이전트 실행에서 `sub`는 어시스턴트의 ID이고 `actor_type`은 `agent-builder`이므로 둘 다 사람을 식별하지 못합니다.

JWT는 `x-langsmith-llm-auth` 요청 헤더로 `ext_authz` 또는 변환기 서비스에 전달됩니다.

## 자주 묻는 질문

??? note "인증 프록시가 회사 프록시를 지원하나요?"

    예. `values.yaml`의 `httpProxy` 섹션으로 HTTP 프록시를 구성하세요. 자세한 내용은 [HTTP 프록시](#http-proxy)를 참고하세요.

??? note "인증 프록시가 사용자 지정 인증서를 지원하나요?"

    예. 사용자 지정 CA 인증서는 `customCa`로, 상호 TLS는 `mtls`로 지원합니다.

??? note "하나의 인증 프록시가 여러 업스트림 LLM 게이트웨이로 라우팅할 수 있나요?"

    아니요. 인증 프록시에는 `upstream` 필드가 하나만 있습니다.

??? note "인증 프록시가 여러 조직을 지원할 수 있나요?"

    예. 여러 조직이 LangSmith의 모델 구성을 통해 같은 인증 프록시 인스턴스를 가리킬 수 있습니다.

??? note "LangSmith에서 인증 프록시로의 연결에 HTTPS 대신 HTTP를 사용할 수 있나요?"

    예. 단, 셀프 호스팅에서만 가능하며, 일반적으로는 통신이 HTTPS를 사용하도록 인증 프록시를 전용 인그레스 뒤에 두는 것을 권장합니다. HTTP를 허용하려면 [LangSmith `values.yaml`](https://github.com/langchain-ai/helm/blob/main/charts/langsmith/values.yaml)의 `commonEnv`와 `playground.deployment.extraEnv`에 `LLM_AUTH_PROXY_ACCEPT_HTTP`를 추가하세요.
    [Engine 채팅과 Insights](self-host-insights-chat.md)에서 인증 프록시로의 HTTP 트래픽을 활성화하려면 각각의 `extraEnv` 섹션인 `config.polly.agent.extraEnv`(Engine 채팅용, 이전 이름은 Polly)와 `config.insights.agent.extraEnv`에 이 환경 변수를 설정하세요.

??? note "인증 프록시가 공개 인그레스 없이 작동하나요?"

    예. 인증 프록시에 내부 Kubernetes 네트워킹을 통해서만 접근할 수 있다면(공개 인그레스 없음), LLM 호출을 수행하는 모든 서비스에 `SSRF_ALLOW_K8S_INTERNAL`을 추가하고, `playground` 서비스에는 `SSRF_ALLOW_K8S_INTERNAL`과 `SSRF_ALLOW_PRIVATE_IPS_PLAYGROUND`를 모두 추가하세요. 구성 세부 사항은 [공개 인그레스 없이 배포하기](#deploy-without-a-public-ingress)를 참고하세요.

??? note "LLM 인증 프록시와 모델 구성의 OAuth 클라이언트 자격 증명은 각각 언제 사용해야 하나요?"

    인증에 OAuth2 `client_credentials`를 넘어서는 사용자 지정 로직이 필요할 때 LLM 인증 프록시를 사용하세요. LangSmith JWT를 제공자별 토큰으로 교환하거나, GCP 또는 AWS ID를 주입하거나, 요청 및 응답 본문을 다시 쓰는 경우가 그 예입니다. 각 워크스페이스나 팀이 사용자 지정 게이트웨이에 대한 자체 OAuth2 `client_credentials`를 셀프서비스로 제어해야 할 때는 [모델 구성의 OAuth 클라이언트 자격 증명](model-configurations.md#oauth-client-credentials)을 사용하세요. 둘은 같은 조직 안에서 함께 사용할 수 있으며, 라우팅은 구성별로 이루어집니다.

## Helm 차트 레퍼런스

구성할 수 있는 값의 전체 목록은 [Helm 차트 README](https://github.com/langchain-ai/helm/tree/main/charts/langsmith-auth-proxy)를 참고하세요.
