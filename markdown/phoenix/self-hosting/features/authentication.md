<!-- 원문: https://arize.com/docs/phoenix/self-hosting/features/authentication | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# 인증

Phoenix를 처음 시험해 보는 중이거나 VPC에 배포했을 수 있으므로, 기본적으로 Phoenix는 인증이 비활성화된 상태로 배포됩니다. 하지만 인증을 통해 데이터에 대한 접근을 더 보호하고 싶을 수 있습니다. 방법은 다음과 같습니다.

!!! info

    인증을 켜면 API 키를 만들 때까지 트레이스 수집이 중단되고 모든 API 접근이 차단됩니다. 따라서 이미 phoenix를 배포했다면 가동 중단 시간을 계획하는 것이 좋습니다.

<iframe src="https://www.youtube.com/embed/e9I2voaGuQE" title=""></iframe>

## 설정

Phoenix에서 인증을 활성화하려면 환경 변수 두 개를 설정해야 합니다.

| 변수 | 설명 | 예시 값 |
| --- | --- | --- |
| <strong>PHOENIX_ENABLE_AUTH</strong> | 플랫폼에서 인증을 활성화하려면 <code>True</code>로 설정합니다 | <strong>True</strong> 또는 <strong>False</strong> |
| <strong>PHOENIX_SECRET</strong> | 배포의 JWT에 서명하는 데 사용하는 긴 문자열 값입니다. 문자와 숫자를 잘 섞어야 하며 비밀 저장소에 보관해야 합니다. | <code>3413f9a7735bb780c6b8e4db7d946a492b64d26112a955cdea6a797f4c833593</code> |

다음 환경 변수는 선택 사항이지만 권장됩니다.

| 변수 | 설명 |
| --- | --- |
| <strong>PHOENIX_USE_SECURE_COOKIES</strong> | <strong>True</strong>로 설정하면 액세스 토큰과 리프레시 토큰이 보안 쿠키에 저장됩니다. 기본값은 <strong>False</strong>입니다. |
| <strong>PHOENIX_CSRF_TRUSTED_ORIGINS</strong> | 사이트 간 요청 위조(CSRF) 보호를 우회할 수 있는 출처를 쉼표로 구분한 목록입니다. OAuth2 클라이언트를 설정하거나 비밀번호 재설정 이메일을 보낼 때 이 설정을 권장합니다. 이 변수를 지정하지 않거나 출처가 없으면 CSRF 보호는 활성화되지 않습니다. 이 경우 요청에 <code>origin</code> 또는 <code>referer</code> 헤더가 포함되어 있어도 그 값을 검증하지 않습니다. |

위의 환경 변수를 설정해 Phoenix를 배포하세요. UI가 로그인 화면으로 이동하면 인증이 올바르게 설정된 것입니다.

기본적으로 Phoenix는 관리자 사용자 계정을 만듭니다. 시작하려면 다음과 같이 하세요.

