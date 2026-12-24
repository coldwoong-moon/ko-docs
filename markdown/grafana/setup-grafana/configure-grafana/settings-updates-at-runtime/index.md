<!-- 원문: https://grafana.com/docs/grafana/latest/setup-grafana/configure-grafana/settings-updates-at-runtime/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# 런타임에 설정 업데이트하기

!!! note

    이 기능은 사용 중단되었으며 향후 릴리스에서 제거됩니다. SAML 인증을 설정하려면 새로운 [SSO 설정 API](../../../developer-resources/api-reference/http-api/api-legacy/sso-settings.md)를 사용하세요.

런타임에 설정을 업데이트하면 Grafana 서버를 다시 시작하지 않고도 Grafana 설정을 업데이트할 수 있습니다.

런타임에 이루어진 업데이트는 데이터베이스에 저장되며 [다른 소스의 설정](../index.md)(인수, 환경 변수, 설정 파일 등)을 재정의합니다. 따라서 런타임에 특정 설정 키가 제거될 때마다, 그 키에는 우선순위의 역순(`arguments > environment variables > settings file`)에 따라 다른 소스에서 상속된 값이 사용됩니다. 이러한 옵션 중 어느 것으로도 값이 제공되지 않으면 애플리케이션 기본값이 사용됩니다.

현재는 **`auth.saml` 섹션의 업데이트만 지원합니다.**

