<!-- 원문: https://grafana.com/docs/grafana/latest/administration/roles-and-permissions/access-control/custom-role-actions-scopes/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# Grafana RBAC 권한 작업과 범위

!!! note

    [Grafana Enterprise](../../../../introduction/grafana-enterprise.md)와 [Grafana Cloud](https://grafana.com/docs/grafana-cloud/)에서 사용할 수 있습니다.

RBAC 권한은 작업과 범위로 구성됩니다.

- **작업(Action):** 작업은 사용자가 리소스에 대해 수행할 수 있는 일을 설명합니다.
- **범위(Scope):** 범위는 특정 사용자 프로필 읽기처럼 작업을 수행할 수 있는 위치를 설명합니다. 이 예에서는 권한이 해당 역할에 대해 범위 `users:<userId>`와 연결됩니다.

RBAC를 적용할 수 있는 Grafana 리소스에 대해 자세히 알아보려면 [RBAC 권한이 있는 리소스](../index.md#fixed-roles)를 참고하세요.

Grafana Enterprise 또는 Grafana Cloud를 사용하는 경우 특정 권한 집합을 가진 **사용자 지정 역할**을 만들 수 있습니다. 방법은 [사용자 지정 역할 만들기](../create-custom-roles/index.md)를 참고하세요.

## 작업 정의

다음 목록에는 역할 기반 접근 제어 작업이 포함되어 있습니다.

| 작업 | 적용 가능한 범위 | 설명 |
|---------------------------------------| ------------------------------------------------------------------------------------------------------------------- |---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| `alert.instances.external:read` | <ul><li>`datasources:*`</li><li>`datasources:uid:*`</li></ul> | 경보를 지원하는 데이터 소스의 경보와 무음을 읽습니다. |
| `alert.instances.external:write` | <ul><li>`datasources:*`</li><li>`datasources:uid:*`</li></ul> | 경보를 지원하는 데이터 소스의 경보와 무음을 관리합니다. |
| `alert.instances:create` | 없음 | 현재 조직에 무음을 만듭니다. |
| `alert.instances:read` | 없음 | 현재 조직의 경보와 무음을 읽습니다. |
| `alert.instances:write` | 없음 | 현재 조직의 무음을 업데이트하고 만료시킵니다. |
| `alert.notifications.external:read` | <ul><li>`datasources:*`</li><li>`datasources:uid:*`</li></ul> | 경보를 지원하는 데이터 소스의 템플릿, 수신 지점, 알림 정책, 음소거 시간을 읽습니다. |
| `alert.notifications.external:write` | <ul><li>`datasources:*`</li><li>`datasources:uid:*`</li></ul> | 경보를 지원하는 데이터 소스의 템플릿, 수신 지점, 알림 정책, 음소거 시간을 관리합니다. |
| `alert.notifications:write` | 없음 | **사용 중단.** 현재 조직의 템플릿, 수신 지점, 알림 정책, 음소거 시간을 관리합니다. 대신 세분화된 작업(`alert.notifications.templates:write`, `alert.notifications.receivers:write` 등)을 사용하세요. |
| `alert.notifications:read` | 없음 | **사용 중단.** 현재 조직의 모든 템플릿, 수신 지점, 알림 정책, 음소거 시간을 읽습니다. 대신 세분화된 작업(`alert.notifications.templates:read`, `alert.notifications.receivers:read` 등)을 사용하세요. |
| `alert.rules.external:read` | <ul><li>`datasources:*`</li><li>`datasources:uid:*`</li></ul> | 경보를 지원하는 데이터 소스(Prometheus, Mimir, Loki)의 경보 규칙을 읽습니다. |
| `alert.rules.external:write` | <ul><li>`datasources:*`</li><li>`datasources:uid:*`</li></ul> | 경보를 지원하는 데이터 소스(Mimir 및 Loki)의 경보 규칙을 만들고 업데이트하고 삭제합니다. |
| `alert.rules:create` | <ul><li>`folders:*`</li><li>`folders:uid:*`</li></ul> | 폴더와 하위 폴더에 Grafana 경보 규칙을 만듭니다. 이 권한을 폴더가 포함된 범위의 `folders:read` 및 사용자가 쿼리할 수 있는 데이터 소스 범위의 `datasources:query`와 결합하세요. |
| `alert.rules:delete` | <ul><li>`folders:*`</li><li>`folders:uid:*`</li></ul> | 폴더와 하위 폴더의 Grafana 경보 규칙을 삭제합니다. 이 권한을 폴더가 포함된 범위의 `folders:read`와 결합하세요. |
| `alert.rules:read` | <ul><li>`folders:*`</li><li>`folders:uid:*`</li></ul> | 폴더와 하위 폴더의 Grafana 경보 규칙을 읽습니다. 이 권한을 폴더가 포함된 범위의 `folders:read` 및 사용자가 쿼리할 수 있는 데이터 소스 범위의 `datasources:query`와 결합하세요. |
| `alert.rules:write` | <ul><li>`folders:*`</li><li>`folders:uid:*`</li></ul> | 폴더와 하위 폴더의 Grafana 경보 규칙을 업데이트합니다. 이 권한을 폴더가 포함된 범위의 `folders:read`와 결합하세요. 쿼리 수정을 허용하려면 사용자가 쿼리할 수 있는 데이터 소스 범위의 `datasources:query`를 추가하세요. |
| `alert.silences:create` | <ul><li>`folders:*`</li><li>`folders:uid:*`</li></ul> | 폴더와 하위 폴더에 규칙별 무음을 만듭니다. |
| `alert.silences:read` | <ul><li>`folders:*`</li><li>`folders:uid:*`</li></ul> | 폴더와 하위 폴더의 모든 일반 무음과 규칙별 무음을 읽습니다. |
| `alert.silences:write` | <ul><li>`folders:*`</li><li>`folders:uid:*`</li></ul> | 폴더와 하위 폴더의 규칙별 무음을 업데이트하고 만료시킵니다. |
| `alert.provisioning:read` | 없음 | 프로비저닝 API를 통해 모든 Grafana 경보 규칙, 알림 정책 등을 읽습니다. 폴더와 데이터 소스에 대한 권한은 필요하지 않습니다. |
| `alert.provisioning.secrets:read` | 없음 | `alert.provisioning:read`와 같으며, 복호화된 비밀 값과 함께 리소스를 내보낼 수 있는 능력이 추가됩니다. |
| `alert.provisioning:write` | 없음 | 프로비저닝 API를 통해 모든 Grafana 경보 규칙, 알림 정책 등을 업데이트합니다. 폴더와 데이터 소스에 대한 권한은 필요하지 않습니다. |
| `alert.provisioning.provenance:write` | 없음 | 경보 리소스의 프로비저닝 상태를 설정합니다. 단독으로 사용할 수 없습니다. 사용자에게 리소스에 접근할 권한이 있어야 합니다. |
| `annotations:create` | <ul><li>`annotations:*`</li><li>`annotations:type:*`</li><li>`dashboards:*`</li><li>`dashboards:uid:*`</li><li>`folders:*`</li><li>`folders:uid:*`</li></ul> | 어노테이션을 만듭니다. |
| `annotations:delete` | <ul><li>`annotations:*`</li><li>`annotations:type:*`</li><li>`dashboards:*`</li><li>`dashboards:uid:*`</li><li>`folders:*`</li><li>`folders:uid:*`</li></ul> | 어노테이션을 삭제합니다. |
| `annotations:read` | <ul><li>`annotations:*`</li><li>`annotations:type:*`</li><li>`dashboards:*`</li><li>`dashboards:uid:*`</li><li>`folders:*`</li><li>`folders:uid:*`</li></ul> | 어노테이션과 어노테이션 태그를 읽습니다. 어노테이션 태그는 조직 전체에 적용됩니다. |
| `annotations:write` | <ul><li>`annotations:*`</li><li>`annotations:type:*`</li><li>`dashboards:*`</li><li>`dashboards:uid:*`</li><li>`folders:*`</li><li>`folders:uid:*`</li></ul> | 어노테이션을 업데이트합니다. |
| `banners:write` | 없음 | [공지 배너](https://grafana.com/docs/grafana-cloud/whats-new/2024-09-10-announcement-banner/)를 만듭니다. |
| `dashboards:create` | <ul><li>`folders:*`</li><li>`folders:uid:*`</li></ul> | 하나 이상의 폴더와 하위 폴더에 대시보드를 만듭니다. |
| `dashboards:delete` | <ul><li>`dashboards:*`</li><li>`dashboards:uid:*`</li><li>`folders:*`</li><li>`folders:uid:*`</li></ul> | 하나 이상의 대시보드를 삭제합니다. |
| `dashboards.insights:read` | 없음 | 대시보드 인사이트 데이터를 읽고 접속 표시기를 봅니다. 인사이트를 보려면 대시보드에 대한 `dashboards:read`도 필요합니다. |
| `dashboards.permissions:read` | <ul><li>`dashboards:*`</li><li>`dashboards:uid:*`</li><li>`folders:*`</li><li>`folders:uid:*`</li></ul> | 하나 이상의 대시보드에 대한 권한을 읽습니다. |
| `dashboards.permissions:write` | <ul><li>`dashboards:*`</li><li>`dashboards:uid:*`</li><li>`folders:*`</li><li>`folders:uid:*`</li></ul> | 하나 이상의 대시보드에 대한 권한을 업데이트합니다. |
| `dashboards:read` | <ul><li>`dashboards:*`</li><li>`dashboards:uid:*`</li><li>`folders:*`</li><li>`folders:uid:*`</li></ul> | 하나 이상의 대시보드를 읽습니다. |
| `dashboards:write` | <ul><li>`dashboards:*`</li><li>`dashboards:uid:*`</li><li>`folders:*`</li><li>`folders:uid:*`</li></ul> | 하나 이상의 대시보드를 업데이트합니다. |
| `dashboards.public:write` | <ul><li>`dashboards:*`</li><li>`dashboards:uid:*`</li></ul> | 공유 대시보드 설정을 씁니다. |
| `datasources.caching:read` | <ul><li>`datasources:*`</li><li>`datasources:uid:*`</li></ul> | 데이터 소스 쿼리 캐싱 설정을 읽습니다. |
| `datasources.caching:write` | <ul><li>`datasources:*`</li><li>`datasources:uid:*`</li></ul> | 데이터 소스 쿼리 캐싱 설정을 업데이트합니다. |
| `datasources:create` | 없음 | 데이터 소스를 만듭니다. |
| `datasources:delete` | <ul><li>`datasources:*`</li><li>`datasources:uid:*`</li></ul> | 데이터 소스를 삭제합니다. |
| `datasources:explore` | 없음 | **Explore** 탭에 접근할 수 있게 합니다. |
| `datasources.id:read` | <ul><li>`datasources:*`</li><li>`datasources:uid:*`</li></ul> | 데이터 소스 ID를 읽습니다. |
| `datasources.insights:read` | 없음 | 데이터 소스 인사이트 데이터를 읽습니다. 인사이트를 보려면 데이터 소스에 대한 `datasources:read`도 필요합니다. |
| `datasources.permissions:read` | <ul><li>`datasources:*`</li><li>`datasources:uid:*`</li></ul> | 데이터 소스 권한을 나열합니다. |
| `datasources.permissions:write` | <ul><li>`datasources:*`</li><li>`datasources:uid:*`</li></ul> | 데이터 소스 권한을 업데이트합니다. |
| `datasources:query` | <ul><li>`datasources:*`</li><li>`datasources:uid:*`</li></ul> | 데이터 소스를 쿼리합니다. |
| `datasources:read` | <ul><li>`datasources:*`</li><li>`datasources:uid:*`</li></ul> | 데이터 소스를 나열합니다. |
| `datasources:write` | <ul><li>`datasources:*`</li><li>`datasources:uid:*`</li></ul> | 데이터 소스를 업데이트합니다. |
| `featuremgmt.read` | 없음 | 기능 토글을 읽습니다. |
| `featuremgmt.write` | 없음 | 기능 토글을 씁니다. |
| `folders.permissions:read` | <ul><li>`folders:*`</li><li>`folders:uid:*`</li></ul> | 하나 이상의 폴더와 하위 폴더에 대한 권한을 읽습니다. |
| `folders.permissions:write` | <ul><li>`folders:*`</li><li>`folders:uid:*`</li></ul> | 하나 이상의 폴더와 하위 폴더에 대한 권한을 업데이트합니다. |
| `folders:create` | <ul><li>`folders:*`</li><li>`folders:uid:*`</li><li>`folders:uid:general`</li></ul> | 폴더 또는 하위 폴더를 만듭니다. 범위 `folders:uid:general`로 부여하면 루트 수준 폴더를 만들 수 있습니다. 그렇지 않으면 지정한 폴더 아래에 하위 폴더를 만들 수 있습니다. |
| `folders:delete` | <ul><li>`folders:*`</li><li>`folders:uid:*`</li></ul> | 하나 이상의 폴더와 하위 폴더를 삭제합니다. |
| `folders:read` | <ul><li>`folders:*`</li><li>`folders:uid:*`</li></ul> | 하나 이상의 폴더와 하위 폴더를 읽습니다. |
| `folders:write` | <ul><li>`folders:*`</li><li>`folders:uid:*`</li></ul> | 하나 이상의 폴더와 하위 폴더를 업데이트합니다. |
| `ldap.config:reload` | 없음 | LDAP 설정을 다시 불러옵니다. |
| `ldap.status:read` | 없음 | 하나 이상의 LDAP 서버를 사용할 수 있는지 확인합니다. |
| `ldap.user:read` | 없음 | LDAP를 통해 사용자를 읽습니다. |
| `ldap.user:sync` | 없음 | LDAP를 통해 사용자를 동기화합니다. |
| `library.panels:create` | <ul><li>`folders:*`</li><li>`folders:uid:*`</li></ul> | 하나 이상의 폴더와 하위 폴더에 라이브러리 패널을 만듭니다. |
| `library.panels:read` | <ul><li>`folders:*`</li><li>`folders:uid:*`</li><li>`library.panels:*`</li><li>`library.panels:uid:*`</li></ul> | 하나 이상의 라이브러리 패널을 읽습니다. |
| `library.panels:write` | <ul><li>`folders:*`</li><li>`folders:uid:*`</li><li>`library.panels:*`</li><li>`library.panels:uid:*`</li></ul> | 하나 이상의 라이브러리 패널을 업데이트합니다. |
| `library.panels:delete` | <ul><li>`folders:*`</li><li>`folders:uid:*`</li><li>`library.panels:*`</li><li>`library.panels:uid:*`</li></ul> | 하나 이상의 라이브러리 패널을 삭제합니다. |
| `licensing.reports:read` | 없음 | 사용자 지정 권한 보고서를 가져옵니다. |
| `licensing:delete` | 없음 | 라이선스 토큰을 삭제합니다. |
| `licensing:read` | 없음 | 라이선스 정보를 읽습니다. |
| `licensing:write` | 없음 | 라이선스 토큰을 업데이트합니다. |
| `migrationassistant:migrate` | 없음 | Migration Assistant를 통해 온프레미스에서 클라우드로 마이그레이션을 실행합니다. |
| `org.users:write` | <ul><li>`users:*`</li><li>`users:id:*`</li></ul> | 사용자의 조직 역할(`None`, `Viewer`, `Editor` 또는 `Admin`)을 업데이트합니다. |
| `org.users:add` | <ul><li>`users:*`</li><li>`users:id:*`</li></ul> | 조직에 사용자를 추가하거나 새 사용자를 조직에 초대합니다. |
| `org.users:read` | <ul><li>`users:*`</li><li>`users:id:*`</li></ul> | 조직 안의 사용자 프로필을 가져옵니다. |
| `org.users:remove` | <ul><li>`users:*`</li><li>`users:id:*`</li></ul> | 조직에서 사용자를 제거합니다. |
| `orgs.preferences:read` | 없음 | 조직 환경설정을 읽습니다. |
| `orgs.preferences:write` | 없음 | 조직 환경설정을 업데이트합니다. |
| `orgs.quotas:read` | 없음 | 조직 할당량을 읽습니다. |
| `orgs.quotas:write` | 없음 | 조직 할당량을 업데이트합니다. |
| `orgs:create` | 없음 | 조직을 만듭니다. |
| `orgs:delete` | 없음 | 하나 이상의 조직을 삭제합니다. |
| `orgs:read` | 없음 | 하나 이상의 조직을 읽습니다. |
| `orgs:write` | 없음 | 하나 이상의 조직을 업데이트합니다. |
| `plugins.app:access` | <ul><li>`plugins:*`</li><li>`plugins:id:*`</li></ul> | 하나 이상의 애플리케이션 플러그인에 접근합니다(조직 역할은 여전히 적용됨). |
| `plugins:install` | 없음 | 플러그인을 설치하고 제거합니다. |
| `plugins:write` | <ul><li>`plugins:*`</li><li>`plugins:id:*`</li></ul> | 하나 이상의 플러그인 설정을 편집합니다. |
| `provisioning:reload` | `provisioners:*` | 프로비저닝 파일을 다시 불러옵니다. 특정 프로비저너의 정확한 범위를 찾으려면 [범위 정의](#scope-definitions)를 참고하세요. |
| `reports:create` | 없음 | 보고서를 만듭니다. |
| `reports:write` | <ul><li>`reports:*`</li><li>`reports:id:*`</li></ul> | 보고서를 업데이트합니다. |
| `reports.settings:read` | 없음 | 보고서 설정을 읽습니다. |
| `reports.settings:write` | 없음 | 보고서 설정을 업데이트합니다. |
| `reports:delete` | <ul><li>`reports:*`</li><li>`reports:id:*`</li></ul> | 보고서를 삭제합니다. |
| `reports:read` | <ul><li>`reports:*`</li><li>`reports:id:*`</li></ul> | 사용할 수 있는 모든 보고서를 나열하거나 특정 보고서를 가져옵니다. |
| `reports:send` | <ul><li>`reports:*`</li><li>`reports:id:*`</li></ul> | 보고서 이메일을 보냅니다. |
| `roles:delete` | <ul><li>`permissions:type:delegate`</li><ul> | 사용자 지정 역할을 삭제합니다. |
| `roles:read` | <ul><li>`roles:*`</li><li>`roles:uid:*`</li></ul> | 역할을 나열하고 특정 역할을 권한과 함께 읽습니다. |
| `roles:write` | <ul><li>`permissions:type:delegate`</li><ul> | 사용자 지정 역할을 만들거나 업데이트합니다. |
| `roles:write` | <ul><li>`permissions:type:escalate`</li><ul> | 기본 역할을 기본 권한으로 재설정합니다. |
| `secret.securevalues:create` | <ul><li>`secret.securevalues:*`</li><li> | 보안 값을 만듭니다. |
| `secret.securevalues:read` | <ul><li>`secret.securevalues:*`</li><li> | 보안 값을 읽고 나열합니다. |
| `secret.securevalues:write` | <ul><li>`secret.securevalues:*`</li><li> | 보안 값을 업데이트합니다. |
| `secret.securevalues:delete` | <ul><li>`secret.securevalues:*`</li><li> | 보안 값을 삭제합니다. |
| `server.stats:read` | 없음 | Grafana 인스턴스 통계를 읽습니다. |
| `server.usagestats.report:read` | 없음 | 사용 현황 통계 보고서를 봅니다. |
| `serviceaccounts:write` | <ul><li>`serviceaccounts:*`</li><ul> | Grafana 서비스 계정을 만듭니다. |
| `serviceaccounts:create` | 없음 | Grafana 서비스 계정을 업데이트합니다. |
| `serviceaccounts:delete` | <ul><li>`serviceaccounts:*`</li><li>`serviceaccounts:id:*`</li></ul> | Grafana 서비스 계정을 삭제합니다. |
| `serviceaccounts:read` | <ul><li>`serviceaccounts:*`</li><li>`serviceaccounts:id:*`</li></ul> | Grafana 서비스 계정을 읽습니다. |
| `serviceaccounts.permissions:write` | <ul><li>`serviceaccounts:*`</li><li>`serviceaccounts:id:*`</li></ul> | 누가 서비스 계정으로 무엇을 할 수 있는지 제어하는 Grafana 서비스 계정 권한을 업데이트합니다. |
| `serviceaccounts.permissions:read` | <ul><li>`serviceaccounts:*`</li><li>`serviceaccounts:id:*`</li></ul> | 누가 서비스 계정으로 무엇을 할 수 있는지 확인하기 위해 Grafana 서비스 계정 권한을 읽습니다. |
| `settings:read` | <ul><li>`settings:*`</li><li>`settings:auth.saml:*`</li><li>`settings:auth.saml:enabled`</li></ul> (속성 수준) | [Grafana 설정](../../../../setup-grafana/configure-grafana/index.md)을 읽습니다. |
| `settings:write` | <ul><li>`settings:*`</li><li>`settings:auth.saml:*`</li><li>`settings:auth.saml:enabled`</li></ul> (속성 수준) | [런타임에 업데이트](../../../../setup-grafana/configure-grafana/settings-updates-at-runtime/index.md)할 수 있는 모든 Grafana 설정을 업데이트합니다. |
| `support.bundles:create` | 없음 | 지원 번들을 만듭니다. |
| `support.bundles:delete` | 없음 | 지원 번들을 삭제합니다. |
| `support.bundles:read` | 없음 | 지원 번들을 나열하고 다운로드합니다. |
| `snapshots:create` | 없음 | 스냅샷을 만듭니다. |
| `snapshots:delete` | 없음 | 스냅샷을 삭제합니다. |
| `snapshots:read` | 없음 | 스냅샷을 나열합니다. |
| `status:accesscontrol` | <ul><li>`services:accesscontrol`</li><ul> | 접근 제어 활성화 상태를 가져옵니다. |
| `teams.permissions:read` | <ul><li>`teams:*`</li><li>`teams:id:*`</li></ul> | 팀의 구성원과 Team Sync 설정을 읽습니다. |
| `teams.permissions:write` | <ul><li>`teams:*`</li><li>`teams:id:*`</li></ul> | 팀의 구성원을 추가, 제거, 업데이트하고 Team Sync 설정을 관리합니다. |
| `teams.roles:add` | <ul><li>`permissions:type:delegate`</li><ul> | 팀에 역할을 할당합니다. |
| `teams.roles:read` | <ul><li>`teams:*`</li><li>`teams:id:*`</li></ul> | 팀에 직접 할당된 역할을 나열합니다. |
| `teams.roles:remove` | <ul><li>`permissions:type:delegate`</li><ul> | 팀에서 역할 할당을 해제합니다. |
| `teams:create` | 없음 | 팀을 만듭니다. |
| `teams:delete` | <ul><li>`teams:*`</li><li>`teams:id:*`</li></ul> | 하나 이상의 팀을 삭제합니다. |
| `teams:read` | <ul><li>`teams:*`</li><li>`teams:id:*`</li></ul> | 하나 이상의 팀과 팀 환경설정을 읽습니다. UI를 통해 팀을 나열하려면 `teams:read` 외에 `teams:write`, `teams.permissions:read`, `teams.permissions:write` 권한 중 하나가 필요합니다. |
| `teams:write` | <ul><li>`teams:*`</li><li>`teams:id:*`</li></ul> | 하나 이상의 팀과 팀 환경설정을 업데이트합니다. |
| `users.authtoken:read` | <ul><li>`global.users:*`</li><li>`global.users:id:*`</li></ul> | 사용자에게 할당된 인증 토큰을 나열합니다. |
| `users.authtoken:write` | <ul><li>`global.users:*`</li><li>`global.users:id:*`</li></ul> | 사용자에게 할당된 인증 토큰을 업데이트합니다. |
| `users.password:write` | <ul><li>`global.users:*`</li><li>`global.users:id:*`</li></ul> | 사용자의 비밀번호를 업데이트합니다. |
| `users.permissions:read` | <ul><li>`users:*`</li><ul> | 사용자의 권한을 나열합니다. |
| `users.permissions:write` | <ul><li>`global.users:*`</li><li>`global.users:id:*`</li></ul> | 사용자의 조직 수준 권한을 업데이트합니다. |
| `users.quotas:read` | <ul><li>`global.users:*`</li><li>`global.users:id:*`</li></ul> | 사용자의 할당량을 나열합니다. |
| `users.quotas:write` | <ul><li>`global.users:*`</li><li>`global.users:id:*`</li></ul> | 사용자의 할당량을 업데이트합니다. |
| `users.roles:add` | <ul><li>`permissions:type:delegate`</li><ul> | 사용자 또는 서비스 계정에 역할을 할당합니다. |
| `users.roles:read` | <ul><li>`users:*`</li><ul> | 사용자 또는 서비스 계정에 직접 할당된 역할을 나열합니다. |
| `users.roles:remove` | <ul><li>`permissions:type:delegate`</li><ul> | 사용자 또는 서비스 계정에서 역할 할당을 해제합니다. |
| `users:create` | 없음 | 사용자를 만듭니다. |
| `users:delete` | <ul><li>`global.users:*`</li><li>`global.users:id:*`</li></ul> | 사용자를 삭제합니다. |
| `users:disable` | <ul><li>`global.users:*`</li><li>`global.users:id:*`</li></ul> | 사용자를 비활성화합니다. |
| `users:enable` | <ul><li>`global.users:*`</li><li>`global.users:id:*`</li></ul> | 사용자를 활성화합니다. |
| `users:logout` | <ul><li>`global.users:*`</li><li>`global.users:id:*`</li></ul> | 사용자를 로그아웃시킵니다. |
| `users:read` | <ul><li>`global.users:*`</li><ul> | 사용자 프로필을 읽거나 검색합니다. |
| `users:write` | <ul><li>`global.users:*`</li><li>`global.users:id:*`</li></ul> | 사용자의 프로필을 업데이트합니다. |
{ .no-spacing-list }

### Grafana Alerting 알림 작업 정의

| 작업 | 적용 가능한 범위 | 설명 |
| ----------------------------------------------- | ------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `alert.notifications.receivers:read` | `receivers:*`<br>`receivers:uid:*` | 수신 지점을 읽습니다. |
| `alert.notifications.receivers.secrets:read` | `receivers:*`<br>`receivers:uid:*` | 복호화된 비밀 값과 함께 수신 지점을 내보냅니다. |
| `alert.notifications.receivers:create` | 없음 | 새 수신 지점을 만듭니다. 만든 사용자에게는 해당 수신 지점에 대한 전체 접근 권한이 자동으로 부여됩니다. |
| `alert.notifications.receivers:write` | `receivers:*`<br>`receivers:uid:*` | 기존 수신 지점을 업데이트합니다. |
| `alert.notifications.receivers.protected:write` | `receivers:*`<br>`receivers:uid:*` | 수신 지점의 [보호된 필드](../../../../alerting/configure-notifications/manage-contact-points/index.md#grafana-cloud-protected-fields)(통합의 대상 URL 등)를 업데이트합니다. 이 범위는 Grafana Cloud에만 적용됩니다. |
| `alert.notifications.receivers:delete` | `receivers:*`<br>`receivers:uid:*` | 기존 수신 지점을 업데이트하고 삭제합니다. |
| `alert.notifications.receivers:test` | 없음 | 수신 지점 알림을 테스트합니다. 사용 중단되었습니다. "alert.notifications.receivers.test:create"를 사용하세요. |
| `alert.notifications.receivers.test:create` | `receivers:*`<br>`receivers:uid:*`<br>`receivers:uid:-` | 수신 지점을 테스트하여 설정을 확인합니다. 새 통합을 테스트할 권한을 부여하려면 범위 `receivers:uid:-`를 사용하세요. |
| `receivers.permissions:read` | `receivers:*`<br>`receivers:uid:*` | 수신 지점에 대한 권한을 읽습니다. |
| `receivers.permissions:write` | `receivers:*`<br>`receivers:uid:*` | 수신 지점에 대한 권한을 관리합니다. |
| `alert.notifications.time-intervals:read` | 없음 | 음소거 시간 간격을 읽습니다. |
| `alert.notifications.time-intervals:write` | 없음 | 새 음소거 시간 간격을 만들거나 기존 음소거 시간 간격을 업데이트합니다. |
| `alert.notifications.time-intervals:delete` | 없음 | 기존 시간 간격을 삭제합니다. |
| `alert.notifications.templates:read` | 없음 | 템플릿을 읽습니다. |
| `alert.notifications.templates:write` | 없음 | 새 템플릿을 만들거나 기존 템플릿을 업데이트합니다. |
| `alert.notifications.templates:delete` | 없음 | 기존 템플릿을 삭제합니다. |
| `alert.notifications.templates.test:write` | 없음 | 사용자 지정 페이로드로 템플릿을 테스트합니다(미리보기 및 페이로드 편집기 기능). |
| `alert.notifications.routes:read` | 없음 | **사용 중단.** 알림 정책을 읽습니다. 대신 적절한 범위와 함께 `notifications.alerting.grafana.app/routingtrees:get`을 사용하세요. |
| `alert.notifications.routes:write` | 없음 | **사용 중단.** 알림 정책을 만들고 업데이트하거나 삭제합니다. 대신 적절한 범위와 함께 `notifications.alerting.grafana.app/routingtrees:update` 및 `notifications.alerting.grafana.app/routingtrees:delete`를 사용하세요. |

## 범위 정의

다음 목록에는 역할 기반 접근 제어 범위가 포함되어 있습니다.

| 범위 | 설명 |
| -------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| <ul><li>`annotations:*`</li><li>`annotations:type:*`</li></ul> | 작업을 어노테이션 집합으로 제한합니다. 예를 들어 `annotations:*`는 모든 어노테이션과 일치하고, `annotations:type:organization`은 조직 어노테이션과 일치합니다. |
| <ul><li>`dashboards:*`</li><li>`dashboards:uid:*`</li></ul> | 작업을 대시보드 집합으로 제한합니다. 예를 들어 `dashboards:*`는 모든 대시보드와 일치하고, `dashboards:uid:1`은 UID가 `1`인 대시보드와 일치합니다. |
| <ul><li>`datasources:*`</li><li>`datasources:uid:*`</li></ul> | 작업을 데이터 소스 집합으로 제한합니다. 예를 들어 `datasources:*`는 모든 데이터 소스와 일치하고, `datasources:uid:1`은 UID가 `1`인 데이터 소스와 일치합니다. |
| <ul><li>`folders:*`</li><li>`folders:uid:*`</li></ul> | 작업을 폴더 집합으로 제한합니다. 예를 들어 `folders:*`는 모든 폴더와 일치하고, `folders:uid:1`은 UID가 `1`인 폴더와 일치합니다. 폴더에 부여된 권한은 그 아래에 있는 하위 폴더로 이어진다는 점에 유의하세요. |
| <ul><li>`global.users:*`</li><li>`global.users:id:*`</li></ul> | 작업을 전역 사용자 집합으로 제한합니다. 예를 들어 `global.users:*`는 모든 사용자와 일치하고, `global.users:id:1`은 ID가 `1`인 사용자와 일치합니다. |
| <ul><li>`library.panels:*`</li><li>`library.panels:uid:*`</li></ul> | 작업을 라이브러리 패널 집합으로 제한합니다. 예를 들어 `library.panels:*`는 모든 라이브러리 패널과 일치하고, `library.panel:uid:1`은 UID가 `1`인 라이브러리 패널과 일치합니다. |
| <ul><li>`orgs:*`</li><li>`orgs:id:*`</li></ul> | 작업을 조직 집합으로 제한합니다. 예를 들어 `orgs:*`는 모든 조직과 일치하고, `orgs:id:1`은 ID가 `1`인 조직과 일치합니다. |
| <ul><li>`permissions:type:delegate`</li><ul> | 이 범위는 접근 제어 자체와 연결된 역할에만 적용되며, 새 역할을 만들거나 할당을 수행하여 자신의 권한 또는 그 일부만 위임할 수 있음을 나타냅니다. |
| <ul><li>`permissions:type:escalate`</li><ul> | 이 범위는 기본 역할 권한의 재설정을 트리거하는 데 필요합니다. 사용자가 이전에 없던 추가 권한을 얻을 수 있음을 나타냅니다. |
| <ul><li>`plugins:*`</li><li>`plugins:id:*`</li></ul> | 작업을 플러그인 집합으로 제한합니다. 예를 들어 `plugins:id:grafana-oncall-app`은 Grafana OnCall 플러그인과 일치하고, `plugins:*`는 모든 플러그인과 일치합니다. |
| <ul><li>`provisioners:*`</li><ul> | 작업을 프로비저너 집합으로 제한합니다. 예를 들어 `provisioners:*`는 모든 프로비저너와 일치하고, `provisioners:accesscontrol`은 역할 기반 접근 제어 [프로비저너](../rbac-grafana-provisioning/index.md)와 일치합니다. |
| <ul><li>`reports:*`</li><li>`reports:id:*`</li></ul> | 작업을 보고서 집합으로 제한합니다. 예를 들어 `reports:*`는 모든 보고서와 일치하고, `reports:id:1`은 ID가 `1`인 보고서와 일치합니다. |
| <ul><li>`roles:*`</li><li>`roles:uid:*`</li></ul> | 작업을 역할 집합으로 제한합니다. 예를 들어 `roles:*`는 모든 역할과 일치하고, `roles:uid:randomuid`는 UID가 `randomuid`인 역할과만 일치합니다. |
| <ul><li>`services:accesscontrol`</li><ul> | 작업의 대상을 역할 기반 접근 제어 서비스로만 제한합니다. `status:accesscontrol` 작업과 함께 사용할 수 있습니다. |
| <ul><li>`serviceaccounts:*`</li><li>`serviceaccounts:id:*`</li></ul> | 작업을 조직의 서비스 계정 집합으로 제한합니다. 예를 들어 `serviceaccounts:*`는 모든 서비스 계정과 일치하고, `serviceaccount:id:1`은 ID가 `1`인 서비스 계정과 일치합니다. |
| <ul><li>`settings:*`</li><ul> | 작업을 설정의 하위 집합으로 제한합니다. 예를 들어 `settings:*`는 모든 설정과 일치하고, `settings:auth.saml:*`는 모든 SAML 설정과 일치하며, `settings:auth.saml:enabled`는 SAML 설정의 enable 속성과 일치합니다. |
| <ul><li>`teams:*`</li><li>`teams:id:*`</li></ul> | 작업을 조직의 팀 집합으로 제한합니다. 예를 들어 `teams:*`는 모든 팀과 일치하고, `teams:id:1`은 ID가 `1`인 팀과 일치합니다. |
| <ul><li>`users:*`</li><li>`users:id:*`</li></ul> | 작업을 조직의 사용자 집합으로 제한합니다. 예를 들어 `users:*`는 모든 사용자와 일치하고, `users:id:1`은 ID가 `1`인 사용자와 일치합니다. |
| <ul><li>없음</li><ul> | 작업의 범위가 "없음"으로 지정되어 있으면 해당 작업에는 범위가 필요하지 않습니다. 예를 들어 `teams:create` 작업은 범위가 필요하지 않으며 사용자가 팀을 만들 수 있게 합니다. |
{ .no-spacing-list }

## 플러그인 작업 알아보기

위의 작업 정의 표에는 Grafana 핵심 기능의 작업이 나열되어 있습니다. 앱 플러그인은 `<plugin-id>.<resource>:<operation>` 패턴을 따르는 자체 작업을 정의할 수 있습니다.

플러그인이 지원하는 작업을 알아보려면 플러그인 권한이 있는 기존 역할을 쿼리하세요. 예를 들어 플러그인에서 사용할 수 있는 작업을 확인하려면 기본 Admin 역할을 쿼리할 수 있습니다.

```bash
curl -X GET "https://your-grafana-instance/api/access-control/roles/basic_admin" \
  -H "Authorization: Bearer <your-service-account-token>"
```

응답에는 플러그인별 작업을 포함하여 해당 역할에 부여된 모든 권한이 포함됩니다. 플러그인 작업은 조직 수준에서 작동하므로 일반적으로 범위에 `None`을 사용합니다.

플러그인 역할과 기본 권한을 한곳에 모은 참조 자료는 [Grafana Cloud 앱 플러그인 역할 정의](../plugin-role-definitions/index.md)를 참고하세요.
