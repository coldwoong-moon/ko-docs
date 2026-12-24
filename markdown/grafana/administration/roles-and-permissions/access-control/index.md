<!-- 원문: https://grafana.com/docs/grafana/latest/administration/roles-and-permissions/access-control/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# 역할 기반 접근 제어(RBAC) 개요

!!! note

    [Grafana Enterprise](../../../introduction/grafana-enterprise.md)와 [Grafana Cloud](https://grafana.com/docs/grafana-cloud)에서 사용할 수 있습니다.

역할 기반 접근 제어(RBAC)는 사용자가 대시보드, 보고서, 관리 설정 같은 Grafana 리소스를 보고 수정할 수 있도록 접근 권한을 부여, 변경, 취소하는 표준화된 방법을 제공합니다. RBAC는 Grafana OSS에 포함된 기본 역할의 권한을 확장하고 사용자 작업을 더 세밀하게 제어할 수 있게 합니다.

RBAC를 사용하여 다음을 할 수 있습니다.

- 기존 기본 역할 수정: 예를 들어 편집자가 보고서를 만들 수 있게 합니다.
- 사용자와 팀에 고정 역할 할당: 예를 들어 엔지니어링 팀에 데이터 소스를 만들 수 있는 능력을 부여합니다.
- 사용자 지정 역할 만들기: 예를 들어 사용자가 대시보드를 만들고 편집할 수 있지만 삭제할 수는 없는 역할을 만듭니다.

RBAC는 인증, 팀, 폴더 및 데이터 소스 권한 같은 다른 접근 제어와 함께 작동합니다. 이들을 어떻게 조합할지 계획하려면 [접근 관리 계획 안내서](../../../setup-grafana/configure-access/index.md)를 참고하세요.

## RBAC 역할과 권한

RBAC 역할은 여러 권한과 연결되며, 각 권한에는 작업과 범위가 있습니다.

- **작업(Action):** 작업은 사용자가 리소스에 대해 수행할 수 있는 일을 설명합니다.
- **범위(Scope):** 범위는 특정 사용자 프로필 읽기처럼 작업을 수행할 수 있는 위치를 설명합니다. 이 예에서는 권한이 해당 역할에 대해 범위 `users:<userId>`와 연결됩니다.

자세한 내용은 [RBAC 권한의 작업과 범위](custom-role-actions-scopes/index.md)를 참고하세요.

## 사용할 수 있는 RBAC 역할

Grafana에서 다음 RBAC 역할을 할당할 수 있습니다.

- **기본 역할(Basic role)**: [기본 역할](#basic-roles)은 Grafana OSS에서 사용할 수 있는 표준 역할입니다.
- **고정 역할(Fixed role)**: Grafana Enterprise 또는 Grafana Cloud를 사용하는 경우 사용자, 팀, 서비스 계정에 개별 [고정 역할](#fixed-roles)을 할당하여 기본 역할만으로는 불가능한 수준으로 사용자 권한을 더 잘 제어할 수 있습니다.
- **사용자 지정 역할(Custom role)**: Grafana Enterprise 또는 Grafana Cloud를 사용하는 경우 [사용자 지정 역할](#custom-roles)을 사용하여 권한 *작업*과 *범위*의 고유한 조합을 만듭니다.

또한 Grafana Cloud 앱 플러그인을 사용하는 경우 특정 플러그인 기능에 대한 접근을 제어하는 역할이 있으며, 이 역할은 사용자, 팀 또는 기본 역할에 할당할 수 있습니다. 자세한 내용은 [앱 플러그인용 RBAC](rbac-for-app-plugins/index.md)를 참고하세요.

### 기본 역할

기본 역할은 Grafana OSS에서 사용할 수 있는 표준 역할입니다. Grafana Enterprise 또는 Cloud를 사용하는 경우에도 기본 역할을 사용할 수 있습니다.

Grafana에는 다음 기본 역할이 있습니다.

- Grafana 관리자
- 조직 관리자
- Editor
- Viewer
- None

!!! caution

    모든 Grafana 사용자에게는 기본 역할이 할당되어 있어야 합니다. 권한이 없는 사용자에게는 `None` 역할을 사용하세요.

각 기본 역할은 여러 *권한*으로 구성됩니다. 예를 들어 뷰어 기본 역할에는 다음과 같은 권한이 포함됩니다.

- `Action: datasources.id:read, Scope: datasources:*`: 뷰어가 데이터 소스의 ID를 볼 수 있게 합니다.
- `Action: orgs:read`: 뷰어가 자신의 조직 세부 정보를 볼 수 있게 합니다.
- `Action: annotations:read, Scope: annotations:*`: 뷰어가 다른 사용자가 대시보드에 추가한 어노테이션을 볼 수 있게 합니다.

기본 역할 권한의 전체 목록은 [기본 역할과 연결된 권한](rbac-fixed-basic-role-definitions/index.md#permissions-associated-to-basic-roles)을 참고하세요.

#### 기본 역할 수정하기

RBAC를 사용하여 모든 기본 역할과 연결된 권한을 수정할 수 있으며, 이에 따라 뷰어, 편집자 또는 관리자가 할 수 있는 일이 변경됩니다. 기본 역할을 수정해도 [변경 사항이 다른 기본 역할로 전파되지 않습니다](#permission-propagation). 기본 역할은 삭제할 수 없습니다.

설정 파일이나 RBAC API를 사용하여 기본 역할을 수정할 수 있습니다. 방법은 [RBAC 역할 관리하기](manage-rbac-roles/index.md)를 참고하세요.

다음 사항에 유의하세요.

- 서비스 계정을 사용하여 RBAC API로 기본 역할을 수정할 수 없습니다. 기본 역할을 업데이트하려면 Grafana 관리자여야 하며 요청에 기본 인증을 사용해야 합니다.
- Cloud 고객인 경우 역할을 재설정하려면 Support에 문의하세요.

### 고정 역할

Grafana Enterprise 또는 Grafana Cloud를 사용하는 경우 사용자, 팀, 서비스 계정에 개별 고정 역할을 할당할 수 있습니다. 이렇게 하면 기본 역할만 사용할 때보다 사용자 권한을 더 세밀하게 제어할 수 있습니다. 이러한 역할은 변경하거나 삭제할 수 없으므로 "고정" 역할이라고 합니다. 직접 *사용자 지정* 역할을 만들 수도 있습니다. 자세한 내용은 아래의 [사용자 지정 역할 섹션](#custom-roles)을 참고하세요.

기본 역할이 권한 요구 사항을 충족하지 않을 때 고정 역할을 할당하세요. 예를 들어 기본 뷰어 역할의 사용자가 대시보드도 편집할 수 있게 하고 싶을 수 있습니다. 또는 편집자 역할의 모든 사람이 사용자를 추가하고 관리할 수도 있게 하고 싶을 수 있습니다. 고정 역할은 다음 Grafana 리소스를 만들고 보고 업데이트할 수 있는 더 세분화된 접근 권한을 사용자에게 제공합니다.

- [경보](../../../alerting/index.md)
- [어노테이션](../../../visualizations/dashboards/build-dashboards/annotate-visualizations/index.md)
- [API 키](../../service-accounts/migrate-api-keys.md)
- [대시보드와 폴더](../../../visualizations/dashboards/index.md)
- [데이터 소스](../../../datasources/index.md)
- [Explore](../../../visualizations/explore/index.md)
- [기능 토글](../../../setup-grafana/configure-grafana/feature-toggles/index.md)
- [폴더](../../../visualizations/dashboards/manage-dashboards/index.md#create-a-dashboard-folder)
- [LDAP](../../../setup-grafana/configure-access/configure-authentication/ldap/index.md)
- [라이브러리 패널](../../../visualizations/dashboards/build-dashboards/manage-library-panels/index.md)
- [라이선스](../../stats-and-license/index.md)
- [조직](../../organization-management/index.md)
- [프로비저닝](../../provisioning/index.md)
- [보고서](../../../visualizations/dashboards/create-reports/index.md)
- [역할](../index.md)
- [서비스 계정](../../service-accounts/index.md)
- [설정](../../../setup-grafana/configure-grafana/settings-updates-at-runtime/index.md)
- [팀](../../team-management/index.md)
- [사용자](../../user-management/index.md)

각 리소스에 부여할 수 있는 권한에 대해 자세히 알아보려면 [RBAC 역할 정의](rbac-fixed-basic-role-definitions/index.md)를 참고하세요.

### 사용자 지정 역할

Grafana Enterprise 또는 Grafana Cloud를 사용하는 경우 보안 요구 사항을 충족하는 방식으로 사용자 권한을 관리하기 위해 사용자 지정 역할을 만들 수 있습니다. 사용자 지정 역할에는 권한 *작업*(허용되는 일)과 *범위*(일을 수행할 위치)의 고유한 조합이 포함됩니다.

예를 들면 다음과 같습니다.

- `teams.roles:read` 작업은 사용자가 각 팀과 연결된 역할 목록을 볼 수 있게 합니다.
- `teams:id:1` 범위는 사용자의 작업을 ID가 `1`인 팀으로 제한합니다. `teams.roles:read` 작업과 함께 사용하면 이 권한은 사용자가 팀 `1` 이외의 팀의 역할을 볼 수 없게 합니다.

고정 역할이 권한 요구 사항을 충족하지 않는 경우에만 사용자 지정 역할을 만드는 것을 고려하세요. 자세히 알아보려면 [사용자 지정 역할 만들기](create-custom-roles/index.md)를 참고하세요.

## 권한 전파

특정 기본 역할을 수정해도 변경 사항이 다른 기본 역할로 전파되지 않습니다. 다시 말해 Viewer 기본 역할을 수정하여 추가 권한을 부여해도 Editor나 Admin은 추가로 부여된 권한으로 업데이트되지 않습니다.

## 새 권한

새 권한이 만들어지면 수정된 기본 역할에 자동으로 추가됩니다. 즉, 제거했다고 생각한 기능에 새 권한이 다시 추가될 수 있습니다.

사용자 지정 역할을 사용하는 경우 새 권한이 자동으로 추가되지 않습니다. 추가 권한이 필요한 새 기능이 출시되면 사용자 지정 역할에 수동으로 권한을 추가해야 합니다.

### 새 기능에 대한 자동 접근 중지하기

Grafana Cloud에서 기본 Editor 또는 Viewer 역할의 사용자가 새 플러그인이나 앱에 자동으로 접근하지 못하게 할 수 있습니다. 이렇게 해도 새로운 Grafana 핵심 기능이나 기존 앱 안의 새 권한이 나타나는 것을 막지는 못하지만 플러그인 접근은 제한됩니다. 핵심 RBAC 변경 사항의 경우 차이를 수동으로 관리하거나 자동화를 설정해야 합니다.

`basic_editor` 및 `basic_viewer` 역할에는 대개 다음이 포함됩니다.

```json
{
  "action": "plugins.app:access",
  "scope": "plugins:\*"
}
```

이 권한은 IRM, Machine Learning, Synthetics처럼 사용자에게 필요하지 않거나 라이선스가 없을 수 있는 플러그인을 포함하여 현재와 미래의 모든 플러그인에 대한 접근을 허용합니다.

이를 방지하려면 다음과 같이 할 수 있습니다.

- 와일드카드 접근을 제거합니다.
- 원하는 앱에 대해서만 명시적인 플러그인 권한을 추가합니다.

이렇게 하려면 다음 단계를 따르세요.

1. 역할의 현재 정의를 가져옵니다. 자세한 내용은 [역할 정의 보기](manage-rbac-roles/index.md#view-basic-role-definitions)를 참고하세요.

1. 역할 정의를 수정합니다. JSON 파일을 열어 이 권한을 제거하고 접근을 유지하려는 플러그인 ID만 추가합니다. 반드시 cloud-home-app을 포함해야 합니다. 그러지 않으면 홈페이지에서 404 오류가 발생합니다. 예를 들면 다음과 같습니다.

    ```
    {
    "action": "plugins.app:access",
    "scope": "plugins:id:grafana-kowalski-app"
    },
    {
    "action": "plugins.app:access",
    "scope": "plugins:id:cloud-home-app"
    }
    ```

1. 선택적으로, 앱에 고정 역할이나 세분화된 작업이 포함되어 있으면 필요한 역할 기반 권한을 지정합니다.

1. 역할 버전을 올립니다. JSON에서 version 필드를 찾아 1만큼 늘립니다.

1. API를 통해 수정된 역할을 업데이트합니다.

    ```
    curl -X PUT -H "Authorization: Bearer <admin SA token>" \
     -H "Content-Type: application/json" \
     https://<your-stack>.grafana.net/api/access-control/roles/basic_editor \
     -d @editor_custom_role.json
    ```

## RBAC 제한 사항

이름이 `General` 또는 `general`인 폴더를 만든 경우 RBAC로 해당 폴더의 권한을 관리할 수 없습니다.

이름이 `General` 또는 `general`인 폴더에 [폴더 권한](../../../visualizations/dashboards/manage-dashboards/index.md#folder-permissions)을 설정하면 RBAC가 활성화되었을 때 시스템이 해당 폴더를 무시합니다.

## RBAC API

RBAC API에 대한 내용은 [RBAC API 문서](../../../developer-resources/api-reference/http-api/api-legacy/access_control.md)를 참고하세요.