1. 관리자 사용자로 로그인합니다. 이메일은 **admin@localhost**이고 비밀번호는 **admin**입니다
2. 관리자의 새 비밀번호를 설정합니다. 새 비밀번호를 설정하라는 메시지가 표시됩니다. 충분히 복잡한 비밀번호를 사용하고 안전한 곳에 보관하세요.
3. 왼쪽 탐색 메뉴의 설정 페이지로 이동해 첫 시스템 API 키를 만듭니다. 이 API 키로 트레이스를 기록하고, Phoenix 클라이언트를 사용하고, Phoenix의 API를 프로그래밍 방식으로 호출할 수 있습니다. 시스템 API 키를 안전한 곳에 보관하세요.
4. 애플리케이션 코드에서 시스템 API 키로 적절한 인증 헤더를 설정합니다. Phoenix는 [베어러 인증](https://swagger.io/docs/specification/authentication/bearer-authentication/) 형식의 헤더를 따르므로 헤더를 **Authorization: Bearer &lt;token&gt;** 형식으로 설정해야 합니다. Phoenix Client나 Phoenix Otel을 사용한다면 **PHOENIX_API_KEY** 환경 변수만 설정하면 됩니다.

위에서 만든 API 키로 애플리케이션을 다시 배포하면 전과 같이 트레이스가 들어오는 것을 볼 수 있습니다.

!!! warning

    초기 관리자 비밀번호: `PHOENIX_DEFAULT_ADMIN_INITIAL_PASSWORD` 환경 변수로 초기 비밀번호를 설정할 수 있습니다. 이 값은 기본 관리자 계정이 만들어질 때나 변경되지 않은 기본 비밀번호 `admin`을 아직 사용하는 동안 적용됩니다. 비밀번호를 바꾼 뒤에는 이 값을 변경해도 효과가 없습니다. 나중에 관리자 비밀번호를 변경해야 한다면 UI나 관리자 비밀번호 재설정으로 변경하세요.

    Docker 예:

    ```bash
    docker run \
      -e PHOENIX_ENABLE_AUTH=true \
      -e PHOENIX_SECRET=change-me-32chars-min1digit1lower \
      -e PHOENIX_DEFAULT_ADMIN_INITIAL_PASSWORD='strong-admin-password' \
      -p 6006:6006 arizephoenix/phoenix:latest
    ```

    Helm 사용자는 `auth.defaultAdminPassword`를 설정하거나 차트의 Secret에 비밀 키 `PHOENIX_DEFAULT_ADMIN_INITIAL_PASSWORD`를 제공할 수 있습니다.

## 비밀번호 정책

기본적으로 Phoenix의 비밀번호는 최소 4자 이상이어야 합니다. 더 엄격한 보안이 필요한 배포에서는 `PHOENIX_ENABLE_STRONG_PASSWORD_POLICY` 환경 변수를 `True`로 설정해 강력한 비밀번호 정책을 활성화할 수 있습니다.

강력한 비밀번호 정책을 활성화하면 비밀번호는 다음 요구 사항을 모두 충족해야 합니다.

- 12자 이상
- 대문자 하나 이상
- 소문자 하나 이상
- 숫자 하나 이상
- 특수 문자 하나 이상(`!@#$%^&*()_+`)

```bash
export PHOENIX_ENABLE_STRONG_PASSWORD_POLICY=True
```

## 무차별 대입 로그인 보호

Phoenix에는 로그인 시도가 반복해서 실패하면 계정을 일시적으로 잠그는 무차별 대입 로그인 보호 기능이 내장되어 있습니다. 기본적으로 `5`번 실패하면 계정이 5분 동안 잠깁니다.

* **PHOENIX\_BRUTE\_FORCE\_LOGIN\_PROTECTION\_MAX\_ATTEMPTS:** 일시적으로 잠기기 전까지 허용되는 최대 로그인 실패 횟수입니다. 기본값은 `5`입니다.
* **PHOENIX\_DISABLE\_BRUTE\_FORCE\_LOGIN\_PROTECTION:** 무차별 대입 로그인 보호를 완전히 비활성화하려면 `true`로 설정하세요. 기본값은 `false`입니다.

```bash
# Increase max attempts before lockout
export PHOENIX_BRUTE_FORCE_LOGIN_PROTECTION_MAX_ATTEMPTS=10
```

## 사용자 관리

인증이 활성화된 Phoenix 인스턴스에서는 사용자를 추가하고 제거할 수 있습니다. 사용자는 `admin`, `member`, `viewer` 세 가지 역할 중 하나를 갖습니다. 각 역할의 권한에 대한 자세한 내용은 아래의 권한을 참고하세요.

phoenix 사용자는 관리자만 관리할 수 있습니다. 관리자는 다른 사용자를 추가하고, 삭제하고, 비밀번호를 재설정할 수 있습니다. 사용자를 관리하려면 `/settings` 페이지로 이동하세요.

## 권한

**Admin**, **Member**, **Viewer** 각 역할은 특정한 작업 집합을 허용합니다. 권한 표는 크게 두 범주로 나뉩니다.

* 뮤테이션: 사용자가 시스템 안의 데이터를 만들고, 업데이트하고, 삭제할 수 있게 하는 작업입니다.
* 쿼리: 사용자가 시스템에서 데이터를 가져오거나 볼 수 있게 하는 작업입니다.

### 뮤테이션

뮤테이션은 사용자가 시스템 안의 데이터를 만들고, 업데이트하고, 삭제할 수 있게 하는 작업입니다. 이 권한 표는 사용자와 API 키 관리 같은 민감한 작업을 권한이 있는 역할만 실행할 수 있게 하면서, 멤버가 자신의 비밀번호와 사용자 이름 변경 같은 필수적인 계정 관련 업데이트를 수행할 수 있게 합니다. Viewer는 읽기 전용 접근 권한을 가지며 뮤테이션을 수행할 수 없습니다.

!!! info

    **Admin**, **Member**, **Viewer** 중 누구도 이메일 주소를 변경할 수 없습니다.

| 작업 | Admin | Member | Viewer |
| --- | --- | --- | --- |
| 사용자 만들기 | ✅ 예 | 아니요 | 아니요 |
| 사용자 삭제 | ✅ 예 | 아니요 | 아니요 |
| 자신의 비밀번호 변경 | ✅ 예 | ✅ 예 | ✅ 예 |
| 다른 사용자의 비밀번호 변경 | ✅ 예 | 아니요 | 아니요 |
| 자신의 사용자 이름 변경 | ✅ 예 | ✅ 예 | ✅ 예 |
| 다른 사용자의 사용자 이름 변경 | ✅ 예 | 아니요 | 아니요 |
| 시스템 API 키 만들기 | ✅ 예 | 아니요 | 아니요 |
| 시스템 API 키 삭제 | ✅ 예 | 아니요 | 아니요 |
| 자신의 사용자 API 키 만들기 | ✅ 예 | ✅ 예 | ✅ 예 |
| 자신의 사용자 API 키 삭제 | ✅ 예 | ✅ 예 | ✅ 예 |
| 다른 사용자의 사용자 API 키 삭제 | ✅ 예 | 아니요 | 아니요 |
| 비밀 만들기/업데이트 | ✅ 예 | 아니요 | 아니요 |
| 비밀 삭제 | ✅ 예 | 아니요 | 아니요 |

### 쿼리

쿼리는 사용자가 시스템에서 데이터를 가져와 볼 수 있게 하는 작업입니다.

!!! info

    이 표에는 **Member**나 **Viewer**에게 허용되지 않는 작업만 나와 있습니다. 제한이 없는 작업(트레이스, 프로젝트, 데이터셋 보기 등)은 생략했습니다. 모든 역할은 리소스를 만든 사용자의 이메일과 역할을 포함해 누가 리소스를 만들었는지도 볼 수 있습니다.

| 작업 | Admin | Member | Viewer |
| --- | --- | --- | --- |
| 모든 시스템 API 키 나열 | ✅ 예 | 아니요 | 아니요 |
| 모든 사용자 API 키 나열 | ✅ 예 | 아니요 | 아니요 |
| 모든 사용자 나열 | ✅ 예 | 아니요 | 아니요 |
| 비밀 값 보기 | ✅ 예 | 아니요 | 아니요 |

### REST API 권한(v1/ 엔드포인트)

REST API 엔드포인트(`/v1/`로 시작하는 경로)를 통한 프로그래밍 방식 접근에서는 사용자의 역할과 사용한 HTTP 메서드가 함께 권한을 결정합니다.

| 엔드포인트 범주 | Admin | Member | Viewer |
| --- | --- | --- | --- |
| <strong>GET 요청</strong>(읽기 작업)<br />프로젝트, 데이터셋, 실험, 프롬프트, 스팬, 트레이스, 주석, 주석 설정 | ✅ 예 | ✅ 예 | ✅ 예 |
| <strong>POST/PUT/DELETE 요청</strong>(쓰기 작업)<br />리소스 만들기, 업데이트, 삭제 | ✅ 예 | ✅ 예 | ❌ 아니요<br />(403 Forbidden) |
| <strong>개인 API 키 셀프서비스</strong><br /><code>GET /v1/user/api_keys</code><br /><code>POST /v1/user/api_keys</code><br /><code>DELETE /v1/user/api_keys/{id}</code> | ✅ 예 | ✅ 예 | ✅ 예 |
| <strong>API 키 관리</strong><br /><code>GET /v1/users/api_keys</code><br /><code>GET/POST/DELETE /v1/system/api_keys</code> | ✅ 예 | ❌ 아니요<br />(403 Forbidden) | ❌ 아니요<br />(403 Forbidden) |
| <strong>사용자 관리 엔드포인트</strong><br /><code>GET /v1/users</code><br /><code>POST /v1/users</code><br /><code>DELETE /v1/users/{id}</code> | ✅ 예 | ❌ 아니요<br />(403 Forbidden) | ❌ 아니요<br />(403 Forbidden) |
| <strong>프로젝트 관리 엔드포인트</strong><br /><code>PUT /v1/projects/{id}</code><br /><code>DELETE /v1/projects/{id}</code> | ✅ 예 | ❌ 아니요<br />(403 Forbidden) | ❌ 아니요<br />(403 Forbidden) |
| <strong>비밀 관리 엔드포인트</strong><br /><code>PUT /v1/secrets</code> | ✅ 예 | ❌ 아니요<br />(403 Forbidden) | ❌ 아니요<br />(403 Forbidden) |

!!! warning

    **REST API에서 Viewer 역할의 제한:**

    * Viewer는 v1/ 엔드포인트에 **읽기 전용으로 접근**합니다
    * 모든 GET 요청이 허용됩니다(프로젝트, 데이터셋, 실험, 트레이스, 스팬 등 보기)
    * 쓰기 작업(POST, PUT, DELETE)은 **403 Forbidden**을 반환합니다. 단, Viewer는 자신의 사용자 API 키를 만들고 폐기할 수 있습니다
    * 사용자 관리와 프로젝트 CRUD 작업도 차단됩니다

    **Viewer에게 차단되는 작업의 예:**

    * 데이터셋 만들기: `POST /v1/datasets/upload`
    * 실험 만들기: `POST /v1/datasets/{id}/experiments`
    * 주석 만들기: `POST /v1/span_annotations`
    * 트레이스 업로드: `POST /v1/traces`
    * 리소스 삭제: `DELETE /v1/datasets/{id}`, `DELETE /v1/experiments/{id}`

## API 키

Phoenix에는 `system`과 `user` 두 종류의 API 키가 있습니다.

### 시스템 키

시스템 키는 특정 사용자가 아니라 시스템 전체를 대신해 동작합니다. 관리자만 만들 수 있고, 감사 목적을 제외하면 만든 관리자와 의미 있게 연결되지 않으며, 그 관리자가 삭제되어도 사라지지 않습니다. 사용자가 관련되지 않은 Phoenix와의 프로그래밍 방식 상호작용(예: REST API를 쿼리하는 자동화된 흐름)에는 시스템 키를 사용하는 것이 좋습니다.

시스템 키를 만들려면 REST와 GraphQL 모두에서 관리자 액세스 토큰 세션이나 `PHOENIX_ADMIN_SECRET`이 필요합니다. API 키로는 추가 키를 발급할 수 없습니다.

### 사용자 키

사용자 API 키는 발급받은 사용자와 연결되며 그 사용자를 대신해 동작합니다. 사용자는 자신의 사용자 키를 보고 삭제할 수 있으며, 사용자가 삭제되면 연결된 사용자 키도 모두 삭제됩니다. 예를 들어 사용자는 노트북에서 실험을 실행하기 위해 자신의 사용자 키를 만들 수 있습니다.

사용자 키를 만들려면 REST와 GraphQL 모두에서 액세스 토큰 세션이 필요합니다. 기존 API 키로는 대체 키를 발급할 수 없습니다. Phoenix 18까지는 하위 호환성을 위해 GraphQL에서 API 키로 인증한 발급을 허용했지만, Phoenix 19부터는 두 경로 모두 같은 비전이적 정책을 시행합니다. API 키를 사용해 무인으로 키를 만들던 워크플로는 대신 로그인한 세션(예: Settings 페이지 또는 사용자 자격 증명으로 인증하는 스크립트)에서 키를 프로비저닝해야 합니다.

### 환경 변수로 API 키 설정하고 사용하기

Phoenix API 키는 `PHOENIX_API_KEY` 환경 변수로 설정할 수 있습니다.

```bash
export PHOENIX_API_KEY=<SYSTEM-OR-USER-KEY>
```

Phoenix에 인증이 활성화되어 있으면 서버와의 모든 상호작용에 `authorization` 헤더가 필요합니다. Phoenix는 `PHOENIX_API_KEY` 환경 변수를 읽어 `authorization` 헤더로 자동으로 포함합니다. Phoenix와의 상호작용에는 다음이 포함됩니다.

* `phoenix.Client` 사용
* 실험 실행
* OpenInference 트레이스 전송(자세한 내용은 아래 참고)

### OpenInference 트레이스 보내기

Phoenix 서버로 보내는 OpenInference 트레이스에도 API 키를 포함해야 합니다. `PHOENIX_API_KEY` 환경 변수를 설정했다면 `phoenix.otel` 모듈이 API 키가 담긴 `authorization` 헤더를 자동으로 포함합니다.

```python
from phoenix.otel import register

tracer_provider = register()
```

또는 OpenTelemetry 기본 요소를 직접 사용한다면 내보내기에 `authorization` 헤더를 명시적으로 설정할 수 있습니다.

```python
from opentelemetry.exporter.otlp.proto.http.trace_exporter import OTLPSpanExporter
from opentelemetry.sdk import trace as trace_sdk
from opentelemetry.sdk.trace.export import ConsoleSpanExporter, SimpleSpanProcessor

endpoint = "http://127.0.0.1:6006/v1/traces"
tracer_provider = trace_sdk.TracerProvider()
exporter = OTLPSpanExporter(
    endpoint,
    headers={"authorization": "Bearer <SYSTEM-OR-USER-KEY>"},
)
tracer_provider.add_span_processor(SimpleSpanProcessor(exporter))
```

!!! info

    `authorization` 헤더를 명시적으로 설정한다면, gRPC로 트레이스를 보낼 때의 호환성을 위해 헤더 필드가 **소문자**인지 확인하세요

## 에이전트 인증 검색

Phoenix는 AI 에이전트가 배포된 인스턴스에 인증하는 방법을 알 수 있도록 세 가지 검색 엔드포인트를 제공합니다. 모두 항상 사용할 수 있으며 설정이 필요하지 않습니다.

- `GET /auth.md`: 이 배포의 인증 모델을 설명하는, 사람과 에이전트가 모두 읽을 수 있는 Markdown 안내입니다. 인증이 비활성화되어 있으면 모든 엔드포인트가 공개라고 알리고, 활성화되어 있으면 **Settings → API Keys**에서 API 키를 만들어 `Authorization: Bearer <token>` 헤더를 보내라고 안내합니다. [auth.md 규약](https://workos.com/auth-md/docs/apps)을 따릅니다.
- `GET /.well-known/oauth-protected-resource`: [RFC 9728](https://www.rfc-editor.org/rfc/rfc9728) 보호된 리소스 메타데이터(JSON)이며, 리소스, 베어러 토큰을 헤더로 보낸다는 사실, `/auth.md` 링크를 알립니다.
- `GET /.well-known/oauth-protected-resource/mcp`: 같은 RFC 9728 메타데이터를 내장 [MCP 서버](../../integrations/mcp.md#remote-mcp-server)로 범위를 한정한 것이며, MCP 클라이언트가 인증 방법을 찾을 수 있도록 `/mcp`를 보호된 리소스로 알립니다. MCP 서버가 `/mcp`에 마운트되어 있을 때(기본값)만 제공되며 그렇지 않으면 `404`로 응답합니다.

인증이 활성화되어 있으면 `401 Unauthorized` 응답에 보호된 리소스 메타데이터 엔드포인트를 가리키는 `WWW-Authenticate` 헤더가 포함되어, 에이전트가 인증 방법을 찾을 수 있는 안정적인 진입점을 제공합니다. [OAuth2 인가 서버](#oauth2-authorization-server)가 활성화되어 있으면 메타데이터가 이 서버도 알리므로 OAuth를 지원하는 클라이언트(예: MCP 클라이언트)가 대화형으로 로그인할 수 있습니다. 다른 클라이언트는 별도의 경로로 [API 키](#api-keys)를 프로비저닝하며, 접근은 항상 자격 증명이 속한 사용자의 역할에 따라 제어됩니다.

## OAuth2 인가 서버

인증이 활성화되어 있으면 Phoenix는 자체 **OAuth2 인가 서버** 역할도 합니다. 따라서 대화형 클라이언트, 즉 [원격 MCP 서버](../../integrations/mcp.md#remote-mcp-server)에 연결하는 Claude Code와 Cursor 같은 MCP 클라이언트와 Phoenix CLI는 수명이 긴 API 키를 다루는 대신 브라우저로 로그인할 수 있습니다. 흐름은 PKCE를 사용하는 표준 인가 코드 방식입니다. 클라이언트는 [RFC 8414](https://www.rfc-editor.org/rfc/rfc8414) 서버 메타데이터로 엔드포인트를 찾고, 로그인한 사용자가 동의 페이지를 승인한 뒤에만 토큰이 발급됩니다. MCP 클라이언트는 [RFC 7591](https://www.rfc-editor.org/rfc/rfc7591) 동적 클라이언트 등록으로 등록합니다. Phoenix CLI는 등록하지 않고 내장된 `phoenix-cli` 클라이언트를 사용합니다. 클라이언트가 `/mcp` 같은 리소스를 지정하면 그 토큰은 해당 리소스로 대상(audience)이 한정됩니다. 토큰은 승인한 사용자의 권한을 갖습니다.

[다이어그램: MCP 클라이언트가 브라우저를 통해 Phoenix에 로그인하는 방식](https://storage.googleapis.com/arize-phoenix-assets/assets/images/docs-diagrams/mcp-oauth-flow.html?theme=light&layout=wide&v=1b784cc9a44b1a04)

MCP 클라이언트는 `POST /mcp`가 `401`을 반환하면 이 흐름을 시작합니다. 클라이언트는 `/.well-known/oauth-protected-resource/mcp`를 읽고, 이어서 `/.well-known/oauth-authorization-server`를 읽은 다음, `/oauth2/register`에 등록해 `client_id`를 얻습니다. 그런 다음 PKCE `code_challenge`와 `/mcp`에 대한 `resource` 지시자를 사용해 브라우저에서 `/oauth2/authorize`를 엽니다. 로그인하고 승인하면 Phoenix가 등록된 리디렉션 URI로 인가 코드를 보냅니다. 클라이언트는 `/oauth2/token`에서 이 코드와 `code_verifier`를 액세스 토큰으로 교환한 다음, 그 베어러 토큰으로 `POST /mcp`를 다시 시도합니다.

!!! note

    아래의 [OAuth2 ID 공급자 설정하기](#configuring-oauth2-identity-providers)와 혼동하지 마세요. 그쪽에서는 Phoenix가 Google, Okta 등에 대해 사용자를 로그인시키는 *클라이언트*입니다(`PHOENIX_OAUTH2_<IDP>_*` 변수). 여기서는 Phoenix가 *서버*이며 MCP와 CLI 클라이언트에 자체 토큰을 발급합니다.

등록만으로는 아무 권한도 부여되지 않습니다. 인가 코드는 등록된 리디렉션 URI와 정확히 일치하는 곳으로만 전달되고, PKCE는 교환을 흐름을 시작한 쪽에 묶으며, 로그인한 사용자의 동의 없이는 아무것도 발급되지 않습니다. 기본값은 실제로 쓰이는 MCP 클라이언트와 바로 동작하도록 설계되었습니다. 아래 변수를 사용하면 이 기능을 더 엄격하게 하거나 비활성화할 수 있습니다.

| 변수 | 설명 |
|---|---|
| **PHOENIX\_ENABLE\_OAUTH2\_AUTHORIZATION\_SERVER** | Phoenix가 내장 인가 서버를 제공할지 여부입니다. 기본값은 `true`입니다. `false`이면 `/oauth2/*` 엔드포인트와 RFC 8414 검색 문서가 404로 응답하고, 보호된 리소스 메타데이터가 인가 서버를 더 이상 알리지 않습니다. 이전에 발급된 액세스 토큰은 만료될 때까지 유효하지만 승인을 더 이상 갱신할 수 없습니다. API 키와 브라우저 로그인은 영향을 받지 않습니다. 인증이 활성화되어 있지 않으면 효과가 없습니다. |
| **PHOENIX\_OAUTH2\_GRANT\_EXPIRY\_DAYS** | OAuth2 승인이 유지되는 기간(일)입니다. 리프레시 토큰을 교체해도 토큰의 수명이 승인 만료 시점을 넘어 연장되지 않으므로, 이 값은 사용자가 다시 로그인해야 하기 전까지 동의가 지속되는 기간의 엄격한 상한입니다. 기본값은 `90`입니다. |
| **PHOENIX\_OAUTH2\_DYNAMIC\_CLIENT\_REGISTRATION** | 공개 클라이언트가 등록할 수 있는 리디렉션 URI 방식입니다. `enabled`, `local_only`, `disabled` 중 하나입니다. 기본값은 `enabled`입니다. 실제로 쓰이는 MCP 클라이언트(예: Cursor)는 루프백 및 비공개 용도 스킴 리디렉션 URI와 함께 HTTPS 리디렉션 URI를 등록하므로, HTTPS를 거부하면 이런 클라이언트가 바로 동작하지 않습니다. 루프백과 비공개 용도 스킴 리디렉션만 받으려면 `local_only`로, 동적 등록을 완전히 끄려면 `disabled`로 설정하세요. |
| **PHOENIX\_OAUTH2\_ALLOWED\_REDIRECT\_HOSTS** | 동적 클라이언트 등록에서 HTTPS 리디렉션 대상으로 허용할 호스트를 쉼표로 구분한 목록입니다. 예: `PHOENIX_OAUTH2_ALLOWED_REDIRECT_HOSTS=cursor.com,example.com`. 설정하지 않으면 동적 클라이언트 등록이 `enabled`인 동안 모든 HTTPS 리디렉션 호스트를 받습니다. 브라우저 기반 클라이언트가 계속 동작하게 하면서 인가 코드를 받을 수 있는 서비스를 정확히 고정하려면 이 변수를 사용하세요. |
| **PHOENIX\_OAUTH2\_CONSENT\_ORIGIN\_CHECK** | 동의 페이지의 결정에 대해 Origin 헤더를 검사하는 설정이며, 사이트 간 동의 위조를 막는 방어 수단입니다. `strict`, `off` 중 하나입니다. 기본값은 `strict`입니다. 리버스 프록시가 `Origin` 헤더를 제거해 동의 승인이 실패하는 경우에만 완화하세요. |
| **PHOENIX\_OAUTH2\_DCR\_RATE\_LIMIT\_PER\_HOUR** | IP 주소마다 한 시간에 받는 동적 클라이언트 등록의 최대 수입니다. 기본값은 `10`입니다. |

## 비밀번호 복구

!!! info

    이 비밀번호 복구 방법은 로컬에서 인증하는 사용자의 비밀번호에만 적용됩니다. Google 같은 서드파티 ID 공급자로 로그인한 사용자의 비밀번호를 복구하려면 해당 ID 공급자의 문서를 참고해야 합니다

### SMTP(Simple Mail Transfer Protocol)를 사용하는 경우

SMTP를 사용하면 비밀번호 복구 이메일이 안정적이고 안전하게 전달됩니다. SMTP는 이메일을 보내는 표준 프로토콜이며, 재설정 링크를 받은 편지함에서 신속하게 받을 수 있게 합니다.

다음은 `sendgrid`에 SMTP를 활성화하는 설정 예입니다.

```properties
export PHOENIX_SMTP_HOSTNAME=smtp.sendgrid.net
export PHOENIX_SMTP_USERNAME=apikey
export PHOENIX_SMTP_PASSWORD=XXXXXXXXXXXXXXXXX
```

### SMTP를 사용하지 않는 경우

SMTP가 설정되어 있지 않다면 잊어버린 비밀번호를 복구하는 몇 가지 방법이 있습니다.

* 관리자에게 연락해 비밀번호 재설정을 요청하세요. 관리자는 `settings` 페이지에서 사용자 비밀번호를 재설정할 수 있습니다.
* 최후의 수단으로, 비밀번호 솔트와 해시가 담긴 데이터베이스 튜플을 수동으로 업데이트할 수 있습니다.

## OAuth2 ID 공급자 설정하기

Phoenix는 다음을 포함한 서드파티 ID 공급자(IDP)를 통한 로그인을 지원합니다.

* Google
* [AWS Cognito](https://aws.amazon.com/cognito/)
* [Microsoft Entra ID](https://www.microsoft.com/en-us/security/business/identity-access/microsoft-entra-id)(이전 이름은 Azure Active Directory)
* `GET /.well-known/openid-configuration`에서 [OpenID Connect](https://openid.net/developers/how-connect-works/)와 [well-known 설정 엔드포인트](https://openid.net/specs/openid-connect-discovery-1_0.html#ProviderConfigurationRequest)를 지원하는 IDP

!!! info

    OAuth2를 사용하면 Phoenix 같은 애플리케이션이 사용자 자격 증명을 로컬에 저장하고 검증하는 대신 ID 공급자(IDP)를 통해 리소스 접근을 인가할 수 있습니다. OpenID Connect는 OAuth2의 확장으로, 신원을 확인하고 이메일 주소, 사용자 이름 등의 사용자 정보를 Phoenix에 제공해 사용자를 인증하기까지 합니다. Phoenix는 `GET /.well-known/openid-configuration`에 "well-known 설정 엔드포인트"가 있는 OpenID Connect IDP와 통합됩니다. 이 엔드포인트는 IDP의 엔드포인트와 기능에 대한 정보를 찾는 표준화된 방법을 제공합니다.

Phoenix는 웹 애플리케이션용 OAuth2 인가 코드 흐름을 사용하며, `PHOENIX_ENABLE_AUTH`와 `PHOENIX_SECRET`에 더해 몇 가지 환경 변수를 설정해야 합니다.

| 환경 변수 | 설명 |
| --- | --- |
| <strong>PHOENIX\_OAUTH2\_&lt;IDP&gt;\_CLIENT\_ID</strong> | 애플리케이션을 등록할 때 IDP가 생성한 클라이언트 ID입니다. (필수) |
| <strong>PHOENIX\_OAUTH2\_&lt;IDP&gt;\_CLIENT\_SECRET</strong> | 애플리케이션을 등록할 때 IDP가 생성한 클라이언트 비밀입니다. 기밀 클라이언트에서는 기본적으로 필수입니다. <code>TOKEN_ENDPOINT_AUTH_METHOD</code>를 명시적으로 <code>none</code>(클라이언트 인증이 없는 공개 클라이언트) 또는 <code>client_assertion_jwt</code>(대신 플랫폼이 발급한 JWT를 보냄)로 설정한 경우에만 선택 사항입니다. |
| <strong>PHOENIX\_OAUTH2\_&lt;IDP&gt;\_OIDC\_CONFIG\_URL</strong> | OpenID Connect well-known 설정 엔드포인트의 URL입니다. 브라우저에 이 URL을 입력하면 인가 서버 메타데이터가 담긴 JSON 객체가 반환됩니다. localhost를 제외하고 HTTPS여야 합니다. (필수) |

### 선택적 OAuth2 설정

다음 선택적 환경 변수로 OAuth2 인증 동작을 더 세밀하게 제어할 수 있습니다.

| 환경 변수 | 설명 |
|---------------------|-------------|
| **PHOENIX\_OAUTH2\_&lt;IDP&gt;\_DISPLAY\_NAME** | UI에 표시되는 알아보기 쉬운 ID 공급자 이름입니다. 설정하지 않으면 Phoenix가 IDP 식별자를 바탕으로 표시 이름을 생성합니다. |
| **PHOENIX\_OAUTH2\_&lt;IDP&gt;\_ALLOW\_SIGN\_UP** | 이 OAuth2 공급자를 통한 새 사용자 등록을 허용할지 여부입니다. 기본값은 `True`입니다. `False`로 설정하면 기존 사용자만 로그인할 수 있습니다. 시스템은 이메일 주소로 사용자가 데이터베이스에 있는지 확인합니다. 사용자가 없거나 비밀번호가 설정되어 있으면(로컬 인증) 오류 메시지와 함께 로그인 페이지로 리디렉션됩니다. |
| **PHOENIX\_OAUTH2\_&lt;IDP&gt;\_AUTO\_LOGIN** | Phoenix 로그인 화면을 건너뛰고 이 공급자의 로그인 페이지로 자동 리디렉션합니다. 기본값은 `False`입니다. 싱글 사인온 배포에 유용합니다. 참고: 여러 IDP를 설정한다면 하나의 공급자에만 `AUTO_LOGIN`을 활성화해야 합니다. |
| **PHOENIX\_OAUTH2\_&lt;IDP&gt;\_USE\_PKCE** | 보안을 강화하기 위해 S256 코드 챌린지 방식의 PKCE(Proof Key for Code Exchange)를 활성화합니다. PKCE는 인가 코드가 가로채이는 것을 막으며 공개 클라이언트와 기밀 클라이언트 모두에서 사용할 수 있습니다. 이 설정은 클라이언트 인증과 독립적입니다. `CLIENT_SECRET`이 필요한지는 `USE_PKCE`가 아니라 오직 `TOKEN_ENDPOINT_AUTH_METHOD`로 결정됩니다. 기본값은 `False`입니다. |
| **PHOENIX\_OAUTH2\_&lt;IDP&gt;\_TOKEN\_ENDPOINT\_AUTH\_METHOD** | OAuth2 토큰 엔드포인트 인증 방식입니다. 이 설정은 클라이언트가 토큰 엔드포인트에 인증하는 방식과 `CLIENT_SECRET`이 필요한지를 결정합니다. 설정하지 않으면 기본적으로 `CLIENT_SECRET`이 필요합니다(기밀 클라이언트). 옵션:<br />• `client_secret_basic`: 자격 증명을 HTTP Basic Auth 헤더로 보냅니다(가장 일반적). `CLIENT_SECRET`이 필요합니다. 설정하지 않았을 때 가정하는 기본 동작입니다.<br />• `client_secret_post`: 자격 증명을 POST 본문으로 보냅니다(일부 공급자에서 필요). `CLIENT_SECRET`이 필요합니다.<br />• `none`: 클라이언트 인증을 하지 않습니다(공개 클라이언트용). `CLIENT_SECRET`이 필요하지 않습니다. 클라이언트 비밀을 안전하게 저장할 수 없는 공개 클라이언트에, 보통 `PKCE`와 함께 사용하세요.<br />• `client_assertion_jwt`: 비밀 대신 플랫폼이 발급해 클라이언트 어설션으로 보내는 JWT로 인증합니다(RFC 7523 §2.2). `CLIENT_SECRET`은 필요하지 않으며, `CLIENT_ASSERTION_FILE`과 `CLIENT_ASSERTION_FILE_ENV_VAR` 중 정확히 하나가 필요합니다. 외부 발급자를 클라이언트에 매핑하는 공급자가 필요합니다. Microsoft Entra ID에서는 이를 페더레이션 자격 증명이라고 합니다. [클라이언트 비밀 없는 워크로드 ID](#workload-identity-without-a-client-secret)를 참고하세요.<br /><br />대부분의 공급자는 기본 동작으로 작동합니다. 공급자가 특정 방식을 요구하거나 공개 클라이언트를 설정하는 경우에만 명시적으로 설정하세요. |
| **PHOENIX\_OAUTH2\_&lt;IDP&gt;\_SCOPES** | 요청할 추가 OAuth2 스코프입니다(공백으로 구분). 필수 기본 스코프 `openid email profile`에 추가됩니다. 예를 들어 리프레시 토큰과 그룹 정보를 요청하려면 `offline_access groups`로 설정하세요. 기본 스코프는 항상 포함되며 제거할 수 없습니다. |
| **PHOENIX\_OAUTH2\_&lt;IDP&gt;\_EMAIL\_ATTRIBUTE\_PATH** | OIDC ID 토큰이나 userinfo 엔드포인트 응답에서 이메일을 추출하는 JMESPath 표현식입니다. 기본값은 `email`(표준 OIDC 클레임)입니다. 전체 구문은 [jmespath.org](https://jmespath.org)를 참고하세요.<br /><br />**사용할 때:** 일부 ID 공급자(특히 Microsoft Entra ID/Azure AD)는 디렉터리에 `mail` 어트리뷰트가 없는 사용자의 `email` 클레임을 채우지 않을 수 있습니다. 이런 경우 대신 `preferred_username`에서 사용자 계정 이름(UPN)을 추출할 수 있습니다.<br /><br />일반적인 패턴:<br />• `email`(기본값) - 표준 OIDC 이메일 클레임<br />• `preferred_username` - Azure AD/Entra ID UPN(email이 null일 때 권장)<br />• `upn` - Azure AD UPN(Azure Portal에서 선택적 클레임 설정 필요)<br />• `attributes.email` - 중첩된 이메일 구조<br /><br />일관되게 일치시키기 위해 값은 저장하기 전에 자동으로 소문자로 바뀌고 앞뒤 공백이 제거됩니다. |
| **PHOENIX\_OAUTH2\_&lt;IDP&gt;\_GROUPS\_ATTRIBUTE\_PATH** | OIDC ID 토큰이나 userinfo 엔드포인트 응답에서 그룹/역할 클레임을 추출하는 JMESPath 표현식입니다. 경로는 중첩된 JSON 구조를 탐색해 그룹/역할 정보를 찾습니다. 이 클레임은 ID 토큰과 userinfo 엔드포인트(사용 가능한 경우) 모두에서 확인합니다. 결과는 그룹 일치를 위해 문자열 리스트로 정규화됩니다. 전체 구문은 [jmespath.org](https://jmespath.org)를 참고하세요.<br /><br />**⚠️ 중요:** 특수 문자(콜론, 점, 슬래시, 하이픈 등)가 있는 클레임 키는 반드시 큰따옴표로 감싸야 합니다.<br /><br />일반적인 JMESPath 패턴:<br />• 단순 키: groups - 최상위 배열을 추출<br />• 중첩 키: resource_access.phoenix.roles - 중첩 객체를 위한 점 표기법<br />• 배열 프로젝션: teams[*].name - 배열의 각 객체에서 'name' 필드를 추출<br />• 배열 인덱싱: groups[0] - 첫 번째 요소를 가져옴<br /><br />공급자별 일반적인 예:<br />• Google Workspace: `groups`<br />• Azure AD/Entra ID: `roles` 또는 `groups`<br />• Keycloak: `resource_access.phoenix.roles`(중첩 구조)<br />• AWS Cognito: `"cognito:groups"`(콜론 때문에 따옴표 사용)<br />• Okta: `groups`<br />• Auth0(사용자 지정 네임스페이스): `"https://myapp.com/groups"`(특수 문자 때문에 따옴표 사용)<br />• 사용자 지정 객체: `teams[*].name`(객체 배열에서 필드 추출)<br /><br />설정하지 않으면 이 공급자에 대해 그룹 기반 접근 제어가 비활성화됩니다. |
| **PHOENIX\_OAUTH2\_&lt;IDP&gt;\_ALLOWED\_GROUPS** | 로그인이 허용된 그룹 이름을 쉼표로 구분한 목록입니다. 사용자가 인증에 성공하려면 이 그룹(`GROUPS_ATTRIBUTE_PATH`로 추출) 중 하나 이상에 속해야 합니다. `GROUPS_ATTRIBUTE_PATH`와 함께 그룹 기반 접근 제어를 구현합니다. 설정하지 않으면 인증된 모든 사용자가 로그인할 수 있습니다(`ALLOW_SIGN_UP` 제한은 적용됨).<br /><br />예: `PHOENIX_OAUTH2_OKTA_ALLOWED_GROUPS="admin,developers,viewers"`<br /><br />참고: `GROUPS_ATTRIBUTE_PATH`와 `ALLOWED_GROUPS`는 함께 설정해야 합니다. 하나를 설정하면 다른 하나도 필요합니다. |
| **PHOENIX\_OAUTH2\_&lt;IDP&gt;\_ROLE\_ATTRIBUTE\_PATH** | OIDC ID 토큰이나 userinfo 엔드포인트 응답에서 사용자 역할 클레임을 추출하는 JMESPath 표현식입니다. `GROUPS_ATTRIBUTE_PATH`와 비슷하지만 단일 역할 값을 추출합니다. 전체 구문은 [jmespath.org](https://jmespath.org)를 참고하세요.<br /><br />**⚠️ 중요:** 특수 문자가 있는 클레임 키는 반드시 큰따옴표로 감싸야 합니다.<br />예: `"https://myapp.com/role"`, `"custom:role"`, `user.profile."app-role"`<br /><br />일반적인 패턴:<br />• 단순 키: `role` - 최상위 문자열을 추출<br />• 중첩 키: `user.organization.role` - 중첩 객체를 위한 점 표기법<br />• 배열 요소: `roles[0]` - 배열에서 첫 번째 역할을 가져옴<br />• 상수 값: `'MEMBER'` - 이 IDP의 모든 사용자에게 고정 역할을 할당(작은따옴표에 유의)<br />• 조건 논리: `contains(groups[*], 'admin') && 'ADMIN' \|\| 'VIEWER'` - 논리 연산자로 그룹 멤버십에서 역할을 계산(Phoenix 역할을 직접 반환하므로 매핑이 필요 없음)<br /><br />이 클레임은 `ROLE_MAPPING`과 함께 사용되어 ID 공급자에서의 사용자 역할에 따라 Phoenix 역할(ADMIN, MEMBER, VIEWER)을 자동으로 할당합니다. 추출한 역할 값을 `ROLE_MAPPING`의 키와 비교해 Phoenix 역할을 결정합니다.<br /><br />**고급:** JMESPath 표현식이 유효한 Phoenix 역할 이름(ADMIN, MEMBER, VIEWER)을 직접 반환하면 `ROLE_MAPPING`은 선택 사항입니다. 대소문자를 구분하지 않는 검증을 거친 뒤 그 값을 그대로 사용합니다.<br /><br />**⚠️ 역할 업데이트 동작:**<br />• `ROLE_ATTRIBUTE_PATH`가 설정된 경우: 로그인할 때마다 IDP에서 사용자 역할을 동기화합니다. 따라서 Phoenix 역할이 IDP의 역할 할당과 일치하게 유지됩니다.<br />• `ROLE_ATTRIBUTE_PATH`가 설정되지 않은 경우: 사용자 역할이 그대로 유지됩니다(하위 호환성). 새 사용자는 VIEWER 역할(최소 권한)을 받고 기존 사용자는 현재 역할을 유지합니다. |
| **PHOENIX\_OAUTH2\_&lt;IDP&gt;\_ROLE\_MAPPING** | ID 공급자의 역할 값을 Phoenix 역할에 매핑합니다. 형식: `IdpRole1:PhoenixRole1,IdpRole2:PhoenixRole2`<br /><br />Phoenix 역할(대소문자를 구분하지 않음):<br />• **ADMIN**: 시스템 전체 접근 권한, 사용자와 설정을 관리할 수 있음<br />• **MEMBER**: 표준 사용자 접근 권한, 자신의 리소스를 만들고 관리할 수 있음<br />• **VIEWER**: 읽기 전용 접근 권한, 리소스를 만들거나 수정할 수 없음<br /><br />매핑 예:<br />•`PHOENIX_OAUTH2_OKTA_ROLE_MAPPING="Owner:ADMIN,Developer:MEMBER,Guest:VIEWER"`<br />•`PHOENIX_OAUTH2_KEYCLOAK_ROLE_MAPPING="admin:ADMIN,user:MEMBER"`<br /><br />**⚠️ 보안:** SYSTEM 역할은 OAuth2로 할당할 수 없습니다. SYSTEM에 매핑하려는 시도는 거부됩니다.<br /><br />**선택적 동작(매핑 불필요):**<br />`ROLE_MAPPING`이 설정되지 않았지만 `ROLE_ATTRIBUTE_PATH`가 설정되어 있으면, IDP 역할 값이 "ADMIN", "MEMBER", "VIEWER"와 정확히 일치할 때(대소문자를 구분하지 않음) 시스템이 그 값을 직접 사용합니다. 따라서 이미 Phoenix의 역할 이름을 사용하는 IDP는 명시적인 매핑 없이 동작합니다.<br /><br />IDP 역할 키는 대소문자를 구분하며 정확히 일치해야 합니다. Phoenix 역할 값은 대소문자를 구분하지 않지만 대문자(ADMIN, MEMBER, VIEWER)로 정규화됩니다. 사용자의 IDP 역할이 매핑에 없으면 동작은 `ROLE_ATTRIBUTE_STRICT`에 따라 달라집니다.<br />• strict=false(기본값): 사용자가 VIEWER 역할(최소 권한)을 받음<br />• strict=true: 사용자의 접근이 거부됨<br /><br />`ROLE_ATTRIBUTE_PATH`와 함께 동작합니다. `ROLE_ATTRIBUTE_PATH`는 설정되어 있지만 `ROLE_MAPPING`이 설정되지 않았다면, IDP 역할 값이 유효한 Phoenix 역할(ADMIN, MEMBER, VIEWER)과 일치할 때 그 값을 직접 사용합니다. IDP 역할이 유효한 Phoenix 역할과 일치하지 않으면 동작은 `ROLE_ATTRIBUTE_STRICT`에 따라 달라집니다. |
| **PHOENIX\_OAUTH2\_&lt;IDP&gt;\_ROLE\_ATTRIBUTE\_STRICT** | ID 공급자의 클레임에서 역할을 결정할 수 없을 때의 동작을 제어합니다. 기본값은 `false`입니다.<br /><br />`true`일 때:<br />• 역할 클레임 누락 → 접근 거부<br />• ROLE_MAPPING에 없는 역할 → 접근 거부<br />• 비어 있거나 잘못된 역할 값 → 접근 거부<br /><br />`false`일 때(기본값):<br />• 누락되거나 매핑되지 않았거나 잘못된 역할 → 사용자가 VIEWER 역할을 받음(최소 권한, 안전 장치)<br /><br />참고: 이 VIEWER 안전 장치는 새 사용자와 역할이 동기화되는 기존 사용자에게 적용됩니다. `ROLE_RESYNC=false`이면 기존 사용자는 IDP 역할 클레임이 누락되거나 잘못되어도 현재 역할을 유지하므로 안전 장치에 의한 강등이 적용되지 않습니다.<br /><br />엄격 모드는 모든 사용자에게 역할이 명시적으로 할당되어야 하는 높은 보안 환경에 권장됩니다. 비엄격 모드(기본값)는 더 관대하며 역할 매핑을 점진적으로 도입할 때 적합합니다.<br /><br />예: `PHOENIX_OAUTH2_OKTA_ROLE_ATTRIBUTE_STRICT=true`<br /><br />참고: 이 설정은 `ROLE_ATTRIBUTE_PATH`가 설정된 경우에만 적용됩니다. `ROLE_ATTRIBUTE_PATH`가 설정되지 않았으면 이 설정은 무시됩니다. |
| **PHOENIX\_OAUTH2\_&lt;IDP&gt;\_ROLE\_RESYNC** | 로그인할 때마다 기존 사용자의 역할을 IDP에서 다시 동기화할지 제어합니다. 기본값은 `true`입니다.<br /><br />`true`일 때(기본값): `ROLE_ATTRIBUTE_PATH`가 설정되어 있으면 로그인할 때마다 기존 사용자의 역할을 IDP 클레임으로 덮어씁니다(IDP가 기준).<br /><br />`false`일 때: 기존 사용자의 역할을 IDP 클레임으로 **절대** 덮어쓰지 않습니다. 새 사용자는 여전히 IDP에서 매핑된 역할로 만들어지므로 프로비저닝을 위한 역할 매핑은 계속 활성 상태이지만, 기존 사용자는 다시 로그인해도 현재 Phoenix 역할을 유지합니다.<br /><br />IDP 기반 역할 매핑으로 새 사용자를 프로비저닝하면서도 Phoenix 안에서 특정 사용자를 승격하거나 강등할 수 있게 하려면 `false`로 설정하세요. 예: `PHOENIX_OAUTH2_OKTA_ROLE_RESYNC=false`<br /><br />**⚠️ 보안:** 이 설정을 비활성화하면(`false`) Phoenix가 기존 사용자 역할의 기준이 됩니다. IDP에서 사용자의 역할을 취소해도(역할 클레임이나 그 역할에 매핑되는 그룹 제거) Phoenix에서 자동으로 강등되지 **않으며**, 비엄격 모드의 VIEWER 안전 장치도 적용되지 않습니다. 이런 사용자는 Phoenix 관리자 UI에서 수동으로 프로비저닝을 해제하거나 강등해야 합니다.<br /><br />참고: 이 설정은 `ROLE_ATTRIBUTE_PATH`가 설정된 경우에만 적용됩니다. `ROLE_ATTRIBUTE_PATH` 없이 `false`로 설정하면 비활성화할 역할 동기화가 없으므로 시작할 때 거부됩니다. |
| **PHOENIX\_OAUTH2\_&lt;IDP&gt;\_CLIENT\_ASSERTION\_FILE** | 클라이언트 어설션으로 보내는 JWT가 담긴 파일의 절대 경로입니다. `TOKEN_ENDPOINT_AUTH_METHOD`가 `client_assertion_jwt`일 때만 사용되며, 이때 이 변수와 `CLIENT_ASSERTION_FILE_ENV_VAR` 중 정확히 하나가 필요합니다. 둘 다 설정하면 오류입니다.<br /><br />토큰을 요청할 때마다 파일을 다시 읽으므로 플랫폼이 토큰을 교체해도 다시 시작할 필요가 없습니다. 상대 경로는 배포가 고정하지 않은 작업 디렉터리를 기준으로 해석되므로 거부됩니다. |
| **PHOENIX\_OAUTH2\_&lt;IDP&gt;\_CLIENT\_ASSERTION\_FILE\_ENV\_VAR** | 그 경로를 담고 있는 환경 변수의 *이름*입니다. 경로도 아니고 어설션도 아닙니다. 플랫폼이 위치를 소유하고 옮길 수 있을 때 사용하세요.<br /><br />AKS에서는 `AZURE_FEDERATED_TOKEN_FILE`로 설정하세요. Azure Workload Identity 웹훅이 프로젝션하는 토큰과 함께 내보내는 변수입니다. 경로 대신 변수의 이름을 지정하면 웹훅이 위치를 옮겨도 배포가 계속 동작합니다. 실제로 릴리스 사이에 위치가 바뀐 적이 있습니다.<br /><br />변수는 자동으로 찾는 대신 공급자마다 이름을 지정합니다. 이 변수는 프로세스 전역이므로 암묵적으로 읽으면 같은 어설션이 발급 대상이 아닌 공급자를 포함해 설정된 모든 공급자로 전송되기 때문입니다. |

!!! warning

    **그룹 기반 접근 제어 요구 사항:**

    * `ALLOWED_GROUPS`를 설정하면 ID 토큰에서 그룹을 추출하도록 `GROUPS_ATTRIBUTE_PATH`도 설정해야 합니다.
    * `GROUPS_ATTRIBUTE_PATH`를 설정하면 허용할 그룹을 지정하도록 `ALLOWED_GROUPS`도 설정해야 합니다.
    * 그룹 기반 접근 제어는 공급자별로 평가됩니다. `ALLOWED_GROUPS`가 설정된 IDP로 인증하는 사용자는 그 그룹 중 하나에 속해야 로그인할 수 있습니다.

    **역할 매핑 설정:**

    * `ROLE_ATTRIBUTE_PATH`와 `ROLE_MAPPING`은 함께 동작해 IDP 역할에 따라 Phoenix 역할을 자동으로 할당합니다.
    * `ROLE_ATTRIBUTE_PATH`가 설정되어 있으면 로그인할 때마다 IDP에서 사용자 역할이 동기화됩니다. 단, `ROLE_RESYNC`가 비활성화되어 있으면(`false`) 기존 사용자는 현재 Phoenix 역할을 유지합니다(새 사용자는 여전히 매핑된 역할로 프로비저닝됩니다).
    * `ROLE_ATTRIBUTE_PATH`가 설정되어 있지 않으면 새 OAuth2 사용자는 기본적으로 VIEWER 역할을 받고 기존 사용자는 현재 역할을 유지합니다.
    * 프로비저닝을 위한 역할 매핑을 활성 상태로 유지하면서, 관리자가 다음 로그인 때 덮어쓰이지 않고 Phoenix UI에서 개별 사용자의 역할을 관리할 수 있게 하려면 `ROLE_RESYNC=false`로 설정하세요.
    * 그룹은 **접근**(누가 로그인할 수 있는지)을 제어하고, 역할은 **권한**(사용자가 무엇을 할 수 있는지)을 제어합니다.

### Phoenix가 그룹과 역할 클레임을 읽는 곳

`GROUPS_ATTRIBUTE_PATH`와 `ROLE_ATTRIBUTE_PATH`는 Phoenix가 로그인할 때 OpenID Connect 클라이언트로서 받는 클레임, 즉 **검증된 ID 토큰**과 **UserInfo 응답**에 대해 평가됩니다. Phoenix는 ID 토큰을 먼저 확인하고, 설정된 클레임이 거기에 없으면 UserInfo 엔드포인트를 가져와 응답을 확인합니다.

!!! warning

    **그룹/역할 클레임은 ID 토큰이나 UserInfo 응답에 있어야 합니다.** 이것은 Phoenix가 아니라 ID 공급자의 설정입니다. IdP가 인가 데이터(그룹, 역할)를 **OAuth2 액세스 토큰**에만 넣는다면 Phoenix는 이를 볼 수 없습니다. 그때의 동작은 설정에 따라 달라집니다. 그룹 기반 접근 제어(`GROUPS_ATTRIBUTE_PATH` + `ALLOWED_GROUPS`)가 활성화되어 있으면 그룹 클레임이 없을 때 **로그인이 거부됩니다**. 역할 매핑에서는 역할 클레임이 없으면 비엄격 모드(기본값)에서 `VIEWER`로 대체되지만, `ROLE_ATTRIBUTE_STRICT=true`이면 **로그인이 거부됩니다**.

    Phoenix는 액세스 토큰을 오직 UserInfo 엔드포인트를 호출하기 위한 베어러 자격 증명으로만 사용하며, 클레임을 읽기 위해 액세스 토큰을 디코딩하지 않습니다. [RFC 9068 §6](https://datatracker.ietf.org/doc/html/rfc9068#section-6)에 따르면 OAuth2 클라이언트는 액세스 토큰을 불투명한 값으로 취급해야 하므로, 로그인 애플리케이션에서 지원되는 클레임 위치는 ID 토큰과 UserInfo입니다.

**인가 클레임을 ID 토큰에 넣지 않기.** 인가 데이터를 ID 토큰에 넣지 않는 것이 보안 정책이라면 **UserInfo 응답도 완전히 지원되는 위치입니다**. (모든 ID 토큰에 넣는 대신) UserInfo에서 그룹/역할 클레임을 반환하도록 IdP를 설정하고, 적절한 스코프를 요청하고, `GROUPS_ATTRIBUTE_PATH` / `ROLE_ATTRIBUTE_PATH`가 그 클레임을 가리키게 하세요. 설정된 클레임이 ID 토큰에 없으면 Phoenix는 로그인하는 동안 액세스 토큰으로 UserInfo를 가져오므로, UserInfo로만 노출된 클레임도 액세스 토큰 디코딩 없이 인식됩니다.

**공급자의 클레임 설정.** 클레임 노출은 IdP의 콘솔에서 설정합니다. 일반적인 출발점은 다음과 같습니다(정확한 단계는 각 공급자의 최신 문서를 참고하세요).

* **Okta**: Phoenix에서 `groups` 스코프를 요청하고(`PHOENIX_OAUTH2_OKTA_SCOPES=groups`) `groups` 클레임을 추가합니다. **조직 인가 서버**에서는 앱의 Groups 클레임과 필터를 설정합니다. **사용자 지정 인가 서버**에서는 **Security → API → Authorization Servers → (사용하는 서버) → Claims**에서 클레임을 추가합니다. (모든 ID 토큰에 강제로 넣는 대신) UserInfo로 클레임을 반환하려면 **Userinfo/id_token request** 옵션을 선택하세요. Okta의 [그룹 클레임 안내](https://developer.okta.com/docs/guides/customize-tokens-groups-claim/main/)와 [사용자 지정 클레임 문서](https://help.okta.com/en-us/Content/Topics/Security/api-config-claims.htm)를 참고하세요.
* **Auth0**: Post-Login Action에서 `api.idToken.setCustomClaim(...)`으로 네임스페이스가 있는 사용자 지정 클레임을 ID 토큰에 추가합니다.
* **Microsoft Entra ID(Azure AD)**: 앱 등록의 **Token configuration**에서 선택적 `groups` 클레임(또는 앱 역할 `roles`)을 설정하고, 그룹 목록이 큰 경우의 그룹 초과를 처리합니다.
* **Keycloak**: 클라이언트나 클라이언트 스코프에 Group Membership 매퍼나 역할 매퍼를 추가하고 **Add to ID token**과 **Add to userinfo** 중 하나 또는 둘 다를 활성화합니다.

!!! tip

    **문제 해결: 예상하지 못한 `VIEWER` 역할 또는 로그인 거부.** 두 증상 모두 보통 설정된 클레임이 ID 토큰이나 UserInfo 응답에 도달하지 않는다는 뜻입니다. 역할 클레임이 없으면 비엄격 모드에서 `VIEWER`로 대체되고, 그룹 클레임이 없으면 그룹 접근 제어가 활성화된 경우 로그인이 거부됩니다(`ROLE_ATTRIBUTE_STRICT=true`에서 역할 클레임이 없는 경우도 마찬가지입니다). (1) Phoenix가 그 클레임을 제공하는 스코프를 요청하는지(예: Okta의 `groups`), (2) IdP 쪽에서 클레임이 ID 토큰이나 UserInfo에 설정되어 있는지, (3) JMESPath 경로가 클레임의 실제 키 및 형태와 일치하는지 확인하세요. 액세스 토큰에만 있는 클레임은 Phoenix에 보이지 않습니다.

### 여러 ID 공급자

공급자마다 서로 다른 IDP 식별자로 환경 변수를 설정해 여러 IDP를 동시에 설정할 수 있습니다. 사용자는 Phoenix 로그인 페이지에서 설정된 모든 공급자를 로그인 옵션으로 보게 됩니다. 각 IDP는 자체 변수 집합으로 독립적으로 설정됩니다.

Google과 Okta를 모두 사용하는 예:

```bash
# Google OAuth
export PHOENIX_OAUTH2_GOOGLE_CLIENT_ID=google_client_id
export PHOENIX_OAUTH2_GOOGLE_CLIENT_SECRET=google_secret
export PHOENIX_OAUTH2_GOOGLE_OIDC_CONFIG_URL=https://accounts.google.com/.well-known/openid-configuration

# Internal Okta with group restrictions
export PHOENIX_OAUTH2_OKTA_CLIENT_ID=okta_client_id
export PHOENIX_OAUTH2_OKTA_CLIENT_SECRET=okta_secret
export PHOENIX_OAUTH2_OKTA_OIDC_CONFIG_URL=https://your-domain.okta.com/.well-known/openid-configuration
export PHOENIX_OAUTH2_OKTA_GROUPS_ATTRIBUTE_PATH=groups
export PHOENIX_OAUTH2_OKTA_ALLOWED_GROUPS="engineering,platform-team"
```

### 일반적인 OAuth2 설정 예

**PKCE를 사용하는 공개 클라이언트(클라이언트 비밀 없음):**

!!! info

    PKCE를 지원하려면 Phoenix 12.4.0 이상이 필요합니다.

```bash
export PHOENIX_OAUTH2_MOBILE_CLIENT_ID=mobile_app_id
export PHOENIX_OAUTH2_MOBILE_OIDC_CONFIG_URL=https://auth.example.com/.well-known/openid-configuration
export PHOENIX_OAUTH2_MOBILE_TOKEN_ENDPOINT_AUTH_METHOD=none
export PHOENIX_OAUTH2_MOBILE_USE_PKCE=true
```

**중첩된 그룹 경로 사용(Keycloak):**

```bash
export PHOENIX_OAUTH2_KEYCLOAK_GROUPS_ATTRIBUTE_PATH=resource_access.phoenix.roles
export PHOENIX_OAUTH2_KEYCLOAK_ALLOWED_GROUPS="admin,developer"
```

**경로에 특수 문자 사용(AWS Cognito - 따옴표 필수):**

```bash
export PHOENIX_OAUTH2_COGNITO_GROUPS_ATTRIBUTE_PATH='"cognito:groups"'
export PHOENIX_OAUTH2_COGNITO_ALLOWED_GROUPS="Administrators,PowerUsers"
```

**네임스페이스가 있는 클레임 사용(Auth0 - 따옴표 필수):**

```bash
export PHOENIX_OAUTH2_AUTH0_GROUPS_ATTRIBUTE_PATH='"https://myapp.com/groups"'
export PHOENIX_OAUTH2_AUTH0_ALLOWED_GROUPS="admin,users"
```

**배열 프로젝션 사용(객체에서 이름 추출):**

```bash
export PHOENIX_OAUTH2_CUSTOM_GROUPS_ATTRIBUTE_PATH="teams[*].name"
export PHOENIX_OAUTH2_CUSTOM_ALLOWED_GROUPS="engineering,operations"
```

**자동 로그인을 사용하는 싱글 사인온:**

```bash
export PHOENIX_OAUTH2_COMPANY_DISPLAY_NAME="Company SSO"
export PHOENIX_OAUTH2_COMPANY_AUTO_LOGIN=true
export PHOENIX_OAUTH2_COMPANY_ALLOW_SIGN_UP=false
```

**사용자 지정 이메일 어트리뷰트 경로 사용(email 클레임이 없는 Azure AD/Entra ID):**

```bash
# Use preferred_username (UPN) when email claim is null
export PHOENIX_OAUTH2_AZURE_AD_EMAIL_ATTRIBUTE_PATH=preferred_username
```

!!! info

    Azure AD 사용자의 디렉터리에 `mail` 어트리뷰트가 채워져 있지 않을 때 유용합니다. `preferred_username` 클레임에는 항상 이메일 형식인 사용자 계정 이름(UPN)이 들어 있습니다(예: `user@company.onmicrosoft.com`).

**역할 매핑 사용(단순):**

```bash
export PHOENIX_OAUTH2_OKTA_ROLE_ATTRIBUTE_PATH=role
export PHOENIX_OAUTH2_OKTA_ROLE_MAPPING="Owner:ADMIN,Developer:MEMBER,Viewer:VIEWER"
```

**역할 매핑 사용(Keycloak의 중첩 경로):**

```bash
export PHOENIX_OAUTH2_KEYCLOAK_ROLE_ATTRIBUTE_PATH=resource_access.phoenix.role
export PHOENIX_OAUTH2_KEYCLOAK_ROLE_MAPPING="admin:ADMIN,user:MEMBER"
```

**엄격 모드의 역할 매핑(매핑되지 않은 역할 거부):**

```bash
export PHOENIX_OAUTH2_OKTA_ROLE_ATTRIBUTE_PATH=role
export PHOENIX_OAUTH2_OKTA_ROLE_MAPPING="Owner:ADMIN,Developer:MEMBER"
export PHOENIX_OAUTH2_OKTA_ROLE_ATTRIBUTE_STRICT=true
```

**그룹에서 역할을 계산하는 조건 논리 사용(매핑 불필요):**

```bash
export PHOENIX_OAUTH2_OKTA_ROLE_ATTRIBUTE_PATH="contains(groups[*], 'admin') && 'ADMIN' || contains(groups[*], 'editor') && 'MEMBER' || 'VIEWER'"
```

**그룹과 역할 모두 사용(그룹은 접근을, 역할은 권한을 제어):**

```bash
export PHOENIX_OAUTH2_OKTA_GROUPS_ATTRIBUTE_PATH=groups
export PHOENIX_OAUTH2_OKTA_ALLOWED_GROUPS="engineering,platform-team"
export PHOENIX_OAUTH2_OKTA_ROLE_ATTRIBUTE_PATH=role
export PHOENIX_OAUTH2_OKTA_ROLE_MAPPING="Owner:ADMIN,Developer:MEMBER,Guest:VIEWER"
```

**한 IDP의 모든 사용자에게 고정 역할 사용**

```bash
export PHOENIX_OAUTH2_OKTA_GROUPS_ATTRIBUTE_PATH=groups
export PHOENIX_OAUTH2_OKTA_ALLOWED_GROUPS="engineering,platform-team"
export PHOENIX_OAUTH2_OKTA_ROLE_ATTRIBUTE_PATH="'ADMIN'"
```

**프로비저닝에는 역할 매핑을 사용하고 그 뒤에는 관리자가 역할을 관리**

```bash
# New users are provisioned from their Okta group, but a role set in the Phoenix
# UI is never overwritten on subsequent logins.
export PHOENIX_OAUTH2_OKTA_ROLE_ATTRIBUTE_PATH=role
export PHOENIX_OAUTH2_OKTA_ROLE_MAPPING="Owner:ADMIN,Developer:MEMBER,Guest:VIEWER"
export PHOENIX_OAUTH2_OKTA_ROLE_RESYNC=false
```

!!! info

    **기본 역할 동작:**

    * `ROLE_ATTRIBUTE_PATH`가 **설정되지 않은** 경우: 새 OAuth2 사용자는 처음에 VIEWER(최소 권한)로 추가됩니다. 첫 로그인 뒤 Phoenix 관리자가 역할을 변경할 수 있습니다. 기존 사용자는 현재 역할을 유지합니다.
    * `ROLE_ATTRIBUTE_PATH`가 **설정된** 경우: 로그인할 때마다 역할 매핑 설정에 따라 IDP에서 사용자 역할이 자동으로 동기화됩니다. 단, `ROLE_RESYNC=false`이면 기존 사용자의 현재 Phoenix 역할은 유지하면서 새 사용자는 여전히 IDP에서 프로비저닝합니다.

일반적인 IDP에 대한 자세한 방법은 다음과 같습니다.

### Google

1. Google Cloud Console에서 Phoenix OAuth2 앱을 등록할 GCP 프로젝트를 선택합니다.
2. **APIs and Services**를 선택합니다.
3. **Credentials** 페이지에서 **Create Credentials**를 클릭하고 **OAuth Client ID**를 선택합니다.
4. **Application type** 드롭다운에서 **Web application**을 선택합니다.
5. 로그인할 때 사용자에게 표시될 Phoenix 앱 이름을 입력합니다.
6. **Authorized JavaScript origins**에서 **Add URI**를 클릭하고 브라우저에서 Phoenix에 접근할 출처 URL을 입력합니다.
7. **Authorized redirect URIs**에서 **Add URI**를 클릭합니다. 이전 단계의 URL에 슬러그 `/oauth2/google/tokens`를 덧붙입니다. `PHOENIX_HOST_ROOT_PATH` 환경 변수로 루트 경로를 설정했다면 `/<root-path>/oauth2/google/tokens` 형식의 슬러그를 덧붙입니다. 만들어진 URL을 입력합니다.
8. 클라이언트 ID와 클라이언트 비밀을 복사합니다.
9. 위에서 설명한 환경 변수 세 개에서 `<IDP>`를 `GOOGLE`로 바꿔 Phoenix를 배포합니다. well-known 설정 엔드포인트는 `https://accounts.google.com/.well-known/openid-configuration`입니다.

### AWS Cognito

1. AWS Management Console에서 **Cognito** 페이지로 이동합니다.
2. **User Pools** 페이지에서 **Create User Pool**을 선택합니다.
3. **Required attributes**의 **Additional required attributes** 드롭다운에서 **email**을 선택합니다(선택적으로 **name**과 **picture**를 필수로 지정해 Phoenix의 사용자 프로필에 이 정보가 있게 할 수 있습니다).
4. **Initial app client** 섹션에서 다음을 수행합니다.

    1. **App type**에서 **Confidential client**를 선택합니다.
    2. **App client name**에 Phoenix 앱의 이름을 입력합니다.
    3. **Client secret**에서 **Generate a client secret**이 선택되어 있는지 확인합니다.

5. 사용자 풀을 만들고 이름을 클릭해 새로 만든 사용자 풀의 페이지로 이동합니다.
6. **Users** 섹션에서 사용자 풀에 사용자를 한 명 이상 추가합니다.
7. 페이지 상단에서 사용자 풀 ID를 복사해 저장합니다. ID는 `<region>_<hash>` 형식이어야 합니다. 예: `us-east-2_x4FTon498`.
8. **App Integration > Domain**에서 로그인 페이지와 OAuth2 엔드포인트를 담을 도메인을 만듭니다.
9. **App Integration > App client list > App clients and analytics**에서 새로 만든 클라이언트를 선택합니다.
10. 클라이언트 ID와 클라이언트 비밀을 복사해 저장합니다.
11. **Hosted UI**에서 **Edit**를 클릭합니다. **Edit Hosted UI** 페이지에서 다음을 수행합니다.

    1. `<origin-url>/oauth2/aws_cognito/tokens` 형식의 **Allowed callback URL**을 추가합니다. 여기서 `<origin-url>`은 브라우저에서 Phoenix에 접근할 URL입니다. `PHOENIX_HOST_ROOT_PATH` 환경 변수로 루트 경로를 설정했다면 콜백 URL은 `<origin-url>/<root-path>/oauth2/aws_cognito/tokens` 형식이 됩니다.
    2. **Identity Providers** 드롭다운에서 **Cognito user pool**을 선택합니다.
    3. **OAuth 2.0 grant types**에서 **Authorization code grant**를 선택합니다.
    4. **OpenID Connect scopes**에서 **OpenID**, **Email**, **Profile**을 선택합니다.
    5. 변경 사항을 저장합니다.

12. well-known 설정 엔드포인트는 `https://cognito-idp.<region>.amazonaws.com/<user-pool-id>/.well-known/openid-configuration` 형식입니다. 여기서 사용자 풀 ID는 이전 단계에서 복사한 값이고, 리전은 사용자 풀 ID에서 밑줄 앞의 첫 부분입니다. 다음 단계로 진행하기 전에 브라우저에서 이 URL이 올바른지 확인하세요.
13. 위에서 설명한 환경 변수 세 개에서 `<IDP>`를 `AWS_COGNITO`로 바꿔 Phoenix를 배포합니다.

### Microsoft Entra ID

1. Azure 포털에서 **Microsoft Entra ID**로 이동합니다.
2. **Add > App Registration**을 선택합니다.
3. **Register an Application** 페이지에서 다음을 수행합니다.

    1. 애플리케이션 이름을 입력합니다.
    2. **Redirect URI**의 **Select a platform** 드롭다운에서 **Web**을 선택하고 `<origin-url>/oauth2/microsoft_entra_id/tokens` 형식의 리디렉션 URI를 지정합니다. 여기서 `<origin-url>`은 브라우저에서 Phoenix에 접근할 URL입니다. `PHOENIX_HOST_ROOT_PATH` 환경 변수로 루트 경로를 설정했다면 리디렉션 URI는 `<origin-url>/<root-path>/oauth2/microsoft_entra_id/tokens` 형식이 됩니다.

4. **Application (client) ID**를 복사해 저장합니다.
5. **Endpoints**에서 **OpenID Connect metadata document** 아래의 well-known 설정 엔드포인트를 복사해 저장합니다.
6. **Client credentials**에서 **Add a certificate or secret**을 클릭합니다. 클라이언트 비밀을 만들고 그 값을 복사해 저장합니다.
7. 위에서 설명한 환경 변수 세 개에서 `<IDP>`를 `MICROSOFT_ENTRA_ID`로 바꿔 Phoenix를 배포합니다.

!!! tip

    **email 클레임이 없나요?** 사용자에게 "Missing or invalid 'email' claim" 오류가 표시된다면 디렉터리 항목에 `mail` 어트리뷰트가 채워져 있지 않을 수 있습니다. `PHOENIX_OAUTH2_MICROSOFT_ENTRA_ID_EMAIL_ATTRIBUTE_PATH=preferred_username`을 설정하면 대신 사용자 계정 이름(UPN)을 사용합니다. 이 값은 항상 사용할 수 있고 이메일 형식입니다.

#### 클라이언트 비밀 없는 워크로드 ID

Kubernetes에서 Phoenix는 클라이언트 비밀 대신 파드에 프로젝션된 서비스 계정 토큰으로 Entra ID에 인증할 수 있으므로, 저장하거나 교체해야 하는 수명이 긴 자격 증명이 존재하지 않습니다. Entra는 *페더레이션 자격 증명*을 통해 클러스터의 OIDC 발급자를 신뢰하고, Phoenix는 프로젝션된 토큰을 클라이언트 어설션으로 전달합니다(RFC 7523 §2.2).

이 방법은 위의 6단계를 대체합니다. 클라이언트 비밀을 만들지 마세요.

1. 클러스터에 [Azure Workload Identity 웹훅](https://azure.github.io/azure-workload-identity/docs/installation.html)을 설치합니다.
2. 앱 등록의 **Certificates & secrets → Federated credentials**에서 **Kubernetes accessing Azure resources** 시나리오의 자격 증명을 추가합니다.

    * **Cluster issuer URL**: `az aks show --query oidcIssuerProfile.issuerUrl`로 얻은 AKS OIDC 발급자입니다.
    * **Namespace**와 **Service account name**: Phoenix가 실행되는 곳입니다.
    * **Subject identifier**: `system:serviceaccount:<namespace>:<serviceAccountName>`입니다.

3. 웹훅이 토큰을 프로젝션하도록 Phoenix 파드에 레이블을 붙입니다. Helm 차트에서는 다음과 같습니다.

    ```yaml
    deployment:
      podLabels:
        azure.workload.identity/use: "true"
    ```

4. 비밀 없이 공급자를 설정합니다.

    ```bash
    export PHOENIX_OAUTH2_MICROSOFT_ENTRA_ID_CLIENT_ID=entra_client_id
    export PHOENIX_OAUTH2_MICROSOFT_ENTRA_ID_OIDC_CONFIG_URL=https://login.microsoftonline.com/<tenant-id>/v2.0/.well-known/openid-configuration
    export PHOENIX_OAUTH2_MICROSOFT_ENTRA_ID_TOKEN_ENDPOINT_AUTH_METHOD=client_assertion_jwt
    export PHOENIX_OAUTH2_MICROSOFT_ENTRA_ID_CLIENT_ASSERTION_FILE_ENV_VAR=AZURE_FEDERATED_TOKEN_FILE
    ```

    `AZURE_FEDERATED_TOKEN_FILE`은 웹훅이 내보내며 프로젝션된 토큰의 경로를 담고 있습니다. 웹훅이 그 위치를 소유하고 릴리스 사이에 옮긴 적이 있으므로, Phoenix에는 경로가 아니라 변수의 *이름*을 지정합니다.

시작할 때 Phoenix는 각 공급자가 어떤 변수를 통해 확인되었는지 기록합니다.

```text
OAuth2 IDP microsoft_entra_id: client assertion path resolved from AZURE_FEDERATED_TOKEN_FILE
```

파드 레이블이 없으면 웹훅이 아무것도 프로젝션하지 않으며, 변수와 레이블을 모두 알려 주는 메시지와 함께 시작이 실패합니다.

!!! note

    이 방법은 Entra ID나 Azure에 한정되지 않습니다. 외부 발급자를 클라이언트에 매핑하는 모든 공급자와 JWT를 파일에 쓰는 모든 플랫폼에서 같은 방식으로 동작합니다. 위치가 고정되어 있고 직접 제어한다면 변수 이름을 지정하는 대신 `CLIENT_ASSERTION_FILE`을 절대 경로로 설정하세요. 어설션을 클라이언트가 등록한 자체 키로 서명해야 하는, 일반 RFC 7523만 구현한 공급자는 클러스터가 발급한 토큰을 거부합니다.

### Keycloak

1. Keycloak 콘솔에서 **새 Realm**을 만들거나, 기존 Realm을 다시 사용하려면 이 단계를 건너뜁니다
2. **Clients**를 선택합니다.
3. **new Client**를 클릭합니다

    1. **Client ID**에 phoenix를 입력합니다
    2. **Name**에 Phoenix Client를 입력합니다
    3. **Root URL** 아래에 phoenix 인스턴스의 루트 URL을 입력합니다. 예: `https://example.com/subpath/subpath`
    4. **Home URL** 아래에 phoenix 인스턴스의 홈 URL을 입력합니다. 예: `/subpath/subpath`
    5. **Valid redirect URIs** 아래에 phoenix 인스턴스로 가는 리디렉션 URL을 입력합니다. 예: `https://example.com/subpath/subpath/*`
    6. **Valid post logout redirect URIs** 아래에 +를 입력합니다
    7. **Web origins** 아래에 URL을 입력합니다. 예: `https://example.com`
    8. **Admin URL** 아래에 관리자 URL을 입력합니다. 예: `https://example.com/subpath/subpath/`
    9. **Client authentication**을 활성화합니다
    10. **Standard flow**와 **Direct access grants**만 활성화되어 있는지 확인합니다
    11. **Save 버튼**을 누릅니다

4. 클라이언트 **phoenix**의 credentials 탭으로 이동해 **client-secret**을 복사합니다
5. 위에서 설명한 환경 변수 세 개에서 `<IDP>`를 `KEYCLOAK`으로 바꿔 Phoenix를 배포합니다.

```bash
PHOENIX_OAUTH2_KEYCLOAK_CLIENT_ID=""
PHOENIX_OAUTH2_KEYCLOAK_OIDC_CONFIG_URL="https://<your-keycloak-domain>/realms/<your-realm>/.well-known/openid-configuration"
PHOENIX_OAUTH2_KEYCLOAK_CLIENT_SECRET=""
```

### 기타 ID 공급자

Phoenix는 OpenID Connect를 지원하고 well-known 설정 엔드포인트가 있는 모든 OAuth2 IDP와 통합할 수 있습니다. 자세한 방법은 IDP에 따라 다르지만 일반적인 단계는 같습니다.

1. IDP에 Phoenix 클라이언트 애플리케이션을 등록합니다. 애플리케이션 유형을 선택하라는 메시지가 표시되면 **traditional web application** 또는 클라이언트 ID와 함께 클라이언트 비밀을 생성할 수 있는 비슷한 이름의 유형을 선택합니다.
2. IDP의 well-known 설정 엔드포인트를 찾습니다.
3. 위에서 설명한 환경 변수에서 `<IDP>`를 자신의 IDP 이름(예: `AUTH0`)으로 바꿔 Phoenix를 배포합니다. `PHOENIX_HOST_ROOT_PATH` 환경 변수로 루트 경로를 설정했다면 콜백 URL의 경로에 루트 경로가 포함되어 있는지 확인합니다.
4. 위에 정리된 선택적 설정 변수를 사용해 표시 이름, 가입 정책, 그룹 기반 접근 제어 등의 동작을 사용자 지정합니다.

## LDAP 인증 설정하기

Phoenix는 다음을 포함한 LDAP 디렉터리에 대한 인증을 지원합니다.

* Microsoft Active Directory
* OpenLDAP
* 389 Directory Server
* LDAP v3를 준수하는 모든 디렉터리

LDAP 인증을 사용하면 사용자가 회사 디렉터리 자격 증명으로 로그인할 수 있으므로, 사용자를 중앙에서 관리하고 기존 ID 인프라와 통합할 수 있습니다.

!!! info

    LDAP(Lightweight Directory Access Protocol)는 디렉터리 서비스에 접근하기 위한 업계 표준 프로토콜입니다. Phoenix는 LDAP를 사용해 회사 디렉터리에 대해 사용자를 인증하고, 선택적으로 디렉터리 그룹을 Phoenix 역할에 매핑합니다.

!!! info

    LDAP를 지원하려면 Phoenix 12.20.0 이상이 필요합니다.

### 필수 LDAP 설정

LDAP 인증을 활성화하려면 `PHOENIX_ENABLE_AUTH`와 `PHOENIX_SECRET`에 더해 다음 환경 변수를 설정하세요.

| 환경 변수 | 설명 |
| --- | --- |
| <strong>PHOENIX_LDAP_HOST</strong> | LDAP 서버의 호스트 이름 또는 IP 주소입니다. 자동 장애 조치를 위해 여러 서버를 쉼표로 구분합니다. (필수)<br /><br />예:<br />• 단일 서버: <code>ldap.corp.example.com</code><br />• 여러 서버: <code>dc1.corp.com,dc2.corp.com,dc3.corp.com</code> |
| <strong>PHOENIX_LDAP_USER_SEARCH_BASE_DNS</strong> | 사용자 검색을 위한 기본 DN(Distinguished Name)의 JSON 배열입니다. Phoenix는 사용자를 찾을 때까지 각 기본 DN을 순서대로 검색합니다. (필수)<br /><br />예:<br />• Active Directory: <code>["OU=Users,DC=corp,DC=example,DC=com"]</code><br />• OpenLDAP: <code>["ou=people,dc=example,dc=com"]</code> |
| <strong>PHOENIX_LDAP_GROUP_ROLE_MAPPINGS</strong> | LDAP 그룹을 Phoenix 역할에 매핑하는 JSON 배열입니다. <strong>매핑이 하나 이상 있어야 합니다</strong>(비어 있으면 Phoenix가 시작되지 않습니다).<br /><br />예(인증된 모든 LDAP 사용자에게 MEMBER 부여): <code>[&#123;"group_dn":"*","role":"MEMBER"&#125;]</code> |
| <strong>PHOENIX_LDAP_ATTR_EMAIL</strong> | 사용자의 이메일 주소가 담긴 LDAP 어트리뷰트입니다(예: <code>mail</code>). 이메일 없이 인증을 활성화하려면 <code>null</code>로 설정하세요(추가로 필요한 설정은 아래 경고 참고). |

### 선택적 LDAP 설정

| 환경 변수 | 설명 |
| --- | --- |
| <strong>PHOENIX_LDAP_PORT</strong> | LDAP 서버 포트입니다. <code>PHOENIX_LDAP_TLS_MODE</code>에 따라 기본값은 StartTLS에서 <code>389</code>, LDAPS에서 <code>636</code>입니다. |
| <strong>PHOENIX_LDAP_TLS_MODE</strong> | TLS 연결 모드입니다. 옵션:<br />• <code>starttls</code>(기본값): 포트 389에서 평문 연결을 TLS로 업그레이드<br />• <code>ldaps</code>: 포트 636에서 연결 시작부터 TLS 사용<br />• <code>none</code>: 암호화 없음(테스트 전용, 자격 증명이 평문으로 전송됨) |
| <strong>PHOENIX_LDAP_TLS_VERIFY</strong> | 서버 TLS 인증서를 검증합니다. 기본값은 <code>true</code>입니다. MITM 공격을 막으려면 프로덕션에서 항상 <code>true</code>여야 합니다. |
| <strong>PHOENIX_LDAP_TLS_CA_CERT_FILE</strong> | TLS 검증에 사용할 사용자 지정 CA 인증서 파일(PEM 형식)의 경로입니다. LDAP 서버가 시스템 신뢰 저장소에 없는 사설/내부 CA를 사용할 때 사용하세요.<br /><br />예: <code>/etc/ssl/certs/internal-ca.pem</code> |
| <strong>PHOENIX_LDAP_TLS_CLIENT_CERT_FILE</strong> | 상호 TLS 인증을 위한 클라이언트 인증서 파일(PEM 형식)의 경로입니다. <code>PHOENIX_LDAP_TLS_CLIENT_KEY_FILE</code>도 설정해야 합니다. |
| <strong>PHOENIX_LDAP_TLS_CLIENT_KEY_FILE</strong> | 상호 TLS 인증을 위한 클라이언트 개인 키 파일(PEM 형식)의 경로입니다. <code>PHOENIX_LDAP_TLS_CLIENT_CERT_FILE</code>도 설정해야 합니다. |
| <strong>PHOENIX_LDAP_BIND_DN</strong> | LDAP 서버에 바인드하기 위한 서비스 계정 DN입니다. 선택 사항입니다. 설정하면 <code>PHOENIX_LDAP_BIND_PASSWORD</code>도 설정해야 합니다.<br /><br />예: <code>CN=svc-phoenix,OU=Service Accounts,DC=corp,DC=com</code> |
| <strong>PHOENIX_LDAP_BIND_PASSWORD</strong> | LDAP 서버에 바인드하기 위한 서비스 계정 비밀번호입니다. 안전하게 저장해야 합니다(예: Kubernetes Secret). |
| <strong>PHOENIX_LDAP_USER_SEARCH_FILTER</strong> | 사용자를 찾기 위한 LDAP 필터입니다. 사용자 이름의 자리 표시자로 <code>%s</code>를 사용하세요.<br /><br />기본값은 Active Directory 형식입니다: <code>(&amp;(objectClass=user)(sAMAccountName=%s))</code><br /><br />OpenLDAP 예: <code>(&amp;(objectClass=inetOrgPerson)(uid=%s))</code> |
| <strong>PHOENIX_LDAP_ATTR_DISPLAY_NAME</strong> | 사용자의 표시 이름이 담긴 LDAP 어트리뷰트입니다. 기본값은 <code>displayName</code>입니다. |
| <strong>PHOENIX_LDAP_ATTR_MEMBER_OF</strong> | 그룹 멤버십이 담긴 LDAP 어트리뷰트입니다. 기본값은 <code>memberOf</code>입니다. <code>PHOENIX_LDAP_GROUP_SEARCH_FILTER</code>가 설정되지 않았을 때(Active Directory 모드) 사용됩니다. |
| <strong>PHOENIX_LDAP_ATTR_UNIQUE_ID</strong> | 변경되지 않는 고유 식별자가 담긴 LDAP 어트리뷰트입니다. <code>PHOENIX_LDAP_ATTR_EMAIL</code><strong>이</strong> <code>null</code><strong>일 때 필수입니다</strong>(사용자를 이메일 대신 이 ID로 식별합니다). 사용자 이메일이 자주 바뀔 것으로 예상된다면(예: 개명이나 회사 리브랜딩) 이 설정도 권장됩니다.<br /><br />옵션:<br />• Active Directory: <code>objectGUID</code><br />• OpenLDAP: <code>entryUUID</code><br />• 389 DS: <code>nsUniqueId</code> |
| <strong>PHOENIX_LDAP_GROUP_SEARCH_BASE_DNS</strong> | 그룹 검색을 위한 기본 DN의 JSON 배열입니다. <code>PHOENIX_LDAP_GROUP_SEARCH_FILTER</code>가 설정되어 있으면 필수입니다.<br /><br />예: <code>["ou=groups,dc=example,dc=com"]</code> |
| <strong>PHOENIX_LDAP_GROUP_SEARCH_FILTER</strong> | 사용자가 포함된 그룹을 찾기 위한 LDAP 필터입니다. 사용자 식별자의 자리 표시자로 <code>%s</code>를 사용하세요.<br /><br /><strong>두 가지 모드:</strong><br />• <strong>AD 모드</strong>(설정하지 않음, Active Directory에 권장): 사용자 항목에서 <code>memberOf</code> 어트리뷰트를 직접 읽습니다. AD가 이 값을 자동으로 채웁니다.<br />• <strong>검색 모드</strong>(설정함): <code>PHOENIX_LDAP_GROUP_SEARCH_BASE_DNS</code>에서 그룹을 검색합니다. POSIX 그룹(<code>posixGroup</code>)이거나 <code>memberOf</code>를 사용할 수 없을 때 필요합니다.<br /><br />예: <code>(&amp;(objectClass=posixGroup)(memberUid=%s))</code> |
| <strong>PHOENIX_LDAP_GROUP_SEARCH_FILTER_USER_ATTR</strong> | <code>PHOENIX_LDAP_GROUP_SEARCH_FILTER</code>의 <code>%s</code>를 대체할, 사용자 항목의 LDAP 어트리뷰트입니다. <code>PHOENIX_LDAP_GROUP_SEARCH_FILTER</code>가 설정되어 있을 때만 사용됩니다.<br /><br />설정한 경우: 사용자의 LDAP 항목에서 지정한 어트리뷰트를 읽습니다<br />설정하지 않은 경우(기본값): 로그인 사용자 이름을 직접 사용합니다<br /><br /><strong>그룹 멤버십 어트리뷰트 이해하기:</strong><br />• <strong>POSIX 그룹</strong>(<code>memberUid</code>): "jdoe" 같은 사용자 이름을 담고 있습니다. 기본값(로그인 사용자 이름)이나 <code>uid</code>를 사용하세요.<br />• <strong>groupOfNames</strong>(<code>member</code>): 전체 DN을 담고 있습니다. <code>distinguishedName</code>이 필요합니다(Active Directory 전용이며, OpenLDAP는 DN을 어트리뷰트로 노출하지 않습니다).<br /><br />일반적인 값:<br />• 설정하지 않음(기본값): 로그인 사용자 이름을 사용(POSIX 그룹에서 동작)<br />• <code>uid</code>: uid 어트리뷰트를 명시적으로 사용<br />• <code>distinguishedName</code>: 전체 DN(Active Directory 전용) |
| <strong>PHOENIX_LDAP_ALLOW_SIGN_UP</strong> | 첫 LDAP 로그인 때 사용자를 자동으로 만드는 것을 허용합니다. 기본값은 <code>true</code>입니다. 미리 프로비저닝된 사용자(첫 로그인 전에 <code>PHOENIX_ADMINS</code>나 UI로 만든 사용자)를 요구하려면 <code>false</code>로 설정하세요. 참고: 미리 프로비저닝된 사용자는 이메일 주소로 일치시키므로 <code>false</code>로 설정하려면 이메일(<code>PHOENIX_LDAP_ATTR_EMAIL</code>)이 설정되어 있어야 합니다. |

!!! warning

    **이메일 주소가 없는 LDAP 디렉터리**

    LDAP 디렉터리에 `mail` 어트리뷰트(또는 다른 이메일 어트리뷰트)가 없다면 `PHOENIX_LDAP_ATTR_EMAIL=null`로 설정해 이메일 없이 인증을 활성화하세요. 이 모드가 활성화되면 다음이 적용됩니다.

    * `PHOENIX_LDAP_ATTR_UNIQUE_ID`가 **필수입니다**. 사용자를 이메일 대신 이 불변 ID로 식별합니다
    * `PHOENIX_LDAP_ALLOW_SIGN_UP`은 `true`여야 합니다. 사용자는 첫 로그인 때 자동으로 프로비저닝됩니다(이메일 주소가 없으면 이메일로 미리 프로비저닝할 수 없습니다)
    * `PHOENIX_ADMINS`를 사용할 수 없습니다. 대신 `PHOENIX_LDAP_GROUP_ROLE_MAPPINGS`로 관리자 역할을 할당하세요
    * 사용자가 이메일 주소 없이 Phoenix에 표시됩니다. UI는 해당하는 곳에 이메일 대신 사용자 이름을 표시합니다

    ```bash
    # Example: LDAP without email (Active Directory)
    export PHOENIX_LDAP_ATTR_EMAIL=null
    export PHOENIX_LDAP_ATTR_UNIQUE_ID=objectGUID
    export PHOENIX_LDAP_ALLOW_SIGN_UP=true
    export PHOENIX_LDAP_GROUP_ROLE_MAPPINGS='[{"group_dn":"CN=Phoenix Admins,OU=Groups,DC=corp,DC=com","role":"ADMIN"},{"group_dn":"*","role":"MEMBER"}]'
    ```

    ```bash
    # Example: LDAP without email (OpenLDAP)
    export PHOENIX_LDAP_ATTR_EMAIL=null
    export PHOENIX_LDAP_ATTR_UNIQUE_ID=entryUUID
    export PHOENIX_LDAP_ALLOW_SIGN_UP=true
    export PHOENIX_LDAP_GROUP_ROLE_MAPPINGS='[{"group_dn":"cn=admins,ou=groups,dc=example,dc=com","role":"ADMIN"},{"group_dn":"*","role":"MEMBER"}]'
    ```

### Active Directory 설정 예

```bash
# Enable authentication
export PHOENIX_ENABLE_AUTH=true
export PHOENIX_SECRET=your-secret-key-at-least-32-chars

# LDAP server connection
export PHOENIX_LDAP_HOST=ldap.corp.example.com
export PHOENIX_LDAP_PORT=389
export PHOENIX_LDAP_TLS_MODE=starttls

# Service account for LDAP queries
export PHOENIX_LDAP_BIND_DN="CN=svc-phoenix,OU=Service Accounts,DC=corp,DC=example,DC=com"
export PHOENIX_LDAP_BIND_PASSWORD="service-account-password"

# User search configuration
export PHOENIX_LDAP_USER_SEARCH_BASE_DNS='["OU=Users,DC=corp,DC=example,DC=com"]'
export PHOENIX_LDAP_USER_SEARCH_FILTER="(&(objectClass=user)(sAMAccountName=%s))"

# Attribute mapping
export PHOENIX_LDAP_ATTR_EMAIL=mail
export PHOENIX_LDAP_ATTR_DISPLAY_NAME=displayName
export PHOENIX_LDAP_ATTR_MEMBER_OF=memberOf

# Group to role mapping
export PHOENIX_LDAP_GROUP_ROLE_MAPPINGS='[{"group_dn":"CN=Phoenix Admins,OU=Groups,DC=corp,DC=example,DC=com","role":"ADMIN"},{"group_dn":"CN=Phoenix Users,OU=Groups,DC=corp,DC=example,DC=com","role":"MEMBER"},{"group_dn":"*","role":"VIEWER"}]'
```

### OpenLDAP 설정 예

```bash
# Enable authentication
export PHOENIX_ENABLE_AUTH=true
export PHOENIX_SECRET=your-secret-key-at-least-32-chars

# LDAP server connection
export PHOENIX_LDAP_HOST=ldap.example.com
export PHOENIX_LDAP_PORT=636
export PHOENIX_LDAP_TLS_MODE=ldaps

# Service account for LDAP queries
export PHOENIX_LDAP_BIND_DN="cn=readonly,dc=example,dc=com"
export PHOENIX_LDAP_BIND_PASSWORD="readonly-password"

# User search configuration
export PHOENIX_LDAP_USER_SEARCH_BASE_DNS='["ou=people,dc=example,dc=com"]'
export PHOENIX_LDAP_USER_SEARCH_FILTER="(&(objectClass=inetOrgPerson)(uid=%s))"

# Attribute mapping
export PHOENIX_LDAP_ATTR_EMAIL=mail
export PHOENIX_LDAP_ATTR_DISPLAY_NAME=cn

# POSIX group search (when memberOf overlay is not available)
# Setting PHOENIX_LDAP_GROUP_SEARCH_FILTER enables group search mode instead of reading memberOf
export PHOENIX_LDAP_GROUP_SEARCH_BASE_DNS='["ou=groups,dc=example,dc=com"]'
export PHOENIX_LDAP_GROUP_SEARCH_FILTER="(&(objectClass=posixGroup)(memberUid=%s))"
# PHOENIX_LDAP_GROUP_SEARCH_FILTER_USER_ATTR not set - uses login username by default
# This works because POSIX memberUid contains usernames (e.g., "jdoe"), not full DNs

# Group to role mapping
export PHOENIX_LDAP_GROUP_ROLE_MAPPINGS='[{"group_dn":"cn=admins,ou=groups,dc=example,dc=com","role":"ADMIN"},{"group_dn":"*","role":"MEMBER"}]'
```

### 중첩 그룹이 있는 Active Directory

(전체 DN을 담은) `member` 어트리뷰트로 중첩 그룹을 사용하는 Active Directory 환경에서는 다음과 같이 합니다.

!!! info

    **권장 방법:** 더 간단한 **AD 모드**로 시작하세요(사용자의 `memberOf` 어트리뷰트를 읽고 `PHOENIX_LDAP_GROUP_SEARCH_FILTER`는 설정하지 않음). 보통 가장 쉽게 설정할 수 있지만, 일반적으로 사용자의 **직접** 그룹 멤버십만 포함합니다("그룹 안의 그룹", 즉 중첩 그룹은 포함하지 않음).

    인가가 **중첩 그룹**에 의존한다면 아래와 같이 Active Directory의 `LDAP_MATCHING_RULE_IN_CHAIN`(OID `1.2.840.113556.1.4.1941`)과 함께 **검색 모드**를 사용하거나, AD에서 그룹 멤버십을 평탄화하세요.

```bash
# Enable authentication
export PHOENIX_ENABLE_AUTH=true
export PHOENIX_SECRET=your-secret-key-at-least-32-chars

# LDAP server connection
export PHOENIX_LDAP_HOST=ldap.corp.example.com
export PHOENIX_LDAP_TLS_MODE=starttls

# Service account
export PHOENIX_LDAP_BIND_DN="CN=svc-phoenix,OU=Service Accounts,DC=corp,DC=example,DC=com"
export PHOENIX_LDAP_BIND_PASSWORD="service-account-password"

# User search
export PHOENIX_LDAP_USER_SEARCH_BASE_DNS='["OU=Users,DC=corp,DC=example,DC=com"]'
export PHOENIX_LDAP_USER_SEARCH_FILTER="(&(objectClass=user)(sAMAccountName=%s))"

# Nested group search using LDAP_MATCHING_RULE_IN_CHAIN (AD-specific OID)
# The member attribute contains full DNs, so we need distinguishedName
export PHOENIX_LDAP_GROUP_SEARCH_BASE_DNS='["DC=corp,DC=example,DC=com"]'
export PHOENIX_LDAP_GROUP_SEARCH_FILTER="(member:1.2.840.113556.1.4.1941:=%s)"
export PHOENIX_LDAP_GROUP_SEARCH_FILTER_USER_ATTR="distinguishedName"

# Group to role mapping
export PHOENIX_LDAP_GROUP_ROLE_MAPPINGS='[{"group_dn":"CN=Phoenix Admins,OU=Groups,DC=corp,DC=example,DC=com","role":"ADMIN"},{"group_dn":"*","role":"VIEWER"}]'
```

### 여러 서버를 사용하는 LDAP(장애 조치)

고가용성을 위해 여러 LDAP 서버를 설정하세요.

```bash
export PHOENIX_LDAP_HOST="dc1.corp.com,dc2.corp.com,dc3.corp.com"
```

Phoenix는 연결에 성공할 때까지 각 서버를 순서대로 시도합니다.

!!! warning

    **여러 서버의 장애 조치 동작:**

    Phoenix는 설정된 모든 서버가 **사용자 집합이 같은 복제본**이라고 가정합니다. 장애 조치는 연결 오류일 때만 일어납니다.

    | 조건 | 동작 |
    |-----------|----------|
    | 서버에 연결할 수 없음 / 타임아웃 | ✅ 다음 서버를 시도 |
    | 사용자를 찾을 수 없음 | ❌ 즉시 반환(장애 조치 없음) |
    | 잘못된 비밀번호 | ❌ 즉시 반환(장애 조치 없음) |

    **지원되지 않음:** 서로 다른 사용자가 서로 다른 서버에 있는 다중 도메인 또는 다중 포리스트 Active Directory 구성. 이런 환경에서 사용자는 자신의 계정이 있는, 연결 가능한 첫 번째 서버에 대해서만 인증할 수 있습니다.

    이 설계는 더 빠른 인증과 더 나은 보안(여러 서버를 탐색하지 않음)을 제공하며, 복제 지연 같은 인프라 문제를 가리지 않습니다.

### 사용자 지정 CA 인증서를 사용하는 LDAP

LDAP 서버가 내부 CA가 서명한 인증서를 사용할 때는 다음과 같이 합니다.

```bash
export PHOENIX_LDAP_TLS_CA_CERT_FILE=/etc/ssl/certs/internal-ca.pem
```

### 상호 TLS(클라이언트 인증서)를 사용하는 LDAP

클라이언트 인증서 인증이 필요한 환경에서는 다음과 같이 합니다.

```bash
export PHOENIX_LDAP_TLS_CLIENT_CERT_FILE=/etc/ssl/certs/phoenix-client.crt
export PHOENIX_LDAP_TLS_CLIENT_KEY_FILE=/etc/ssl/private/phoenix-client.key
```

### 비밀번호 인증 비활성화하기(LDAP 전용)

모든 사용자가 LDAP로 인증하게 하고 로컬 비밀번호 인증을 비활성화하려면 다음과 같이 합니다.

```bash
export PHOENIX_DISABLE_BASIC_AUTH=true
export PHOENIX_LDAP_HOST=ldap.corp.example.com
export PHOENIX_LDAP_USER_SEARCH_BASE_DNS='["OU=Users,DC=corp,DC=example,DC=com"]'
export PHOENIX_LDAP_ATTR_EMAIL=mail
export PHOENIX_LDAP_GROUP_ROLE_MAPPINGS='[{"group_dn":"*","role":"MEMBER"}]'
# ... other LDAP settings
```

!!! warning

    **LDAP 보안 모범 사례:**

    * 프로덕션에서는 항상 TLS 암호화를 사용하세요(`PHOENIX_LDAP_TLS_MODE=starttls` 또는 `ldaps`)
    * 프로덕션에서는 항상 TLS 인증서를 검증하세요(`PHOENIX_LDAP_TLS_VERIFY=true`)
    * 바인드 비밀번호를 안전하게 저장하세요(예: Kubernetes Secrets, HashiCorp Vault)
    * 최소한의 읽기 전용 권한만 가진 전용 서비스 계정을 사용하세요
    * 최소 권한 원칙을 따르도록 그룹 역할 매핑을 설정하세요

!!! info

    **사용자 식별:**
    기본적으로 Phoenix는 LDAP 사용자를 이메일 주소로 식별합니다. 다음에 해당하면 `objectGUID`(Active Directory)나 `entryUUID`(OpenLDAP) 같은 불변 식별자를 사용하도록 `PHOENIX_LDAP_ATTR_UNIQUE_ID`를 설정하세요.

    - LDAP 디렉터리에 이메일 주소가 없는 경우(`PHOENIX_LDAP_ATTR_EMAIL=null`로 설정)
    - 사용자 이메일이 자주 바뀔 것으로 예상되는 경우(예: 회사 리브랜딩이나 개명)

## 고급 인증 설정

다음 선택적 환경 변수로 고급 사용 사례에서 인증 동작을 더 세밀하게 제어할 수 있습니다.

| 변수 | 설명 |
| --- | --- |
| <strong>PHOENIX_ADMIN_SECRET</strong> | API 키 대신 베어러 토큰으로 사용할 수 있는 비밀 키입니다. 첫 번째 시스템 사용자(관리자)로 인증합니다. 이 키는 최소 32자 이상이고 숫자와 소문자를 각각 하나 이상 포함해야 하며 <code>PHOENIX_SECRET</code>과 달라야 합니다. 또한 <code>PHOENIX_SECRET</code>이 설정되어 있지 않으면 설정해서는 안 됩니다.<br /><br />사용법: <code>Authorization: Bearer &lt;PHOENIX_ADMIN_SECRET&gt;</code> |
| <strong>PHOENIX_DISABLE_BASIC_AUTH</strong> | 비밀번호 로그인을 금지하고 비밀번호로 로그인하는 로컬 사용자의 생성을 비활성화합니다. 인증을 전적으로 OAuth2로 처리하는 구성에서 유용합니다. 기본값은 <code>False</code>입니다. |
| <strong>PHOENIX_DISABLE_BRUTE_FORCE_LOGIN_PROTECTION</strong> | 무차별 대입 로그인 보호를 비활성화합니다. 기본값은 <code>false</code>입니다. 반복되는 로그인 실패에 대한 보호가 사라지므로 주의해서 사용하세요. |
| <strong>PHOENIX_BRUTE_FORCE_LOGIN_PROTECTION_MAX_ATTEMPTS</strong> | 일시적으로 잠기기 전까지 허용되는 최대 로그인 실패 횟수입니다. 기본값은 <code>5</code>입니다. 잠금 시간은 5분입니다. |
| <strong>PHOENIX_ACCESS_TOKEN_EXPIRY_MINUTES</strong> | 액세스 토큰이 만료되기까지의 시간(분)입니다. 지정하지 않으면 시스템 기본값을 사용합니다. |
| <strong>PHOENIX_REFRESH_TOKEN_EXPIRY_MINUTES</strong> | 리프레시 토큰이 만료되기까지의 시간(분)입니다. 지정하지 않으면 시스템 기본값을 사용합니다. |
| <strong>PHOENIX_PASSWORD_RESET_TOKEN_EXPIRY_MINUTES</strong> | 비밀번호 재설정 토큰이 만료되기까지의 시간(분)입니다. 지정하지 않으면 시스템 기본값을 사용합니다. |
| <strong>PHOENIX_ADMINS</strong> | 시작할 때 관리자 사용자로 만들 사용자 이름과 이메일 주소 쌍을 세미콜론으로 구분한 목록입니다. 형식은 <code>username=email</code>이며, 예를 들면 <code>John Doe=john@example.com;Doe, Jane=jane@example.com</code>입니다. 각 사용자의 비밀번호는 무작위로 생성되며 재설정해야 합니다. 이 환경 변수가 설정되어 있지만 파싱할 수 없거나 잘못된 이메일이 있으면 애플리케이션이 시작되지 않습니다. 사용자 이름이나 이메일 주소가 데이터베이스에 이미 있으면 사용자 레코드를 수정하지 않습니다. 다음 시작 때 이 환경 변수를 변경해도 이전 시작에서 만들어진 레코드는 취소되지 않습니다. |
| <strong>PHOENIX_ROOT_URL</strong> | 웹 브라우저에서 Phoenix에 접근하는 데 사용하는 전체 URL입니다. Phoenix 앞에 리버스 프록시가 있을 때 중요합니다. 리버스 프록시가 하위 경로로 Phoenix를 노출한다면 이 URL 설정의 끝에 그 하위 경로를 추가하세요.<br /><br /><strong>⚠️ 경고:</strong> 하위 경로가 필요하면 환경 변수 <code>PHOENIX_HOST_ROOT_PATH</code>로도 하위 경로를 지정해야 합니다. 이 URL 설정만으로는 충분하지 않습니다.<br /><br />예:<br />• 하위 경로가 있는 경우: <code>https://example.com/phoenix</code><br />• 하위 경로가 없는 경우: <code>https://phoenix.example.com</code> |
| <strong>PHOENIX_MANAGEMENT_URL</strong> | Phoenix를 호스팅하는 관리 인터페이스로 리디렉션할 때 사용할 URL입니다. 설정되어 있고 현재 사용자가 <code>PHOENIX_ADMINS</code>에 있으면 이 URL로 돌아가는 링크가 탐색 메뉴에 추가됩니다. |
