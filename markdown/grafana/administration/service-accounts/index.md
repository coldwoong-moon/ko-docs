<!-- 원문: https://grafana.com/docs/grafana/latest/administration/service-accounts/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# 서비스 계정

서비스 계정을 사용하면 Grafana API를 사용한 대시보드 프로비저닝, 설정, 보고서 생성 같은 자동화된 워크로드를 Grafana에서 실행할 수 있습니다.

다음 사항에 유의하세요.

- 서비스 계정은 Grafana [사용자](../user-management/index.md)와 다릅니다.
- 서비스 계정은 Grafana와 상호 작용하는 애플리케이션을 인증하는 기본 방법으로 [API 키](migrate-api-keys.md)를 대체합니다.
- 서비스 계정을 사용하여 Grafana HTTP API(대시보드, 사용자, 데이터 소스, 경보)에 접근하세요.
- Grafana Cloud 사용자이고 원격 측정 데이터(메트릭, 로그, 트레이스)를 전송하거나 쿼리해야 하는 경우 대신 [클라우드 접근 정책](https://grafana.com/docs/grafana-cloud/security-and-account-management/authentication-and-permissions/access-policies/)을 사용하세요.
- [Grafana Enterprise](../../introduction/grafana-enterprise.md)에서는 서비스 계정을 [역할 기반 접근 제어](../roles-and-permissions/access-control/index.md)와 결합하여 Grafana와 상호 작용하는 애플리케이션에 매우 구체적인 권한을 부여할 수 있습니다.

## 서비스 계정을 사용하는 경우

다음과 같은 자동화되거나 트리거되는 작업을 수행하려면 서비스 계정과 토큰을 사용하세요.

- Terraform 같은 애플리케이션을 Grafana API로 인증합니다.
- 특정 대시보드의 보고서가 일간/주간/월간으로 전달되도록 예약합니다.
- Grafana에서 사용할 경보를 시스템에 정의합니다.
- 외부 SAML 인증 공급자를 설정합니다.
- 사용자로 로그인하지 않고 Grafana와 상호 작용합니다.

### 서비스 계정의 이점

API 키와 비교하여 서비스 계정에는 다음과 같은 추가 이점이 있습니다.

- 서비스 계정은 Grafana 사용자와 비슷하며, 활성화하거나 비활성화하고 특정 권한을 부여할 수 있고 삭제되거나 비활성화될 때까지 활성 상태로 유지됩니다. API 키는 만료 날짜까지만 유효합니다.
- 서비스 계정은 여러 토큰과 연결할 수 있습니다.
- API 키와 달리 서비스 계정 토큰은 특정 사용자와 연결되지 않으므로 Grafana 사용자가 삭제되어도 애플리케이션을 인증할 수 있습니다.
- [역할 기반 접근 제어](../roles-and-permissions/access-control/index.md)를 활용하여 서비스 계정에 세분화된 권한을 부여할 수 있습니다. 권한에 대한 자세한 내용은 [사용자와 권한 소개](../roles-and-permissions/index.md)를 참고하세요.

### 서비스 계정의 제한 사항

서비스 계정은 해당 계정을 만든 조직에서만 작동합니다. 여러 조직에 같은 작업이 필요하면 조직마다 서비스 계정을 만드세요.

서비스 계정은 전역 사용자 관리와 조직 관리 같은 인스턴스 전체 작업에 사용할 수 없습니다. 이러한 작업에는 [Grafana 서버 관리자 권한](../roles-and-permissions/index.md)이 있는 사용자가 필요합니다.

## 서비스 계정 토큰

서비스 계정 토큰은 Grafana HTTP API로 인증할 때 비밀번호를 대신하는 생성된 임의의 문자열입니다. 예를 들어 프로그래밍 방식으로 Grafana HTTP API에 접근할 때 API 키와 같은 방식으로 서비스 접근 토큰을 사용하세요. 서비스 계정 접근 토큰은 서비스 계정의 권한을 상속합니다.

서비스 계정을 만들 때 하나 이상의 접근 토큰을 연결할 수 있습니다. 다음과 같은 경우 같은 서비스 계정에 여러 토큰을 만드세요.

- 여러 애플리케이션이 같은 권한을 사용하지만 각 애플리케이션의 작업을 따로 감사하거나 관리하려는 경우
- 침해된 토큰을 순환하거나 교체해야 하는 경우

## Grafana에서 서비스 계정 만들기

서비스 계정을 사용하여 대시보드 프로비저닝, 설정, 보고서 생성 같은 자동화된 워크로드를 Grafana에서 실행하세요.

!!! note

    API를 통해 서비스 계정을 만들려면 [HTTP API에서 서비스 계정 만들기](../../developer-resources/api-reference/http-api/api-legacy/serviceaccount.md#create-service-account)를 참고하세요.

### 서비스 계정 사용자

서비스 계정을 만들려면 사용자에게 다음이 있어야 합니다.

- 관리자 권한 또는
- `fixed:roles:reader` 및 `fixed:serviceaccounts:creator` 역할

서비스 계정을 만든 사용자는 자신이 만든 서비스 계정과 해당 서비스 계정과 연결된 권한을 읽고 업데이트하고 삭제할 수 있습니다.

### 시작하기 전에

서비스 계정을 만들고 편집할 권한이 있는지 확인하세요. 기본적으로 서비스 계정을 만들고 편집하려면 조직 관리자 역할이 필요합니다. 사용자 권한에 대한 자세한 내용은 [사용자와 권한 소개](../roles-and-permissions/index.md)를 참고하세요.

### 서비스 계정 만들기

1. Grafana에 로그인하고 왼쪽 메뉴에서 **Administration**을 클릭합니다.
1. **Users and access > Service accounts > Add service account**를 클릭합니다.
1. **Display name**을 입력합니다. 표시 이름은 서비스 계정과 연결된 ID를 결정하므로 고유해야 합니다.
    - 서비스 계정의 이름을 지정할 때 일관된 명명 규칙을 사용하세요. 일관된 명명 규칙은 향후 서비스 계정을 확장하고 유지 관리하는 데 도움이 됩니다.
    - 표시 이름은 언제든지 변경할 수 있습니다.
1. **Create**를 클릭합니다.

## Grafana에서 서비스 계정에 토큰 추가하기

서비스 계정 토큰은 Grafana의 HTTP API로 인증할 때 비밀번호를 대신하는 생성된 임의의 문자열입니다. 서비스 계정에 대한 자세한 내용은 [Grafana의 서비스 계정 소개](#)를 참고하세요.

Grafana UI를 사용하거나 API를 통해 서비스 계정 토큰을 만들 수 있습니다. API를 통해 서비스 계정 토큰을 만드는 방법에 대한 자세한 내용은 [HTTP API를 사용하여 서비스 계정 토큰 만들기](../../developer-resources/api-reference/http-api/api-legacy/serviceaccount.md#create-service-account-tokens)를 참고하세요.

### 시작하기 전에

서비스 계정을 만들고 편집할 권한이 있는지 확인하세요. 기본적으로 서비스 계정을 만들고 편집하려면 조직 관리자 역할이 필요합니다. 사용자 권한에 대한 자세한 내용은 [사용자와 권한 소개](../roles-and-permissions/index.md)를 참고하세요.

### 서비스 계정 토큰 만료 날짜

기본적으로 서비스 계정 토큰에는 만료 날짜가 없습니다. 하지만 `token_expiration_day_limit`를 사용하여 토큰의 만료 날짜를 일 단위로 제한할 수 있습니다.

### 서비스 계정에 토큰 추가하기

1. Grafana에 로그인하고 왼쪽 메뉴에서 **Administration**을 클릭합니다.
1. **Users and access** > **Service accounts**를 클릭합니다.
1. 토큰을 추가할 서비스 계정을 클릭합니다.
1. **Add service account token**을 클릭합니다.
1. 토큰의 이름을 입력합니다.
1. 선택적으로 **Set expiration date**를 선택하고 토큰의 만료 날짜를 입력할 수 있습니다.
    - 만료 날짜는 키를 유효하게 유지할 기간을 지정합니다.
    - 만료 날짜를 정하기 어려우면 몇 시간 이하처럼 짧은 시간 뒤에 토큰이 만료되도록 설정하는 것이 좋습니다. 이렇게 하면 오랫동안 유효한 토큰과 관련된 위험이 제한됩니다.
1. **Generate token**을 클릭합니다.

## Grafana에서 서비스 계정에 역할 할당하기

Grafana 서비스 계정에 조직 역할(`Viewer`, `Editor`, `Admin`)을 할당하여 연결된 서비스 계정 토큰의 접근을 제어할 수 있습니다. 조직 역할을 할당하려면 Grafana UI 또는 API를 사용할 수 있습니다. API를 통해 서비스 계정에 역할을 할당하는 방법에 대한 자세한 내용은 [HTTP API를 사용하여 서비스 계정 업데이트하기](../../developer-resources/api-reference/http-api/api-legacy/serviceaccount.md#update-service-account)를 참고하세요.

[Grafana Enterprise](../../introduction/grafana-enterprise.md)에서는 [RBAC 역할을 할당](../roles-and-permissions/access-control/assign-rbac-roles/index.md)하여 Grafana와 상호 작용하는 애플리케이션에 매우 구체적인 권한을 부여할 수도 있습니다.

!!! note

    Grafana 10.2.0부터 조직 사용자 또는 서비스 계정에 `None` 기본 역할을 사용할 수 있습니다. 이 역할에는 기본적으로 권한이 없으며 RBAC로 권한을 부여할 수 있습니다.

### 시작하기 전에

서비스 계정 역할을 업데이트할 권한이 있는지 확인하세요. 기본적으로 서비스 계정 권한을 업데이트하려면 조직 관리자 역할이 필요합니다. 사용자 권한에 대한 자세한 내용은 [사용자와 권한 소개](../roles-and-permissions/index.md)를 참고하세요.

### 서비스 계정에 역할을 할당하는 방법

1. Grafana에 로그인하고 왼쪽 메뉴에서 **Administration**을 클릭합니다.
1. **Users and access**를 클릭합니다.
1. **Service accounts**를 클릭합니다.
1. 역할을 할당할 서비스 계정을 클릭합니다. 또는 목록 보기에서 서비스 계정을 찾습니다.
1. 역할 선택기를 사용하여 업데이트할 역할을 할당합니다.

## Grafana에서 서비스 계정에 대한 사용자 및 팀 권한 관리하기

누가 서비스 계정으로 무엇을 할 수 있는지 제어하려면 사용자와 팀에 직접 권한을 할당할 수 있습니다. Grafana UI를 사용하여 권한을 할당할 수 있습니다.

!!! note

    서비스 계정에 팀 관리 권한을 할당해도 해당 계정이 팀에 포함되지는 않습니다.

### 시작하기 전에

다음 권한이 있는지 확인하세요.

- 서비스 계정의 사용자 및 팀 권한을 업데이트할 권한. 기본적으로 서비스 계정의 사용자 및 팀 권한을 업데이트하려면 조직 관리자 역할이 필요합니다. 사용자 권한에 대한 자세한 내용은 [사용자와 권한 소개](../roles-and-permissions/index.md)를 참고하세요.
- 팀을 읽을 권한.

### 서비스 계정에 대한 사용자 및 팀 권한

특정 사용자나 팀에 다음 권한 중 하나를 할당할 수 있습니다.

1. **Edit**: 이 권한이 있는 사용자나 팀은 서비스 계정을 보고, 편집하고, 활성화하고, 비활성화할 수 있으며 서비스 계정 토큰을 추가하거나 삭제할 수 있습니다.
1. **Admin**: 이 권한이 있는 사용자나 팀은 **Edit** 권한의 모든 작업을 할 수 있으며 서비스 계정에 대한 사용자 및 팀 권한도 관리할 수 있습니다.

### 서비스 계정에 대한 팀 권한을 업데이트하는 방법

1. Grafana에 로그인하고 왼쪽 메뉴에서 **Administration**을 클릭합니다.
1. **Users and access**를 클릭합니다.
1. **Service accounts**를 클릭합니다.
1. 팀 권한을 업데이트할 서비스 계정을 클릭합니다.
1. 하단의 Permissions 섹션에서 **Add permission**을 클릭합니다.
1. 드롭다운에서 **Team**을 선택하고 원하는 팀을 선택합니다.
1. 드롭다운에서 **View**, **Edit** 또는 **Admin** 역할을 선택하고 **Save**를 클릭합니다.

### 서비스 계정에 대한 사용자 권한을 업데이트하는 방법

1. Grafana에 로그인하고 왼쪽 메뉴에서 **Administration**을 클릭합니다.
1. **Users and access**를 클릭합니다.
1. **Service accounts**를 클릭합니다.
1. 팀 권한을 업데이트할 서비스 계정을 클릭합니다.
1. 하단의 Permissions 섹션에서 **Add permission**을 클릭합니다.
1. 드롭다운에서 **User**를 선택하고 원하는 사용자를 선택합니다.
1. 드롭다운에서 **View**, **Edit** 또는 **Admin** 역할을 선택하고 **Save**를 클릭합니다.

## 서비스 계정 토큰의 권한 디버깅하기

토큰 권한 부여와 관련된 권한 문제를 진단하기 위해 서비스 계정 토큰에 어떤 RBAC 권한이 연결되어 있는지 확인하는 방법을 알아봅니다.

### 시작하기 전에

아직 서비스 계정에 토큰을 추가하지 않았다면 계속하기 전에 추가하세요. 방법은 [서비스 계정에 토큰 추가하기](#add-a-token-to-a-service-account-in-grafana)를 참고하세요.

### 서비스 계정 토큰의 권한 나열하기

토큰의 권한을 나열하려면 `/api/access-control/user/permissions` 엔드포인트를 사용합니다.

권한을 확인하려는 토큰으로 다음 명령을 실행합니다.

```bash
curl -H "Authorization: Bearer glsa_EXAMPLE_TOKEN" -X GET '<grafana_url>/api/access-control/user/permissions' | jq
```

출력에는 토큰의 권한이 나열됩니다.

!!! note

    다음 명령 출력은 관련 내용만 표시하도록 줄였습니다.

```json
{
  "dashboards:read": ["dashboards:uid:70KrY6IVz"],
  "dashboards:write": ["dashboards:uid:70KrY6IVz"],
  "datasources.id:read": ["datasources:*"],
  "datasources:read": ["datasources:*"],
  "datasources:explore": [""],
  "datasources:query": ["datasources:uid:grafana"],
  "datasources:read": ["datasources:uid:grafana"],
  "orgs:read": [""]
}
```

### 토큰으로 볼 수 있는 대시보드 확인하기

토큰으로 볼 수 있는 대시보드를 나열하려면 `/api/access-control/user/permissions` 엔드포인트의 응답을 `dashboards:read` 권한 키로 필터링합니다.

```bash
curl -H "Authorization: Bearer glsa_EXAMPLE_TOKEN" -X GET '<grafana_url>/api/access-control/user/permissions' | jq '."dashboards:read"'
```

출력에는 토큰으로 볼 수 있는 대시보드와 토큰으로 대시보드를 볼 수 있는 폴더가
고유 식별자(`uid`)로 나열됩니다.

```json
[
  "dashboards:uid:70KrY6IVz",
  "dashboards:uid:d61be733D",
  "folders:uid:dBS87Axw2",
],
```
