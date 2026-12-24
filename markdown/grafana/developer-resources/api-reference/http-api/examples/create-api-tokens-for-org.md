<!-- 원문: https://grafana.com/docs/grafana/latest/developer-resources/api-reference/http-api/examples/create-api-tokens-for-org/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# 조직의 서비스 계정 토큰과 대시보드 만들기

이 튜토리얼은 HTTP API 워크플로의 전 과정을 안내합니다. 범위가 지정된 서비스 계정과 토큰을 만든 다음, 그 토큰을 사용하여 폴더와 대시보드를 만듭니다.

Grafana가 레거시 `/api` 엔드포인트에서 Kubernetes 방식의 `/apis` 엔드포인트로 마이그레이션하고 있으므로, 이 워크플로는 필요에 따라 두 세대의 API를 모두 사용합니다.

- **조직과 서비스 계정(`/api`):** [조직 HTTP API](../api-legacy/org.md)와 [서비스 계정 HTTP API](../api-legacy/serviceaccount.md)는 아직 `/apis` 대체 API가 없으므로, 설정 단계에서는 `/api/orgs`와 `/api/serviceaccounts`를 호출합니다.
- **폴더와 대시보드(`/apis`):** 리소스 프로비저닝 단계에서는 [폴더 HTTP API](../folder.md)(`folder.grafana.app/v1`)와 [대시보드 HTTP API](../dashboard.md)(`dashboard.grafana.app/v1`)를 호출합니다.

## 시작하기 전에

초기 설정 단계를 인증하는 방법은 Grafana를 실행하는 환경에 따라 다릅니다.

