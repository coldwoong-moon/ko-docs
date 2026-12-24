<!-- 원문: https://grafana.com/docs/grafana/latest/developer-resources/api-reference/http-api/api-legacy/sso-settings/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# SSO 설정 API

!!! note

    Grafana 13부터 `/api` 엔드포인트는 `/apis` 라우트로 대체되면서 사용 중단됩니다. Grafana가 기존 API를 마이그레이션하는 중이므로, 현재 사용 중인 레거시 API와 정확히 일치하는 API가 아직 없을 수 있습니다.

    **이 변경은 현재 설정을 방해하거나 망가뜨리지 않습니다**. 레거시 API는 비활성화되지 않으며 계속 완전히 접근하고 사용할 수 있지만, `/api` 라우트는 더 이상 업데이트되지 않습니다.

    더 알아보려면 [Grafana의 새 API 구조](../apis.md)를 참고하세요.

> Grafana Enterprise를 실행하는 경우 일부 엔드포인트에는 특정 권한이 필요합니다. 자세한 내용은 [역할 기반 접근 제어 권한](../../../../administration/roles-and-permissions/access-control/custom-role-actions-scopes/index.md)을 참고하세요.

이 API를 사용하여 OAuth2 및 SAML의 SSO 설정을 생성, 업데이트, 삭제, 조회하고 나열할 수 있습니다.

이 API로 관리하는 설정은 데이터베이스에 저장되며
[다른 소스의 설정](../../../../setup-grafana/configure-access/configure-authentication/index.md)(인수, 환경 변수, 설정 파일 등)을 재정의합니다.
따라서 런타임에 특정 제공자의 설정이 제거되거나 기본 설정으로 재설정될 때마다
설정은 다른 소스에서 우선순위의 역순(`arguments > environment variables > settings file`)으로 상속됩니다.

`GET` 엔드포인트의 `source` 필드는 이 API가 제공자의 설정을 저장하고 있으면 `database`이고, 그렇지 않으면 `system`입니다. 저장된 설정은 제거할 때까지 구성 파일을 계속 재정의하며, 자격 증명을 교체할 때 이 때문에 당황하는 경우가 가장 많습니다.

