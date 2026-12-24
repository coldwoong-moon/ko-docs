<!-- 원문: https://grafana.com/docs/grafana/latest/alerting/set-up/configure-rbac/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# RBAC 설정하기

Grafana Enterprise와 Grafana Cloud의 [역할 기반 접근 제어(RBAC)](../../../administration/roles-and-permissions/access-control/plan-rbac-rollout-strategy/index.md)는 사용자가 Grafana 리소스를 보고 수정할 수 있도록 접근 권한을 부여, 변경, 취소하는 표준화된 방법을 제공합니다.

사용자는 Grafana에 로그인할 수 있는 모든 개인입니다. 각 사용자에게는 권한이 포함된 역할이 있습니다. 권한은 사용자가 시스템에서 수행할 수 있는 작업을 결정합니다.

각 권한에는 하나 이상의 작업과 하나의 범위가 포함됩니다.

!!! note

    여러 레거시 알림 권한 작업이 사용 중단되었으며 더 이상 Editor나 Viewer 역할에 부여되지 않습니다. 이러한 작업에 의존하는 사용자 지정 역할이나 자동화를 사용하는 경우 자세한 내용과 권장 대체 항목은 [사용 중단된 권한](#deprecated-permissions)을 참고하세요.

## 역할 유형

Grafana에는 접근을 관리하는 세 가지 유형의 역할이 있습니다.

- **기본 역할**: Admin, Editor, Viewer, No basic role. 사용자에게 할당되며 기본 접근 수준을 제공합니다.
- **고정 역할**: 특정 사용 사례를 위해 미리 정의된 권한 그룹입니다. 기본 역할에는 특정 고정 역할이 자동으로 포함됩니다.
- **사용자 지정 역할**: 세밀한 접근 제어를 위해 특정 권한을 결합한 사용자 정의 역할입니다.

## 기본 역할 권한

다음 표는 각 기본 역할의 기본 경보 권한을 요약합니다.

| 기능 | Admin | Editor | Viewer |
| ----------------------------------------- | :---: | :----: | :----: |
| 경보 규칙 보기 | ✓ | ✓ | ✓ |
| 경보 규칙 만들기, 편집, 삭제 | ✓ | ✓ | |
| 사일런스 보기 | ✓ | ✓ | ✓ |
| 사일런스 만들기, 편집, 만료 | ✓ | ✓ | |
| 수신 지점과 템플릿 보기 | ✓ | ✓ | ✓ |
| 수신 지점 만들기, 편집, 삭제 | ✓ | ✓ | |
| 알림 정책 보기 | ✓ | ✓ | ✓ |
| 정책 만들기, 편집, 삭제 | ✓ | ✓ | |
| 음소거 시간 보기 | ✓ | ✓ | ✓ |
| 시간 간격 만들기, 편집, 삭제 | ✓ | ✓ | |
| 경보 보강 보기 | ✓ | ✓ | ✓ |
| 보강 만들기, 편집, 삭제 | ✓ | ✓ | |
| 프로비저닝 API 접근 | ✓ | ✓ | |
| 복호화된 시크릿과 함께 내보내기 | ✓ | | |

!!! note

    경보 규칙에 접근하려면 규칙이 포함된 폴더를 읽을 권한과 규칙에 사용된 데이터 소스를 쿼리할 권한도 필요합니다.

## 권한

Grafana 경보에는 리소스 유형별로 구성된 다음 권한이 있습니다.

### 경보 규칙

Grafana 관리형 경보 규칙을 관리하기 위한 권한입니다.

| 작업 | 적용 가능한 범위 | 설명 |
| -------------------- | ------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `alert.rules:create` | `folders:*`<br>`folders:uid:*` | 폴더와 하위 폴더에 Grafana 경보 규칙을 만듭니다. 이 권한을 해당 폴더를 포함하는 범위의 `folders:read` 및 사용자가 쿼리할 수 있는 데이터 소스 범위의 `datasources:query`와 결합하세요. |
| `alert.rules:read` | `folders:*`<br>`folders:uid:*` | 폴더와 하위 폴더의 Grafana 경보 규칙을 읽습니다. 이 권한을 해당 폴더를 포함하는 범위의 `folders:read`와 결합하세요. 경보 상태 이력을 보려면 이력을 기록하는 데이터 소스 범위의 `datasources:query`를 추가하세요. |
| `alert.rules:write` | `folders:*`<br>`folders:uid:*` | 폴더와 하위 폴더의 Grafana 경보 규칙을 업데이트합니다. 이 권한을 해당 폴더를 포함하는 범위의 `folders:read`와 결합하세요. 쿼리 수정을 허용하려면 사용자가 쿼리할 수 있는 데이터 소스 범위의 `datasources:query`를 추가하세요. |
| `alert.rules:delete` | `folders:*`<br>`folders:uid:*` | 폴더와 하위 폴더의 Grafana 경보 규칙을 삭제합니다. 이 권한을 해당 폴더를 포함하는 범위의 `folders:read`와 결합하세요. |

### 외부 경보 규칙

경보를 지원하는 외부 데이터 소스의 경보 규칙을 관리하기 위한 권한입니다.

| 작업 | 적용 가능한 범위 | 설명 |
| ---------------------------- | -------------------------------------- | ---------------------------------------------------------------------------------------------- |
| `alert.rules.external:read` | `datasources:*`<br>`datasources:uid:*` | 경보를 지원하는 데이터 소스(Prometheus, Mimir, Loki)의 경보 규칙을 읽습니다. |
| `alert.rules.external:write` | `datasources:*`<br>`datasources:uid:*` | 경보를 지원하는 데이터 소스(Mimir, Loki)의 경보 규칙을 만들고, 업데이트하고, 삭제합니다. |

### 경보 인스턴스와 사일런스

Grafana의 경보 인스턴스와 사일런스를 관리하기 위한 권한입니다.

| 작업 | 적용 가능한 범위 | 설명 |
| ------------------------ | ------------------------------ | ------------------------------------------------------------------------------------ |
| `alert.instances:read` | 해당 없음 | 현재 조직의 경보와 사일런스를 읽습니다. |
| `alert.instances:create` | 해당 없음 | 현재 조직에 사일런스를 만듭니다. |
| `alert.instances:write` | 해당 없음 | 현재 조직의 사일런스를 업데이트하고 만료시킵니다. |
| `alert.silences:read` | `folders:*`<br>`folders:uid:*` | 모든 일반 사일런스와 폴더 및 하위 폴더의 규칙별 사일런스를 읽습니다. |
| `alert.silences:create` | `folders:*`<br>`folders:uid:*` | 폴더와 하위 폴더에 규칙별 사일런스를 만듭니다. |
| `alert.silences:write` | `folders:*`<br>`folders:uid:*` | 폴더와 하위 폴더의 규칙별 사일런스를 업데이트하고 만료시킵니다. |

### 외부 경보 인스턴스

외부 데이터 소스의 경보 인스턴스를 관리하기 위한 권한입니다.

| 작업 | 적용 가능한 범위 | 설명 |
| -------------------------------- | -------------------------------------- | ----------------------------------------------------------------- |
| `alert.instances.external:read` | `datasources:*`<br>`datasources:uid:*` | 경보를 지원하는 데이터 소스의 경보와 사일런스를 읽습니다. |
| `alert.instances.external:write` | `datasources:*`<br>`datasources:uid:*` | 경보를 지원하는 데이터 소스의 경보와 사일런스를 관리합니다. |

### 수신 지점

수신 지점(알림 수신기)을 관리하기 위한 권한입니다.

| 작업 | 적용 가능한 범위 | 설명 |
| -------------------------------------------- | ------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------- |
| `alert.notifications.receivers:list` | 해당 없음 | 현재 조직의 수신 지점을 나열합니다. |
| `alert.notifications.receivers:read` | `receivers:*`<br>`receivers:uid:*` | 수신 지점을 읽습니다. |
| `alert.notifications.receivers.secrets:read` | `receivers:*`<br>`receivers:uid:*` | 복호화된 시크릿과 함께 수신 지점을 내보냅니다. |
| `alert.notifications.receivers:create` | 해당 없음 | 새 수신 지점을 만듭니다. 만든 사람에게는 만든 수신 지점에 대한 전체 접근 권한이 자동으로 부여됩니다. |
| `alert.notifications.receivers:write` | `receivers:*`<br>`receivers:uid:*` | 기존 수신 지점을 업데이트합니다. |
| `alert.notifications.receivers:delete` | `receivers:*`<br>`receivers:uid:*` | 기존 수신 지점을 업데이트하고 삭제합니다. |
| `alert.notifications.receivers.test:create` | `receivers:*`<br>`receivers:uid:*`<br>`receivers:uid:-` | 수신 지점을 테스트하여 설정을 확인합니다. 새 통합을 테스트할 권한을 부여하려면 범위 `receivers:uid:-`를 사용합니다 |
| `receivers.permissions:read` | `receivers:*`<br>`receivers:uid:*` | 수신 지점의 권한을 읽습니다. |
| `receivers.permissions:write` | `receivers:*`<br>`receivers:uid:*` | 수신 지점의 권한을 관리합니다. |

### 시간 간격

음소거 시간 간격을 관리하기 위한 권한입니다.

| 작업 | 적용 가능한 범위 | 설명 |
| ------------------------------------------- | ---------------- | -------------------------------------------------- |
| `alert.notifications.time-intervals:read` | 해당 없음 | 음소거 시간 간격을 읽습니다. |
| `alert.notifications.time-intervals:write` | 해당 없음 | 새 음소거 시간 간격을 만들거나 기존 음소거 시간 간격을 업데이트합니다. |
| `alert.notifications.time-intervals:delete` | 해당 없음 | 기존 시간 간격을 삭제합니다. |

### 템플릿

알림 템플릿을 관리하기 위한 권한입니다.

| 작업 | 적용 가능한 범위 | 설명 |
| ------------------------------------------ | ---------------- | ------------------------------------------------------------------------------- |
| `alert.notifications.templates:read` | 해당 없음 | 템플릿을 읽습니다. |
| `alert.notifications.templates:write` | 해당 없음 | 새 템플릿을 만들거나 기존 템플릿을 업데이트합니다. |
| `alert.notifications.templates:delete` | 해당 없음 | 기존 템플릿을 삭제합니다. |
| `alert.notifications.templates.test:write` | 해당 없음 | 사용자 지정 페이로드로 템플릿을 테스트합니다(미리보기 및 페이로드 편집기 기능). |

### 외부 알림

외부 데이터 소스의 알림 리소스를 관리하기 위한 권한입니다.

| 작업 | 적용 가능한 범위 | 설명 |
| ------------------------------------ | -------------------------------------- | ---------------------------------------------------------------------------------------------------------------- |
| `alert.notifications.external:read` | `datasources:*`<br>`datasources:uid:*` | 경보를 지원하는 데이터 소스의 템플릿, 수신 지점, 알림 정책, 음소거 시간을 읽습니다. |
| `alert.notifications.external:write` | `datasources:*`<br>`datasources:uid:*` | 경보를 지원하는 데이터 소스의 템플릿, 수신 지점, 알림 정책, 음소거 시간을 관리합니다. |

### 프로비저닝

프로비저닝 API를 통해 경보 리소스를 관리하기 위한 권한입니다.

| 작업 | 적용 가능한 범위 | 설명 |
| ---------------------------------------- | ---------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `alert.provisioning:read` | 해당 없음 | 프로비저닝 API를 통해 모든 Grafana 경보 규칙, 알림 정책 등을 읽습니다. 폴더와 데이터 소스에 대한 권한은 필요하지 않습니다. |
| `alert.provisioning.secrets:read` | 해당 없음 | `alert.provisioning:read`와 같으며 복호화된 시크릿과 함께 리소스를 내보낼 수 있습니다. |
| `alert.provisioning:write` | 해당 없음 | 프로비저닝 API를 통해 모든 Grafana 경보 규칙, 알림 정책 등을 업데이트합니다. 폴더와 데이터 소스에 대한 권한은 필요하지 않습니다. |
| `alert.rules.provisioning:read` | 해당 없음 | 프로비저닝 API를 통해 Grafana 경보 규칙을 읽습니다. `alert.provisioning:read`보다 더 구체적입니다. |
| `alert.rules.provisioning:write` | 해당 없음 | 프로비저닝 API를 통해 Grafana 경보 규칙을 만들고, 업데이트하고, 삭제합니다. `alert.provisioning:write`보다 더 구체적입니다. |
| `alert.notifications.provisioning:read` | 해당 없음 | 프로비저닝 API를 통해 알림 리소스(수신 지점, 알림 정책, 템플릿, 시간 간격)를 읽습니다. `alert.provisioning:read`보다 더 구체적입니다. |
| `alert.notifications.provisioning:write` | 해당 없음 | 프로비저닝 API를 통해 알림 리소스를 만들고, 업데이트하고, 삭제합니다. `alert.provisioning:write`보다 더 구체적입니다. |
| `alert.provisioning.provenance:write` | 해당 없음 | 경보 리소스의 프로비저닝 상태를 설정합니다. 단독으로 사용할 수 없습니다. 사용자에게 리소스에 접근할 권한이 있어야 합니다. |

### 경보 보강

Grafana Cloud에서 [경보 보강](https://grafana.com/docs/grafana-cloud/alerting-and-irm/alerting/configure-notifications/alert-enrichment/)을 관리하기 위한 권한입니다.

| 작업 | 적용 가능한 범위 | 설명 |
| ------------------------- | ---------------- | --------------------------------------------------------------------------------------- |
| `alert.enrichments:read` | 해당 없음 | 현재 조직의 경보 보강 설정을 읽습니다. |
| `alert.enrichments:write` | 해당 없음 | 현재 조직의 경보 보강 설정을 만들고, 업데이트하고, 삭제합니다. |

이 권한은 개별 경보 규칙의 **Alert enrichment** 탭에서 설정하는 규칙별 보강에 적용됩니다. **Alerting** > **Settings**에서 전역 보강을 관리하려면 **Admin** 기본 역할이 필요하며, `alert.enrichments` 권한이나 Enrichments 고정 역할로는 부여되지 않습니다.

RBAC 출시 전략을 계획하는 데 도움이 필요하면 [RBAC 출시 전략 계획하기](../../../administration/roles-and-permissions/access-control/plan-rbac-rollout-strategy/index.md)를 참고하세요.

## 사용 중단된 권한

다음 권한 작업은 사용 중단되었으며 이전 버전과의 호환성을 위해서만 유지됩니다. 조직 **Admin**에게만 부여됩니다. **Editor** 및 **Viewer** 기본 역할에는 이러한 작업이 부여되지 않습니다.

사용자 지정 역할과 자동화에는 아래에 나열된 권장 대체 항목을 사용하세요.

### 일반 알림(사용 중단됨)

이러한 광범위한 작업은 수신 지점, 템플릿, 시간 간격, 알림 정책에 대한 세분화된 리소스별 작업으로 대체되었습니다.

| 작업 | 적용 가능한 범위 | 대체 항목 |
| --------------------------- | ---------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `alert.notifications:read` | 해당 없음 | 대신 `alert.notifications.receivers:read`, `alert.notifications.templates:read`, `alert.notifications.time-intervals:read`, `notifications.alerting.grafana.app/routingtrees:get`을 사용하세요. |
| `alert.notifications:write` | 해당 없음 | 대신 `alert.notifications.receivers:write`, `alert.notifications.templates:write`, `alert.notifications.time-intervals:write`, `notifications.alerting.grafana.app/routingtrees:update`를 사용하세요. |

### 알림 정책(사용 중단됨)

이러한 범위가 없는 작업은 `notifications.alerting.grafana.app/routingtrees` 리소스에 대한 리소스 범위 작업으로 대체되었습니다.

| 작업 | 적용 가능한 범위 | 대체 항목 |
| ---------------------------------- | ---------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `alert.notifications.routes:read` | 해당 없음 | 대신 범위 `notifications.alerting.grafana.app/routingtrees:*`와 함께 `notifications.alerting.grafana.app/routingtrees:get`을 사용하세요. |
| `alert.notifications.routes:write` | 해당 없음 | 대신 적절한 리소스 범위와 함께 `notifications.alerting.grafana.app/routingtrees:update`와 `notifications.alerting.grafana.app/routingtrees:delete`를 사용하세요. |

### 수신 지점 테스트(사용 중단됨)

| 작업 | 적용 가능한 범위 | 대체 항목 |
| ------------------------------------ | ---------------- | ------------------------------------------------------------------------------------------------------------------------------------ |
| `alert.notifications.receivers:test` | 해당 없음 | 대신 범위 `receivers:uid:-`(새 통합) 또는 `receivers:*`(기존)와 함께 `alert.notifications.receivers.test:create`를 사용하세요. |
