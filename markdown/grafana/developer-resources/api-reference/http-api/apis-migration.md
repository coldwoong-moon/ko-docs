<!-- 원문: https://grafana.com/docs/grafana/latest/developer-resources/api-reference/http-api/apis-migration/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# 새 Grafana API로 마이그레이션하기

!!! note

    새 API는 Grafana 12 이상에서 사용할 수 있습니다.
    레거시 API는 Grafana 13부터 사용 중단되었습니다.

Grafana는 기존 API를 새 `/apis` 모델로 마이그레이션하고 있습니다. 이 모델은 표준화된 API 구조와 일관된 API 버전 관리를 따르는 Kubernetes 방식의 API 계층입니다. 자세한 내용은 [Grafana의 새 API 구조](apis.md) 문서를 참고하세요.

**레거시 API는 당분간 비활성화되지 않습니다**. 레거시 API 제거는 향후 주 릴리스에서 계획되어 있으며, 중단을 피할 수 있도록 호환성을 깨는 모든 변경은 충분히 앞서 공지됩니다.

## 사용 중단 참고 사항

API 마이그레이션은 진행 중이며, 사용 중인 레거시 API와 정확히 일치하는 `/apis` API가 없을 수 있습니다. 일부 레거시 API는 아예 마이그레이션되지 않을 수도 있습니다. 자세한 내용은 [사용 가능한 HTTP API 목록](index.md#list-of-available-http-apis) 표를 참고하세요.

### 경보 프로비저닝 API

[경보 프로비저닝 HTTP API](api-legacy/alerting_provisioning.md)는 다음 두 `/apis` 그룹으로 일부 대체되었습니다.

- **[경보 규칙 HTTP API](alert-rules.md):** 경보 규칙과 규칙 그룹 엔드포인트(`/api/v1/provisioning/alert-rules*` 및 `/api/v1/provisioning/folder/:folderUid/rule-groups/:group`)를 대체합니다. 엔드포인트가 어떻게 대응하는지 알아보려면 [레거시 경보 프로비저닝 API에서 마이그레이션하기](alert-rules.md#migrate-from-the-legacy-alerting-provisioning-api)를 참고하세요.
- **[경보 알림 HTTP API](alert-notifications.md):** 수신 지점, 알림 정책, 템플릿 그룹, 음소거 시간 엔드포인트를 대체합니다. 엔드포인트가 어떻게 대응하는지 알아보려면 [레거시 경보 프로비저닝 API에서 마이그레이션하기](alert-notifications.md#migrate-from-the-legacy-alerting-provisioning-api)를 참고하세요.

파일 프로비저닝용 `export` 엔드포인트(`/api/v1/provisioning/*/export`)와 수신자(receiver) 권한 엔드포인트(`/api/access-control/receivers/*`)는 아직 대응하는 `/apis` 엔드포인트가 없으며 레거시 API에 남아 있습니다.

### 쿼리 기록 API

[쿼리 기록 API](api-legacy/query_history.md)는 [쿼리 HTTP API](queries.md)로 일부 대체되었으며, 이 API는 Grafana Enterprise와 Grafana Cloud에서만 사용할 수 있습니다. 서버에 쿼리를 보관하려고 쿼리 기록 API를 사용하는 경우 대신 저장된 쿼리로 저장할 수 있습니다. 엔드포인트가 어떻게 대응하는지 알아보려면 [레거시 쿼리 기록 API와의 차이점](queries.md#differences-from-the-legacy-query-history-api)을 참고하세요.

나머지 쿼리 기록 기능은 사용 중단되고 있습니다. Grafana는 쿼리 기록에 기기의 로컬 저장소를 사용하는 방식으로 되돌아갑니다. 이 방식은 기능 변화를 최소화하면서 백엔드로 향하는 트래픽을 줄이기 때문입니다. 이 API를 사용하여 쿼리 기록을 남기고 있다면 비슷한 방식을 사용하는 것을 고려하세요.