제공자의 저장된 설정을 버리려면 `DELETE`를 사용합니다. `PUT`은 레코드 전체를 바꾸므로 생략한 키가 삭제되며, `PATCH`는 키를 제거할 수 없습니다. `system` 소스라고 해서 [런타임 설정 업데이트](../../../../setup-grafana/configure-grafana/settings-updates-at-runtime/index.md)로 저장된 값이 없다는 뜻은 아닙니다. [저장된 설정 확인하기](../../../../setup-grafana/configure-grafana/settings-updates-at-runtime/index.md#check-for-stored-settings)를 참고하세요.

## SSO 설정 목록 조회하기

`GET /api/v1/sso-settings`

모든 제공자의 SSO 설정을 나열합니다.

이 API로 관리하지 않는 제공자나 SSO 키는 다른 소스(설정 파일, 환경 변수, 기본값)에서 가져옵니다.

**필요한 권한**

설명은 [소개](#sso-settings)의 참고 사항을 확인하세요.

| 액션 | 범위 |
| --------------- | ---------------------------- |
| `settings:read` | `settings:auth.{provider}:*` |

**요청 예제**:

```http
GET /api/v1/sso-settings HTTP/1.1
Accept: application/json
Content-Type: application/json
Authorization: Bearer <SERVICE_ACCOUNT_TOKEN>
```

**응답 예제**:

```http
HTTP/1.1 200
Content-Type: application/json
[
  {
    "id":        "1",
    "provider":  "github",
    "settings": {
      "apiUrl": "https://api.github.com/user",
      "clientId": "my_github_client",
      "clientSecret": "*********",
      "enabled": true,
      "scopes": "user:email,read:org"
      // rest of the settings
    },
    "source":    "system",
  },
  {
    "id":        "2",
    "provider":  "azuread",
    "settings": {
      "authUrl": "https://login.microsoftonline.com/00000000-0000-0000-0000-000000000000/oauth2/v2.0/authorize",
      "clientId": "my_azuread_client",
      "clientSecret": "*********",
      "enabled": true,
      "scopes": "openid,email,profile"
      // rest of the settings
    },
    "source":    "system",
  }
]
```

상태 코드는 다음과 같습니다.

- **200** – SSO 설정을 찾음
- **400** – 잘못된 요청
- **401** – 인증되지 않음
- **403** – 접근 거부됨

## SSO 설정 조회하기

`GET /api/v1/sso-settings/:provider`

제공자의 SSO 설정을 가져옵니다.

이 API로 관리하지 않는 SSO 키는 다른 소스(설정 파일, 환경 변수, 기본값)에서 가져옵니다.

**필요한 권한**

설명은 [소개](#sso-settings)의 참고 사항을 확인하세요.

| 액션 | 범위 |
| --------------- | ---------------------------- |
| `settings:read` | `settings:auth.{provider}:*` |

**요청 예제**:

```http
GET /api/v1/sso-settings/github HTTP/1.1
Accept: application/json
Content-Type: application/json
Authorization: Bearer <SERVICE_ACCOUNT_TOKEN>
```

**응답 예제**:

```http
HTTP/1.1 200
Content-Type: application/json
ETag: db87f729761898ee
{
  "id":        "1",
  "provider":  "github",
  "settings": {
    "apiUrl": "https://api.github.com/user",
    "clientId": "my_github_client",
    "clientSecret": "*********",
    "enabled": true,
    "scopes": "user:email,read:org"
    // rest of the settings
  },
  "source":    "system",
}
```

상태 코드는 다음과 같습니다.

- **200** – SSO 설정을 찾음
- **400** – 잘못된 요청
- **401** – 인증되지 않음
- **403** – 접근 거부됨
- **404** – SSO 설정을 찾을 수 없음

## SSO 설정 업데이트하기

`PUT /api/v1/sso-settings/:provider`

제공자의 SSO 설정을 업데이트합니다.

API로 제공자의 새 설정을 제출하면
Grafana는 주어진 설정이 허용되고 유효한지 확인합니다.
그렇다면 Grafana는 설정을 데이터베이스에 저장하고
인스턴스를 다시 시작할 필요 없이 Grafana 서비스를 다시 로드합니다.

!!! note

    Grafana를 고가용성 모드로 실행하는 경우 구성 변경 사항이
    모든 Grafana 인스턴스에 즉시 적용되지 않을 수 있습니다. 구성이
    모든 Grafana 인스턴스에 전파될 때까지 몇 분 정도 기다려야 할 수 있습니다.

**필요한 권한**

설명은 [소개](#sso-settings)의 참고 사항을 확인하세요.

| 액션 | 범위 |
| ---------------- | ---------------------------- |
| `settings:write` | `settings:auth.{provider}:*` |

**요청 예제**:

```http
PUT /api/v1/sso-settings/github HTTP/1.1
Accept: application/json
Content-Type: application/json
Authorization: Bearer <SERVICE_ACCOUNT_TOKEN>

{
  "settings": {
    "apiUrl": "https://api.github.com/user",
    "clientId": "my_github_client",
    "clientSecret": "my_github_secret",
    "enabled": true,
    "scopes": "user:email,read:org"
  }
}
```

**응답 예제**:

```http
HTTP/1.1 204
Content-Type: application/json
```

상태 코드는 다음과 같습니다.

- **204** – SSO 설정이 업데이트됨
- **400** – 잘못된 요청
- **401** – 인증되지 않음
- **403** – 접근 거부됨

## SSO 설정 삭제하기

`DELETE /api/v1/sso-settings/:provider`

제공자의 기존 SSO 설정 항목을 삭제합니다.

**필요한 권한**

설명은 [소개](#sso-settings)의 참고 사항을 확인하세요.

| 액션 | 범위 |
| ---------------- | ---------------------------- |
| `settings:write` | `settings:auth.{provider}:*` |

**요청 예제**:

```http
DELETE /api/v1/sso-settings/azuread HTTP/1.1
Accept: application/json
Content-Type: application/json
Authorization: Bearer <SERVICE_ACCOUNT_TOKEN>
```

**응답 예제**:

```http
HTTP/1.1 204
Content-Type: application/json
```

상태 코드는 다음과 같습니다.

- **204** – SSO 설정이 삭제됨
- **400** – 잘못된 요청
- **401** – 인증되지 않음
- **403** – 접근 거부됨
- **404** – SSO 설정을 찾을 수 없음
