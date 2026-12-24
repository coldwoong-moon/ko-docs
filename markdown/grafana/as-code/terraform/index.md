<!-- 원문: https://grafana.com/docs/grafana/latest/as-code/terraform/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# Terraform으로 Grafana 리소스 프로비저닝하기

[Grafana Terraform 프로바이더](https://registry.terraform.io/providers/grafana/grafana/latest)는 Grafana용 설정 관리 리소스를 프로비저닝합니다. Grafana 관리자는 Terraform 프로바이더를 사용하여 대시보드, 데이터 소스, 플러그인, 알림, 수집기를 관리하고, Synthetic Monitoring 프로브와 검사를 추가하고, ID 및 접근을 관리하는 등의 작업을 할 수 있습니다.

!!! note

    관리할 수 있는 리소스는 프로바이더에 설정한 자격 증명의 권한에 따라 다릅니다. 리소스에 필요한 역할이 있는 [서비스 계정](../../administration/service-accounts/index.md)을 사용하세요. Grafana Cloud 리소스에는 필요한 범위가 있는 [액세스 정책](https://grafana.com/docs/grafana-cloud/account-management/authentication-and-permissions/access-policies/)의 토큰을 사용하세요. 자세한 내용은 [역할 및 권한](../../administration/roles-and-permissions/index.md)을 참고하세요.

## Terraform 프로바이더를 사용하는 이유

Grafana Cloud 또는 OSS 배포에서 Grafana 리소스 생태계 전체를 관리하려는 경우, Grafana Terraform 프로바이더는 다른 코드형 솔루션에 비해 가장 많은 Grafana 리소스를 지원합니다.

Terraform 프로바이더는 다음과 같은 경우에 적합합니다.

- **하나의 설정에서 모든 것 관리:** 같은 Terraform 설정에서 Grafana Cloud 스택, 액세스 정책과 토큰, 폴더, 데이터 소스, 대시보드, 알림 같은 스택 안의 리소스를 생성합니다.
- **기존 Terraform 워크플로 사용:** `terraform plan`으로 변경 사항을 검토하고, 설정을 버전 관리하고, GitHub Actions 같은 CI/CD 파이프라인에서 변경 사항을 적용합니다.
- **인프라와 함께 Grafana 관리:** Cloud Provider Observability용 AWS 계정 및 Microsoft Azure 자격 증명처럼, 모니터링하는 클라우드 인프라와 같은 설정에서 Grafana 리소스를 프로비저닝합니다.
- **HCL 대신 Kubernetes 매니페스트 사용:** [Grafana Crossplane 프로바이더](../grafana-operator/index.md#grafana-crossplane-provider)는 Terraform 프로바이더에서 만들어졌으며 모든 리소스를 Kubernetes 사용자 지정 리소스로 지원합니다.

Terraform을 다른 코드형 도구와 비교하려면 [도구 선택하기](../index.md#choose-a-tool)를 참고하세요.

## 시작하기

프로바이더를 설정하고 첫 번째 리소스를 생성하려면 배포 유형에 맞는 가이드를 따르세요.

- **자체 관리형 Grafana:** [Terraform으로 자체 관리형 Grafana 인스턴스 관리하기](terraform-self-managed.md)
- **Grafana Cloud:** [Terraform으로 Grafana Cloud 스택 생성 및 관리하기](terraform-cloud-stack.md)

## 영역별 Terraform 가이드

다음 표에는 Terraform 가이드가 있는 Grafana 영역과 Grafana Cloud 제품, 각 영역에서 Terraform으로 할 수 있는 작업, 이를 지원하는 Grafana 에디션, 가이드의 위치가 나와 있습니다. 리소스와 데이터 소스의 전체 목록은 [Grafana 프로바이더 문서](https://registry.terraform.io/providers/grafana/grafana/latest/docs)를 참고하세요.

| 영역 | Terraform으로 할 수 있는 작업 | 사용 가능한 에디션 | 가이드 |
| -------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **Alerting** | 알림 규칙, 연락 지점, 알림 템플릿, 음소거 시간, 알림 정책 트리를 프로비저닝하고, 선택적으로 Grafana UI에서 편집할 수 있도록 허용합니다. | Cloud, Enterprise, OSS | [Terraform으로 알림 리소스 프로비저닝하기](../../alerting/set-up/provision-alerting-resources/terraform-provisioning/index.md) |
| **App Platform 리소스** | Grafana Cloud 스택에서 Service Center 서비스 같은 `grafana_apps_*` 리소스를 관리하도록 스택 ID로 프로바이더를 설정하고, `HTTP 403 - Forbidden` 오류를 해결합니다. | Cloud | [Grafana Cloud의 App Platform 리소스를 위한 Grafana 프로바이더 설정하기](grafana-resources/terraform-app-platform-resources.md) |
| **Cloud Provider Observability** | AWS 계정, Amazon CloudWatch 메트릭 및 리소스 메타데이터 스크레이프 작업, Microsoft Azure 자격 증명을 설정합니다. | Cloud | [Terraform으로 Grafana Cloud의 Cloud Provider Observability 관리하기](cloud-products/terraform-cloud-provider-o11y.md) |
| **대시보드** | 폴더를 생성하고 JSON 소스 코드로 저장된 여러 대시보드를 관리하며, GitHub Actions로 변경 사항을 배포합니다. | Cloud, Enterprise, OSS | [Terraform과 GitHub Actions로 대시보드 생성 및 관리하기](grafana-resources/dashboards-github-action.md) |
| **Fleet Management** | 수집기가 작동하기 전에 미리 등록하고, 등록된 수집기에 원격 어트리뷰트를 추가하고, Fleet Management 앱에서 편집할 수 없는 설정 파이프라인을 생성합니다. | Cloud | [Terraform으로 Grafana Cloud의 Fleet Management 관리하기](cloud-products/terraform-fleet-management.md), [Terraform과 Fleet Management](https://grafana.com/docs/grafana-cloud/send-data/fleet-management/set-up/infrastructure-as-code/terraform/) |
| **Frontend Observability** | Frontend Observability API 토큰을 생성하고, Frontend Observability 앱을 생성하고 가져옵니다. | Cloud | [Terraform으로 Grafana Cloud의 Frontend Observability 관리하기](cloud-products/terraform-frontend-observability.md) |
| **Git Sync** | Git 저장소를 Grafana와 동기화하는 연결 및 저장소 리소스를 생성합니다. | Cloud, Enterprise, OSS | [Terraform으로 Git Sync 설정하기](../git-sync/git-sync-setup/set-up-terraform.md) |
| **Grafana Assistant** | Assistant 규칙, 스킬, 퀵스타트, MCP 서버, 약관 동의를 관리합니다. | Cloud(참고 사항 확인) | [Terraform으로 Grafana Assistant 관리하기](https://grafana.com/docs/grafana-cloud/machine-learning/assistant/configure/terraform/) |
| **Grafana Cloud 통합** | Grafana Cloud 통합의 대시보드와 알림을 설치, 업데이트, 제거합니다. | Cloud | [Terraform으로 통합 설치 및 관리하기](https://grafana.com/docs/grafana-cloud/monitor-infrastructure/integrations/manage-integrations-using-terraform/) |
| **Grafana Cloud 스택** | 서비스 계정과 토큰이 있는 Grafana Cloud 스택을 생성하고 폴더, 데이터 소스, 대시보드를 추가합니다. | Cloud | [Terraform으로 Grafana Cloud 스택 생성 및 관리하기](terraform-cloud-stack.md) |
| **IRM** | 통합과 라우트를 연결하고, 에스컬레이션 체인과 정책을 설정하고, 온콜 일정과 교대 근무를 정의하고, 발신 웹훅과 개인 알림 규칙을 관리합니다. | Cloud | [Terraform으로 Grafana Cloud의 IRM 관리하기](cloud-products/terraform-oncall.md), [코드형 인프라](https://grafana.com/docs/grafana-cloud/alerting-and-irm/irm/set-up/infra-as-code/), [코드형 일정](https://grafana.com/docs/grafana-cloud/alerting-and-irm/irm/on-call-schedules/schedules-as-code/) |
| **Knowledge Graph** | 통지 알림, 억제된 어설션, 사용자 지정 모델 규칙, 로그·트레이스·프로파일 설정, 임곗값, Prometheus 규칙을 관리합니다. | Cloud | [Terraform으로 Grafana Cloud의 Knowledge Graph 관리하기](cloud-products/terraform-knowledge-graph/index.md) |
| **Machine Learning** | 예측, 휴일, 이상치 탐지기와 해당 알림 규칙을 생성합니다. | Cloud | [Terraform으로 Machine Learning 리소스 프로비저닝하기](https://grafana.com/docs/grafana-cloud/ai-tools/machine-learning/additional-configuration/terraform/) |
| **플러그인** | Grafana Cloud 스택에 플러그인을 설치합니다. | Cloud(참고 사항 확인) | [Terraform으로 Grafana Cloud에 플러그인 설치하기](grafana-resources/terraform-plugins.md) |
| **역할 기반 접근 제어** | 사용자와 서비스 계정의 기본 역할을 설정하고, 사용자 지정 역할을 생성하며, 고정 역할 또는 사용자 지정 역할을 사용자, 팀, 서비스 계정에 할당합니다. | Cloud, Enterprise | [Terraform으로 RBAC 프로비저닝하기](../../administration/roles-and-permissions/access-control/rbac-terraform-provisioning/index.md) |
| **저장된 쿼리** | 쿼리 라이브러리에 저장된 쿼리를 생성하고 기존 저장된 쿼리를 Terraform으로 가져옵니다. | Cloud, Enterprise | [Terraform으로 저장된 쿼리 관리하기](grafana-resources/manage-saved-queries.md) |
| **시크릿 관리** | 보안 값을 생성, 교체, 관리하고 이를 저장하는 키퍼를 설정하고 활성화합니다. | Cloud | [Terraform으로 Grafana Cloud의 시크릿 관리하기](cloud-products/terraform-secrets-management.md) |
| **자체 관리형 Grafana** | 서비스 계정 토큰으로 프로바이더를 설정하고 Grafana OSS 또는 Grafana Enterprise 인스턴스에 데이터 소스, 폴더, 대시보드를 추가합니다. | Enterprise, OSS | [Terraform으로 자체 관리형 Grafana 인스턴스 관리하기](terraform-self-managed.md) |
| **SLO** | SLO를 정의하고, 기존 SLO를 Terraform으로 내보내고, Terraform 상태로 가져옵니다. Grafana는 각 SLO의 기록 규칙, 대시보드, 알림을 생성합니다. | Cloud | [Terraform으로 SLO 리소스 프로비저닝하기](https://grafana.com/docs/grafana-cloud/alerting-and-irm/slo/set-up/terraform/) |
| **Workflows** | YAML 정의에서 워크플로를 생성, 업데이트, 삭제합니다. Grafana Workflows는 공개 미리 보기 상태입니다. | Cloud | [Terraform 사용하기](https://grafana.com/docs/grafana-cloud/platform/workflows/as-code/use-terraform/) |

!!! note

    **Grafana Assistant**와 **플러그인**은 Terraform 리소스의 작동 방식 때문에 Grafana Cloud 전용으로 표시되어 있습니다.

    - **Grafana Assistant:** 자체 관리형 Grafana를 Grafana Cloud 스택에 연결하여 [Grafana Assistant](../../ai-tools/grafana-assistant/index.md)를 실행할 수 있지만, Terraform 리소스를 사용하려면 Assistant가 활성화된 Grafana Cloud 스택이 필요합니다.
    - **플러그인:** `grafana_cloud_plugin_installation` 리소스는 Grafana Cloud 스택에서만 작동합니다. 자체 관리형 Grafana에 플러그인을 설치하려면 [플러그인 설치하기](../../administration/plugin-management/plugin-install.md)를 참고하세요.