!!! warning

    저장된 설정은 설정 파일, 환경 변수, 명령줄 인수를 재정의하며, UI나 파일 어디에도 이 사실이 표시되지 않습니다. 저장된 값이 있는 상태에서 파일을 편집하여 자격 증명을 교체하면 Grafana는 저장된 값을 계속 사용하므로 변경 사항이 적용되지 않습니다.

    설정을 변경해도 아무 효과가 없는 것처럼 보이면 [저장된 설정 확인하기](#check-for-stored-settings)를 참고하세요.

## API로 설정 업데이트하기

[Admin API](../../../developer-resources/api-reference/http-api/api-legacy/admin.md#update-settings)를 통해 설정을 업데이트할 수 있습니다.

API로 설정 업데이트를 제출하면 Grafana는 주어진 설정 업데이트가 허용되고 유효한지 확인합니다. 그렇다면 Grafana는 설정을 데이터베이스에 저장하고, 인스턴스를 다시 시작할 필요 없이 Grafana 서비스를 다시 로드합니다.

따라서 설정 업데이트 엔드포인트(`/api/admin/settings`)에 대한 `PUT` 요청의 페이로드에는 다음이 (둘 중 하나 또는 둘 다) 포함되어야 합니다.

- 설정하려는 섹션별로 키와 값을 담은 `updates` 맵.
- 설정을 해제하려는 섹션별로 키를 담은 `removals` 목록.

예를 들어 다음과 같은 `updates`를 제공하면

```json
{
  "updates": {
    "auth.saml": {
      "enabled": "true",
      "single_logout": "false"
    }
  }
}
```

SAML이 활성화되고 단일 로그아웃이 비활성화됩니다. 그리고 다음과 같은 `removals`를 제공하면

```json
{
  "removals": {
    "auth.saml": ["allow_idp_initiated"]
  }
}
```

`auth.saml` 안에서 `allow_idp_initiated`로 식별되는 키/값 설정이 제거됩니다.
그러면 SAML 서비스가 다시 로드되고, 그 값은 다른 소스(설정 `.ini` 파일, 환경 변수, 명령줄 인수 또는 설정을 제공하는 데 허용되는 기타 메커니즘)에서 상속됩니다.

따라서 전체 HTTP 페이로드는 다음과 같습니다.

```json
{
  "updates": {
    "auth.saml": {
      "enabled": "true",
      "single_logout": "false"
    }
  },
  "removals": {
    "auth.saml": ["allow_idp_initiated"]
  }
}
```

이러한 설정 중 재정의할 수 없거나 유효하지 않은 것이 있으면 오류가 반환되고, 해당 설정은 데이터베이스에 저장되지 않습니다.

## 저장된 설정 확인하기

두 저장소가 설정 파일을 재정의할 수 있습니다. Grafana는 각 키를 SSO 설정 레코드, 이 API가 기록하는 설정 테이블, 명령줄 인수, 환경 변수, 설정 파일, 기본값 순서로 결정합니다.

SSO 설정 레코드는 [SSO 설정 API](../../../developer-resources/api-reference/http-api/api-legacy/sso-settings.md), SAML 및 OAuth 사용자 인터페이스 또는 Terraform에서 만들어집니다. 레코드가 있는지 확인하려면 다음을 실행합니다.

```sh
curl -s -u "<USERNAME>:<PASSWORD>" https://<GRAFANA_URL>/api/v1/sso-settings/saml
```

_`<USERNAME>`_ 및 _`<PASSWORD>`_ 자리에는 `settings:read` 권한이 있는 사용자의 자격 증명을, _`<GRAFANA_URL>`_ 자리에는 Grafana 주소를 넣습니다.

`"source": "database"` 응답은 레코드가 존재하며 그보다 아래에 있는 모든 것보다 우선한다는 뜻입니다. `"system"` 응답은 레코드가 없음을 확인해 주지만, 설정 테이블에 값이 없음을 뜻하지는 않습니다. 이 테이블을 키별로 살펴보려면 `GET /api/admin/settings-verbose`를 요청하세요. 이 요청은 각 키를 `db` 또는 `system`으로 표시합니다. 이 엔드포인트를 사용하려면 Grafana Enterprise가 필요합니다.

SSO 설정 레코드가 있는 동안에는, 레코드에서 설정하지 않았더라도 `certificate`, `private_key`, `idp_metadata`가 포함된 모든 키에 대해 Grafana가 우선순위가 더 낮은 값도 무시합니다.

## 저장된 설정 제거하기

SAML의 경우 요청 하나로 두 저장소를 모두 비웁니다.

```sh
curl -X DELETE -u "<USERNAME>:<PASSWORD>" https://<GRAFANA_URL>/api/v1/sso-settings/saml
```

이렇게 하면 SSO 설정 레코드와 설정 테이블의 모든 `auth.saml` 키가 지워지므로 설정 파일이 다시 적용됩니다. 레코드가 없으면 `404`를 반환하고 아무것도 지우지 않습니다.

대신 설정 테이블에서 개별 키를 제거하려면 `removals` 목록을 전송합니다.

```sh
curl -X PUT -u "<USERNAME>:<PASSWORD>" \
  -H "Content-Type: application/json" \
  -d '{"removals": {"auth.saml": ["private_key"]}}' \
  https://<GRAFANA_URL>/api/admin/settings
```

`PUT /api/v1/sso-settings/{provider}` 페이로드에서 키를 빼는 방법으로 키를 제거하려고 하지 마세요. 이 요청은 전체 레코드를 교체하므로 생략한 항목은 모두 삭제됩니다.

## 백그라운드 작업(고가용성 구성)

Grafana Enterprise에는 매분 데이터베이스에서 설정 업데이트를 확인하는 예약된 백그라운드 작업이 내장되어 있습니다. 업데이트가 있으면 감지된 변경 사항의 영향을 받는 Grafana 서비스를 다시 로드합니다.

이 백그라운드 작업은 고가용성 구성에서 인스턴스 간에 설정을 동기화합니다. 따라서 HTTP API를 통해 변경하면 데이터베이스와 백그라운드 작업을 통해 다른 인스턴스가 동기화됩니다.

## 역할 기반 접근 제어로 접근 제어하기

[역할 기반 접근 제어](../../../administration/roles-and-permissions/access-control/index.md)를 활성화했다면 누가 설정을 읽거나 업데이트할 수 있는지 제어할 수 있습니다.
자세한 내용은 [Admin API](../../../developer-resources/api-reference/http-api/api-legacy/admin.md#update-settings)를 참고하세요.
