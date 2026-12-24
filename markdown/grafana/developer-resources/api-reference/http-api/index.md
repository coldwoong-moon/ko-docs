<!-- 원문: https://grafana.com/docs/grafana/latest/developer-resources/api-reference/http-api/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# Grafana HTTP API 참고 가이드

모든 Grafana 인스턴스는 HTTP API를 노출하며, Grafana 프런트엔드는 이 API를 사용하여 대시보드 저장, 사용자 생성, 데이터 소스 업데이트, 경보 삭제 등 리소스를 관리합니다. HTTP API를 사용하면 Grafana 인스턴스의 리소스에 프로그래밍 방식으로 접근하거나 리소스를 관리할 수 있습니다.

[Grafana Cloud 스택](https://grafana.com/docs/grafana-cloud/account-management/cloud-stacks/)의 다른 리소스를 관리하거나 접근해야 한다면 대신 [Grafana Cloud API](https://grafana.com/docs/grafana-cloud/developer-resources/api-reference/cloud-api/)를 참고하세요.

## 차세대 HTTP API

Grafana는 표준화된 API 구조와 일관된 API 버전 관리를 따르는 개선된 차세대 API(`/apis`)로 대체하면서 레거시 API(`/api`)를 사용 중단하고 있습니다.

더 알아보려면 다음을 참고하세요.

- 새 HTTP API 구조에 대한 정보는 새로운 [Grafana의 API 구조](apis.md)를 참고하세요.
- 레거시 API 사용 중단 과정에 대한 자세한 내용은 [API 마이그레이션 가이드](apis-migration.md)를 참고하세요.

## Grafana API 사양

Grafana HTTP API는 [OpenAPI v2 사양(Swagger 2.0)](https://editor.swagger.io/?url=https://raw.githubusercontent.com/grafana/grafana/main/public/api-merged.json)과 [OpenAPI v3 사양](https://editor.swagger.io/?url=https://raw.githubusercontent.com/grafana/grafana/main/public/openapi3.json)을 모두 준수합니다. 둘 다 정확히 같은 Grafana HTTP API 라우트 집합(대시보드, 폴더, 데이터 소스, 조직, 사용자, 팀, RBAC, 경보 프로비저닝 등)을 설명하지만, v2가 표준 사양이자 진실 공급원이며 v3는 변환 스크립트를 사용하여 v2 파일에서 변환됩니다.

Grafana HTTP API를 사용하는 경우 다음을 참고하세요.

- 도구(SDK 생성기, 이전 버전의 Swagger UI, `terraform-provider-grafana`)가 Swagger 2.0을 요구하면 v2를 사용하세요.
- 도구가 OpenAPI 3.x를 요구하면 v3를 사용하세요(예: 최신 코드 생성 도구, 일부 API 게이트웨이, Postman의 최신 가져오기 기능).

Grafana 서버가 제공하는 Swagger UI 편집기에서 `/swagger`로 이동하여 둘 다 둘러보고 시험해 볼 수 있습니다.

## 인증

OSS에서는 기본 인증 또는 서비스 계정 토큰을 사용하여 HTTP API 요청을 인증할 수 있습니다. Grafana Cloud에서는 서비스 계정 토큰 옵션만 사용할 수 있습니다. 자세한 내용은 [HTTP API 인증](authentication.md)을 참고하세요.

## 사용 가능한 HTTP API 목록

다음 표는 새 구조를 따르는 사용 가능한 모든 HTTP API를 나열합니다.

| API | 가용성 | 대체하는 레거시 API |
| --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [Advisor HTTP API](advisor.md) | 모든 에디션 | 아니요 |
| [경보 보강 HTTP API](alert-enrichment.md) | Cloud 전용 | 아니요 |
| [경보 알림 HTTP API](alert-notifications.md) | 모든 에디션 | 이 API는 [`/api/v1/provisioning/*`](api-legacy/alerting_provisioning.md)를 부분적으로 대체합니다. |
| [경보 규칙 HTTP API](alert-rules.md) | 모든 에디션 | 이 API는 [`/api/v1/provisioning/*`](api-legacy/alerting_provisioning.md)를 부분적으로 대체합니다. |
| [어노테이션 HTTP API](annotations.md) | 모든 에디션 | [`/api/annotations/*`](api-legacy/annotations.md) |
| [배너 HTTP API(Swagger)](https://play.grafana.org/swagger?api=banners.grafana.app-v0alpha1) | 모든 에디션 | 아니요 |
| [컬렉션 HTTP API](stars.md)(현재 별표 제공) | 모든 에디션 | [`/api/user/stars/*`](api-legacy/user.md#star-a-dashboard) |
| [대시보드 HTTP API](dashboard.md)(라이브러리 패널, 스냅샷, 검색, 노트북, 전역 변수도 제공) | 모든 에디션 | `/api/dashboards/*` |
| [폴더 HTTP API](folder.md) | 모든 에디션 | `/api/folders/*` |
| [노트북 HTTP API](notebooks.md) | 모든 에디션 | 아니요 |
| [SLO (Swagger) / Kubernetes CRD](https://play.grafana.org/swagger?api=grafana-slo-app.plugins.grafana.com-v1) | Cloud 전용 | 아니요 |
| [재생 목록 HTTP API](playlist.md) | 모든 에디션 | 아니요 |
| [환경설정 HTTP API](preferences.md) | 모든 에디션 | [`/api/*/preferences`](api-legacy/preferences.md) |
| [쿼리 HTTP API](queries.md) | Enterprise 및 Cloud 전용 | 이 API는 [`/api/query-history/*`](api-legacy/query_history.md)를 부분적으로 대체합니다. |
| [리소스 이력 HTTP API](resource-history.md) | 모든 에디션 | [`/api/dashboards/uid/:uid/versions/*`](api-legacy/dashboard_versions.md) |
| [SCIM HTTP API(Swagger)](https://play.grafana.org/swagger?api=scim.grafana.app-v0alpha1) | Enterprise 및 Cloud 전용 | 아니요 |
| [시크릿 관리 HTTP API](secrets_management.md) | Enterprise 및 Cloud 전용 | 아니요 |
| [단축 URL HTTP API](short_url.md) | 모든 에디션 | [`/api/short-urls/*`](api-legacy/short_url.md) |

### 레거시 API

다음 표는 레거시 API와 대체 API(있는 경우)를 나열합니다.

| API | 대체 API |
| --------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| [관리자 HTTP API](api-legacy/admin.md) | 아직 없음 |
| [경보 프로비저닝 HTTP API](api-legacy/alerting_provisioning.md) | [경보 규칙 HTTP API](alert-rules.md)와 [경보 알림 HTTP API](alert-notifications.md)가 이 API를 부분적으로 대체합니다. |
| [어노테이션 HTTP API](api-legacy/annotations.md) | [어노테이션 HTTP API](annotations.md) |
| [상관관계 HTTP API](api-legacy/correlations.md) | 아직 없음 |
| [대시보드 권한 HTTP API](api-legacy/dashboard_permissions.md) | 아직 없음 |
| [대시보드 버전 HTTP API](api-legacy/dashboard_versions.md) | [리소스 이력 HTTP API](resource-history.md) |
| [데이터 소스 HTTP API](api-legacy/data_source.md) | 아직 없음 |
| [데이터 소스 LBAC 규칙 HTTP API](api-legacy/datasource_lbac_rules.md) | 아직 없음 |
| [데이터 소스 권한 HTTP API](api-legacy/datasource_permissions.md) | 아직 없음 |
| [폴더/대시보드 검색 HTTP API](api-legacy/folder_dashboard_search.md) | 아직 없음 |
| [폴더 권한 HTTP API](api-legacy/folder_permissions.md) | 아직 없음 |
| [라이브러리 요소 HTTP API](api-legacy/library_element.md) | 아직 없음 |
| [라이선스 HTTP API](api-legacy/licensing.md) | 아직 없음 |
| [조직 HTTP API](api-legacy/org.md) | 아직 없음 |
| [기타 HTTP API](api-legacy/other.md) | 아직 없음 |
| [환경설정 API](api-legacy/preferences.md) | [환경설정 HTTP API](preferences.md) |
| [쿼리 및 리소스 캐싱 HTTP API](api-legacy/query_and_resource_caching.md) | 아직 없음 |
| [쿼리 기록 HTTP API](api-legacy/query_history.md) | [쿼리 HTTP API](queries.md)가 이 API를 부분적으로 대체합니다. |
| [RBAC HTTP API](api-legacy/access_control.md) | 아직 없음 |
| [보고서 API](api-legacy/reporting.md) | 아직 없음 |
| [서비스 계정 HTTP API](api-legacy/serviceaccount.md) | 아직 없음 |
| [공유 대시보드 HTTP API](api-legacy/dashboard_public.md) | 아직 없음 |
| [단축 URL HTTP API](api-legacy/short_url.md) | [단축 URL HTTP API](short_url.md) |
| [스냅샷 API](api-legacy/snapshot.md) | 아직 없음 |
| [SSO 설정 API](api-legacy/sso-settings.md) | 아직 없음 |
| [별표 HTTP API](api-legacy/user.md#star-a-dashboard) | [컬렉션 HTTP API](stars.md) |
| [팀 HTTP API](api-legacy/team.md) | 아직 없음 |
| [팀 동기화 HTTP API](api-legacy/team_sync.md) | 아직 없음 |
| [사용자 HTTP API](api-legacy/user.md) | 아직 없음 |

## 관련 자료

Grafana API로 계속 작업하려면 다음 자료를 활용하세요.

- **API 구조:** [Grafana의 새 API 구조](apis.md)를 참고하세요.
- **마이그레이션 가이드:** [새 API로 마이그레이션하기](apis-migration.md)를 참고하세요.
- **Swagger UI:** Grafana 인스턴스에서 `/swagger` 페이지를 열어 엔드포인트 스키마를 검사하고 요청을 시험해 보세요.
