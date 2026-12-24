<!-- 원문: https://grafana.com/docs/grafana/latest/administration/roles-and-permissions/access-control/rbac-fixed-basic-role-definitions/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# 기본 역할과 고정 역할의 권한

!!! note

    [Grafana Enterprise](../../../../introduction/grafana-enterprise.md)와 [Grafana Cloud](https://grafana.com/docs/grafana-cloud)에서 사용할 수 있습니다.

!!! caution

    **모든 Grafana 사용자에게는 기본 역할이 할당되어 있어야 합니다**. 각 역할 유형의 개요는 [Grafana의 기본 역할](../index.md#basic-roles)을 참고하세요.

다음 표에는 기본 역할 및 고정 역할과 연결된 권한이 나열되어 있습니다. 플러그인이나 앱이 추가한 기본 역할 할당은 포함되지 않습니다.

## 기본 역할과 연결된 권한

| 기본 역할 | UID | 연결된 고정 역할 | 설명 |
| --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------- |
| Grafana Admin | `basic_grafana_admin` |
| `fixed:authentication.config:writer`<br>`fixed:general.auth.config:writer`<br>`fixed:ldap:writer`<br>`fixed:licensing:writer`<br>`fixed:migrationassistant:migrator`<br>`fixed:org.users:writer`<br>`fixed:organization:maintainer`<br>`fixed:plugins:maintainer`<br>`fixed:provisioning:writer`<br>`fixed:roles:writer`<br>`fixed:settings:reader`<br>`fixed:settings:writer`<br>`fixed:stats:reader`<br>`fixed:support.bundles:writer`<br>`fixed:usagestats:reader`<br>`fixed:users:writer` | 기본 [Grafana 서버 관리자](../../index.md#grafana-server-administrators) 할당입니다. |
| Admin | `basic_admin` | Editor에 할당된 모든 역할 및 `fixed:reports:writer` <br>`fixed:datasources:writer`<br>`fixed:organization:writer`<br>`fixed:datasources.permissions:writer`<br>`fixed:teams:writer`<br>`fixed:dashboards:writer`<br>`fixed:dashboards.permissions:writer`<br>`fixed:dashboards.public:writer`<br>`fixed:folders:writer`<br>`fixed:folders.permissions:writer`<br>`fixed:alerting:writer`<br>`fixed:alerting.provisioning.secrets:reader`<br>`fixed:alerting.provisioning:writer`<br>`fixed:datasources.caching:writer`<br>`fixed:plugins:writer`<br>`fixed:library.panels:writer` | 기본 [Grafana 조직 관리자](../index.md#basic-roles) 할당입니다. |
| Editor | `basic_editor` | Viewer에 할당된 모든 역할 및 `fixed:datasources:explorer` <br>`fixed:dashboards:creator`<br>`fixed:folders:creator`<br>`fixed:annotations:writer`<br>`fixed:alerting:writer`<br>`fixed:library.panels:creator`<br>`fixed:library.panels:general.writer`<br>`fixed:alerting.provisioning.provenance:writer`<br>`fixed:queries:writer` | 기본 [Editor](../index.md#basic-roles) 할당입니다. |
| Viewer | `basic_viewer` | `fixed:datasources.id:reader`<br>`fixed:organization:reader`<br>`fixed:annotations:reader`<br>`fixed:alerting:reader`<br>`fixed:plugins.app:reader`<br>`fixed:dashboards.insights:reader`<br>`fixed:datasources.insights:reader`<br>`fixed:library.panels:general.reader`<br>`fixed:folders.general:reader`<br>`fixed:datasources.builtin:reader`<br>`fixed:queries:reader` | 기본 [Viewer](../index.md#basic-roles) 할당입니다. |
| None | n/a | | 기본 [None](../index.md#basic-roles) |

!!! note

    Grafana Cloud 스택에는 여기에 표시되지 않은 추가 플러그인 역할 할당이 포함됩니다. 전체 목록은 [Grafana Cloud 앱 플러그인 역할 정의](../plugin-role-definitions/index.md)를 참고하세요.

## 고정 역할과 연결된 권한

다음 표에는 기존의 내장 고정 역할 정의가 있습니다. Grafana에 설치된 플러그인이 다른 고정 역할을 추가할 수 있습니다.
여기에 제시된 UUID는 [Terraform 프로비저닝](../rbac-terraform-provisioning/index.md)의 식별자로 사용할 수 있습니다.

!!! caution

    인스턴스가 Grafana v10.2.0 이전에 만들어진 경우 이러한 UUID를 사용할 수 없습니다.

    역할 API를 사용하여 역할 UUID를 확인하는 방법을 알아보려면 [RBAC 역할 관리하기](../manage-rbac-roles/index.md)를 참고하세요.

| 고정 역할 | UUID | 권한 | 설명 |
| ----------------------------------------------- | ----------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `fixed:alerting:reader` | `fixed_O2oP1_uBFozI2i93klAkcvEWR30` | `fixed:alerting.rules:reader`의 모든 권한 <br>`fixed:alerting.instances:reader`<br>`fixed:alerting.notifications:reader` | 모든 Grafana, Mimir, Loki, Alertmanager 경보 규칙\*, 경보, 수신 지점, 알림 정책에 대한 읽기 전용 권한입니다.[\*](#alerting-roles) |
| `fixed:alerting:writer` | `fixed_-PAZgSJsDlRD8NUg-PFSeH_BkJY` | `fixed:alerting.rules:writer`의 모든 권한 <br>`fixed:alerting.instances:writer`<br>`fixed:alerting.notifications:writer` | Grafana, Mimir, Loki, Alertmanager 경보 규칙\*, 무음, 수신 지점, 템플릿, 음소거 시간, 알림 정책을 만들고 업데이트하고 삭제합니다.[\*](#alerting-roles) |
| `fixed:alerting.instances:reader` | `fixed_ut5fVS-Ulh_ejFoskFhJT_rYg0Y` | `alert.instances:read`(조직 범위) <br> `alert.instances.external:read`(범위 `datasources:*`) | Grafana 경보가 생성한 조직의 모든 경보와 무음, 그리고 Mimir와 Loki의 경보와 무음을 읽습니다.[\*](#alerting-roles) |
| `fixed:alerting.instances:writer` | `fixed_pKOBJE346uyqMLdgWbk1NsQfEl0` | `fixed:alerting.instances:reader`의 모든 권한 및<br>`alert.instances:create`<br>`alert.instances:write`(조직 범위) <br> `alert.instances.external:write`(범위 `datasources:*`) | Grafana, Mimir, Loki가 생성한 조직의 모든 무음을 만들고 업데이트하고 만료시킵니다.[\*](#alerting-roles) |
| `fixed:alerting.notifications:reader` | `fixed_hmBn0lX5h1RZXB9Vaot420EEdA0` | `fixed:alerting.receivers:reader`, `fixed:alerting.templates:reader`, `fixed:alerting.time-intervals:reader`, `fixed:alerting.routes:reader`, `fixed:alerting.inhibition-rules:reader`, `fixed:alerting.notifications.external:reader`의 모든 권한 | 모든 Grafana 및 Alertmanager 수신 지점, 템플릿, 알림 정책을 읽습니다.[\*](#alerting-roles) |
| `fixed:alerting.notifications:writer` | `fixed_XplK6HPNxf9AP5IGTdB5Iun4tJc` | `fixed:alerting.notifications:reader`의 모든 권한 및<br>`fixed:alerting.receivers:writer`, `fixed:alerting.templates:writer`, `fixed:alerting.time-intervals:writer`, `fixed:alerting.routes:writer`, `fixed:alerting.inhibition-rules:writer`, `fixed:alerting.notifications.external:writer` | Grafana와 외부 Alertmanager의 수신 지점, 템플릿, 음소거 시간, 알림 정책을 만들고 업데이트하고 삭제합니다.[\*](#alerting-roles) |
| `fixed:alerting.provisioning:writer` | `fixed_y7pFjdEkxpx5ETdcxPvp0AgRuUo` | `alert.provisioning:read`, `alert.provisioning:write` | 프로비저닝 API를 통해 Grafana 경보 규칙, 알림 정책, 수신 지점, 템플릿 등을 만들고 업데이트하고 삭제합니다.[\*](#alerting-roles) |
| `fixed:alerting.provisioning.secrets:reader` | `fixed_9fmzXXZZG-Od0Amy2ofEG8Uk--c` | `alert.provisioning:read`, `alert.provisioning.secrets:read` | 프로비저닝 API에 대한 읽기 전용 권한이며, 복호화된 비밀 값과 함께 리소스를 내보낼 수 있게 합니다.[\*](#alerting-roles) |
| `fixed:alerting.provisioning.provenance:writer` | `fixed_eAxlzfkTuobvKEgXHveFMBZrOj8` | `alert.provisioning.provenance:write` | 경보 규칙, 알림 정책, 수신 지점 등에 출처(provenance) 상태를 설정합니다. 일반 쓰기 역할과 함께 사용해야 합니다.[\*](#alerting-roles) |
| `fixed:alerting.rules:reader` | `fixed_fRGKL_vAqUsmUWq5EYKnOha9DcA` | `alert.rule:read`, `alert.silences:read`(범위 `folders:*`) <br> `alert.rules.external:read`(범위 `datasources:*`) <br> `alert.notifications.time-intervals:read` <br> `alert.notifications.receivers:list` | 모든\* Grafana, Mimir, Loki 경보 규칙[\*](#alerting-roles)을 읽고 규칙별 무음을 읽습니다. |
| `fixed:alerting.rules:writer` | `fixed_YJJGwAalUwDZPrXSyFH8GfYBXAc` | `fixed:alerting.rules:reader`의 모든 권한 및<br>`alert.rule:create` <br> `alert.rule:write` <br> `alert.rule:delete` <br> `alert.silences:create` <br> `alert.silences:write`(범위 `folders:*`) <br> `alert.rules.external:write`(범위 `datasources:*`) | 모든\* Grafana, Mimir, Loki 경보 규칙[\*](#alerting-roles)을 만들고 업데이트하고 삭제하며 규칙별 무음을 관리합니다. |
| `fixed:alerting.receivers:reader` | `fixed_e7HL8sF-9P8aZwmKqhN45Ob0WOI` | `alert.notifications.receivers:read`(범위 `receivers:*`) | Grafana의 모든 수신 지점을 읽습니다.[\*](#alerting-roles) |
| `fixed:alerting.receivers:creator` | `fixed_h-ZX5WBw4bfcmzFStUF3_IWfngk` | `alert.notifications.receivers:create`<br>`alert.notifications.receivers.test:create`(범위 `receivers:uid:-`) | Grafana에 새 수신 지점을 만듭니다. 만든 사용자에게는 해당 수신 지점에 대한 전체 접근 권한이 자동으로 부여됩니다.[\*](#alerting-roles) |
| `fixed:alerting.receivers:writer` | `fixed_XWX0KuQZNhgVXmzmQPFpdX5cArU` | `fixed:alerting.receivers:creator`의 모든 권한 및<br>`alert.notifications.receivers:read`, `alert.notifications.receivers:write`, `alert.notifications.receivers:delete`, `alert.notifications.receivers.test:create`(범위 `receivers:*`) | Grafana의 모든 수신 지점을 만들고 업데이트하고 삭제합니다.[\*](#alerting-roles) |
| `fixed:alerting.templates:reader` | `fixed_irwxMD5Lx5dbHqU7ahIgGc2ssfg` | `alert.notifications.templates:read` | Grafana 경보의 모든 템플릿을 읽습니다.[\*](#alerting-roles) |
| `fixed:alerting.templates:writer` | `fixed_Ntb782dlLhaBJMLBo2ohdcB3mas` | `alert.notifications.templates:read`, `alert.notifications.templates:write`, `alert.notifications.templates:delete`, `alert.notifications.templates.test:write` | Grafana 경보의 모든 템플릿을 만들고 업데이트하고 삭제합니다. 사용자 지정 페이로드로 템플릿을 테스트합니다.[\*](#alerting-roles) |
| `fixed:alerting.time-intervals:reader` | `fixed_ENpv0QyUkQYV8WG_c8RHefVMwCE` | `alert.notifications.time-intervals:read` | Grafana 경보의 모든 시간 간격을 읽습니다.[\*](#alerting-roles) |
| `fixed:alerting.time-intervals:writer` | `fixed_J-L93TBpJby55gkKdGdT9F17a0o` | `alert.notifications.time-intervals:read`, `alert.notifications.time-intervals:write`, `alert.notifications.time-intervals:delete` | Grafana 경보의 모든 시간 간격을 만들고 업데이트하고 삭제합니다.[\*](#alerting-roles) |
| `fixed:alerting.routes:reader` | `fixed_ByG4cCa4s9Jc_VpRwq80y_jypcQ` | `notifications.alerting.grafana.app/routingtrees:get`(범위 `notifications.alerting.grafana.app/routingtrees:*`) | Grafana 경보의 모든 알림 정책을 읽습니다.[\*](#alerting-roles) |
| `fixed:alerting.routes:writer` | `fixed_uSfE2ZCFozB2VvCU9B7R-adgkg4` | `fixed:alerting.routes:reader`의 모든 권한 및<br>`notifications.alerting.grafana.app/routingtrees:create`,<br>`notifications.alerting.grafana.app/routingtrees:update`, `notifications.alerting.grafana.app/routingtrees:delete`(범위 `notifications.alerting.grafana.app/routingtrees:*`) | Grafana 경보의 알림 정책을 만들고 업데이트하고 삭제합니다.[\*](#alerting-roles) |
| `fixed:alerting.managed-routes:creator` | `fixed_bw49IoZC6KEicSfgNxNEuukxXa4` | `notifications.alerting.grafana.app/routingtrees:create` | Grafana 경보에 알림 정책을 만듭니다.[\*](#alerting-roles) |
| `fixed:alerting.notifications.config:reader` | `fixed_81ewa_t30G_KtKCYXLOlhYoixbg` | `notifications.alerting.grafana.app/configs:get`(범위 `configs:*`) | 외부 Alertmanager 동기화 상태를 포함한 경보 알림 설정을 읽습니다.[\*](#alerting-roles) |
| `fixed:alerting.notifications.config:writer` | `fixed_JUJgqtKuWByW6o3ggE73E7yioas` | `fixed:alerting.notifications.config:reader`의 모든 권한 및<br>`notifications.alerting.grafana.app/configs:update`(범위 `configs:*`) | 외부 Alertmanager 동기화 대상을 포함한 경보 알림 설정을 업데이트합니다.[\*](#alerting-roles) |
| `fixed:alerting.alertmanager-imports:writer` | `fixed_tKsnflM69PHBFvDKdlsuXVvdwG0` | `notifications.alerting.grafana.app/alertmanagerimports:create`, `notifications.alerting.grafana.app/alertmanagerimports:get`, `notifications.alerting.grafana.app/alertmanagerimports:update`, `notifications.alerting.grafana.app/alertmanagerimports:delete`(범위 `notifications.alerting.grafana.app/alertmanagerimports:*`) | 변환 API를 통해 가져온 Prometheus/Mimir 호환 Alertmanager 설정을 읽고 쓰고 삭제합니다.[\*](#alerting-roles) |
| `fixed:alerting.notifications.external:reader` | `fixed_rWNhdHUNdZkN8S6e5LAmKKtWt2w` | `alert.notifications.external:read`(범위 `datasources:*`) | 외부 공급자의 알림 정책과 수신 지점을 읽습니다.[\*](#alerting-roles) |
| `fixed:alerting.notifications.external:writer` | `fixed_TSFB5oWYpd8nZgEUeQ0h4FyGmH0` | `fixed:alerting.notifications.external:reader`의 모든 권한 및<br>`alert.notifications.external:write`(범위 `datasources:*`) | 외부 공급자의 수신 지점과 알림 정책을 추가하고 업데이트하고 삭제합니다.[\*](#alerting-roles) |
| `fixed:alerting.inhibition-rules:reader` | `fixed_pC-Ofc7pvmj7Yyfc7oliu67RxEQ` | `alert.notifications.inhibition-rules:read`(범위 `inhibition-rules:*`) | Grafana 경보의 모든 억제 규칙을 읽습니다.[\*](#alerting-roles) |
| `fixed:alerting.inhibition-rules:writer` | `fixed_0uRAEVdAXFyxEuqoVhspH6DjvKc` | `fixed:alerting.inhibition-rules:reader`의 모든 권한 및<br>`alert.notifications.inhibition-rules:write`, `alert.notifications.inhibition-rules:delete`(범위 `inhibition-rules:*`) | Grafana 경보의 모든 억제 규칙을 만들고 업데이트하고 삭제합니다.[\*](#alerting-roles) |
| `fixed:alerting:admin` | `fixed_ceFufpsSIv8LgBB81M9_NSHydxg` | `fixed:alerting:writer`의 모든 권한 및<br>`alert.notifications.receivers.permissions:read`, `alert.notifications.receivers.permissions:write`, `alert.notifications.receivers:readSecrets`, `alert.notifications.receivers:updateProtected`(범위 `receivers:*`) | 권한, 보호된 필드, 비밀 값을 포함하여 Grafana와 모든 외부 공급자에 대한 전체 쓰기 접근입니다.[\*](#alerting-roles) |
| `fixed:annotations:reader` | `fixed_hpZnoizrfAJsrceNcNQqWYV-xNU` | `annotations:read`(범위 `annotations:*`) | 모든 어노테이션과 어노테이션 태그를 읽습니다. |
| `fixed:annotations:writer` | `fixed_ZVW-Aa9Tzle6J4s2aUFcq1StKWE` | `fixed:annotations:reader`의 모든 권한 <br>`annotations:write` <br>`annotations.create`<br> `annotations:delete`(범위 `annotations:*`) | 모든 어노테이션과 어노테이션 태그를 읽고 만들고 업데이트하고 삭제합니다. |
| `fixed:authentication.config:writer` | `fixed_0rYhZ2Qnzs8AdB1nX7gexk3fHDw` | `settings:read`(범위 `settings:auth.saml:*`) <br> `settings:write`(범위 `settings:auth.saml:*`) | 인증 및 SAML 설정을 읽고 업데이트합니다. |
| `fixed:general.auth.config:writer` | `fixed_QFxIT_FGtBqbIVJIwx1bLgI5z6c` | `settings:read`(범위 `settings:auth:oauth_allow_insecure_email_lookup`) <br> `settings:write`(범위 `settings:auth:oauth_allow_insecure_email_lookup`) | Grafana 인스턴스의 일반 인증 설정을 읽고 업데이트합니다. |
| `fixed:dashboards:creator` | `fixed_ZorKUcEPCM01A1fPakEzGBUyU64` | `dashboards:create`<br>`folders:read` | 대시보드를 만듭니다. |
| `fixed:dashboards:reader` | `fixed_Sgr67JTOhjQGFlzYRahOe45TdWM` | `dashboards:read` | 모든 대시보드를 읽습니다. |
| `fixed:dashboards:writer` | `fixed_OK2YOQGIoI1G031hVzJB6rAJQAs` | `fixed:dashboards:reader`의 모든 권한 및<br>`dashboards:write`<br>`dashboards:delete`<br>`dashboards:create`<br>`dashboards.permissions:read`<br>`dashboards.permissions:write` | 모든 대시보드를 읽고 만들고 업데이트하고 삭제합니다. |
| `fixed:dashboards.insights:reader` | `fixed_JlBJ2_gizP8zhgaeGE2rjyZe2Rs` | `dashboards.insights:read` | 대시보드 인사이트 데이터를 읽고 접속 표시기를 봅니다. |
| `fixed:dashboards.permissions:reader` | `fixed_f17oxuXW_58LL8mYJsm4T_mCeIw` | `dashboards.permissions:read` | 모든 대시보드 권한을 읽습니다. |
| `fixed:dashboards.permissions:writer` | `fixed_CcznxhWX_Yqn8uWMXMQ-b5iFW9k` | `fixed:dashboards.permissions:reader`의 모든 권한 및<br>`dashboards.permissions:write` | 모든 대시보드 권한을 읽고 업데이트합니다. |
| `fixed:dashboards.public:writer` | `fixed_f_GHHRBciaqESXfGz2oCcooqHxs` | `dashboards.public:write` | 공유 대시보드를 만들고 업데이트하고 삭제하거나 일시 중지합니다. |
| `fixed:datasources:creator` | `fixed_XX8jHREgUt-wo1A-rPXIiFlX6Zw` | `datasources:create` | 데이터 소스를 만듭니다. |
| `fixed:datasources:explorer` | `fixed_qDzW9mzx9yM91T5Bi8dHUM2muTw` | `datasources:explore` | Explore 기능을 활성화합니다. 데이터 소스 권한은 여전히 적용되므로 쿼리 권한이 있는 데이터 소스만 쿼리할 수 있습니다. |
| `fixed:datasources:reader` | `fixed_C2x8IxkiBc1KZVjyYH775T9jNMQ` | `datasources:read`<br>`datasources:query` | 데이터 소스를 읽고 쿼리합니다. |
| `fixed:datasources:writer` | `fixed_q8HXq8kjjA5IlHHgBJlKlUyaNik` | `fixed:datasources:reader`의 모든 권한 및<br>`datasources:create`<br>`datasources:write`<br>`datasources:delete` | 데이터 소스를 읽고 쿼리하고 만들고 삭제하거나 업데이트합니다. |
| `fixed:datasources.builtin:reader` | `fixed_q8HXq8kjjA5IlHHgBJlKlUyaNik` | `datasources:read`, `datasources:query`(범위 `datasources:uid:grafana`) | Viewer에게 Grafana의 내장 예제 데이터 소스에 대한 접근 권한을 부여하는 데 사용되는 내부 역할입니다. |
| `fixed:datasources.caching:reader` | `fixed_D2ddpGxJYlw0mbsTS1ek9fj0kj4` | `datasources.caching:read` | 데이터 소스 쿼리 캐싱 설정을 읽습니다. |
| `fixed:datasources.caching:writer` | `fixed_JtFjHr7jd7hSqUYcktKvRvIOGRE` | `datasources.caching:read`<br>`datasources.caching:write` | 쿼리 캐싱 설정을 활성화하고 비활성화하거나 업데이트합니다. |
| `fixed:datasources.id:reader` | `fixed_entg--fHmDqWY2-69N0ocawK0Os` | `datasources.id:read` | 이름을 기준으로 데이터 소스의 ID를 읽습니다. |
| `fixed:datasources.insights:reader` | `fixed_EBZ3NwlfecNPp2p0XcZRC1nfEYk` | `datasources.insights:read` | 데이터 소스 인사이트 데이터를 읽습니다. |
| `fixed:datasources.permissions:reader` | `fixed_ErYA-cTN3yn4h4GxaVPcawRhiOY` | `datasources.permissions:read` | 데이터 소스 권한을 읽습니다. |
| `fixed:datasources.permissions:writer` | `fixed_aiQh9YDfLOKjQhYasF9_SFUjQiw` | `fixed:datasources.permissions:reader`의 모든 권한 및<br>`datasources.permissions:write` | 데이터 소스의 권한을 만들고 읽거나 삭제합니다. |
| `fixed:folders:creator` | `fixed_gGLRbZGAGB6n9uECqSh_W382RlQ` | `folders:create` | 루트 수준에 폴더를 만듭니다. |
| `fixed:folders:reader` | `fixed_yeW-5QPeo-i5PZUIUXMlAA97GnQ` | `folders:read`<br>`dashboards:read` | 모든 폴더와 대시보드를 읽습니다. |
| `fixed:folders:writer` | `fixed_wJXLoTzgE7jVuz90dryYoiogL0o` | `fixed:dashboards:writer`의 모든 권한 및<br>`folders:read`<br>`folders:write`<br>`folders:create`<br>`folders:delete`<br>`folders.permissions:read`<br>`folders.permissions:write` | 모든 폴더와 대시보드를 읽고 업데이트하고 삭제합니다. 폴더와 하위 폴더를 만듭니다. |
| `fixed:folders.general:reader` | `fixed_rSASbkg8DvpG_gTX5s41d7uxRvI` | `folders:read`(범위 `folders:uid:general`) | Viewer 역할에 폴더 트리에 대한 접근을 올바르게 표시하는 데 사용되는 내부 역할입니다. |
| `fixed:folders.permissions:reader` | `fixed_E06l4cx0JFm47EeLBE4nmv3pnSo` | `folders.permissions:read` | 모든 폴더 권한을 읽습니다. |
| `fixed:folders.permissions:writer` | `fixed_3GAgpQ_hWG8o7-lwNb86_VB37eI` | `fixed:folders.permissions:reader`의 모든 권한 및<br>`folders.permissions:write` | 모든 폴더 권한을 읽고 업데이트합니다. |
| `fixed:ldap:reader` | `fixed_lMcOPwSkxKY-qCK8NMJc5k6izLE` | `ldap.user:read`<br>`ldap.status:read` | LDAP 설정과 LDAP 상태 정보를 읽습니다. |
| `fixed:ldap:writer` | `fixed_p6AvnU4GCQyIh7-hbwI-bk3GYnU` | `fixed:ldap:reader`의 모든 권한 및<br>`ldap.user:sync`<br>`ldap.config:reload` | LDAP 설정을 읽고 업데이트하며 LDAP 상태 정보를 읽습니다. |
| `fixed:library.panels:creator` | `fixed_6eX6ItfegCIY5zLmPqTDW8ZV7KY` | `library.panels:create`<br>`folders:read` | 루트 수준에 라이브러리 패널을 만듭니다. |
| `fixed:library.panels:general.reader` | `fixed_ct0DghiBWR_2BiQm3EvNPDVmpio` | `library.panels:read` | 루트 수준의 모든 라이브러리 패널을 읽습니다. |
| `fixed:library.panels:general.writer` | `fixed_DgprkmqfN_1EhZ2v1_d1fYG8LzI` | `fixed:library.panels:general.reader`의 모든 권한 및<br>`library.panels:create`<br>`library.panels:delete`<br>`library.panels:write` | 루트 수준의 모든 라이브러리 패널과 해당 권한을 만들고 읽고 쓰거나 삭제합니다. |
| `fixed:library.panels:reader` | `fixed_tvTr9CnZ6La5vvUO_U_X1LPnhUs` | `library.panels:read` | 모든 라이브러리 패널을 읽습니다. |
| `fixed:library.panels:writer` | `fixed_JTljAr21LWLTXCkgfBC4H0lhBC8` | `fixed:library.panels:reader`의 모든 권한 및<br>`library.panels:create`<br>`library.panels:delete`<br>`library.panels:write` | 모든 라이브러리 패널과 해당 권한을 만들고 읽고 쓰거나 삭제합니다. |
| `fixed:licensing:reader` | `fixed_OADpuXvNEylO2Kelu3GIuBXEAYE` | `licensing:read`<br>`licensing.reports:read` | 라이선스 정보와 라이선스 보고서를 읽습니다. |
| `fixed:licensing:writer` | `fixed_gzbz3rJpQMdaKHt-E4q0PVaKMoE` | `fixed:licensing:reader`의 모든 권한 및<br>`licensing:write`<br>`licensing:delete` | 라이선스 정보와 라이선스 보고서를 읽고 라이선스 토큰을 업데이트하고 삭제합니다. |
| `fixed:migrationassistant:migrator` | `fixed_LLk2p7TRuBztOAksTQb1Klc8YTk` | `migrationassistant:migrate` | Migration Assistant를 통해 온프레미스에서 클라우드로 마이그레이션을 실행합니다. |
| `fixed:org.users:reader` | `fixed_oCqNwlVHLOpw7-jAlwp4HzYqwGY` | `org.users:read` | 단일 조직 안의 사용자를 읽습니다. |
| `fixed:org.users:writer` | `fixed_VERj5nayasjgf_Yh0sWqqCkxWlw` | `fixed:org.users:reader`의 모든 권한 및<br>`org.users:add`<br>`org.users:remove`<br>`org.users:write` | 단일 조직 안에서 사용자를 추가하고, 새 사용자를 초대하고, 사용자와 역할에 대한 정보를 읽고, 해당 조직에서 사용자를 제거하거나, 사용자의 역할을 변경합니다. |
| `fixed:organization:maintainer` | `fixed_CMm-uuBaPUBf4r8XG3jIvxo55bg` | `fixed:organization:reader`의 모든 권한 및<br>`orgs:write`<br>`orgs:create`<br>`orgs:delete`<br>`orgs.quotas:write` | 조직을 만들고 읽고 쓰거나 삭제합니다. 조직의 할당량을 읽거나 씁니다. 이 역할은 전역으로 할당해야 합니다. |
| `fixed:organization:reader` | `fixed_0SZPJlTHdNEe8zO91zv7Zwiwa2w` | `orgs:read`<br>`orgs.quotas:read` | 조직과 할당량을 읽습니다. |
| `fixed:organization:writer` | `fixed_Y4jGqDd8w1yCrPwlik8z5Iu8-3M` | `fixed:organization:reader`의 모든 권한 및<br>`orgs:write`<br>`orgs.preferences:read`<br>`orgs.preferences:write` | 조직, 할당량 또는 환경설정을 읽습니다. 조직 속성 또는 환경설정을 업데이트합니다. |
| `fixed:playlists:reader` | | `playlists:read` | 재생 목록을 읽고 나열합니다. |
| `fixed:playlists:writer` | | `fixed:playlists:reader`의 모든 권한 및<br>`playlists:write` | 재생 목록을 읽고 만들고 업데이트하고 삭제합니다. |
| `fixed:plugins:maintainer` | `fixed_yEOKidBcWgbm74x-nTa3lW5lOyY` | `plugins:install` | 플러그인을 설치하고 제거합니다. 전역으로 할당해야 합니다. |
| `fixed:plugins:writer` | `fixed_MRYpGk7kpNNwt2VoVOXFiPnQziE` | `plugins:write` | 플러그인을 활성화하고 비활성화하며 플러그인 설정을 편집합니다. |
| `fixed:plugins.app:reader` | `fixed_AcZRiNYx7NueYkUqzw1o2OGGUAA` | `plugins.app:access` | 애플리케이션 플러그인에 접근합니다(조직 역할은 여전히 적용됨). |
| `fixed:provisioning:writer` | `fixed_bgk1FCyR6OEDwhgirZlQgu5LlCA` | `provisioning:reload` | 프로비저닝을 다시 불러옵니다. |
| `fixed:queries:reader` | `fixed_-rEsxR-pZg1-fQL-XDQaouEpK98` | `queries:read` | 저장된 쿼리를 읽습니다. |
| `fixed:queries:writer` | `fixed_7TMOlueweuPX_PhffesRB2FTQn4` | `fixed:queries:reader`의 모든 권한 및<br>`queries:write` | 저장된 쿼리를 만들고 업데이트하고 삭제합니다. |
| `fixed:reports:reader` | `fixed_72_8LU_0ukfm6BdblOw8Z9q-GQ8` | `reports:read`<br>`reports:send`<br>`reports.settings:read` | 모든 보고서와 공유 보고서 설정을 읽습니다. |
| `fixed:reports:writer` | `fixed_jBW3_7g1EWOjGVBYeVRwtFxhUNw` | `fixed:reports:reader`의 모든 권한 및<br>`reports:create`<br>`reports:write`<br>`reports:delete`<br>`reports.settings:write` | 모든 보고서와 공유 보고서 설정을 만들고 읽고 업데이트하거나 삭제합니다. |
| `fixed:roles:reader` | `fixed_GkfG-1NSwEGb4hpK3-E3qHyNltc` | `roles:read`<br>`teams.roles:read`<br>`users.roles:read`<br>`users.permissions:read` | 모든 접근 제어 역할과 사용자 및 팀에 할당된 역할과 권한을 읽습니다. |
| `fixed:roles:resetter` | `fixed_WgPpC3qJRmVpVTJavFNwfS5RuzQ` | `roles:write`(범위 `permissions:type:escalate`) | 기본 역할을 기본값으로 재설정합니다. |
| `fixed:roles:writer` | `fixed_W5aFaw8isAM27x_eWfElBhZ0iOc` | `fixed:roles:reader`의 모든 권한 및<br>`roles:write`<br>`roles:delete`<br>`teams.roles:add`<br>`teams.roles:remove`<br>`users.roles:add`<br>`users.roles:remove` | 모든 역할을 만들고 읽고 업데이트하거나 삭제하며, 사용자와 팀에 역할을 할당하거나 제거합니다. |
| `fixed:serviceaccounts:creator` | `fixed_Ikw60fckA0MyiiZ73BawSfOULy4` | `serviceaccounts:create` | Grafana 서비스 계정을 만듭니다. |
| `fixed:serviceaccounts:reader` | `fixed_QFjJAZ88iawMLInYOxPA1DB1w6I` | `serviceaccounts:read` | Grafana 서비스 계정을 읽습니다. |
| `fixed:serviceaccounts:writer` | `fixed_iBvUNUEZBZ7PUW0vdkN5iojc2sk` | `serviceaccounts:read`<br>`serviceaccounts:create`<br>`serviceaccounts:write`<br>`serviceaccounts:delete`<br>`serviceaccounts.permissions:read`<br>`serviceaccounts.permissions:write` | 모든 Grafana 서비스 계정을 만들고 업데이트하고 읽고 삭제하며 서비스 계정 권한을 관리합니다. |
| `fixed:settings:reader` | `fixed_0LaUt1x6PP8hsZzEBhqPQZFUd8Q` | `settings:read` | Grafana 인스턴스 설정을 읽습니다. |
| `fixed:settings:writer` | `fixed_joIHDgMrGg790hMhUufVzcU4j44` | `fixed:settings:reader`의 모든 권한 및<br>`settings:write` | Grafana 인스턴스 설정을 읽고 업데이트합니다. |
| `fixed:stats:reader` | `fixed_OnRCXxZVINWpcKvTF5A1gecJ7pA` | `server.stats:read` | Grafana 인스턴스 통계를 읽습니다. |
| `fixed:support.bundles:reader` | `fixed_gcPjI3PTUJwRx-GJZwDhNa7zbos` | `support.bundles:read` | 지원 번들을 나열하고 다운로드합니다. |
| `fixed:support.bundles:writer` | `fixed_dTgCv9Wxrp_WHAhwHYIgeboxKpE` | `support.bundles:read`<br>`support.bundles:create`<br>`support.bundles:delete` | 지원 번들을 만들고 삭제하고 나열하고 다운로드합니다. |
| `fixed:teams:creator` | `fixed_nzVQoNSDSn0fg1MDgO6XnZX2RZI` | `teams:create`<br>`org.users:read` | 팀을 만들고 조직 사용자를 나열합니다(만든 팀을 관리하는 데 필요). |
| `fixed:teams:read` | `fixed_Z8pB0GQlrqRt8IZBCJQxPWvJPgQ` | `teams:read` | 모든 팀을 나열합니다. |
| `fixed:teams:writer` | `fixed_xw1T0579h620MOYi4L96GUs7fZY` | `teams:create`<br>`teams:delete`<br>`teams:read`<br>`teams:write`<br>`teams.permissions:read`<br>`teams.permissions:write` | 팀을 만들고 읽고 업데이트하고 삭제하며 팀 멤버십을 관리합니다. |
| `fixed:usagestats:reader` | `fixed_eAM0azEvnWFCJAjNkUKnGL_1-bU` | `server.usagestats.report:read` | 사용 현황 통계 보고서를 봅니다. |
| `fixed:users:reader` | `fixed_buZastUG3reWyQpPemcWjGqPAd0` | `users:read`<br>`users.quotas:read`<br>`users.authtoken:read` | 모든 사용자와 팀 멤버십, 인증 토큰, 할당량 같은 사용자 정보를 읽습니다. |
| `fixed:users:writer` | `fixed_wjzgHHo_Ux25DJuELn_oiAdB_yM` | `fixed:users:reader`의 모든 권한 및<br>`users:write`<br>`users:create`<br>`users:delete`<br>`users:enable`<br>`users:disable`<br>`users.password:write`<br>`users.permissions:write`<br>`users:logout`<br>`users.authtoken:write`<br>`users.quotas:write` | Grafana의 모든 사용자에 대한 모든 어트리뷰트와 설정을 읽고 업데이트합니다. 사용자 정보를 업데이트하고 읽으며, 사용자를 만들거나 활성화하거나 비활성화하고, 사용자를 Grafana 관리자로 지정하고, 사용자를 로그아웃시키고, 사용자의 인증 토큰을 업데이트하거나 모든 사용자의 할당량을 업데이트합니다. |

### Alerting 역할

미리 정의된 역할을 사용하여 경보 규칙, 경보 인스턴스, 경보 알림 설정에 대한 사용자 접근을 관리하고, 사용자 지정 역할을 만들어 폴더의 경보 규칙에 대한 사용자 접근을 제한할 수 있습니다.

Grafana 경보 규칙에 대한 접근은 여러 권한의 교집합입니다.

- 폴더를 읽을 권한. 예를 들어 고정 역할 `fixed:folders:reader`에는 작업 `folders:read`와 폴더 범위 `folders:id:`가 포함됩니다.
- 해당 경보 규칙이 사용하는 **모든** 데이터 소스를 쿼리할 권한. 사용자가 특정 데이터 소스를 쿼리할 수 없으면 해당 데이터 소스를 쿼리하는 경보 규칙을 볼 수 없습니다.

예외는 하나뿐입니다. `fixed:alerting.provisioning:writer` 역할은 사용자에게 추가 권한을 요구하지 않으며, 특수 프로비저닝 API를 통해 경보 설정의 모든 측면에 대한 접근을 제공합니다.

경보 규칙에 접근하는 데 필요한 권한에 대한 자세한 내용은 [폴더의 경보에 접근하는 사용자 지정 역할 만들기](../plan-rbac-rollout-strategy/index.md#create-a-custom-role-to-access-alerts-in-a-folder)를 참고하세요.

#### Alerting 기본 역할

다음 표에는 기본 역할에 대한 기본 RBAC 경보 역할 할당이 나열되어 있습니다.

| 기본 역할 | 연결된 고정 역할 | 설명 |
| ---------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------- |
| Admin | `fixed:alerting:admin`<br>`fixed:alerting.provisioning.secrets:reader`<br>`fixed:alerting.provisioning:writer` | 기본 [Grafana 조직 관리자](../index.md#basic-roles) 할당입니다. |
| Editor | `fixed:alerting.rules:writer`<br>`fixed:alerting.instances:writer`<br>`fixed:alerting.receivers:writer`<br>`fixed:alerting.templates:writer`<br>`fixed:alerting.time-intervals:writer`<br>`fixed:alerting.routes:writer`<br>`fixed:alerting.inhibition-rules:writer`<br>`fixed:alerting.notifications.external:writer`<br>`fixed:alerting.provisioning.provenance:writer` | 기본 [Editor](../index.md#basic-roles) 할당입니다. |
| Viewer | `fixed:alerting.rules:reader`<br>`fixed:alerting.instances:reader`<br>`fixed:alerting.receivers:reader`<br>`fixed:alerting.templates:reader`<br>`fixed:alerting.time-intervals:reader`<br>`fixed:alerting.routes:reader`<br>`fixed:alerting.inhibition-rules:reader`<br>`fixed:alerting.notifications.external:reader` | 기본 [Viewer](../index.md#basic-roles) 할당입니다. |
