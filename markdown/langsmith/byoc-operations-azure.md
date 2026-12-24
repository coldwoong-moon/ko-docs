<!-- 원문: https://docs.langchain.com/langsmith/byoc-operations-azure | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# Azure의 BYOC 운영

인스턴스 크기, 유지 관리 기간, 감사를 포함해 LangChain이 Azure의 LangSmith BYOC 데이터 플레인을 스케일링하고 업그레이드하고 유지 관리하는 방식을 설명합니다.

LangChain은 프로비저닝 이후 업그레이드, 스케일링, 모니터링, 보안 패치를 포함해 Azure 데이터 플레인을 운영합니다. 서비스마다 크기를 정하거나 튜닝할 필요가 없습니다. AWS의 BYOC는 [AWS의 BYOC 운영](byoc-operations-aws.md)을 참고하세요.

운영은 세 가지로 나뉩니다.

- **[LangChain이 관리하는 운영](#langchain-managed-operations)**: LangChain이 대신 수행하는 스케일링, 업그레이드, 유지 관리입니다.
- **[고객이 관리하는 운영](#customer-managed-operations)**: 직접 구성하는 데이터 플레인 설정, 관측 가능성, 감사입니다.
- **[문제 해결](#troubleshooting)**: 문제 해결에 필요할 때 LangChain이 데이터에 접근하는 방식입니다.

## LangChain이 관리하는 운영

### 오토스케일링

LangChain은 부하 변화에 따라 데이터 플레인을 스케일링합니다.

- **상태가 없는 LangSmith 서비스**: KEDA가 각 서비스를 최소 복제본 수와 최대 복제본 수 사이에서 스케일링합니다. 대부분의 서비스는 요청한 리소스의 CPU 70%와 메모리 80%를 목표로 합니다.
- **클러스터 노드**: AKS [노드 자동 프로비저닝](https://learn.microsoft.com/azure/aks/node-autoprovision)이 스케줄링할 수 없는 파드를 위해 용량을 추가하고 사용하지 않는 용량을 제거합니다. 각 노드 풀에는 CPU와 메모리 한도가 있습니다. 일반 풀은 vCPU 100개와 메모리 400 GiB로 제한됩니다. 시스템 노드 풀은 노드 3개를 유지합니다.
- **스토리지**: PostgreSQL 스토리지 자동 증가가 활성화되어 있습니다. Blob 스토리지는 사용량에 따라 늘어나며, 수명 주기 규칙이 보존 티어에 따라 트레이스 페이로드를 만료시킵니다.
- **데이터베이스**: LangChain은 사용량을 모니터링하며 PostgreSQL과 Redis의 크기, 서비스 복제본 수, 노드 풀 한도를 변경할 수 있습니다.

SmithDB는 컴퓨팅과 로컬 NVMe 캐시 스토리지에 전용 노드 풀을 사용합니다. 스토리지 구성과 보존은 [데이터 저장소](byoc-architecture-azure.md#data-stores)와 [데이터 보호](byoc-architecture-azure.md#data-protection)를 참고하세요.

### 고가용성

데이터 플레인은 지원되는 리전에서 영역 중복 PostgreSQL 대기 서버를 사용합니다. Azure Managed Redis에는 고가용성을 위한 복제본이 있습니다. Blob 스토리지는 가용 영역이 있는 리전에서는 영역 중복 스토리지(ZRS)를, 그 밖의 리전에서는 로컬 중복 스토리지(LRS)를 사용합니다.

### 인스턴스 크기

데이터 플레인은 다음 데이터베이스 크기와 시스템 노드 크기로 시작합니다. 다른 크기를 요청하려면 LangChain 팀에 문의하세요.

| 리소스 | 기본 크기 |
| --- | --- |
| PostgreSQL(LangSmith) | PostgreSQL 18, `GP_Standard_D2ds_v4`, 자동 증가하는 32 GiB 스토리지 |
| PostgreSQL(SmithDB 메타스토어) | PostgreSQL 18, `GP_Standard_D2ds_v4`, 자동 증가하는 128 GiB 스토리지 |
| Azure Managed Redis | `Balanced_B3`, 고가용성 활성화, 영속성 비활성화 |
| AKS 시스템 노드 풀 | `Standard_D2s_v6` 노드 3개, 고정 크기 |
| 애플리케이션과 SmithDB 노드 | 각 노드 풀의 한도 안에서 노드 자동 프로비저닝 |

LangSmith 서비스는 다음 리소스 요청량과 오토스케일링 범위로 시작합니다.

| 서비스 | 최소 복제본 | 최대 복제본 | CPU 요청량 | 메모리 요청량 |
| --- | --- | --- | --- | --- |
| Backend | 2 | 20 | 1 | 4 GiB |
| Platform backend | 2 | 20 | 500m | 1 GiB |
| Ingest queue | 2 | 20 | 2 | 4 GiB |
| Queue | 1 | 10 | 1 | 4 GiB |
| Listener | 1 | 10 | 1 | 1500 MiB |
| Host backend | 1 | 10 | 500m | 1000 MiB |
| ACE backend | 1 | 10 | 1 | 2 GiB |
| Presidio | 1 | 10 | 250m | 2 GiB |

### LangSmith 업그레이드

LangSmith 버전 업그레이드는 LangChain이 관리합니다. 서비스는 수평 파드 오토스케일링과 파드 중단 예산을 사용해 파드 교체의 영향을 줄입니다. 업데이트 중 가용성은 서비스의 복제본 수와 사용할 수 있는 클러스터 용량에 따라 달라집니다.

### 지원 서비스 업그레이드

LangChain은 LangSmith 워크로드와 함께 Istio, KEDA 같은 지원 서비스를 관리합니다. Azure 데이터 플레인은 트레이스를 SmithDB에 저장하며 ClickHouse를 실행하지 않습니다.

### Kubernetes 클러스터 업그레이드

AKS는 데이터 플레인의 유지 관리 기간 안에 Kubernetes 패치 버전과 노드 이미지 업데이트를 자동으로 적용합니다. 시스템 노드 풀은 업그레이드 중에 서지(surge) 노드를 사용하므로 파드가 새 용량으로 옮겨 갈 수 있습니다.

## 고객이 관리하는 운영

### 데이터 플레인 설정

Azure 데이터 플레인이 `provisioning` 또는 `active` 상태일 때 [데이터 플레인 설정 업데이트](https://docs.langchain.com/langsmith/smith-api/data_planes/update-data-plane-settings) API로 다음 설정을 변경할 수 있습니다.

| 설정 | 필드 | Azure |
|---------|-------|-------|
| 유지 관리 기간 | `maintenance_window` | 정시에 시작하는 정확히 4시간 길이의 주간 UTC 기간으로, `ddd:HH:00-ddd:HH:00` 형식입니다. 기본값은 `sun:07:00-sun:11:00`입니다. AKS 업그레이드와 PostgreSQL 유지 관리가 이 기간에 이루어집니다. |
| 트레이스 페이로드 보존 | `ttl` | 지원됩니다. 기본적으로 `short_days`는 14, `long_days`는 400입니다. |
| 네트워크 방화벽 | `firewall` | Azure에서는 사용할 수 없습니다. |
| Fleet OIDC | `fleet_oidc` | Azure에서는 사용할 수 없습니다. |

#### 유지 관리 기간

Azure 데이터 플레인에는 UTC 기준으로 매주 4시간의 유지 관리 기간이 있습니다. 기본값은 일요일 07:00–11:00 UTC(`sun:07:00-sun:11:00`)입니다. AKS 업그레이드와 PostgreSQL 유지 관리가 이 기간을 사용합니다.

LangSmith UI의 설정 양식은 AWS 유지 관리 기간만 지원합니다. Azure 데이터 플레인의 유지 관리 기간을 바꾸려면 [데이터 플레인 설정 업데이트](https://docs.langchain.com/langsmith/smith-api/data_planes/update-data-plane-settings) API를 사용하세요.

```bash
curl -X PATCH 'https://azure.api.smith.langchain.com/orgs/current/data-planes/<data-plane-id>' \
  -H 'Content-Type: application/json' \
  -H 'X-API-Key: <api-key>' \
  -H 'X-Organization-Id: <organization-id>' \
  -d '{"maintenance_window": "sun:07:00-sun:11:00"}'
```

### 관측 가능성

데이터 플레인은 Azure Monitor에서 PostgreSQL과 Redis 지표를 읽고 상태 지표를 LangChain에 보고합니다. LangSmith 서비스 로그, 지표, 트레이스는 셀프 호스팅 배포와 같은 방식으로 구성할 수 있습니다. [LangSmith 텔레메트리를 관측 가능성 백엔드로 내보내기](export-backend.md)를 참고하세요.

LangSmith 워크로드를 방해하지 않는 한 자체 관측 가능성 에이전트와 보안 모니터링 에이전트를 배포할 수 있습니다.

### 감사

- **LangSmith 감사 로그**: 데이터 플레인 작업은 데이터 플레인에, 컨트롤 플레인 작업은 컨트롤 플레인에 기록됩니다. [감사 로그](https://docs.langchain.com/langsmith/audit-logs)를 참고하세요.
- **Azure Activity Log**: 고객의 구독에서 LangSmith가 Azure Resource Manager를 호출한 내역을 기록합니다.
- **리소스 로그와 네트워크 로그**: LangSmith는 Azure 진단 설정이나 VNet 흐름 로그를 구성하지 않습니다. AKS 컨트롤 플레인 로그와 감사 로그, Key Vault 감사 로그, PostgreSQL 로그, 네트워크 흐름 로그는 기본적으로 수집되지 않습니다. 수집하려면 진단 설정과 흐름 로그를 구성하세요.

이러한 로그를 검토하고 알림을 구성하는 일은 고객의 책임입니다.

## 문제 해결

LangChain은 위임된 Microsoft Entra 역할로 데이터 플레인의 리소스를 관리합니다. 이 관리 역할은 Blob 스토리지, PostgreSQL, Redis에 대한 데이터 역할을 부여하지 않습니다. 전체 권한 모델은 [접근과 권한](byoc-architecture-azure.md#access-and-permissions)을 참고하세요.

문제 해결에 데이터가 필요하면 고객이 직접 쿼리를 실행한 다음 출력을 검증하고 민감한 내용을 제거해 LangChain과 공유할 수 있습니다. 엔지니어에게 임시 접근 권한이 필요하면 LangChain 팀이 고객과 접근을 조율합니다.

## 함께 보기

- [Azure의 BYOC 아키텍처](byoc-architecture-azure.md)
- [Azure 데이터 플레인 비용 추정](byoc-data-plane-cost-azure.md)
- [BYOC 사용하기](byoc-usage.md)
