<!-- 원문: https://grafana.com/docs/grafana/latest/as-code/terraform/grafana-resources/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# Terraform으로 Grafana 리소스 다루기

이 가이드를 사용하여 Grafana 인스턴스 또는 Grafana Cloud 스택 안의 리소스를 Terraform으로 관리하세요. 일부 리소스는 Grafana Cloud 또는 Grafana Enterprise에서만 사용할 수 있습니다. 각 가이드에 요구 사항이 나와 있습니다.

- [GitHub Actions로 대시보드 관리하기](dashboards-github-action.md)
- [대시보드 간 변수 프로비저닝하기](terraform-cross-dashboard-variables.md)
- [저장된 쿼리 관리하기](manage-saved-queries.md)
- [App Platform 리소스 설정하기](terraform-app-platform-resources.md)
- [플러그인 설치하기](terraform-plugins.md)

## 다른 섹션의 가이드

다음 Grafana 리소스는 자체 섹션에서 Terraform을 설명합니다.

- **Alerting:** [Terraform으로 알림 리소스 프로비저닝하기](../../../alerting/set-up/provision-alerting-resources/terraform-provisioning/index.md): 알림 규칙, 연락 지점, 알림 템플릿, 음소거 시간, 알림 정책 트리를 프로비저닝하고, 선택적으로 Grafana UI에서 편집할 수 있도록 허용합니다.
- **Git Sync:** [Terraform으로 Git Sync 설정하기](../../git-sync/git-sync-setup/set-up-terraform.md): Git 저장소를 Grafana와 동기화하는 연결 및 저장소 리소스를 생성합니다.
- **역할 기반 접근 제어:** [Terraform으로 RBAC 프로비저닝하기](../../../administration/roles-and-permissions/access-control/rbac-terraform-provisioning/index.md): 사용자와 서비스 계정의 기본 역할을 설정하고, 사용자 지정 역할을 생성하며, 고정 역할 또는 사용자 지정 역할을 사용자, 팀, 서비스 계정에 할당합니다.

Grafana와 Grafana Cloud 전체의 목록은 [영역별 Terraform 가이드](../index.md#terraform-guides-by-area)를 참고하세요.
