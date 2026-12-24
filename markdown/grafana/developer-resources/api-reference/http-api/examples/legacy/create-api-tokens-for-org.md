<!-- 원문: https://grafana.com/docs/grafana/latest/developer-resources/api-reference/http-api/examples/legacy/create-api-tokens-for-org/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# 레거시: 조직의 서비스 계정 토큰과 대시보드 만들기

!!! note

    Grafana 13부터 `/api` 엔드포인트는 `/apis` 라우트로 대체되면서 사용 중단되고 있습니다. Grafana가 기존 API의 마이그레이션을 진행하고 있지만, 현재로서는 사용 중인 레거시 API와 정확히 일치하는 API가 없을 수 있습니다.

    **이 변경으로 현재 설정이 중단되거나 망가지지는 않습니다**. 레거시 API는 비활성화되지 않으며 계속 온전히 접근하고 사용할 수 있지만, `/api` 라우트는 더 이상 업데이트되지 않습니다.

    자세한 내용은 [Grafana의 새 API 구조](../../apis.md)를 참고하세요.

Grafana API를 사용하여 새 Grafana 조직을 설정하거나, 동적으로 생성된 대시보드를 기존 조직에 추가합니다.

## 인증

API에 접근하는 인증 방법은 두 가지입니다.

- 기본 인증: Grafana 관리자 사용자는 기본 인증을 통해 Grafana API의 일부에 접근할 수 있습니다.
- 서비스 계정 토큰: 모든 조직 작업은 서비스 계정 토큰을 통해 접근할 수 있습니다. 서비스 계정 토큰은 조직에 연결됩니다. 해당 조직에 한정된 대시보드와 그 밖의 구성 요소를 만드는 데 사용할 수 있습니다.

## 새 조직과 서비스 계정 토큰을 만드는 방법

할 일은 새 조직을 만든 다음 다른 사용자가 사용할 수 있는 토큰을 추가하는 것입니다. 기본 인증을 사용하는 아래 예제에서 사용자는 `admin`이고 비밀번호는 `admin`입니다.

1. [조직을 만듭니다](../../api-legacy/org.md#create-organization). 다음은 curl을 사용하는 예입니다.

    ```bash
    curl -X POST -H "Content-Type: application/json" -d '{"name":"apiorg"}' http://admin:admin@localhost:3000/api/orgs
    ```

    그러면 `{"message":"Organization created","orgId":6}`이라는 응답이 반환됩니다. 다음 단계에서 이 orgId를 사용합니다.

1. 선택적 단계입니다. 조직을 이전에 만들었거나 3단계가 실패하면 먼저 [관리자 사용자를 조직에 추가합니다](../../api-legacy/org.md#add-user-in-organization).

    ```bash
    curl -X POST -H "Content-Type: application/json" -d '{"loginOrEmail":"admin", "role": "Admin"}' http://admin:admin@localhost:3000/api/orgs/<org id of new org>/users
    ```

1. [관리자 사용자의 조직 컨텍스트를 새 조직으로 전환합니다](../../api-legacy/user.md#switch-user-context-for-signed-in-user).

    ```bash
    curl -X POST http://admin:admin@localhost:3000/api/user/using/<id of new org>
    ```

1. [서비스 계정을 만듭니다](../../api-legacy/serviceaccount.md#create-service-account).

    ```bash
    curl -X POST -H "Content-Type: application/json" -d '{"name":"test", "role": "Admin"}' http://admin:admin@localhost:3000/api/serviceaccounts
    ```

1. 이전 단계에서 만든 서비스 계정의 [서비스 계정 토큰을 만듭니다](../../api-legacy/serviceaccount.md#create-service-account-tokens).

    ```bash
    curl -X POST -H "Content-Type: application/json" -d '{"name":"test-token"}' http://admin:admin@localhost:3000/api/serviceaccounts/<service account id>/tokens
    ```

    그러면 다음과 같은 응답이 반환됩니다.

    ```http
    HTTP/1.1 200
    Content-Type: application/json

    {
      "id": 7,
      "name": "test-token",
      "key": "EXAMPLE_API_KEY"
    }
    ```

    여기서 반환된 키는 나중에 다시 가져올 수 없으므로 비밀번호 관리자에 저장하세요.

## 대시보드를 추가하는 방법

이전 단계에서 만든 토큰을 사용하면 조직을 전환하지 않고도 대시보드를 만들거나 다른 작업을 수행할 수 있습니다.

1. 키(bearer 토큰이라고도 합니다)를 사용하여 [대시보드를 추가합니다](../../dashboard.md#create-update-dashboard).

```bash
curl -X POST --insecure -H "Authorization: Bearer EXAMPLE_API_KEY" -H "Content-Type: application/json" -d '{
  "dashboard": {
    "id": null,
    "title": "Production Overview",
    "tags": [ "templated" ],
    "timezone": "browser",
    "rows": [
      {
      }
    ],
    "schemaVersion": 6,
    "version": 0
  },
  "overwrite": false
}' http://localhost:3000/api/dashboards/db
```

> **참고:** Grafana UI의 Share > Export 메뉴를 사용하여 외부 공유용으로 대시보드를 내보내면 그 대시보드를 가져올 수 없습니다. 대신 **View JSON**을 클릭하여 파일로 저장하거나 API를 통해 JSON 출력을 가져오세요.
