<!-- 원문: https://docs.langchain.com/langsmith/python/managed-agents-identity | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# Managed Agents에 신원 추가하기

LangSmith API 키, Supabase, 다른 JWT 제공업체 또는 자체 백엔드로 LangSmith Managed Agents 배포의 호출자를 인증합니다.

신원은 실행을 시작하거나 메시지를 보내는 앱과 SDK 클라이언트처럼 누가 관리형 에이전트를 호출할 수 있는지 제어합니다.

!!! note

    LangSmith Managed Agents는 [LangSmith Cloud](cloud.md), [Bring Your Own Cloud (BYOC)](byoc.md), [셀프 호스팅 LangSmith v0.18 이상](managed-agents-deploy.md#select-a-self-hosted-instance)에서 [베타](release-stages.md)로 제공됩니다. BYOC에는 Managed Agents CLI와 SDK v0.10 이상을, 셀프 호스팅에는 v0.11 이상을 사용하세요.

신원 선언을 프로젝트 루트에 둡니다.

```text
my-agent/
  agent.py
  identity.py
```

전체 프로젝트 구성은 [프로젝트 구조](managed-agents-project-structure.md)를 참고하세요.

## 신원 제공업체 선택하기

기본적으로 `mda init`은 호출자가 LangSmith API 키를 제시하도록 요구합니다. 그 키를 가진 사람은 누구나 같은 배포를 사용할 수 있고 같은 스레드를 볼 수도 있습니다. 로그인한 각 최종 사용자에게 비공개 대화를 제공하려면 대신 Supabase, 다른 JWT 제공업체 또는 자체 백엔드를 사용하세요.

| 목표 | 사용할 것 |
| --- | --- |
| SDK 클라이언트, 스크립트, 서비스를 위해 배포를 잠그기 | [LangSmith API 키(기본값)](#configure-identity-with-a-langsmith-api-key) |
| LangSmith Managed Agents가 검증하는, 비공개 채팅을 갖춘 로그인한 최종 사용자 | [Supabase](#configure-identity-with-supabase) |
| Auth0, Okta, Clerk, Microsoft Entra ID 같은 다른 신원 제공업체로 로그인한 최종 사용자 | [다른 JWT 제공업체](#configure-identity-with-another-jwt-provider) |
| 자체 API가 이미 인증한, 비공개 채팅을 갖춘 로그인한 최종 사용자 | [자체 백엔드](#configure-identity-with-your-own-backend) |

Supabase, 다른 JWT 제공업체, 백엔드 신원은 모두 각 최종 사용자에게 비공개 스레드를 제공합니다. 차이는 누가 사용자를 검증하느냐입니다. Supabase나 다른 JWT 제공업체에서는 브라우저가 액세스 토큰을 보내고 Managed Agents가 이를 검증합니다. 백엔드 신원에서는 자체 API가 사용자를 검증하고 그 결과로 얻은 사용자 ID를 보증합니다.

자세한 내용은 [프로젝트 구조](managed-agents-project-structure.md)를 참고하세요.

!!! note

    호스팅된 배포에서 LangSmith Studio는 워크스페이스 인증을 거치는 별도의 경로로 배포에 접근합니다. LangSmith 워크스페이스에 API 접근 권한이 있는 호출자는 어떤 신원 제공업체를 선택하든 배포의 모든 스레드를 읽고 검색할 수 있습니다. 그 호출자가 최종 사용자 소유의 스레드를 수정할 수는 없습니다. 따라서 사용자별 비공개는 다른 최종 사용자에 대해서만 성립하며, LangSmith 워크스페이스 구성원에 대해서는 성립하지 않습니다.

## LangSmith API 키로 신원 구성하기

`mda init`은 이 신원 제공업체를 안전한 기본값으로 스캐폴딩합니다. 호출자는 유효한 LangSmith 워크스페이스 API 키를 제시해야 합니다. LangSmith Managed Agents가 LangSmith Cloud로 키를 검증합니다.

```python title="identity.py"
from managed_deepagents import auth, define_identity

identity = define_identity(auth=auth.langsmith_api_key())
```

클라이언트는 키를 `x-api-key`로 보냅니다. 프로젝트의 `.env`에 검증 엔드포인트나 테넌트 설정을 추가할 필요가 없습니다. LangSmith가 제공합니다.

!!! warning

    키를 가진 사람은 누구나 배포에 접근할 수 있으므로 키를 시크릿으로 취급하세요. 이 기본값은 최종 사용자마다 비공개 스레드를 제공하지 않습니다. Alice가 Bob의 스레드를 보면 안 된다면 [Supabase](#configure-identity-with-supabase), [다른 JWT 제공업체](#configure-identity-with-another-jwt-provider) 또는 [자체 백엔드](#configure-identity-with-your-own-backend)를 사용하세요.

## Supabase로 신원 구성하기

브라우저나 다른 클라이언트가 로그인한 주체로서 배포를 호출할 때 Supabase를 사용하세요. 각 사용자는 비공개 스레드를 받습니다. 이 소유권은 LangSmith Managed Agents가 구성합니다. 바탕이 되는 LangSmith Agent Server 패턴에 대한 자세한 내용은 [대화를 비공개로 만들기](resource-auth.md)를 참고하세요.

1. **Supabase에서 인증 활성화하기**

    Supabase 대시보드에서 사용할 인증 제공업체(예: 이메일/비밀번호)를 활성화합니다.

2. **프로젝트 참조 복사하기**

    프로젝트 참조를 복사합니다. 프로젝트 URL에서 `.supabase.co` 앞의 하위 도메인입니다.

3. **신원 선언하기**

    그 프로젝트 참조로 신원을 선언합니다.

    ```python title="identity.py"
    from managed_deepagents import auth, define_identity

    identity = define_identity(
        auth=auth.supabase(project_ref="your-project-ref"),
    )
    ```

    사용자 지정 인증 도메인을 쓰려면 프로젝트 참조 대신 `url`을 전달합니다.

4. **클라이언트에서 액세스 토큰 보내기**

    클라이언트 앱에서 Supabase 프로젝트 URL과 게시 가능한 키(Supabase 대시보드에서는 `anon`으로 표시)를 설정합니다. 사용자를 로그인시킨 다음 모든 배포 요청에 액세스 토큰을 보냅니다.

    ```python
    import httpx

    response = httpx.post(
        f"{deployment_url}/threads/{thread_id}/runs",
        headers={
            "Authorization": f"Bearer {supabase_access_token}",
            "Content-Type": "application/json",
        },
        json=run_body,
    )
    ```

    게시 가능한 키(Supabase 대시보드에서는 `anon`으로 표시)는 클라이언트가 Supabase에 로그인하는 용도로만 쓰입니다. 이 모드에서는 LangSmith API 키를 보내지 마세요. Bearer 토큰이 호출자의 신원입니다.

    Managed Agents는 프로젝트 참조에서 도출한 프로젝트의 JWKS URL(`https://<project-ref>.supabase.co/auth/v1/.well-known/jwks.json`)로 JWT를 검증합니다.

    !!! note

        기존 배포에 Supabase 신원을 추가해도 기존 스레드에 소유자 메타데이터가 추가되지는 않습니다. 그 스레드에 대해 신원 기반 접근에 의존하기 전에 마이그레이션을 계획하고 테스트하세요.

## 다른 JWT 제공업체로 신원 구성하기

사용자가 Auth0, Okta, Clerk, Microsoft Entra ID처럼 JWT 액세스 토큰을 발급하는 신원 제공업체로 로그인할 때 이 옵션을 사용하세요. LangSmith Managed Agents는 제공업체의 공개 키로 토큰 서명을 확인한 다음 각 사용자에게 비공개 스레드를 제공합니다.

발급자, 토큰이 사용하는 대상(audience), 사용자를 식별하는 클레임으로 제공업체를 선언합니다.

```python title="identity.py"
from managed_deepagents import define_identity

identity = define_identity(
    auth={
        "issuer": "https://your-tenant.us.auth0.com/",
        "audience": "https://api.example.com",
        "discover": True,
        "claims": {"user": "sub"},
    }
)
```

- **`issuer`**: 토큰의 `iss` 클레임과 일치해야 합니다.
- **`audience`**: 토큰의 `aud` 클레임과 일치해야 합니다.
- **`discover`**: 제공업체의 `/.well-known/openid-configuration`에서 공개 키를 찾습니다. 제공업체가 이 문서를 게시하지 않으면 `discover`를 제거하고 `jwks`를 공개 키의 URL로 설정하세요.
- **`claims.user`**: 사용자 ID로 사용할 클레임의 이름입니다. 스레드와 저장된 자격 증명은 이 값을 키로 사용합니다. `claims.groups`와 `claims.email`도 설정할 수 있습니다.

클라이언트는 [Supabase 예제](#add-identity-to-managed-agents)와 마찬가지로 액세스 토큰을 `Authorization: Bearer <access_token>`으로 보냅니다.

도구와 미들웨어는 `principal.claims`에서 토큰의 검증된 모든 클레임을 읽을 수 있습니다. 예제는 [도구에서 런타임 읽기](managed-agents-runtime.md#read-the-runtime-in-tools)를 참고하세요.

## 자체 백엔드로 신원 구성하기

자체 API가 이미 사용자를 인증하고 사용자를 대신해 배포를 호출할 때 백엔드 신원을 사용하세요. 백엔드는 공유 시크릿으로 자신을 증명하고 호출자의 이름을 밝힙니다. LangSmith Managed Agents는 시크릿이 일치할 때만 그 이름을 신뢰하고, 이름이 지정된 각 사용자에게 비공개 스레드를 제공합니다.

이 모드에서 브라우저는 배포에 접근하지 않습니다. 요청은 브라우저에서 자체 API로, 자체 API에서 배포로 갑니다.

1. **신원 선언하기**

    ```python title="identity.py"
    from managed_deepagents import define_identity

    identity = define_identity(auth="backend")
    ```

2. **수신 시크릿 생성하기**

    임의의 값을 생성해 프로젝트의 `.env`에 `MDA_INGRESS_SECRET`으로 추가합니다.

    ```bash
    openssl rand -hex 32
    ```

    ```text title=".env"
    MDA_INGRESS_SECRET=<MDA_INGRESS_SECRET>
    ```

    `mda deploy`는 이 값을 호스팅된 배포 시크릿으로 전달합니다. 이 값 없이 백엔드 신원을 선언한 프로젝트는 빌드 작업 전에 배포 사전 점검에서 실패합니다. 그대로 배포하면 모든 요청이 401로 거부되기 때문입니다. `.env` 값이 배포에 전달되는 방식은 [배포](managed-agents-deploy.md#secrets-and-environment-files)를 참고하세요.

3. **백엔드에서 두 헤더 모두 보내기**

    자체 API에서 사용자를 인증한 다음, 모든 배포 요청에 시크릿과 확인된 사용자 ID를 보냅니다.

    ```python
    import httpx

    response = httpx.post(
        f"{deployment_url}/threads/{thread_id}/runs",
        headers={
            "x-mda-ingress-secret": mda_ingress_secret,
            "x-mda-user-id": user_id,
            "Content-Type": "application/json",
        },
        json=run_body,
    )
    ```

    `x-mda-user-id`에는 자체 시스템이 그 사용자에게 쓰는 것과 같은 식별자를 사용하고, 여러 세션에 걸쳐 일정하게 유지하세요. 스레드와 저장된 자격 증명은 이 값을 키로 사용하므로, 새 식별자로 들어온 사용자는 다른 스레드 집합에 접근하게 됩니다.

!!! warning

    `MDA_INGRESS_SECRET`은 서버 측 시크릿입니다. Managed Agents는 유효한 시크릿과 함께 온 `x-mda-user-id`를 그대로 받아들이므로, 시크릿을 가진 사람은 누구든 어떤 사용자로도 행동할 수 있습니다. 시크릿은 백엔드에 두고, 브라우저 코드, 모바일 앱, 클라이언트 번들에는 절대 넣지 마세요.

## 조직이나 테넌트별로 접근 범위 한정하기

LangSmith Managed Agents는 [사용자 지정 LangGraph 인증 핸들러](custom-auth.md)를 받지 않습니다. 자체 핸들러가 스레드, 저장된 자격 증명, 사용자 메모리의 키로 사용자 ID를 사용합니다. 핸들러를 교체하면 이 기능들이 깨집니다.

조직이나 테넌트별로 접근 범위를 한정하려면 사용자들이 무엇을 공유해야 하는지에 따라 사용자 ID를 선택하세요.

- 조직의 모든 사람이 스레드와 자격 증명을 공유해야 하면 조직 ID를 사용자 ID로 사용합니다.
- 사람마다 비공개 스레드가 필요하면 그 사람의 ID를 사용합니다. 그런 다음 백엔드가 배포를 호출하기 전에 조직을 확인하거나, 도구와 미들웨어에서 `principal.claims`의 조직 클레임을 읽으세요.

## 테스트하고 배포하기

[`mda dev`](managed-agents-cli.md#develop-locally)로 프로젝트를 로컬에서 테스트한 다음 [`mda deploy`](managed-agents-deploy.md)로 배포합니다. LangSmith에서 배포 트레이스를 열어 모델 호출, 도구 호출, 오류, 지연 시간을 살펴보세요.

인증에 실패하면 401이 반환됩니다. 기본값인 LangSmith API 키에서는 클라이언트가 `x-api-key`를 보내는지 확인하세요. Supabase에서는 클라이언트가 `Authorization: Bearer <access_token>`을 보내는지, `project_ref` / `projectRef`가 Supabase 프로젝트와 일치하는지, 호출자가 다른 사용자의 스레드에 접근할 수 없는지(403) 확인하세요. 다른 JWT 제공업체에서는 `issuer`와 `audience`가 토큰의 `iss` 및 `aud` 클레임과 일치하는지, 호출자가 다른 사용자의 스레드에 접근할 수 없는지(403) 확인하세요. 백엔드 신원에서는 API가 `x-mda-ingress-secret`과 `x-mda-user-id`를 모두 보내는지, 시크릿이 배포의 `MDA_INGRESS_SECRET`과 일치하는지, 한 사용자의 식별자로 다른 사용자의 스레드에 접근할 수 없는지(403) 확인하세요.
