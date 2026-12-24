<!-- 원문: https://docs.langchain.com/langsmith/byoc-data-plane-cost-gcp | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# GCP 데이터 플레인 비용 추정

SmithDB를 실행하는 LangSmith BYOC 데이터 플레인의 대략적인 Google Cloud 비용으로, 기본 리소스 크기와 샌드박스용 별도 추정치를 담고 있습니다.

!!! warning

    이 수치는 견적이 아니라 추정치입니다. Google Cloud는 예고 없이 가격을 변경합니다. 실제 청구액은 리전, 사용량, 그리고 약정 사용 할인처럼 Google Cloud에서 받는 할인에 따라 달라집니다.

다음은 [GCP의 LangSmith BYOC 데이터 플레인](byoc-architecture-gcp.md)의 대략적인 월 비용입니다. GCP 데이터 플레인은 ClickHouse가 아니라 SmithDB를 실행합니다.

이 추정치는 `us-west1`의 USD 온디맨드 정가와 월 730시간을 사용합니다. Google Cloud가 N2와 N2D VM에 자동으로 적용하는 지속 사용 할인은 포함하지 않습니다. 데이터베이스, Redis, 노드 풀 크기는 새 데이터 플레인의 기본값입니다. 애플리케이션과 SmithDB 노드 수는 LangChain이 운영하는 추적량이 적은 테스트 데이터 플레인을 기준으로 합니다. 추적량이 늘어나 필요해지면 LangSmith가 용량을 늘립니다.

!!! note

    배포가 안전한 운영 한도 안에 있는 한, 필요하면 모든 리소스의 스케일링 용량을 낮출 수 있습니다.

## 대략적인 월 추정치

샌드박스는 이 추정치에서 제외됩니다. [샌드박스 추가 비용](#sandbox-add-on)을 참고하세요.

| 영역 | 대략적인 월 추정치 | 참고 |
| --- | --- | --- |
| GKE 클러스터 관리 | ~\$73 | 시간당 \$0.10인 리전 GKE 클러스터 1개. |
| 시스템 노드 풀 | ~\$455 | 영역마다 하나씩 `n2-standard-4` 노드 3개, 100 GB 균형 있는 영구 디스크 부팅 디스크 사용. |
| 애플리케이션 워커 노드 | \$800–\$1,600 | LangSmith 파드용 `e2-standard-8` 노드 4~8개. GKE 노드 자동 프로비저닝이 만들며 100 GB 표준 영구 디스크 부팅 디스크 사용. |
| SmithDB 노드 | \$637–\$1,274 | SmithDB 쿼리, 수집, 압축 워커용으로 로컬 SSD 2개(750 GB)를 각각 갖춘 `n2-standard-16` 노드 1~2개. 풀은 노드 16개까지 확장됩니다. |
| Cloud SQL for PostgreSQL, LangSmith | ~\$214 | PostgreSQL 18, Enterprise 에디션, `db-custom-2-7680`(vCPU 2개, 7.5 GB), 고가용성, 50 GB SSD 스토리지. |
| Cloud SQL for PostgreSQL, SmithDB 메타스토어 | ~\$195 | PostgreSQL 18, Enterprise 에디션, `db-custom-2-4096`(vCPU 2개, 4 GB), 고가용성, 100 GB SSD 스토리지. |
| Memorystore for Redis Cluster | ~\$46 | 복제본 1개가 있는 샤드 1개: `REDIS_SHARED_CORE_NANO` 노드 2개. |
| 네트워킹 | \$50–\$150 | Cloud NAT, 인그레스 로드 밸런서, LangSmith 컨트롤 플레인으로 가는 Private Service Connect 엔드포인트, 외부 IP 주소, 소량 데이터 처리. |
| Cloud Storage, Secret Manager, Cloud Logging, Cloud Monitoring | \$25–\$200 | 소량 기준치. 트레이스 페이로드, 보존 기간, 로그 양에 따라 늘어납니다. |

샌드박스를 제외한 월 추정 합계: **\$2,495–\$4,207**

### 추정치 참고 사항

- **Cloud SQL**은 고가용성을 위해 기본 인스턴스와 대기 인스턴스 모두에 요금을 매깁니다. 스토리지는 자동으로 늘어나며, 포함된 허용량을 넘는 백업 스토리지에는 추가 비용이 듭니다.
- **SmithDB**는 캐시를 로컬 SSD에 보관합니다. 이는 별도로 청구되는 영구 디스크가 아닙니다. 예를 들어 영역의 재고가 부족해 첫 번째 SmithDB 풀에 노드를 추가할 수 없으면 GKE는 대신 대체 풀을 확장합니다. 순서는 `n2d-standard-16`, `c3-standard-22-lssd`, `c3d-standard-30-lssd`입니다.
- **Cloud NAT**는 VM당 시간당 \$0.0014에 처리한 GB당 \$0.045가 더해집니다.
- **Cloud Logging**은 모든 데이터 플레인 서브넷의 VPC 흐름 로그를 받습니다. 월 무료 허용량을 넘는 수집은 GB 단위로 청구됩니다.

### SmithDB 객체 저장소 요금

SmithDB는 트레이스 데이터를 데이터 플레인의 Cloud Storage 버킷에 저장하며, 요금은 `us-west1`의 Standard 스토리지 기준 월 GB당 \$0.020입니다. 이 수치는 월 약 200만 개의 트레이스를 가정합니다.

| 트레이스당 저장 크기 | 14일 보존 | 400일 보존 |
| --- | --- | --- |
| 10 KB | 연간 \$2 | 연간 \$64 |
| 50 KB | 연간 \$11 | 연간 \$320 |
| 200 KB | 연간 \$45 | 연간 \$1,280 |

SmithDB 인프라에 대한 자세한 내용은 [SmithDB 지원 인프라 준비하기](https://docs.langchain.com/langsmith/self-host-smithdb-infrastructure)를 참고하세요.

## 샌드박스 추가 비용

데이터 플레인에서 샌드박스를 실행한다면 다음 리소스의 예산을 별도로 잡으세요.

| 영역 | 대략적인 월 추정치 | 참고 |
| --- | --- | --- |
| 샌드박스 노드 풀 | \$637–\$1,911 | 로컬 SSD 2개(750 GB)를 각각 갖춘 `n2-standard-16` 노드 1~3개. 풀은 노드를 하나 이상 계속 실행합니다. |
| Memorystore for Redis Cluster | +\$162 | 샌드박스가 파일 시스템 메타데이터를 Redis에 보관하므로 Redis가 `REDIS_STANDARD_SMALL` 노드 2개로 바뀌며, 합계는 월 약 \$208입니다. |
| Cloud Storage | 사용량 기준 | 샌드박스 파일 시스템은 데이터 플레인 버킷에 저장됩니다. |

## 함께 보기

- [Google Cloud 요금 계산기](https://cloud.google.com/products/calculator)
- [Compute Engine VM 요금](https://cloud.google.com/compute/vm-instance-pricing)
- [GKE 요금](https://cloud.google.com/kubernetes-engine/pricing)
- [Cloud SQL 요금](https://cloud.google.com/sql/pricing)
- [Memorystore for Redis Cluster 요금](https://cloud.google.com/memorystore/docs/cluster/pricing)
- [Cloud NAT 요금](https://cloud.google.com/nat/pricing)
- [GCP의 BYOC 아키텍처](byoc-architecture-gcp.md)
- [SmithDB 스케일 구성하기](self-host-smithdb-scale.md)
