<!-- 원문: https://grafana.com/docs/grafana/latest/alerting/set-up/configure-rbac/access-roles/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# 역할을 사용하여 접근 관리하기

Grafana Enterprise와 Grafana Cloud에는 기본 역할, 고정 역할, 사용자 지정 역할이 있습니다.

## 기본 역할

기본 역할은 `Admin`, `Editor`, `Viewer`, `None`의 네 가지입니다. 각 기본 역할에는 여러 고정 역할이 포함됩니다.

기본 역할과 Grafana 경보에 제공하는 접근 권한의 세부 정보는 아래와 같습니다.

| 역할 | 접근 권한 |
| ------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Admin | 경보 규칙, 알림 리소스(알림 API, 수신 지점, 템플릿, 시간 간격, 알림 정책, 사일런스), 경보 보강, 프로비저닝에 대한 쓰기 접근 권한입니다. |
| Editor | 경보 규칙, 알림 리소스(알림 API, 수신 지점, 템플릿, 시간 간격, 알림 정책, 사일런스), 경보 보강, 프로비저닝에 대한 쓰기 접근 권한입니다. |
| Viewer | 경보 규칙, 알림 리소스(알림 API, 수신 지점, 템플릿, 시간 간격, 알림 정책, 사일런스), 경보 보강에 대한 읽기 접근 권한입니다. |
| None | 고정 역할이나 사용자 지정 역할을 할당하여 권한을 더 정밀하게 구성할 수 있는 빈 상태입니다. 예를 들어 사용자에게 경보 규칙은 볼 수 있지만 알림 설정은 볼 수 없는 권한을 주려면 No basic role을 추가한 다음 고정 역할 Rules reader를 추가합니다. |

## 고정 역할

고정 역할은 여러 권한의 그룹입니다.

고정 역할은 기본 역할만 사용할 때보다 경보 리소스를 만들고, 보고, 업데이트하는 더 세분화된 접근 권한을 사용자에게 제공합니다.

고정 역할과 Grafana 경보에 제공하는 접근 권한의 세부 정보는 아래와 같습니다.

