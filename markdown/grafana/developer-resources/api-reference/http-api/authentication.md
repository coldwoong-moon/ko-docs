<!-- 원문: https://grafana.com/docs/grafana/latest/developer-resources/api-reference/http-api/authentication/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# HTTP API의 인증 옵션

인증 옵션은 [온프레미스 Grafana](#authentication-options-in-grafana-ossenterprise)를 사용하는지 [Grafana Cloud](#authentication-options-in-grafana-cloud)를 사용하는지에 따라 달라집니다.

조직을 설정하려면 [X-Grafana-Org-Id 헤더](#the-x-grafana-org-id-header) 절을 참고하세요.

## Grafana OSS/Enterprise의 인증 옵션

HTTP API 요청은 기본 인증 또는 서비스 계정 토큰으로 인증할 수 있습니다.

### 기본 인증

이 옵션은 온프레미스 Grafana에서만 사용할 수 있습니다.

기본 인증은 기본적으로 활성화되어 있으며 표준 기본 인증으로 HTTP 요청을 인증할 수 있게 해 줍니다. 기본 인증은 LDAP 사용자도 인증합니다.

예를 들면 다음과 같습니다.

```bash
curl http://admin:admin@localhost:3000/api/org
{"id":1,"name":"Main Org."}
```

### 서비스 계정 토큰

서비스 계정 토큰을 생성하려면 다음과 같이 합니다.

1. 왼쪽 메뉴에서 **Administration**으로 이동합니다.
1. **Users and access > Service Accounts**를 클릭합니다.

서비스 계정 토큰 사용 방법에 대한 자세한 내용은 [서비스 계정](../../../administration/service-accounts/index.md) 문서를 참고하세요.

모든 요청의 `Authorization` 헤더에 토큰을 사용합니다. 예를 들면 다음과 같습니다.

```http
GET http://your.grafana.com/api/dashboards/db/mydash HTTP/1.1
Accept: application/json
Authorization: Bearer <SERVICE_ACCOUNT_TOKEN>
```

`Authorization` 헤더 값은 *`Bearer <YOUR_SERVICE_ACCOUNT_TOKEN>`* 이어야 합니다.

## Grafana Cloud의 인증 옵션

Grafana Cloud 인스턴스가 제공하는 HTTP API를 사용하려면 서비스 계정 토큰으로 요청을 인증합니다.

서비스 계정 토큰에 접근하거나 토큰을 생성하려면 다음과 같이 합니다.

1. 왼쪽 메뉴에서 **Administration**으로 이동합니다.
1. **Users and access > Service Accounts**를 클릭합니다.

서비스 계정 생성, 권한 할당, 토큰 추가에 대한 자세한 내용은 [서비스 계정](https://grafana.com/docs/grafana-cloud/account-management/authentication-and-permissions/service-accounts/)을 참고하세요.

Grafana 인스턴스에 대한 모든 요청의 `Authorization` 헤더에 서비스 계정 토큰을 포함합니다.

```http
GET http://your.grafana.com/api/dashboards/db/mydash HTTP/1.1
Accept: application/json
Authorization: Bearer <SERVICE_ACCOUNT_TOKEN>
```

HTTP API에 대한 요청은 `Authorization` 헤더를 사용하여 인증합니다.

```bash
Authorization: Bearer <SERVICE ACCOUNT TOKEN>
```

## X-Grafana-Org-Id 헤더

**X-Grafana-Org-Id**는 작업을 적용할 조직을 지정하는 선택적 프로퍼티입니다. 설정하지 않으면 생성된 키는 현재 컨텍스트의 조직에 속합니다. 관리자 관련 요청을 제외한 모든 요청에 이 헤더를 사용하세요.

**요청 예제**:

```http
GET /api/org/ HTTP/1.1
Accept: application/json
Content-Type: application/json
X-Grafana-Org-Id: 2
Authorization: Bearer <SERVICE_ACCOUNT_TOKEN>
```