- **Grafana Cloud:** 각 Grafana Cloud 스택은 이미 격리되어 있으므로(네임스페이스 `stacks-<STACK_ID>`) Grafana 조직을 만들지 않습니다. [1단계](#step-1-optional-create-an-organization-in-self-managed-grafana)를 건너뛰고 기존 관리자 서비스 계정 토큰으로 [2단계](#step-2-create-a-service-account-and-token)를 인증하세요(또는 Grafana UI의 **Administration** > **Users and access** > **Service accounts**에서 첫 토큰을 만드세요).
- **Grafana OSS 및 Grafana Enterprise:** 기본 조직(네임스페이스 `default`)에 리소스를 프로비저닝하거나, 먼저 전용 조직(네임스페이스 `org-<ORG_ID>`)을 만들 수 있습니다. 조직을 만들려면 Grafana 서버 관리자로 기본 인증을 해야 합니다.

시작하기 전에 다음을 갖추었는지 확인하세요.

- **Grafana 인스턴스:** Grafana Cloud, Grafana Enterprise 또는 Grafana OSS의 Grafana 12 이상.
- **관리자 자격 증명:** Grafana 서버 관리자의 사용자 이름과 비밀번호(자체 관리형 Grafana) 또는 관리자 서비스 계정 토큰.
- **명령줄 도구:** 터미널에 설치된 `curl`과 `jq`.

Grafana 인스턴스의 기본 URL을 내보냅니다.

```sh
export GRAFANA_URL="<GRAFANA_URL>"
```

`<GRAFANA_URL>`을 끝에 슬래시가 없는 Grafana 기본 URL로 바꿉니다. 예: `https://my-stack.grafana.net` 또는 `http://localhost:3000`.

## 1단계: (선택 사항) 자체 관리형 Grafana에서 조직 만들기

Grafana Cloud를 사용하거나 기존 조직에서 작업하는 경우 이 단계를 건너뜁니다. Grafana Cloud에서는 `GRAFANA_NAMESPACE="stacks-<STACK_ID>"`를 내보내고 [2단계](#step-2-create-a-service-account-and-token)로 진행하세요.

Grafana OSS 또는 Grafana Enterprise에서는 서버 관리자 기본 인증으로 `POST /api/orgs`를 호출하여 새 조직을 만듭니다. 조직을 만들면 호출한 관리자 사용자가 그 조직의 `Admin` 구성원으로 자동 추가됩니다.

```sh
curl -sS -X POST \
  --user "<ADMIN_USER>:<ADMIN_PASSWORD>" \
  -H "Accept: application/json" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Payments Team"
  }' \
  "$GRAFANA_URL/api/orgs"
```

`<ADMIN_USER>`와 `<ADMIN_PASSWORD>`를 Grafana 서버 관리자 자격 증명으로 바꿉니다.

Grafana는 `200 OK`와 함께 새 조직의 숫자 `orgId`를 반환합니다.

```json
{
  "message": "Organization created",
  "orgId": 6
}
```

나머지 단계에서 사용할 조직 ID와 해당 `/apis` 네임스페이스(`org-<ORG_ID>`)를 내보냅니다.

```sh
export GRAFANA_ORG_ID=6
export GRAFANA_NAMESPACE="org-$GRAFANA_ORG_ID"
```

!!! note

    조직이 이미 있고 관리자 사용자가 아직 구성원이 아니라면, 그 조직에 서비스 계정을 만들기 전에 본문 `{"loginOrEmail": "<ADMIN_USER>", "role": "Admin"}`으로 `POST /api/orgs/$GRAFANA_ORG_ID/users`를 호출하여 사용자를 추가하세요. [조직에 사용자 추가하기](../api-legacy/org.md#add-user-in-organization)를 참고하세요.

## 2단계: 서비스 계정과 토큰 만들기

대상 조직이나 스택으로 범위가 지정된 전용 서비스 계정을 만들고 그 계정의 토큰을 생성합니다.

### 서비스 계정 만들기

`"role": "Editor"`(폴더와 대시보드를 만들고 업데이트하기에 충분함) 또는 `"role": "Admin"`으로 `POST /api/serviceaccounts`를 호출합니다.

자체 관리형 Grafana에서는 `X-Grafana-Org-Id`를 전달하여 사용자의 활성 세션 조직을 바꾸지 않고 대상 조직에 서비스 계정을 직접 만듭니다.

```sh
curl -sS -X POST \
  --user "<ADMIN_USER>:<ADMIN_PASSWORD>" \
  -H "X-Grafana-Org-Id: $GRAFANA_ORG_ID" \
  -H "Accept: application/json" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "dashboard-provisioner",
    "role": "Editor",
    "isDisabled": false
  }' \
  "$GRAFANA_URL/api/serviceaccounts"
```

`<ADMIN_USER>`와 `<ADMIN_PASSWORD>`를 관리자 자격 증명으로 바꿉니다(1단계를 건너뛰었고 대상이 조직 `1`이라면 `GRAFANA_ORG_ID=1`과 `GRAFANA_NAMESPACE="default"`를 설정합니다).

Grafana Cloud에서는 기존 관리자 토큰(`serviceaccounts:create`와 `serviceaccounts:write`가 부여된 토큰)으로 같은 엔드포인트를 인증합니다.

```sh
curl -sS -X POST \
  -H "Authorization: Bearer <ADMIN_SERVICE_ACCOUNT_TOKEN>" \
  -H "Accept: application/json" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "dashboard-provisioner",
    "role": "Editor",
    "isDisabled": false
  }' \
  "$GRAFANA_URL/api/serviceaccounts"
```

`<ADMIN_SERVICE_ACCOUNT_TOKEN>`을 스택의 서비스 계정을 관리할 수 있는 서비스 계정 토큰으로 바꿉니다.

Grafana는 `201 Created`와 함께 새 서비스 계정의 `id`를 반환합니다.

```json
{
  "id": 12,
  "name": "dashboard-provisioner",
  "login": "sa-1-dashboard-provisioner",
  "orgId": 6,
  "isDisabled": false,
  "role": "Editor",
  "tokens": 0
}
```

### 서비스 계정의 토큰 생성하기

이전 응답에서 반환된 `id`를 사용하여 `POST /api/serviceaccounts/{id}/tokens`를 호출합니다. 토큰이 자동으로 만료되도록 `secondsToLive`를 설정합니다(예: 30일이면 `2592000`. 만료되지 않는 토큰을 원하면 `secondsToLive`를 생략합니다).

자체 관리형 Grafana:

```sh
curl -sS -X POST \
  --user "<ADMIN_USER>:<ADMIN_PASSWORD>" \
  -H "X-Grafana-Org-Id: $GRAFANA_ORG_ID" \
  -H "Accept: application/json" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "ci-deploy-token",
    "secondsToLive": 2592000
  }' \
  "$GRAFANA_URL/api/serviceaccounts/<SERVICE_ACCOUNT_ID>/tokens"
```

Grafana Cloud:

```sh
curl -sS -X POST \
  -H "Authorization: Bearer <ADMIN_SERVICE_ACCOUNT_TOKEN>" \
  -H "Accept: application/json" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "ci-deploy-token",
    "secondsToLive": 2592000
  }' \
  "$GRAFANA_URL/api/serviceaccounts/<SERVICE_ACCOUNT_ID>/tokens"
```

`<SERVICE_ACCOUNT_ID>`를 서비스 계정의 `id`(예: `12`)로 바꾸고, 인증 자리표시자는 이전 단계와 같이 바꿉니다.

Grafana는 `200 OK`와 함께 비밀 `key`를 반환합니다.

```json
{
  "id": 7,
  "name": "ci-deploy-token",
  "key": "glsa_EXAMPLE_SECRET_TOKEN_VALUE"
}
```

`key`를 즉시 비밀 관리자에 저장하세요. Grafana는 토큰 값을 다시 반환하지 않습니다. 나머지 단계에서 사용할 수 있도록 `GRAFANA_TOKEN`으로 내보냅니다.

```sh
export GRAFANA_TOKEN="<SERVICE_ACCOUNT_TOKEN>"
```

`<SERVICE_ACCOUNT_TOKEN>`을 API가 반환한 `key` 값으로 바꿉니다. 토큰이 이미 조직이나 스택에 묶여 있으므로, 이후의 모든 요청은 `GRAFANA_TOKEN`만으로 인증하며 기본 인증이나 `X-Grafana-Org-Id`가 필요하지 않습니다.

## 3단계: 폴더와 대시보드 만들기

새 서비스 계정 토큰과 `/apis` 리소스 엔드포인트를 사용하여 폴더를 만들고 그 안에 대시보드를 넣습니다. `GRAFANA_NAMESPACE`가 설정되어 있는지 확인하세요(1단계의 `org-6`, 조직 `1`이면 `default`, Grafana Cloud에서는 `stacks-<STACK_ID>`).

### 대상 폴더 만들기

`POST /apis/folder.grafana.app/v1/namespaces/{namespace}/folders`를 호출합니다.

```sh
curl -sS -X POST \
  -H "Accept: application/json" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $GRAFANA_TOKEN" \
  -d '{
    "metadata": {
      "name": "payments-production"
    },
    "spec": {
      "title": "Payments Production"
    }
  }' \
  "$GRAFANA_URL/apis/folder.grafana.app/v1/namespaces/$GRAFANA_NAMESPACE/folders"
```

Grafana는 `201 Created`와 함께 `Folder` 리소스를 반환합니다(`metadata.name`은 `payments-production`입니다).

### 폴더에 대시보드 만들기

`POST /apis/dashboard.grafana.app/v1/namespaces/{namespace}/dashboards`를 호출하고 `metadata.annotations["grafana.app/folder"]`에서 폴더의 `metadata.name`을 참조합니다.

```sh
curl -sS -X POST \
  -H "Accept: application/json" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $GRAFANA_TOKEN" \
  -d '{
    "metadata": {
      "name": "payments-overview",
      "annotations": {
        "grafana.app/folder": "payments-production"
      }
    },
    "spec": {
      "title": "Payments Overview",
      "tags": ["payments", "production"],
      "timezone": "browser",
      "schemaVersion": 41,
      "time": {
        "from": "now-6h",
        "to": "now"
      },
      "panels": [
        {
          "id": 1,
          "type": "timeseries",
          "title": "Checkout requests per second",
          "gridPos": {
            "h": 8,
            "w": 12,
            "x": 0,
            "y": 0
          },
          "datasource": {
            "type": "datasource",
            "uid": "grafana"
          },
          "targets": [
            {
              "refId": "A",
              "queryType": "randomWalk"
            }
          ]
        }
      ]
    }
  }' \
  "$GRAFANA_URL/apis/dashboard.grafana.app/v1/namespaces/$GRAFANA_NAMESPACE/dashboards"
```

Grafana는 `201 Created`와 함께 생성된 `Dashboard` 리소스를 반환합니다.

```json
{
  "kind": "Dashboard",
  "apiVersion": "dashboard.grafana.app/v1",
  "metadata": {
    "name": "payments-overview",
    "namespace": "org-6",
    "uid": "Cc7fA5ffHY94NnHZyMxXvFlpFtOmkK3qkBcVZPKSPXcX",
    "resourceVersion": "1",
    "generation": 1,
    "creationTimestamp": "2026-03-07T11:15:00Z",
    "annotations": {
      "grafana.app/createdBy": "service-account:dejwtrofg77y8d",
      "grafana.app/folder": "payments-production"
    }
  },
  "spec": {
    "title": "Payments Overview",
    "tags": ["payments", "production"],
    "timezone": "browser",
    "schemaVersion": 41
  },
  "status": {}
}
```

!!! note

    **Export for sharing externally**를 켠 상태로 Grafana UI에서 대시보드를 내보내면 Grafana는 데이터 소스 UID를 입력 변수(`__inputs`)로 바꾸며, `/apis/dashboard.grafana.app/v1`은 이를 자동으로 해석하지 않습니다. 대신 **Export for sharing externally**를 끈 채로 **Export** > **Export as code**를 사용하여 리소스 정의를 내보내거나, `GET /apis/dashboard.grafana.app/v1/namespaces/$GRAFANA_NAMESPACE/dashboards/<DASHBOARD_UID>`로 기존 대시보드를 가져오세요.

### 프로비저닝된 대시보드 확인하기

`GET /apis/dashboard.grafana.app/v1/namespaces/{namespace}/dashboards/{uid}`로 대시보드를 다시 가져오고 `jq`를 사용하여 제목과 폴더를 확인합니다.

```sh
curl -sS \
  -H "Accept: application/json" \
  -H "Authorization: Bearer $GRAFANA_TOKEN" \
  "$GRAFANA_URL/apis/dashboard.grafana.app/v1/namespaces/$GRAFANA_NAMESPACE/dashboards/payments-overview" \
  | jq '{name: .metadata.name, folder: .metadata.annotations["grafana.app/folder"], title: .spec.title}'
```

이 명령은 프로비저닝된 리소스의 요약을 출력합니다.

```json
{
  "name": "payments-overview",
  "folder": "payments-production",
  "title": "Payments Overview"
}
```

## 관련 자료

Grafana 리소스와 권한의 자동화를 이어 가려면 다음 안내서를 참고하세요.

- **더 많은 curl 및 gcx 작업과 오류 처리:** [CLI 예제](curl-examples.md)를 참고하세요.
- **경보의 전 과정 워크플로:** [수신 지점과 경보 규칙 만들기](create-alert-rule-and-contact-point.md)를 참고하세요.
- **세분화된 서비스 계정 권한:** 기본 조직 역할 대신 세분화된 RBAC 역할을 할당하려면 [RBAC HTTP API](../api-legacy/access_control.md)를 참고하세요.
- **대시보드 v1 및 v2 스키마:** [대시보드 HTTP API](../dashboard.md)를 참고하세요.
- **선언적 워크플로:** 원시 HTTP 호출 대신 Git Sync, Terraform 또는 Grafana CLI로 폴더, 대시보드, 경보 규칙을 관리하려면 [코드형 Grafana](../../../../as-code/index.md)를 참고하세요.
