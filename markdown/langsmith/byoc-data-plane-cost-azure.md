<!-- 원문: https://docs.langchain.com/langsmith/byoc-data-plane-cost-azure | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# Azure 데이터 플레인 비용 추정

SmithDB를 실행하는 LangSmith BYOC 데이터 플레인의 대략적인 Azure 인프라 비용입니다. 예시 노드 수를 사용하고 샌드박스는 제외하며, 추가 요금도 설명합니다.

!!! warning

    이 수치는 견적이 아니라 추정치입니다. Azure는 예고 없이 가격을 변경합니다. 실제 청구액은 리전, 사용량, 할인에 따라 달라집니다. 아래 소계에는 노드 디스크, 네트워킹, 객체 스토리지, 기타 사용 요금이 포함되지 않습니다. 이 소계는 월 청구액 전체가 아닙니다.

다음은 [Azure의 LangSmith BYOC 데이터 플레인](byoc-architecture-azure.md)의 대략적인 월 인프라 비용입니다. Azure 데이터 플레인은 ClickHouse가 아니라 SmithDB를 실행합니다.

이 추정치는 `eastus`의 USD 종량제 가격, Linux VM, 월 730시간을 사용합니다. 데이터베이스와 시스템 노드 크기는 [기본 프로필](byoc-operations-azure.md#instance-sizes)과 같습니다. 애플리케이션과 SmithDB 노드 수는 가정이며 고정된 배포 크기가 아닙니다. AKS 노드 자동 프로비저닝은 각 풀의 한도 안에서 VM 크기와 수를 선택합니다.

## 대략적인 월 추정치

이 예시 예산은 애플리케이션 노드 2~6개, SmithDB 캐시 노드 1개, SmithDB 컴퓨팅 노드 1개를 가정합니다. 각 컴퓨팅 행은 서로 다른 VM 집합을 다룹니다. SmithDB 컴퓨팅은 애플리케이션 노드 추정치에 포함되지 않습니다.

!!! note

    샌드박스는 호스트 컴퓨팅, 스토리지, 비공개 엔드포인트를 포함해 기준치에서 제외됩니다. 이 추정치는 샌드박스가 기본적으로 비활성화되어 있거나 셀프 서비스로 사용을 해제할 수 있다는 뜻이 아닙니다.

| 영역 | 대략적인 월 추정치 | 참고 |
| --- | --- | --- |
| AKS 컨트롤 플레인 | ~\$73 | 시간당 \$0.10인 Standard 티어. |
| 시스템 노드 풀 | ~\$221 | 각각 시간당 \$0.101인 `Standard_D2s_v6` 노드 3개. 노드 디스크는 별도입니다. |
| 애플리케이션 워커 노드 | \$589–\$1,765 | LangSmith 파드용으로 각각 시간당 \$0.403인 `Standard_D8s_v6` 노드 2~6개를 가정합니다. |
| SmithDB 캐시 노드 | ~\$1,455 | 쿼리, 수집, 압축 워커용으로 시간당 \$1.993인 `Standard_D32ds_v6` 1개를 가정합니다. 로컬 NVMe는 VM 가격에 포함됩니다. |
| SmithDB 컴퓨팅 노드 | ~\$294 | 압축 스케줄링과 클러스터 관리자용으로 시간당 \$0.403인 `Standard_D8s_v6` 1개를 가정합니다. |
| PostgreSQL, LangSmith | ~\$267 | PostgreSQL 18, `GP_Standard_D2ds_v4`, 32 GiB 스토리지, 지원되는 곳에서는 영역 중복 대기 서버 포함. 기본 서버와 대기 서버의 컴퓨팅과 스토리지를 포함합니다. |
| PostgreSQL, SmithDB 메타스토어 | ~\$289 | PostgreSQL 18, `GP_Standard_D2ds_v4`, 128 GiB 스토리지, 지원되는 곳에서는 영역 중복 대기 서버 포함. 기본 서버와 대기 서버의 컴퓨팅과 스토리지를 포함합니다. |
| Azure Managed Redis | ~\$95 | `Balanced_B3`, 고가용성 활성화. 각각 시간당 \$0.065인 노드 2개. |
| 노드 디스크 | 추가 비용, 미포함 | 노드가 임시 OS 디스크를 사용하지 않는 경우의 관리형 OS 디스크. SmithDB 캐시는 별도로 청구되는 관리형 캐시 디스크가 아니라 로컬 NVMe를 사용합니다. |
| 네트워킹 | 추가 비용, 미포함 | NAT 게이트웨이, 로드 밸런서, 비공개 엔드포인트, 공개 IP 주소, 데이터 처리, 데이터 전송. |
| Blob 스토리지, Key Vault, DNS, 모니터링 | 추가 비용, 미포함 | 스토리지 용량, 작업, 보존, 그리고 활성화한 진단 로그. |

샌드박스를 제외한, 가격이 산정된 항목의 월 추정 소계: **\$3,283–\$4,460**. 전체 청구액을 추정하려면 위의 추가 요금, 세금, LangSmith 요금을 더하세요.

시스템 노드를 `Standard_D4s_v6` 3개에서 `Standard_D2s_v6` 3개로 줄이면 VM 컴퓨팅에서 월 약 \$221이 절약됩니다. D8s_v5만 사용한 이전 SmithDB 추정치는 전용 NVMe 풀을 반영하지 않습니다. 시스템 노드가 작아졌다고 해서 그것만으로 전체 청구액이 낮아진다고 볼 수는 없습니다.

PostgreSQL 추정치는 vCore 시간당 \$0.089와 프로비저닝된 스토리지 월 GiB당 \$0.115를 사용합니다. 각 서버에는 vCore 2개와 같은 사양의 대기 서버가 있습니다. 스토리지 증가분과 포함된 허용량을 넘는 백업 스토리지에는 추가 비용이 듭니다.

SmithDB 캐시 예시는 vCPU 32개와 메모리 128 GiB를 갖습니다. Azure 전용 파드 요청량은 쿼리가 vCPU 4개와 8 GiB, 수집이 vCPU 4개와 8 GiB, 압축 워커가 각각 vCPU 8개와 16 GiB입니다. 캐시 요청량은 각각 200 GiB, 100 GiB, 그리고 워커당 100 GiB입니다. 이들은 압축 스케줄러와 클러스터 관리자와는 분리된 전용 로컬 NVMe 풀에서 실행됩니다. 복제본 수, 스케줄링 오버헤드, 업그레이드, 부하에 따라 노드가 더 필요할 수 있습니다. 이 예시는 특정 처리량 수준이나 고가용성 SmithDB 노드 배치를 보장하지 않습니다.

네트워킹에서는 NAT 게이트웨이만 해도 데이터 처리 전에 월 약 \$33이 듭니다. 샌드박스 없이 컨트롤 플레인 비공개 접근을 활성화한 경우, 고객 측의 명시적 비공개 엔드포인트 7개는 월 약 \$51입니다. PostgreSQL 2개, Blob 스토리지 2개, Redis, Key Vault, 컨트롤 플레인 접근용입니다. AKS 관리용 비공개 엔드포인트는 LangChain의 구독에서 실행되며 고객의 청구서에 포함되지 않습니다. Standard 로드 밸런서의 첫 규칙 5개는 월 약 \$18.25입니다. 이 요금은 소계에 포함되지 않습니다. Azure 요금 계산기에서 배포에 필요한 리소스와 트래픽을 추가하세요.

## 샌드박스 추가 비용

배포에 샌드박스가 포함된다면 전용 호스트 노드, Blob 스토리지, 비공개 엔드포인트의 예산을 별도로 잡으세요. 예를 들어 `Standard_D16ds_v6` 호스트 1개는 시간당 \$0.997로 **월 약 \$728**입니다. 비공개 엔드포인트에 월 \$7.30이 더해지고, 샌드박스 스토리지와 트래픽 요금도 추가됩니다. 호스트를 추가하면 컴퓨팅 비용이 늘어납니다.

## 함께 보기

- [Azure 소매 가격 API](https://prices.azure.com/api/retail/prices)
- [Azure 요금 계산기](https://azure.microsoft.com/en-us/pricing/calculator/)
- [Azure NAT Gateway 요금](https://azure.microsoft.com/en-us/pricing/details/azure-nat-gateway/)
- [Azure Managed Redis 요금](https://azure.microsoft.com/en-us/pricing/details/managed-redis/)
- [Azure Database for PostgreSQL 요금](https://azure.microsoft.com/en-us/pricing/details/postgresql/flexible-server/)
- [Azure의 BYOC 운영](byoc-operations-azure.md)
- [SmithDB 스케일 구성하기](self-host-smithdb-scale.md)
