<!-- 원문: https://grafana.com/docs/grafana/latest/developer-resources/api-reference/http-api/api-legacy/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# 레거시 Grafana HTTP API

!!! note

    Grafana 13부터 `/api` 엔드포인트는 `/apis` 라우트로 대체되면서 사용 중단되고 있습니다. Grafana가 기존 API의 마이그레이션을 진행하고 있지만, 현재로서는 사용 중인 레거시 API와 정확히 일치하는 API가 없을 수 있습니다.

    **이 변경으로 현재 설정이 중단되거나 망가지지는 않습니다**. 레거시 API는 비활성화되지 않으며 계속 온전히 접근하고 사용할 수 있지만, `/api` 라우트는 더 이상 업데이트되지 않습니다.

    자세한 내용은 [Grafana의 새 API 구조](../apis.md)를 참고하세요.

다음 레거시 API를 사용할 수 있습니다.

- [관리자 HTTP API](admin.md)
- [경보 프로비저닝 HTTP API](alerting_provisioning.md)
- [어노테이션 HTTP API](annotations.md)
- [상관관계 HTTP API](correlations.md)
- [대시보드 권한 HTTP API](dashboard_permissions.md)
- [대시보드 버전 HTTP API](dashboard_versions.md)
- [데이터 소스 HTTP API](data_source.md)
- [데이터 소스 LBAC 규칙 HTTP API](datasource_lbac_rules.md)
- [데이터 소스 권한 HTTP API](datasource_permissions.md)
- [폴더 권한 HTTP API](folder_permissions.md)
- [폴더/대시보드 검색 HTTP API](folder_dashboard_search.md)
- [라이브러리 요소 HTTP API](library_element.md)
- [라이선스 HTTP API](licensing.md)
- [조직 HTTP API](org.md)
- [기타 HTTP API](other.md)
- [환경설정 API](preferences.md)
- [쿼리 기록 HTTP API](query_history.md)
- [쿼리 및 리소스 캐싱 HTTP API](query_and_resource_caching.md)
- [RBAC HTTP API](access_control.md)
- [보고 API](reporting.md)
- [SSO 설정 API](sso-settings.md)
- [서비스 계정 HTTP API](serviceaccount.md)
- [공유 대시보드 HTTP API](dashboard_public.md)
- [짧은 URL HTTP API](short_url.md)
- [스냅숏 API](snapshot.md)
- [팀 HTTP API](team.md)
- [팀 동기화 HTTP API](team_sync.md)
- [사용자 HTTP API](user.md)
