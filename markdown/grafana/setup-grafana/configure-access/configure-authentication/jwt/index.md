<!-- 원문: https://grafana.com/docs/grafana/latest/setup-grafana/configure-access/configure-authentication/jwt/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# JWT 인증 설정하기

HTTP 헤더로 제공된 JWT 토큰을 받아들이도록 Grafana를 설정할 수 있습니다. 토큰은 다음 중 하나를 사용하여 검증됩니다.

- PEM으로 인코딩된 키 파일
- 로컬 파일의 JSON 웹 키 집합(JWKS)
- 설정된 JWKS 엔드포인트가 제공하는 JWKS

이 인증 방법은 JWKS를 사용하지만 Grafana와 직접 통합할 수 없는
다른 시스템과 통합하거나, Grafana를 임베드하는 앱에서
패스스루 인증을 사용하려는 경우에 유용합니다.

!!! note

    Grafana는 현재 새로 고침 토큰을 지원하지 않습니다.

## JWT 활성화하기

JWT 인증을 사용하려면 다음을 수행합니다.

1. [기본 설정 파일](../../../configure-grafana/index.md)에서 JWT를 활성화합니다.
1. 토큰이 들어 있는 헤더 이름을 지정합니다.

```ini
[auth.jwt]
# By default, auth.jwt is disabled.
enabled = true

# HTTP header to look into to get a JWT token.
header_name = X-JWT-Assertion
```

## 로그인 클레임 설정하기

사용자를 식별하려면 일부 클레임을 로그인 정보로 선택해야 합니다. `"sub"`라는 주체 클레임은 필수이며 JWT의 주체인 보안 주체를 식별해야 합니다.

일반적으로 `"sub"`라는 주체 클레임이 로그인으로 사용되지만 애플리케이션별 클레임으로 설정할 수도 있습니다.

```ini
# [auth.jwt]
# ...

# Specify a claim to use as a username to sign in.
username_claim = sub

# Specify a claim to use as an email to sign in.
email_claim = sub

# auto-create users if they are not already matched
# auto_sign_up = true
```

`auto_sign_up`이 활성화되어 있으면 `sub` 클레임이 "외부 인증 ID"로 사용됩니다. `name` 클레임이 있으면 사용자의 전체 이름으로 사용됩니다.

또한 로그인 사용자 이름이나 이메일 클레임이 JWT 구조 안에 중첩되어 있는 경우 `username_attribute_path` 및 `email_attribute_path` 설정 옵션에서 JMESPath 구문을 사용하여 어트리뷰트의 경로를 지정할 수 있습니다.

JWT 구조 예제입니다.

```json
{
  "user": {
    "UID": "1234567890",
    "name": "John Doe",
    "username": "johndoe",
    "emails": ["personal@example.com", "professional@example.com"]
  }
}
```

```ini
# [auth.jwt]
# ...

# Specify a nested attribute to use as a username to sign in.
username_attribute_path = user.username # user's login is johndoe

# Specify a nested attribute to use as an email to sign in.
email_attribute_path = user.emails[1] # user's email is professional@example.com
```

## Iframe 임베딩

사용자 ID와 역할 확인을 유지하면서 Grafana를 iframe에 임베드하려면
JWT 인증을 사용하여 iframe을 인증할 수 있습니다.

!!! note

    Grafana Cloud이거나 보는 사람의 신원을 확인할 필요가 없는 시나리오에서는
    [공유 대시보드](../../../../visualizations/dashboards/share-dashboards-panels/shared-dashboards.md)를 임베드하세요.

이 시나리오에서는 HTTP 헤더로 제공된 JWT를 받아들이도록 Grafana를 설정해야 하며,
리버스 프록시는 Grafana 인스턴스에 대한 요청을 재작성하여
요청 헤더에 JWT를 포함해야 합니다.

