<!-- 원문: https://grafana.com/docs/grafana/latest/administration/roles-and-permissions/access-control/plugin-role-definitions/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# Grafana Cloud 앱 플러그인 역할 정의

!!! note

    [Grafana Cloud](https://grafana.com/docs/grafana-cloud)에서 사용할 수 있습니다.

이 페이지에는 Grafana Cloud 앱 플러그인에서 사용할 수 있는 RBAC 역할이 나열되어 있습니다. 플러그인 역할은 특정 플러그인 기능에 대한 접근을 제어하며 사용자, 팀 또는 기본 역할에 할당할 수 있습니다.

앱 플러그인에서 RBAC가 작동하는 방식에 대한 일반 정보는 [앱 플러그인용 RBAC](../rbac-for-app-plugins/index.md)를 참고하세요.

!!! note

    서드파티 플러그인은 자체 RBAC 역할을 정의할 수 있습니다. 이 페이지에서는 Grafana Cloud 앱 플러그인의 역할만 설명합니다. 서드파티 플러그인에서 사용할 수 있는 역할을 알아보려면 해당 플러그인의 문서를 참고하세요.

## 기본 역할별 기본 플러그인 권한

사용자에게 기본 조직 역할(Viewer, Editor 또는 Admin)을 할당하면 기본 플러그인 권한을 자동으로 받습니다. 다음 표에는 각 Grafana Cloud 플러그인의 기본 접근 수준이 요약되어 있습니다.

| 플러그인 | Viewer | Editor | Admin |
| -------------------------------- | --------------------------------------- | ----------------------------------------------------------- | --------------------------------------------- |
| **Adaptive Logs** | 예외 읽기 | 예외 읽기 | 관리자 접근 |
| **Adaptive Metrics** | 권장 사항, 예외 읽기 | 권장 사항, 예외 읽기 | 관리자 접근 |
| **Adaptive Traces** | 권장 사항 읽기 | 권장 사항 읽기 | 관리자 접근 |
| **Agent Observability** | 대화를 제외한 데이터 읽기 | + 대화 읽기, 피드백 쓰기 | 전체 접근 |
| **Application Observability** | 보기 접근 | 보기 접근 | 관리자 접근 |
| **Assistant** | 채팅 접근, 사용자 규칙/빠른 시작 | + MCP 서버, 조사 | + 테넌트 전체 설정 |
| **Cloud Provider** | 읽기 접근 | 읽기 접근 | 공급자별 쓰기 접근 |
| **Cost Attributions** | 어트리뷰션 읽기 | 어트리뷰션 읽기 | 어트리뷰션 읽기 |
| **Cost Management and Billing** | — | — | 전체 접근 |
| **Database Observability** | 읽기 접근 | 읽기 접근 | 관리자 접근 |
| **Fleet Management (Collector)** | 읽기 접근 | 읽기 접근 | 전체 접근 |
| **Frontend Observability** | 앱, 소스 맵 읽기 | + 앱, 소스 맵 쓰기 | + 앱 삭제 |
| **Grafana Auth** | — | — | 접근 정책 쓰기 |
| **IRM** | 모두 읽기 | + 경보 그룹, 일정, 유지 관리, 사용자 설정 쓰기 | + 통합, 에스컬레이션 체인 등 쓰기 |
| **k6** | 설정 읽기 | + 설정 쓰기 | 관리자 접근 |
| **Knowledge Graph** | 어설션 읽기 | + 설정과 규칙 쓰기 | + 전체 쓰기 접근 |
| **Kubernetes Monitoring** | 모두 읽기 | 모두 읽기 | 관리자 접근 |
| **Labels** | 레이블 읽기 | + 레이블 만들기, 편집, 삭제 | + 전체 쓰기 접근 |
| **Machine Learning** | 예측, 이상값, sift 읽기 | + 예측, 이상값, sift 쓰기 | + 전체 쓰기 접근 |
| **Private Data Connect** | — | — | 전체 접근 |
| **Session Replay** | 세션 녹화 보기 | 세션 녹화 보기 | 세션 녹화 보기 |
| **SLO** | SLO 읽기 | SLO 만들기, 편집, 삭제 | + 조직 환경설정 수정 |
| **Synthetic Monitoring** | 검사, 프로브, 경보, 임계값 읽기 | + 검사, 프로브, 경보, 임계값 만들기, 편집, 삭제 | + 접근 토큰 관리 |
| **Workflows** | 워크플로 읽기 | 워크플로 만들기, 편집, 삭제 | 워크플로 만들기, 편집, 삭제 |

!!! note

    위 권한은 사용자의 조직 역할에 따라 자동으로 부여됩니다. 아래에 나열된 플러그인별 역할을 추가로 할당하여 더 세분화된 접근 권한을 부여할 수 있습니다.

## Adaptive Logs 플러그인

플러그인 ID: `grafana-adaptivelogs-app`

| 플러그인 역할 | 설명 |
| ----------------------------------------------------------- | ------------------------------------------------- |
| `plugins:grafana-adaptivelogs-app:admin` | Adaptive Logs의 모든 항목에 대한 읽기/쓰기 접근 |
| `plugins:grafana-adaptivelogs-app:patterns-editor` | 권장 사항과 패턴에 대한 읽기/쓰기 접근 |
| `plugins:grafana-adaptivelogs-app:patterns-reader` | 권장 사항과 패턴에 대한 읽기 접근 |
| `plugins:grafana-adaptivelogs-app:segments-admin` | 세그먼트 만들기 및 조작 |
| `plugins:grafana-adaptivelogs-app:expiring-exemptions-user` | 만료되는 예외 버튼 사용 |
| `plugins:grafana-adaptivelogs-app:plugin-access` | Adaptive Logs 플러그인에 대한 접근 |

## Adaptive Metrics 플러그인

플러그인 ID: `grafana-adaptive-metrics-app`

| 플러그인 역할 | 설명 |
| -------------------------------------------------------- | --------------------------------------------------- |
| `plugins:grafana-adaptive-metrics-app:admin` | Adaptive Metrics의 모든 항목에 대한 읽기/쓰기 접근 |
| `plugins:grafana-adaptive-metrics-app:rules-editor` | 권장 사항과 규칙에 대한 읽기/쓰기 접근 |
| `plugins:grafana-adaptive-metrics-app:rules-reader` | 권장 사항과 규칙에 대한 읽기 접근 |
| `plugins:grafana-adaptive-metrics-app:exemptions-editor` | 권장 사항 예외에 대한 편집 접근 |
| `plugins:grafana-adaptive-metrics-app:exemptions-reader` | 권장 사항 예외에 대한 읽기 접근 |
| `plugins:grafana-adaptive-metrics-app:segments-editor` | 세그먼트에 대한 편집 접근 |
| `plugins:grafana-adaptive-metrics-app:segments-reader` | 세그먼트에 대한 읽기 접근 |
| `plugins:grafana-adaptive-metrics-app:config-editor` | 플러그인 설정에 대한 편집 접근 |
| `plugins:grafana-adaptive-metrics-app:config-reader` | 플러그인 설정에 대한 읽기 접근 |
| `plugins:grafana-adaptive-metrics-app:plugin-access` | Adaptive Metrics 플러그인에 대한 접근 |

## Adaptive Traces 플러그인

플러그인 ID: `grafana-adaptivetraces-app`

| 플러그인 역할 | 설명 |
| ------------------------------------------ | -------------------------------------------------- |
| `plugins:grafana-adaptivetraces-app:admin` | Adaptive Traces의 모든 항목에 대한 읽기/쓰기 접근 |

## Agent Observability 플러그인

플러그인 ID: `grafana-agento11y-app`

| 플러그인 역할 | 설명 |
| --------------------------------------------------------- | ---------------------------------------------------------------------------------------------------- |
| `plugins:grafana-agento11y-app:agento11y-viewer` | Agent Observability 랜딩 페이지와 튜토리얼에 대한 접근 |
| `plugins:grafana-agento11y-app:agento11y-data-reader` | 대화에 대한 접근 없이 대시보드, 트레이스, 모델 카드, 평가 페이지에 대한 읽기 접근 |
| `plugins:grafana-agento11y-app:agento11y-reader` | 대시보드, 대화, 트레이스, 모델 카드, 평가 페이지에 대한 읽기 접근 |
| `plugins:grafana-agento11y-app:agento11y-feedback-writer` | 읽기 역할의 접근과 대화 피드백에 대한 쓰기 접근 |
| `plugins:grafana-agento11y-app:agento11y-admin` | Agent Observability의 모든 항목에 대한 읽기/쓰기 접근 |

## Application Observability 플러그인

플러그인 ID: `grafana-app-observability-app`

| 플러그인 역할 | 설명 |
| ---------------------------------------------- | ------------------------------------------------------------------- |
| `plugins:grafana-app-observability-app:admin` | Application Observability 플러그인의 모든 항목에 대한 읽기/쓰기 접근 |
| `plugins:grafana-app-observability-app:viewer` | Application Observability 플러그인의 보기 접근 |

## Cloud Provider 플러그인

플러그인 ID: `grafana-csp-app`

| 플러그인 역할 | 설명 |
| -------------------------------------- | --------------------------------------------------- |
| `plugins:grafana-csp-app:aws-writer` | Cloud provider 플러그인의 AWS에 대한 읽기/쓰기 접근 |
| `plugins:grafana-csp-app:azure-writer` | Cloud provider 플러그인의 Azure에 대한 읽기/쓰기 접근 |
| `plugins:grafana-csp-app:gcp-writer` | Cloud provider 플러그인의 GCP에 대한 읽기/쓰기 접근 |
| `plugins:grafana-csp-app:reader` | Cloud provider 플러그인의 읽기 접근 |

## Cost Attributions 플러그인

플러그인 ID: `grafana-attributions-app`

| 플러그인 역할 | 설명 |
| ----------------------------------------------------------- | --------------------------------------------------- |
| `plugins:grafana-attributions-app:cost-attributions-viewer` | Cost Attributions 애플리케이션과 해당 데이터 보기 |

## Cost Management and Billing 플러그인

플러그인 ID: `grafana-cmab-app`

| 플러그인 역할 | 설명 |
| --------------------------------------------------- | ------------------------------------------------ |
| `plugins:grafana-cmab-app:full-admin` | 모든 기능에 대한 전체 접근 |
| `plugins:grafana-cmab-app:billing-and-usage-reader` | 청구 및 사용량 데이터에 대한 읽기 전용 접근 |
| `plugins:grafana-cmab-app:invoice-reader` | 청구서, FOCUS 및 사용량 데이터에 대한 읽기 전용 접근 |
| `plugins:grafana-cmab-app:cost-attribution-admin` | 비용 어트리뷰션에 대한 전체 접근 |
| `plugins:grafana-cmab-app:cost-attribution-reader` | 비용 어트리뷰션에 대한 읽기 전용 접근 |
| `plugins:grafana-cmab-app:usage-alerts-admin` | 사용량 경보에 대한 전체 접근 |
| `plugins:grafana-cmab-app:usage-alerts-reader` | 사용량 경보에 대한 읽기 전용 접근 |

## Database Observability 플러그인

플러그인 ID: `grafana-dbo11y-app`

| 플러그인 역할 | 설명 |
| ----------------------------------- | ---------------------------------------------------------------- |
| `plugins:grafana-dbo11y-app:admin` | Database Observability 플러그인의 모든 항목에 대한 읽기/쓰기 접근 |
| `plugins:grafana-dbo11y-app:reader` | Database Observability 플러그인의 모든 항목에 대한 읽기 접근 |

## Easystart / Integrations 플러그인

플러그인 ID: `grafana-easystart-app`

| 플러그인 역할 | 설명 |
| --------------------------------------------------- | ----------------------- |
| `plugins:grafana-easystart-app:integrations-writer` | 통합 관리 |

## Fleet Management(Collector 플러그인)

플러그인 ID: `grafana-collector-app`

| 플러그인 역할 | 설명 |
| ---------------------------------------------------- | ------------------------------------ |
| `plugins:grafana-collector-app:collector-app-admin` | Fleet Management에 대한 전체 접근 |
| `plugins:grafana-collector-app:collector-app-reader` | Fleet Management에 대한 읽기 전용 접근 |

## Frontend Observability 플러그인

플러그인 ID: `grafana-kowalski-app`

| 플러그인 역할 | 설명 |
| ------------------------------------------------------------------------ | ------------------------------------------------------------------- |
| `plugins:grafana-kowalski-app:frontend-observability-admin` | Frontend Observability 플러그인의 모든 항목에 대한 읽기/쓰기 접근 |
| `plugins:grafana-kowalski-app:frontend-observability-editor` | 앱 삭제를 제외한 모든 항목에 대한 읽기/쓰기 접근 |
| `plugins:grafana-kowalski-app:frontend-observability-viewer` | 보기 접근만 가능 |
| `plugins:grafana-kowalski-app:frontend-observability-sourcemap-uploader` | 설정을 읽고 소스맵을 업로드할 수 있는 보기 접근 |

## Grafana Assistant 플러그인

플러그인 ID: `grafana-assistant-app`

| 플러그인 역할 | 설명 |
| ------------------------------------------------------------ | ----------------------------------------------------------------- |
| `plugins:grafana-assistant-app:assistant-admin` | 사용자 및 테넌트 전체의 Assistant 리소스와 설정 관리 |
| `plugins:grafana-assistant-app:assistant-mcp-user` | Grafana Assistant 사용 및 개인 MCP 서버 추가 |
| `plugins:grafana-assistant-app:assistant-user` | 읽기 전용 기능이 있는 Grafana Assistant에 대한 기본 접근 |
| `plugins:grafana-assistant-app:assistant-investigation-user` | Assistant Backend Investigations 사용 |

## Grafana Auth 플러그인

플러그인 ID: `grafana-auth-app`

| 플러그인 역할 | 설명 |
| --------------------------------- | -------------------------------------------------- |
| `plugins:grafana-auth-app:writer` | Grafana Cloud의 접근 정책 쓰기 및 관리 |

## IRM 플러그인

플러그인 ID: `grafana-irm-app`

### 핵심 역할

| 플러그인 역할 | 설명 |
| ------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `plugins:grafana-irm-app:admin` | IRM의 모든 항목에 대한 읽기/쓰기 접근 |
| `plugins:grafana-irm-app:editor` | Admin과 비슷하지만 통합 만들기, 에스컬레이션 체인 만들기, 발신 웹훅 만들기, ChatOps 설정 업데이트, 다른 사용자의 설정 업데이트, 일반 IRM 설정 업데이트는 할 수 없음 |
| `plugins:grafana-irm-app:reader` | IRM의 모든 항목에 대한 읽기 전용 접근 |
| `plugins:grafana-irm-app:oncaller` | IRM의 모든 항목에 대한 읽기 접근과 경보 그룹, 일정, 자신의 설정에 대한 편집 접근 |
| `plugins:grafana-irm-app:notifications-receiver` | 경보 알림 수신 및 자신의 IRM 설정 편집 |
| `plugins:grafana-irm-app:incident-access` | Grafana IRM 인시던트에 대한 접근 |

### 경보 그룹

| 플러그인 역할 | 설명 |
| ---------------------------------------------------- | ---------------------------------------------------------------------------------------- |
| `plugins:grafana-irm-app:alert-groups-reader` | 경보 그룹에 대한 읽기 전용 접근 |
| `plugins:grafana-irm-app:alert-groups-editor` | 경보 그룹에 대한 읽기 접근 + 경보 그룹에 조치(확인, 해결 등)를 취할 수 있는 능력 |
| `plugins:grafana-irm-app:alert-groups-direct-paging` | 새 경보 그룹을 수동으로 만들기(Direct Paging) |

### 통합

| 플러그인 역할 | 설명 |
| --------------------------------------------- | --------------------------------- |
| `plugins:grafana-irm-app:integrations-reader` | 통합에 대한 읽기 전용 접근 |
| `plugins:grafana-irm-app:integrations-editor` | 통합에 대한 읽기/쓰기 접근 |

### 에스컬레이션 체인

| 플러그인 역할 | 설명 |
| -------------------------------------------------- | -------------------------------------- |
| `plugins:grafana-irm-app:escalation-chains-reader` | 에스컬레이션 체인에 대한 읽기 전용 접근 |
| `plugins:grafana-irm-app:escalation-chains-editor` | 에스컬레이션 체인에 대한 읽기/쓰기 접근 |

### 일정

| 플러그인 역할 | 설명 |
| ------------------------------------------ | ------------------------------ |
| `plugins:grafana-irm-app:schedules-reader` | 일정에 대한 읽기 전용 접근 |
| `plugins:grafana-irm-app:schedules-editor` | 일정에 대한 읽기/쓰기 접근 |

### ChatOps

| 플러그인 역할 | 설명 |
| ---------------------------------------- | ------------------------------------- |
| `plugins:grafana-irm-app:chatops-reader` | ChatOps 설정에 대한 읽기 전용 접근 |
| `plugins:grafana-irm-app:chatops-editor` | ChatOps 설정에 대한 읽기/쓰기 접근 |

### 발신 웹훅

| 플러그인 역할 | 설명 |
| -------------------------------------------------- | -------------------------------------- |
| `plugins:grafana-irm-app:outgoing-webhooks-reader` | 발신 웹훅에 대한 읽기 전용 접근 |
| `plugins:grafana-irm-app:outgoing-webhooks-editor` | 발신 웹훅에 대한 읽기/쓰기 접근 |

### 유지 관리

| 플러그인 역할 | 설명 |
| -------------------------------------------- | -------------------------------------------- |
| `plugins:grafana-irm-app:maintenance-reader` | 통합 유지 관리에 대한 읽기 전용 접근 |
| `plugins:grafana-irm-app:maintenance-editor` | 통합 유지 관리에 대한 읽기/쓰기 접근 |

### API 키

| 플러그인 역할 | 설명 |
| ----------------------------------------- | ----------------------------------------------------------------- |
| `plugins:grafana-irm-app:api-keys-reader` | OnCall API 키에 대한 읽기 전용 접근 |
| `plugins:grafana-irm-app:api-keys-editor` | OnCall API 키에 대한 읽기/쓰기 접근 + API를 사용할 수 있는 능력 |

### 사용자 설정

| 플러그인 역할 | 설명 |
| ---------------------------------------------- | ---------------------------------------------------------------------------------- |
| `plugins:grafana-irm-app:user-settings-reader` | 자신의 IRM 사용자 설정에 대한 읽기 전용 접근 |
| `plugins:grafana-irm-app:user-settings-editor` | 자신의 IRM 사용자 설정에 대한 읽기/쓰기 접근 + 다른 IRM 사용자의 기본 정보 보기 |
| `plugins:grafana-irm-app:user-settings-admin` | 자신과 다른 사용자의 IRM 사용자 설정에 대한 읽기/쓰기 접근 |

### 알림 및 일반 설정

| 플러그인 역할 | 설명 |
| ------------------------------------------------------ | ---------------------------------------------- |
| `plugins:grafana-irm-app:notification-settings-reader` | IRM 알림 설정에 대한 읽기 전용 접근 |
| `plugins:grafana-irm-app:notification-settings-editor` | IRM 알림 설정에 대한 읽기/쓰기 접근 |
| `plugins:grafana-irm-app:settings-reader` | IRM 설정에 대한 읽기 전용 접근 |
| `plugins:grafana-irm-app:settings-editor` | IRM 설정에 대한 읽기/쓰기 접근 |

## k6 Cloud 플러그인

플러그인 ID: `k6-app`

| 플러그인 역할 | 설명 |
| ----------------------- | ------------------------------------------- |
| `plugins:k6-app:admin` | k6의 모든 항목에 대한 관리자 접근 |
| `plugins:k6-app:editor` | 제한된 범위로 k6에 대한 읽기/쓰기 접근 |
| `plugins:k6-app:reader` | k6에 대한 읽기 전용 접근 |

## Knowledge Graph 플러그인

플러그인 ID: `grafana-asserts-app`

| 플러그인 역할 | 설명 |
| ---------------------------------------------------- | ------------------------------------------------- |
| `plugins:grafana-asserts-app:knowledge-graph-writer` | Knowledge Graph의 읽기/쓰기/만들기 |
| `plugins:grafana-asserts-app:knowledge-graph-reader` | Knowledge Graph의 모든 항목에 대한 읽기 전용 접근 |
| `plugins:grafana-asserts-app:knowledge-graph-access` | Knowledge Graph에 대한 접근 |

## Kubernetes Monitoring 플러그인

플러그인 ID: `grafana-k8s-app`

| 플러그인 역할 | 설명 |
| -------------------------------- | ---------------------------------------- |
| `plugins:grafana-k8s-app:admin` | k8s 플러그인의 모든 항목에 대한 관리자 접근 |
| `plugins:grafana-k8s-app:reader` | k8s 플러그인에 대한 읽기 전용 접근 |

## Labels 플러그인

플러그인 ID: `grafana-labels-app`

| 플러그인 역할 | 설명 |
| ------------------------------------------ | ------------------------------- |
| `plugins:grafana-labels-app:labels-writer` | 레이블 읽기/쓰기/만들기/삭제 |
| `plugins:grafana-labels-app:labels-reader` | 레이블에 대한 읽기 전용 접근 |

## Machine Learning 플러그인

플러그인 ID: `grafana-ml-app`

| 플러그인 역할 | 설명 |
| ------------------------------------ | -------------------------------------- |
| `plugins:grafana-ml-app:ml-editor` | ML 기능에 대한 읽기 및 쓰기 접근 |
| `plugins:grafana-ml-app:ml-viewer` | ML 기능에 대한 읽기 접근 |
| `plugins:grafana-ml-app:sift-editor` | Sift 기능에 대한 읽기 및 쓰기 접근 |
| `plugins:grafana-ml-app:sift-viewer` | Sift 기능에 대한 읽기 접근 |

## Private Data Connect 플러그인

플러그인 ID: `grafana-pdc-app`

| 플러그인 역할 | 설명 |
| ------------------------------------------------ | --------------------- |
| `plugins:grafana-pdc-app:private-networks-read` | 사설 네트워크 읽기 |
| `plugins:grafana-pdc-app:private-networks-write` | 사설 네트워크 편집 |

## Session Replay 플러그인

플러그인 ID: `grafana-sessionreplay-app`

| 플러그인 역할 | 설명 |
| ----------------------------------------------------- | ------------------------------------------------- |
| `plugins:grafana-sessionreplay-app:recordings-viewer` | Frontend Observability의 세션 녹화 보기 |

## SLO 플러그인

플러그인 ID: `grafana-slo-app`

| 플러그인 역할 | 설명 |
| ------------------------------------ | ------------------------------------------------------------ |
| `plugins:grafana-slo-app:slo-reader` | 폴더 읽기 권한이 있는 폴더의 SLO 보기 |
| `plugins:grafana-slo-app:slo-writer` | 폴더 편집 권한이 있는 폴더의 SLO 관리 |
| `plugins:grafana-slo-app:slo-admin` | SLO Writer 권한과 조직 환경설정을 수정할 수 있는 능력 |

## Synthetic Monitoring 플러그인

플러그인 ID: `grafana-synthetic-monitoring-app`

### 핵심 역할

| 플러그인 역할 | 설명 |
| ------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------ |
| `plugins:grafana-synthetic-monitoring-app:admin` | 검사, 프로브, 경보, 임계값, 접근 토큰을 쓰고 관리하며 플러그인을 활성화/비활성화할 수 있는 전체 접근 |
| `plugins:grafana-synthetic-monitoring-app:editor` | 검사, 프로브, 경보, 임계값 추가, 업데이트, 삭제 |
| `plugins:grafana-synthetic-monitoring-app:reader` | 검사, 프로브, 경보, 임계값, 접근 토큰 읽기 |

### 세분화된 역할

| 플러그인 역할 | 설명 |
| --------------------------------------------------------------- | ------------------------------- |
| `plugins:grafana-synthetic-monitoring-app:checks-reader` | 검사 읽기 |
| `plugins:grafana-synthetic-monitoring-app:checks-writer` | 검사 만들기, 편집, 삭제 |
| `plugins:grafana-synthetic-monitoring-app:probes-reader` | 프로브 읽기 |
| `plugins:grafana-synthetic-monitoring-app:probes-writer` | 프로브 만들기, 편집, 삭제 |
| `plugins:grafana-synthetic-monitoring-app:alerts-reader` | 경보 읽기 |
| `plugins:grafana-synthetic-monitoring-app:alerts-writer` | 경보 만들기, 편집, 삭제 |
| `plugins:grafana-synthetic-monitoring-app:thresholds-reader` | 임계값 읽기 |
| `plugins:grafana-synthetic-monitoring-app:thresholds-writer` | 임계값 읽기 및 편집 |
| `plugins:grafana-synthetic-monitoring-app:access-tokens-writer` | 접근 토큰 만들기 및 삭제 |

## Workflows 플러그인

!!! note

    Grafana Workflows는 현재 [공개 프리뷰](https://grafana.com/docs/release-life-cycle/) 상태입니다.

플러그인 ID: `grafana-workflows-app`

| 플러그인 역할 | 설명 |
| ------------------------------------------------ | -------------------------------------- |
| `plugins:grafana-workflows-app:workflows-reader` | 워크플로 정의 읽기 |
| `plugins:grafana-workflows-app:workflows-writer` | 워크플로 정의 만들기 및 관리 |

## 역할 할당

플러그인 역할은 다음에 할당할 수 있습니다.

- **사용자**: 개별 사용자 계정
- **팀**: 팀의 모든 구성원이 역할을 상속합니다.
- **기본 역할**: Viewer, Editor 또는 Admin 기본 역할에 추가할 수 있습니다.

역할을 할당하려면 다음을 사용하세요.

- **UI**: Administration > Users/Teams > 사용자/팀 선택 > Roles 탭
- **API**: `PUT /api/access-control/users/{userId}/roles` 또는 `PUT /api/access-control/teams/{teamId}/roles`

RBAC 역할 관리에 대한 자세한 내용은 [RBAC 역할 관리하기](../manage-rbac-roles/index.md)를 참고하세요.

## 플러그인 역할 쿼리하기

API를 사용하여 Grafana Cloud 스택에서 사용할 수 있는 플러그인 역할을 쿼리할 수 있습니다.

```bash
curl -s -H "Authorization: Bearer YOUR_SERVICE_ACCOUNT_TOKEN" \
  "https://YOUR_STACK.grafana.net/api/access-control/roles?includeHidden=true" | \
  jq '[.[] | select(.name | startswith("plugins:"))]'
```

## 관련 문서

- [앱 플러그인용 RBAC](../rbac-for-app-plugins/index.md): 앱 플러그인에서 RBAC가 작동하는 방식의 개요
- [폴더 접근 제어](../../folder-access-control/index.md): 폴더와 플러그인 역할이 상호 작용하는 방식
- [RBAC 고정 역할 정의](../rbac-fixed-basic-role-definitions/index.md): Grafana 기능의 고정 역할
- [RBAC 역할 관리하기](../manage-rbac-roles/index.md): 역할 할당을 관리하는 방법
