<!-- 원문: https://docs.langchain.com/langsmith/view-usage | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# 사용량 보기

LangSmith에서 볼 수 있는 사용량 데이터, 각 메트릭의 의미, 셀프 호스팅에서 다른 점을 설명합니다.

LangSmith는 [플랜](https://docs.langchain.com/langsmith/pricing-plans)과 [호스팅 유형](platform-setup.md)에 따라 [조직](administration-overview.md)의 사용량을 볼 수 있는 여러 보기를 제공합니다. 이 페이지에서는 어떤 데이터를 볼 수 있는지, 각 메트릭이 무엇을 의미하는지, [셀프 호스팅](self-hosted.md)에 어떤 제한이 적용되는지 설명합니다.

## 사용량 보기 종류

| 보기 | 위치 | 볼 수 있는 사람 | 사용 가능한 플랜 |
|------|-----------------|----------------|-------------------|
| [사용량 그래프](#usage-graph) | Settings > Organization > Usage Dashboard > Monthly Usage | 모든 조직 구성원 | 모든 플랜 |
| [세분화된 사용량](#granular-usage) | Settings > Organization > Usage Dashboard > Granular Usage | 모든 조직 구성원. Sandboxes 하위 탭에는 `organization:billing:read`가 필요함 | 모든 플랜 |
| [계약 사용량](#contract-usage) | Settings > Organization > Contract Usage(Enterprise) 또는 Credit Usage(셀프서비스) | `organization:billing:read`가 있는 구성원(기본적으로 Organization Admin 및 Operator) | Enterprise 및 선불 Gateway Credits가 있는 셀프서비스 Cloud |
| [청구서](#invoices) | Settings > Organization > Invoices | 모든 조직 구성원 | 셀프서비스 Cloud만 |
| [평가자 지출](evaluator-spend.md) | Evaluators 페이지, 평가자 상세 정보 | 모든 워크스페이스 구성원 | 아래의 월간 청구 기간과 별도로 매주 추적되며, 월요일 오전 12시 UTC에 재설정됨 |
| [LLM Gateway 지출](llm-gateway-monitoring.md) | LLM Gateway > Usage | `runs:read-stats` 및 `projects:read`가 있는 워크스페이스 구성원 | Plus 및 Enterprise |

## 사용량 그래프

사용량 그래프는 [조직](administration-overview.md#organizations)의 총 트레이스 소비량을 [워크스페이스](administration-overview.md#workspaces)별로 나누어 보여 줍니다. 현재 청구 기간을 다루며 지출은 표시하지 않습니다. 지출은 청구서를 참고하세요.

**Settings** > **Organization** > **Usage Dashboard**로 이동하여 **Monthly Usage** 탭을 선택합니다.

### 청구 대상 메트릭

| 메트릭 | 집계 대상 |
|--------|----------------|
| **LangSmith Traces (Base Charge)** | 데이터 보존 등급과 관계없이 청구 기간 동안 LangSmith로 전송된 모든 트레이스. |
| **LangSmith Traces (Extended Data Retention Upgrades)** | [확장 보존](usage-and-billing.md#retention-periods)으로 업그레이드된 트레이스. 기본 요금에 더해 청구됩니다. |
| **LangSmith Deployment Runs** | 배포된 LangGraph 에이전트의 엔드투엔드 호출. 가격 세부 정보는 [LangSmith Agent Server 청구](https://docs.langchain.com/langsmith/billing)를 참고하세요. |
| **LangSmith Fleet Runs** | [Fleet](https://docs.langchain.com/langsmith/fleet) 에이전트의 엔드투엔드 호출. Cloud 호스팅 배포와 셀프 호스팅 배포를 별도로 추적합니다. |
| **LangSmith Deployment Nodes Executed** | 배포된 에이전트 전체의 개별 LangGraph 노드 실행. 배포된 에이전트 그래프의 각 단계가 하나의 노드 실행으로 집계됩니다. Cloud 호스팅 배포와 셀프 호스팅 배포를 별도로 추적합니다. |

트레이스 보존 등급에 대한 자세한 내용은 [데이터 보존](usage-and-billing.md#data-retention)을 참고하세요.

!!! note

    사용량 그래프에서는 `tenant_id`라는 용어를 워크스페이스 ID와 같은 뜻으로 사용합니다.

## 계약 사용량

계약 사용량은 조직이 선불 약정을 얼마나 소비했는지 보여 줍니다. Enterprise 조직에는 **Contract Usage**로 표시됩니다. 선불 [Gateway Credits](llm-gateway-credits.md)를 구매한 셀프서비스 Cloud 조직에는 같은 보기가 **Credit Usage**로 표시됩니다.

Enterprise에서는 **Settings** > **Organization** > **Contract Usage**로, 셀프서비스 플랜에서는 **Settings** > **Organization** > **Credit Usage**로 이동합니다.

이 보기에는 다음이 표시됩니다.

- **사용량 요약**: 총사용량, 총 크레딧, 초과 사용량입니다. 사용량이 총 선불 약정을 초과하면 초과 사용이 발생합니다.
- **약정 진행률 표시줄**: 각 약정의 소비 비율과 사용한 금액 및 남은 금액을 보여 주는 시각적 표시입니다. 계약에는 서로 다른 기간(예: 다년 계약의 1년 차와 2년 차)이나 서로 다른 제품에 적용되는 여러 약정이 있을 수 있습니다.
- **월간 사용량 차트**: 계약 기간 안의 월별 사용 금액을 보여 주는 막대 차트입니다.
- **제품 요율**: 이용 권한이 있는 제품과 그 가격을 나타낸 표입니다.

계약 사용량에는 [`organization:billing:read` 권한](https://docs.langchain.com/langsmith/organization-workspace-operations)이 필요합니다. Enterprise 계약이나 선불 Gateway Credits가 있는 조직에만 나타납니다. 셀프 호스팅 인스턴스는 이 보기의 데이터를 `beacon.langchain.com`에서 가져옵니다. 요청과 반환되는 필드는 이그레스 페이지의 [계약 사용량](self-host-egress.md#contract-usage)을 참고하세요.

!!! note

    계약이 같은 청구 주체 아래의 여러 조직에 걸쳐 있으면, 계약 사용량 보기에는 현재 보고 있는 조직만이 아니라 해당하는 모든 조직에서 누적된 **합산** 사용량이 표시됩니다. [세분화된 사용량](#granular-usage)의 범위는 항상 단일 조직이므로, 특정 조직의 세분화된 사용량을 보려면 해당 조직으로 전환하여 따로 확인하세요.

## 청구서

청구서는 **셀프서비스 Cloud 플랜에서만** 볼 수 있습니다. Enterprise Cloud 조직에는 지출을 추적하는 별도의 사용량 보기가 있습니다.

사용량이 지출로 어떻게 환산되는지 보려면 **Settings** > **Organization** > **Invoices**로 이동합니다. 처음 표시되는 청구서는 현재까지 누적된 지출을 반영한 이번 달 청구서의 초안입니다.

## 세분화된 사용량

세분화된 사용량은 선택한 시간 범위의 트레이스, Agent Server, 샌드박스 사용량을 나누어 보여 줍니다. 이를 사용하여 사용량에 따라 팀별로 비용을 배분하세요. 필터, 그룹화, CSV 내보내기는 [UI에서 세분화된 사용량 보기](https://docs.langchain.com/langsmith/granular-usage#view-granular-usage-in-the-ui)를 참고하세요.

## 셀프 호스팅의 제한 사항

셀프 호스팅 LangSmith는 청구 인프라의 차이로 인해 [Cloud](cloud.md)와 다른 사용량 보기를 제공합니다.

| **기능** | **셀프 호스팅 사용 가능 여부** |
|---------|--------------------------|
| 세분화된 사용량 | 사용 가능. 버전 요구 사항은 [세분화된 청구 대상 사용량](https://docs.langchain.com/langsmith/granular-usage)을 참고하세요. |
| 사용량 그래프(총 트레이스) | 온라인 라이선스로 사용 가능. [셀프 호스팅의 총사용량](#aggregate-usage-on-self-hosted)을 참고하세요. |
| 계약 사용량 | 오프라인(에어갭) 모드로 실행하지 않는 한 사용 가능. [청구 텔레메트리](self-host-egress.md#billing-telemetry)를 참고하세요. |
| 청구서 및 결제 관리 | 사용 불가(청구는 LangSmith 외부에서 처리됨) |

### 셀프 호스팅의 총사용량

사용량 그래프는 온라인 라이선스로 Helm 차트 0.9.5 이상을 실행하는 셀프 호스팅에서 사용할 수 있습니다. LangSmith는 조직 사용량 차트를 자동으로 생성하고 동기화하며, 차트는 **Settings** > **Organization** > **Usage Dashboard** > **Monthly Usage**에서 볼 수 있습니다.

- **Usage by Workspace**: 워크스페이스별 트레이스 수(루트 실행)
- **Organization Usage**: 조직 전체의 총 트레이스 수

차트는 새 워크스페이스를 포함하기 위해 5분마다 새로 고쳐지며 편집할 수 없습니다.

오프라인(에어갭) 라이선스를 사용하는 설치 환경에는 사용량 그래프가 표시되지 않습니다. 그래프가 `beacon.langchain.com`에서 데이터를 읽기 때문입니다. 자세한 내용은 [청구 텔레메트리](self-host-egress.md#billing-telemetry)를 참고하세요. 대신 [세분화된 사용량](#granular-usage)을 사용하여 설치 환경에 기록된 사용량을 확인하세요.

프로그래밍 방식으로 트레이스 수에 접근하려면 [조직 전체의 트레이스 수 보기](self-host-organization-charts.md)를 참고하세요.

## 함께 보기

- [세분화된 청구 대상 사용량](https://docs.langchain.com/langsmith/granular-usage)
- [청구 관리하기](https://docs.langchain.com/langsmith/billing)
- [데이터 보존 및 사용량 한도](usage-and-billing.md#data-retention)
- [평가자 지출 추적 및 제한하기](evaluator-spend.md)
- [LLM Gateway 활동 모니터링하기](llm-gateway-monitoring.md)
- [조직 및 워크스페이스 작업](https://docs.langchain.com/langsmith/organization-workspace-operations)