| UI의 표시 이름 / 고정 역할 | 권한 | 설명 |
| ---------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Silences Writer: `fixed:alerting.instances:writer` | `fixed:alerting.instances:reader`의 모든 권한과<br> 조직 범위의 `alert.instances:create`<br>`alert.instances:write` <br> 범위 `datasources:*`의 `alert.instances.external:write` | Grafana와 외부 프로바이더의 사일런스를 추가하고 업데이트합니다. |
| Instances and Silences Reader: `fixed:alerting.instances:reader` | 조직 범위의 `alert.instances:read` <br> 범위 `datasources:*`의 `alert.instances.external:read` | Grafana와 외부 프로바이더의 경보 인스턴스와 사일런스를 읽습니다. |
| Notifications Writer: `fixed:alerting.notifications:writer` | `fixed:alerting.notifications:reader`,<br> `fixed:alerting.receivers:writer`,<br> `fixed:alerting.templates:writer`,<br> `fixed:alerting.time-intervals:writer`,<br> `fixed:alerting.routes:writer`,<br> `fixed:alerting.inhibition-rules:writer`,<br> `fixed:alerting.notifications.external:writer`의 모든 권한 | Grafana와 외부 프로바이더의 알림 정책과 수신 지점을 추가하고, 업데이트하고, 삭제합니다. |
| Notifications Reader: `fixed:alerting.notifications:reader` | `fixed:alerting.receivers:reader`,<br> `fixed:alerting.templates:reader`,<br> `fixed:alerting.time-intervals:reader`,<br> `fixed:alerting.routes:reader`,<br> `fixed:alerting.inhibition-rules:reader`,<br> `fixed:alerting.notifications.external:reader`의 모든 권한 | Grafana와 외부 프로바이더의 알림 정책과 수신 지점을 읽습니다. |
| Rules Writer: `fixed:alerting.rules:writer` | `fixed:alerting.rules:reader`의 모든 권한과 <br> `alert.rule:create` <br> `alert.rule:write` <br> `alert.rule:delete` <br> `alert.silences:create` <br> 범위 `folders:*`의 `alert.silences:write` <br> 범위 `datasources:*`의 `alert.rules.external:write` | 모든 경보 규칙을 만들고, 업데이트하고, 삭제하며 규칙별 사일런스를 관리합니다. |
| Rules Reader: `fixed:alerting.rules:reader` | 범위 `folders:*`의 `alert.rule:read`, `alert.silences:read` <br> 범위 `datasources:*`의 `alert.rules.external:read` <br> `alert.notifications.time-intervals:read` <br> `alert.notifications.receivers:list` | Grafana와 외부 프로바이더의 모든 경보 규칙과 규칙별 사일런스를 읽습니다. |
| Full access: `fixed:alerting:writer` | `fixed:alerting.rules:writer` <br>`fixed:alerting.instances:writer`<br>`fixed:alerting.notifications:writer`의 모든 권한 | Grafana와 외부 프로바이더의 경보 규칙, 사일런스, 수신 지점, 알림 정책을 추가하고, 업데이트하고, 삭제합니다. |
| Full read-only access: `fixed:alerting:reader` | `fixed:alerting.rules:reader` <br>`fixed:alerting.instances:reader`<br>`fixed:alerting.notifications:reader`의 모든 권한 | Grafana와 외부 프로바이더의 경보 규칙, 경보 인스턴스, 사일런스, 수신 지점, 알림 정책을 읽습니다. |
| Read via Provisioning API + Export Secrets: `fixed:alerting.provisioning.secrets:reader` | `alert.provisioning:read`와 `alert.provisioning.secrets:read` | 프로비저닝 API를 사용하여 경보 규칙, 경보 인스턴스, 사일런스, 수신 지점, 알림 정책을 읽고 복호화된 시크릿과 함께 내보내기를 사용합니다. |
| Access to alert rules provisioning API: `fixed:alerting.provisioning:writer` | `alert.provisioning:read`와 `alert.provisioning:write` | 프로비저닝 API를 사용하여 조직의 모든 경보 규칙, 알림 정책, 수신 지점, 템플릿을 관리합니다. |
| Set provisioning status: `fixed:alerting.provisioning.provenance:writer` | `alert.provisioning.provenance:write` | 경보 리소스의 프로비저닝 규칙을 설정합니다. 다른 일반 역할(Notifications Writer 및/또는 Rules Writer)과 함께 사용해야 합니다. |
| Contact Point Reader: `fixed:alerting.receivers:reader` | 범위 `receivers:*`의 `alert.notifications.receivers:read` | 모든 수신 지점을 읽습니다. |
| Contact Point Creator: `fixed:alerting.receivers:creator` | `alert.notifications.receivers:create` <br> 범위 `receivers:uid:-`의 `alert.notifications.receivers.test:create` | 새 수신 지점을 만듭니다. 사용자에게는 만든 수신 지점에 대한 전체 접근 권한이 자동으로 부여됩니다. |
| Contact Point Writer: `fixed:alerting.receivers:writer` | `fixed:alerting.receivers:creator`의 모든 권한 <br> 범위 `receivers:*`의 `alert.notifications.receivers:read`, `alert.notifications.receivers:write`, `alert.notifications.receivers:delete`, `alert.notifications.receivers.test:create` | 새 수신 지점을 만들고 모든 기존 수신 지점을 관리합니다. |
| Templates Reader: `fixed:alerting.templates:reader` | `alert.notifications.templates:read` | 모든 알림 템플릿을 읽습니다. |
| Templates Writer: `fixed:alerting.templates:writer` | `alert.notifications.templates:read`, `alert.notifications.templates:write`, `alert.notifications.templates:delete`, `alert.notifications.templates.test:write` | 새 알림 템플릿을 만들고 기존 알림 템플릿을 관리합니다. 사용자 지정 페이로드로 템플릿을 테스트합니다. |
| Time Intervals Reader: `fixed:alerting.time-intervals:reader` | `alert.notifications.time-intervals:read` | 모든 시간 간격을 읽습니다. |
| Time Intervals Writer: `fixed:alerting.time-intervals:writer` | `alert.notifications.time-intervals:read`, `alert.notifications.time-intervals:write`, `alert.notifications.time-intervals:delete` | 새 시간 간격을 만들고 기존 시간 간격을 관리합니다. |
| Notification Policies Reader: `fixed:alerting.routes:reader` | 범위 `notifications.alerting.grafana.app/routingtrees:*`의 `notifications.alerting.grafana.app/routingtrees:get` | 모든 알림 정책을 읽습니다. |
| Notification Policies Writer: `fixed:alerting.routes:writer` | `fixed:alerting.routes:reader`의 모든 권한과<br>`notifications.alerting.grafana.app/routingtrees:create`, 그리고<br>범위 `notifications.alerting.grafana.app/routingtrees:*`의 `notifications.alerting.grafana.app/routingtrees:update`, `notifications.alerting.grafana.app/routingtrees:delete` | 새 알림 정책을 만들고 기존 알림 정책을 관리합니다. |
| Inhibition Rules Reader: `fixed:alerting.inhibition-rules:reader` | 범위 `inhibition-rules:*`의 `alert.notifications.inhibition-rules:read` | 모든 억제 규칙을 읽습니다. |
| Inhibition Rules Writer: `fixed:alerting.inhibition-rules:writer` | `fixed:alerting.inhibition-rules:reader`의 모든 권한과<br>범위 `inhibition-rules:*`의 `alert.notifications.inhibition-rules:write`, `alert.notifications.inhibition-rules:delete` | 모든 억제 규칙을 만들고, 업데이트하고, 삭제합니다. |
| Full admin access: `fixed:alerting:admin` | `fixed:alerting:writer`의 모든 권한과<br>범위 `receivers:*`의 `alert.notifications.receivers.permissions:read`, `alert.notifications.receivers.permissions:write`, `alert.notifications.receivers:readSecrets`, `alert.notifications.receivers:updateProtected` | 권한, 보호된 필드, 시크릿을 포함하여 Grafana와 모든 외부 프로바이더에 대한 전체 쓰기 접근 권한입니다. |
| Enrichments Reader: `fixed:alerting.enrichments:reader` | `alert.enrichments:read` | 규칙별 [경보 보강](https://grafana.com/docs/grafana-cloud/alerting-and-irm/alerting/configure-notifications/alert-enrichment/) 설정을 읽습니다. 경보 보강은 Grafana Cloud 기능이며, 전역 보강 설정에는 Admin 기본 역할이 필요합니다. |
| Enrichments Writer: `fixed:alerting.enrichments:writer` | `alert.enrichments:read`<br>`alert.enrichments:write` | 규칙별 [경보 보강](https://grafana.com/docs/grafana-cloud/alerting-and-irm/alerting/configure-notifications/alert-enrichment/) 설정을 만들고 관리합니다. 경보 보강은 Grafana Cloud 기능이며, 전역 보강 설정에는 Admin 기본 역할이 필요합니다. |
| External Notifications Reader: `fixed:alerting.notifications.external:reader` | 범위 `datasources:*`의 `alert.notifications.external:read` | 외부 프로바이더의 알림 정책과 수신 지점을 읽습니다. |
| External Notifications Writer: `fixed:alerting.notifications.external:writer` | `fixed:alerting.notifications.external:reader`의 모든 권한과<br>범위 `datasources:*`의 `alert.notifications.external:write` | 외부 프로바이더의 수신 지점과 알림 정책을 추가하고, 업데이트하고, 삭제합니다. |

## 사용자 지정 역할 만들기

자체 사용자 지정 역할을 만들어 권한을 관리합니다. 사용자 지정 역할에는 권한, 작업, 범위의 고유한 조합이 포함됩니다. 기본 역할과 고정 역할이 권한 요구 사항을 충족하지 않을 때 사용자 지정 역할을 만드세요.

사용자 지정 역할을 만드는 방법에 대한 자세한 정보는 [사용자 지정 역할 만들기](../../../../administration/roles-and-permissions/access-control/manage-rbac-roles/index.md#create-custom-roles)를 참고하세요.

!!! note

    `receivers:*` 이외의 범위로 `alerting.notifications.receiver` 작업을 포함하는 사용자 지정 역할을 만드는 것은 권장하지 않습니다. 범위에 사용되는 UID는 안정적이지 않으며 수신 지점의 이름이 변경될 때마다 바뀝니다.

### 예제

다음 예제는 Grafana 경보의 권한을 결합하는 방법을 보여 줍니다.

폴더 F의 경보 규칙에 대한 읽기 접근을 위한 사용자 지정 역할:

```
PUT access-control/roles
{
	"name": "custom:alert_rules_reader",
	"displayName": "Alert rule reader in folder F",
	"description": "Read access to rules in folder F that use DS1 and DS2",
	"permissions": [
    	{
        	"action": "alert.rules:read",
        	"scope": "folders:uid:UID_F"
    	},
    	{
        	"action": "folders:read",
        	"scope": "folders:uid:UID_F"
    	}
	]
}
```

단순화된 라우팅을 사용하는 경보 규칙에 대한 쓰기 접근을 위한 사용자 지정 역할:

```
PUT access-control/roles
{
	"name": "custom:alert_rules_updater",
	"displayName": "Alert rules editor in folder F",
	"description": "Edit access to rules in folder F that use DS1 and DS2",
	"permissions": [
    	{
        	"action": "alert.rules:read",
        	"scope": "folders:uid:UID_F"
    	},
    	{
        	"action": "alert.rules:read",
        	"scope": "folders:uid:UID_F"
    	},
    	{
        	"action": "alert.rules:write",
        	"scope": "folders:uid:UID_F"
    	},
    	{
        	"action": "alert.rules:create",
        	"scope": "folders:uid:UID_F"
    	},
    	{
        	"action": "alert.notifications.receivers:list",
    	},
{
        	"action": "alert.notifications.time-intervals:read",
    	},
	]
}
```

!!! note

    단순화된 알림 라우팅을 사용하지 않는 경우 마지막 두 권한을 삭제하세요.

## 역할 할당하기

역할을 할당하려면 다음 단계를 완료하세요.

1. Administration > Users and access > Users, Teams 또는 Service Accounts로 이동합니다.
1. 역할을 추가할 사용자, 팀 또는 서비스 계정을 검색합니다.
1. 할당할 역할을 선택합니다.
