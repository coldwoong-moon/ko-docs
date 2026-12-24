<!-- 원문: https://grafana.com/docs/grafana/latest/as-code/terraform/cloud-products/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# Terraform으로 기타 Grafana Cloud 제품 관리하기

이 가이드를 사용하여 Terraform으로 Grafana Cloud 제품을 설정하세요. 가이드를 따라 하려면 Grafana Cloud 스택이 필요합니다. Terraform으로 스택을 생성하려면 [Terraform으로 Grafana Cloud 스택 생성 및 관리하기](../terraform-cloud-stack.md)를 참고하세요.

- [Cloud Provider Observability 관리하기](terraform-cloud-provider-o11y.md)
- [Fleet Management 관리하기](terraform-fleet-management.md)
- [Frontend Observability 관리하기](terraform-frontend-observability.md)
- [Grafana IRM 관리하기](terraform-oncall.md)
- [Knowledge Graph 관리하기](terraform-knowledge-graph/index.md)
- [시크릿 관리하기](terraform-secrets-management.md)

## 다른 섹션의 가이드

다음 Grafana Cloud 제품은 자체 섹션에서 Terraform을 설명합니다.

- **Fleet Management:** [Terraform과 Fleet Management](https://grafana.com/docs/grafana-cloud/send-data/fleet-management/set-up/infrastructure-as-code/terraform/): Grafana Cloud 문서에서 Fleet Management에 대한 추가 Terraform 문서를 살펴봅니다.
- **Grafana Assistant:** [Terraform으로 Grafana Assistant 관리하기](https://grafana.com/docs/grafana-cloud/machine-learning/assistant/configure/terraform/): Assistant 규칙, 스킬, 퀵스타트, MCP 서버, 약관 동의를 관리합니다.
- **Grafana Cloud 통합:** [Terraform으로 통합 설치 및 관리하기](https://grafana.com/docs/grafana-cloud/monitor-infrastructure/integrations/manage-integrations-using-terraform/): Grafana Cloud 통합의 대시보드와 알림을 설치, 업데이트, 제거합니다.
- **IRM:** [코드형 인프라](https://grafana.com/docs/grafana-cloud/alerting-and-irm/irm/set-up/infra-as-code/) 및 [코드형 일정](https://grafana.com/docs/grafana-cloud/alerting-and-irm/irm/on-call-schedules/schedules-as-code/): Grafana Cloud 문서에서 Grafana IRM에 대한 추가 Terraform 가이드를 살펴봅니다.
- **Machine Learning:** [Terraform으로 Machine Learning 리소스 프로비저닝하기](https://grafana.com/docs/grafana-cloud/ai-tools/machine-learning/additional-configuration/terraform/): 예측, 휴일, 이상치 탐지기와 해당 알림 규칙을 생성합니다.
- **SLO:** [Terraform으로 SLO 리소스 프로비저닝하기](https://grafana.com/docs/grafana-cloud/alerting-and-irm/slo/set-up/terraform/): SLO를 정의하고, 기존 SLO를 Terraform으로 내보내고, Terraform 상태로 가져옵니다.
- **Workflows:** [Terraform 사용하기](https://grafana.com/docs/grafana-cloud/platform/workflows/as-code/use-terraform/): YAML 정의에서 워크플로를 생성, 업데이트, 삭제합니다. Grafana Workflows는 공개 미리 보기 상태입니다.

Grafana와 Grafana Cloud 전체의 목록은 [영역별 Terraform 가이드](../index.md#terraform-guides-by-area)를 참고하세요.
