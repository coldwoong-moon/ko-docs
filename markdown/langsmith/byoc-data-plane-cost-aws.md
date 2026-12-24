<!-- 원문: https://docs.langchain.com/langsmith/byoc-data-plane-cost-aws | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# AWS 데이터 플레인 비용 추정

SmithDB를 실행하는 LangSmith BYOC 데이터 플레인의 대략적인 AWS 비용과, ClickHouse로 만든 데이터 플레인을 위한 레거시 추정치입니다.

!!! warning

    이 수치는 견적이 아니라 추정치입니다. AWS는 예고 없이 가격을 변경합니다. 실제 청구액은 리전, 사용량, 그리고 Enterprise Discount Program이나 Savings Plan처럼 AWS와 맺은 할인 계약에 따라 달라집니다.

다음은 고객의 AWS 계정에서 실행되는 LangSmith 데이터 플레인의 대략적인 월 비용입니다.

!!! note

    배포가 안전한 운영 한도 안에 있는 한, 필요하면 모든 리소스의 스케일링 용량을 낮출 수 있습니다. 비용에 민감하거나 프로덕션 이전 단계인 배포에서는 Multi-AZ를 끌 수 있습니다. 그러면 월 비용은 낮아지지만 내결함성이 떨어집니다.

=== "SmithDB"

    2026년 10월 21일 이후에 만든 데이터 플레인은 SmithDB만 실행합니다. ClickHouse나 ZooKeeper는 실행하지 않습니다. 이 추정치는 초당 약 10개의 실행과 초당 10개의 쿼리라는 낮은 추적량을 기준으로 합니다. [SmithDB 스케일 구성하기](self-host-smithdb-scale.md)를 참고하세요. 추적량이 늘어나 필요해지면 LangSmith가 용량을 늘립니다.

    | 영역 | 대략적인 월 추정치 | 참고 |
    | --- | --- | --- |
    | RDS PostgreSQL | \$100–\$150 | `db.t4g.medium`, Multi-AZ, 시작 스토리지 50 GB. |
    | ElastiCache Redis | ~\$285 | 샤드 3개에 각각 복제본 1개: `cache.t4g.medium` 노드 6개. |
    | EKS 컨트롤 플레인 | ~\$75 | 표준 시간당 요금의 EKS 클러스터 1개. |
    | 시스템 노드 그룹 | ~\$210 | `m6i.large` 온디맨드 노드 3개. |
    | 애플리케이션 워커 노드 | \$700–\$2,000 | LangSmith 파드용 Karpenter 노드. |
    | EBS 볼륨 | \$40–\$80 | 노드 부팅 디스크. SmithDB 캐시는 별도의 gp3 볼륨이 아니라 노드 디스크를 사용합니다. |
    | 네트워킹 | \$150–\$300 | NAT 게이트웨이, 로드 밸런서, PrivateLink 또는 VPC 엔드포인트, 소량 데이터 처리. |
    | S3, Secrets Manager, CloudWatch | \$50–\$200 | 소량 기준치. 트레이스 페이로드, 로그, 보존 기간에 따라 늘어납니다. |
    | SmithDB 컴퓨팅 | \$1,400–\$2,045 | 하한은 `c6id.8xlarge` 1개와 `c6a.2xlarge` 1개입니다. 상한은 `i3.8xlarge` 1개 또는 `i3.4xlarge` 2개와 `c6a.2xlarge` 1개입니다. 쿼리, 수집, 압축 워커가 더 큰 노드를 사용합니다. |
    | SmithDB 메타스토어 | ~\$120 | RDS PostgreSQL 18, `db.t4g.medium`, Multi-AZ, 100 GB gp3. |
    | SmithDB 버킷 | \$5–\$120 | S3 스토리지 비용. 주로 트레이스 페이로드 크기와 보존 기간에 따라 결정됩니다. |

    월 추정 합계: **\$3,135–\$5,585**

    ### SmithDB 객체 저장소 요금

    | 트레이스당 저장 크기 | 14일 보존 | 400일 보존 |
    | --- | --- | --- |
    | 10 KB | 연간 \$2 | 연간 \$74 |
    | 50 KB | 연간 \$15 | 연간 \$368 |
    | 200 KB | 연간 \$52 | 연간 \$1,472 |

    SmithDB 인프라에 대한 자세한 내용은 [SmithDB 지원 인프라 준비하기](https://docs.langchain.com/langsmith/self-host-smithdb-infrastructure)를 참고하세요.

=== "ClickHouse (deprecated)"

    !!! warning

        ClickHouse는 사용 중단되었으며 LangSmith v0.19에서 지원이 끝납니다. 2026년 10월 21일 이후에 만든 데이터 플레인은 SmithDB만 실행합니다. 이 추정치는 그 날짜 이전에 ClickHouse로 만들었고 아직 SmithDB로 마이그레이션하지 않은 데이터 플레인에 적용됩니다.

    ClickHouse는 복제된 클러스터 대신 단일 노드로도 실행할 수 있습니다. 그러면 월 비용은 낮아지지만 내결함성이 떨어집니다.

    | 영역 | 대략적인 월 추정치 | 참고 |
    | --- | --- | --- |
    | RDS PostgreSQL | \$100–\$150 | `db.t4g.medium`, Multi-AZ, 시작 스토리지 50 GB. |
    | ElastiCache Redis | ~\$285 | 샤드 3개에 각각 복제본 1개: `cache.t4g.medium` 노드 6개. |
    | EKS 컨트롤 플레인 | ~\$75 | 표준 시간당 요금의 EKS 클러스터 1개. |
    | 시스템 노드 그룹 | ~\$210 | `m6i.large` 온디맨드 노드 3개. |
    | 애플리케이션, ClickHouse, ZooKeeper 워커 노드 | \$1,000–\$1,500 | LangSmith 파드와 ClickHouse 파드. |
    | EBS 볼륨 | \$200–\$350 | ClickHouse, ZooKeeper, 노드 볼륨, gp3 성능 설정. |
    | 네트워킹 | \$150–\$300 | NAT 게이트웨이, 로드 밸런서, PrivateLink 또는 VPC 엔드포인트, 소량 데이터 처리. |
    | S3, Secrets Manager, CloudWatch | \$50–\$200 | 소량 기준치. 트레이스 페이로드, 로그, 보존 기간에 따라 늘어납니다. |

    월 추정 합계: **\$2,070–\$3,070**