!!! note

    임베딩이 작동하려면 [security 섹션](../../../configure-grafana/index.md#allow_embedding)에서 `allow_embedding`을 활성화해야 합니다. 이 설정은 Grafana Cloud에서 사용할 수 없습니다.

요청 헤더를 재작성할 수 없는 시나리오에서는
대신 URL 로그인을 사용할 수 있습니다.

### URL 로그인

`url_login`을 사용하면 grafana가 URL 쿼리 매개변수 `auth_token`에서 JWT를 찾아
인증 토큰으로 사용할 수 있습니다.

!!! note

    이 설정을 지정하기 전에 JWT를 활성화해야 합니다. [JWT 활성화하기](#enable-jwt)를 참고하세요.

!!! warning

    서버가 TLS를 통한 HTTP를 사용하지 않으면 JWT가 로그에 노출되고
    세션 하이재킹이 발생할 가능성이 있습니다.

```ini
# [auth.jwt]
# ...
url_login = true # enable JWT authentication in the URL
```

JWT URL 인증으로 grafana에 접근하는 URL의 예는 다음과 같습니다.

```
http://env.grafana.local/d/RciOKLR4z/board-identifier?orgId=1&kiosk&auth_token=eyJhbxxxxxxxxxxxxx
```

이 인증 방법을 사용하는 샘플 저장소는
[grafana-iframe-oauth-sample](https://github.com/grafana/grafana-iframe-oauth-sample)에서 확인할 수 있습니다.

## 서명 검증

JSON 웹 토큰의 무결성을 검증해야 하며 이를 위해 암호화 서명을 사용합니다. 따라서 모든 토큰은 알려진 암호화 키로 서명되어 있어야 합니다.

키의 위치를 지정하는 방법에는 여러 가지 옵션이 있습니다.

### https 엔드포인트에서 로드한 JSON 웹 키 집합으로 토큰 검증하기

JWKS 엔드포인트에 대한 자세한 내용은 [Auth0 문서](https://auth0.com/docs/tokens/json-web-tokens/json-web-key-sets)를 참고하세요.

```ini
# [auth.jwt]
# ...

jwk_set_url = https://your-auth-provider.example.com/.well-known/jwks.json

# When the JWKS url requires an 'Authorization: Bearer <TOKEN>' header
# jwk_set_bearer_token_file = /path/to/bearer_token

# Cache duration for https endpoint response.
cache_ttl = 60m

# Path to file containing one or more custom PEM-encoded CA certificates.
# Used with jwk_set_url when the JWKS endpoint uses a certificate that is not
# trusted by the default CA bundle (e.g. self-signed certificates).
# tls_client_ca = /path/to/ca.crt

# Skip CA Verification entirely
# tls_skip_verify_insecure = false
```

!!! note

    JWKS 엔드포인트에 캐시 제어 헤더가 포함되어 있고 그 값이 설정된 `cache_ttl`보다 작으면 캐시 제어 헤더 값이 대신 사용됩니다. `cache_ttl`이 설정되어 있지 않으면 기본값인 `60m`이 사용됩니다. `no-store` 및 `no-cache` 캐시 제어 헤더는 무시됩니다. JWKS 캐싱을 비활성화하려면 `cache_ttl = 0s`로 설정합니다.

### JSON 파일에서 로드한 JSON 웹 키 집합으로 토큰 검증하기

JWKS 엔드포인트와 같은 형식의 키 집합이지만 디스크에 있습니다.

```ini
jwk_set_file = /path/to/jwks.json
```

### PEM으로 인코딩된 파일에서 로드한 단일 키로 토큰 검증하기

PKIX 또는 PKCS #1 형식의 PEM으로 인코딩된 공개 키 파일입니다. 개인 키는 허용되지 않습니다.

```ini
key_file = /path/to/key.pem
```

JWT 토큰의 헤더에 `kid`(키 ID)가 지정되어 있으면 `key_id` 설정 옵션으로 키 ID를 설정해야 합니다.

```ini
key_id = my-key-id
```

### 인라인 키 또는 키 집합으로 토큰 검증하기

디스크에 파일을 둘 수 없는 경우 키 자료를 설정에 직접 넣습니다. 이는 관리형 인스턴스에 설정을 프로비저닝할 때 유용합니다. 두 옵션 모두 파일 기반 옵션과 같은 내용을 사용하며, 한 줄에 들어가도록 base64로 인코딩합니다.

`key_file` 대신 PEM으로 인코딩된 단일 공개 키를 인라인으로 지정합니다.

```ini
key_value = <base64-encoded PEM key>
```

`jwk_set_file` 대신 JWKS 문서를 인라인으로 지정합니다.

```ini
jwk_set_value = <base64-encoded JWKS JSON>
```

기존 파일에서 값을 생성하려면 `base64 < key.pem | tr -d '\n'`을 실행합니다. `key_id` 옵션은 `key_file`에 적용되는 것과 똑같이 `key_value`에도 적용됩니다.

!!! note

    키 집합은 `key_file`, `key_value`, `jwk_set_file`, `jwk_set_value`, `jwk_set_url` 중 정확히 하나로 설정합니다. 둘 이상을 설정하면 오류가 발생합니다.

## 클레임 유효성 검사하기

기본적으로 `"exp"`, `"nbf"`, `"iat"` 클레임만 유효성을 검사합니다.

`expect_claims` 설정 옵션을 사용하여 다른 클레임이 기대와 일치하는지 검증하는 것을 고려하세요.
토큰 클레임은 여기에 설정된 값과 정확히 일치해야 합니다.

```ini
# This can be seen as a required "subset" of a JWT Claims Set.
expect_claims = {"iss": "https://your-token-issuer", "your-custom-claim": "foo"}
```

## 역할

Grafana는 `role_attribute_path` 설정 옵션으로 지정된 [JMESPath](http://jmespath.org/examples.html)를 사용하여 역할이 있는지 확인합니다. JMESPath는 JWT 토큰 클레임에 적용됩니다. `role_attribute_path` JMESPath 표현식을 평가한 결과는 `None`, `Viewer`, `Editor`, `Admin` 같은 유효한 Grafana 역할이어야 합니다.

특정 조직에 역할을 할당하려면 Grafana에 API 요청을 보낼 때 JWT와 함께 `X-Grafana-Org-Id` 헤더를 포함합니다.
이 헤더에 대해 더 알아보려면 [문서](../../../../developer-resources/api-reference/http-api/index.md#x-grafana-org-id-header)를 참고하세요.

### 역할 매핑 설정하기

`skip_org_role_sync` 옵션이 활성화되어 있지 않으면 사용자의 역할은 JWT에서 가져온 역할로 설정됩니다.

사용자의 역할은 `role_attribute_path` 설정 옵션의 [JMESPath](http://jmespath.org/examples.html) 표현식을 사용하여 가져옵니다.
서버 관리자 역할을 매핑하려면 `allow_assign_grafana_admin` 설정 옵션을 사용합니다.

유효한 역할을 찾을 수 없으면 사용자에게 [`auto_assign_org_role` 옵션](../../../configure-grafana/index.md#auto_assign_org_role)으로 지정된 역할이 할당됩니다.
`role_attribute_strict = true`로 설정하여 이 기본 역할 할당을 비활성화할 수 있습니다. 이 설정은 `role_attribute_path` 및 `org_mapping` 표현식을 평가한 후 역할이 반환되지 않거나 유효하지 않은 역할이 반환되면 사용자의 접근을 거부합니다.

`org_attribute_path` 및 `org_mapping` 설정 옵션을 사용하여 사용자를 조직에 할당하고 역할을 지정할 수 있습니다. 자세한 내용은 [조직 역할 매핑 예제](#org-roles-mapping-example)를 참고하세요. 조직 역할 매핑(`org_mapping`)과 일반 역할 매핑(`role_attribute_path`)이 모두 지정되면 사용자는 매핑된 두 역할 중 더 높은 역할을 받습니다.

올바른 JMESPath 표현식을 쉽게 설정하려면 [JMESPath](http://jmespath.org/)로 이동하여 사용자 정의 페이로드로 표현식을 테스트하고 평가하세요.

**기본 예제:**

다음 예제에서 사용자는 인증할 때 `Editor`를 역할로 받습니다. 역할이 올바른 Grafana 역할(즉 `None`, `Viewer`, `Editor`, `Admin`)이면 `role` 프로퍼티의 값이 결과 역할이 됩니다.

페이로드:

```json
{
    ...
    "role": "Editor",
    ...
}
```

설정:

```ini
role_attribute_path = role
```

**고급 예제:**

다음 예제에서 사용자는 `admin` 역할을 가지고 있으므로 인증할 때 `Admin`을 역할로 받습니다. 사용자에게 `editor` 역할이 있으면 `Editor`를, 그렇지 않으면 `Viewer`를 역할로 받습니다.

페이로드:

```json
{
    ...
    "info": {
        ...
        "roles": [
            "engineer",
            "admin",
        ],
        ...
    },
    ...
}
```

설정:

```ini
role_attribute_path = contains(info.roles[*], 'admin') && 'Admin' || contains(info.roles[*], 'editor') && 'Editor' || 'Viewer'
```

**조직 역할 매핑 예제**

다음 예제에서 사용자는 `org_foo` 조직에서 `Viewer` 역할을, `org_bar` 및 `org_baz` 조직에서 `Editor` 역할을 부여받습니다.

페이로드:

```json
{
    ...
    "info": {
        ...
        "orgs": [
            "engineer",
            "admin",
        ],
        ...
    },
    ...
}
```

설정:

```ini
org_attribute_path = info.orgs
org_mapping = engineer:org_foo:Viewer admin:org_bar:Editor *:org_baz:Editor
```

### Grafana 관리자 역할

`role_attribute_path` 프로퍼티가 `GrafanaAdmin` 역할을 반환하면 기본적으로 Grafana 관리자가 할당되지 않고 대신 `Admin` 역할이 할당됩니다. `Grafana Admin` 역할이 할당되도록 허용하려면 `allow_assign_grafana_admin = true`로 설정합니다.

### 조직 역할 매핑 건너뛰기

JWT로 로그인할 때 역할과 권한 할당을 건너뛰고 사용자 인터페이스 같은 다른 메커니즘으로 처리하려면 다음 설정으로 조직 역할 동기화를 건너뛸 수 있습니다.

```ini
[auth.jwt]
# ...

skip_org_role_sync = true
```
