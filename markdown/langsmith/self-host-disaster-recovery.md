<!-- 원문: https://docs.langchain.com/langsmith/self-host-disaster-recovery | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# 셀프 호스팅 LangSmith의 재해 복구

백업, 복제, 각 데이터 저장소의 복원 절차를 포함해 셀프 호스팅 LangSmith의 재해 복구를 계획하고, 구성하고, 테스트합니다.

이 페이지는 셀프 호스팅 LangSmith 관측 가능성과 평가의 재해 복구(DR)를 계획하고, 구성하고, 운영하는 방법을 설명합니다. 어떤 데이터를 보호해야 하는지, 데이터가 어디에 있는지, 어떻게 백업하는지, 리전 또는 영역 장애 후 플랫폼을 어떻게 복구하는지를 다룹니다.

!!! note

    **공동 책임.** 셀프 호스팅 배포에서는 LangSmith 파드와 모든 지원 데이터 저장소를 포함한 모든 구성 요소의 백업, 복제, 복원 테스트, 복구 절차를 고객이 책임집니다. LangChain은 LangSmith 소프트웨어 자체만 책임집니다. 전체 책임 분담은 [셀프 호스팅 공동 책임 모델](self-hosted-shared-responsibility.md)을 참고하세요.

!!! tip

    이 페이지가 전제하는 아키텍처 기본 요소(상태 비저장 서비스, 큐 하트비트, 정확히 한 번 시맨틱)에 대한 자세한 내용은 [확장성과 복원력](scalability-and-resilience.md)을 참고하세요.

## 복구 대상

셀프 호스팅 LangSmith는 네 개의 상태 저장소를 기반으로 하는 상태 비저장 서비스로 구성됩니다. 복구 계획은 거의 전적으로 상태 저장소에 관한 것입니다. 상태 비저장 서비스는 Helm 차트를 다시 적용해 언제든지 다시 만들 수 있습니다.

| 계층 | 구성 요소 | 상태 | 복구 작업 |
|-------|------------|--------|-----------------|
| LangSmith 서비스 | `langsmith-frontend`, `langsmith-backend`, `langsmith-platform-backend`, `langsmith-queue`, `langsmith-ingest-queue`, `langsmith-playground`, `langsmith-ace-backend` | 상태 비저장 | Helm 차트 다시 설치 |
| PostgreSQL | 운영 데이터: 조직, 워크스페이스, 사용자, API 키, 데이터셋, 프롬프트, 프로젝트, 배포 메타데이터 | **영속** | 백업 또는 복제본에서 복원 |
| ClickHouse | 트레이스와 피드백(대용량 분석 데이터) | **영속** | 백업 또는 복제본에서 복원 |
| Blob 스토리지(S3/GCS/Azure Blob 또는 클러스터 내 RustFS) | 실행 입력, 출력, 오류, 매니페스트, 추가 데이터, 이벤트, 첨부 파일 | **영속** | 버전 관리 버킷 또는 복제본에서 복원. RustFS 볼륨은 다른 클러스터 내 데이터 저장소처럼 백업 |
| Redis(또는 Valkey) | 임시 큐 상태, pub/sub, 캐시, 실행 하트비트 | 임시 | 다시 프로비저닝. 복원 불필요 |
| Kubernetes 객체 | Helm 값, `Secret`, TLS 자료, IRSA / Workload Identity 바인딩 | 구성 | 소스 관리에서 다시 적용하거나 클러스터 상태 백업 |

!!! warning

    모든 영속 데이터 저장소는 함께 보호해야 합니다. Postgres, ClickHouse, Blob 스토리지는 영속 데이터를 보관하는 세 저장소입니다. Redis는 임시 저장소이므로 백업할 필요가 없습니다. ClickHouse와 Blob 스토리지 없이 Postgres를 복원하거나 그 반대로 복원하면 일관되지 않은 설치가 됩니다. Postgres에서 ClickHouse의 실행과 Blob 스토리지의 객체를 가리키는 참조가 분기 지점을 사이에 두고 깨집니다. 항상 조율된 백업을 만들거나, 저장소 간에 서로 가까운 시점 복구(PITR) 대상을 사용하세요.

!!! warning

    위의 Redis 안내는 플랫폼의 캐시와 큐에 적용되며, 샌드박스가 사용하는 JuiceFS 메타데이터 저장소에는 적용되지 않습니다. JuiceFS Redis는 영속적인 파일 시스템 메타데이터를 보관하므로 객체 스토리지와 함께 영속성과 백업이 필요합니다. [샌드박스 스토리지 보호하기](https://docs.langchain.com/langsmith/self-host-sandbox-operations#protect-sandbox-storage)를 참고하세요.

## RPO와 RTO 계획하기

DR 아키텍처를 설계하기 전에 두 가지 목표를 정의하세요.

- **복구 시점 목표(RPO):** 조직이 감내할 수 있는 최대 데이터 손실량으로, 시간으로 측정합니다. 관리형 Postgres PITR을 사용하면 RPO는 보통 5분 미만입니다. 야간 스냅샷만 사용하면 RPO는 최대 24시간이 될 수 있습니다.
- **복구 시간 목표(RTO):** 장애 후 서비스를 복원하는 데 걸릴 수 있는 최대 시간입니다. 웜 상태의 리전 간 복제본은 몇 분의 RTO를 제공할 수 있습니다. 스냅샷에서 콜드 복원하면 특히 ClickHouse 데이터셋이 큰 경우 몇 시간이 걸릴 수 있습니다.

다음 배포 패턴은 세 가지 목표 프로필 중 하나를 가정합니다.

| 프로필 | 일반적인 RPO | 일반적인 RTO | 접근 방식 |
|---------|-------------|-------------|----------|
| 스냅샷 전용 | 6~24시간 | 몇 시간 | 각 저장소의 일일 관리형 백업. 비용이 가장 낮고 복원이 가장 오래 걸립니다. |
| Multi-AZ HA | 몇 초 | 몇 분(영역 장애) | Postgres와 ClickHouse는 다른 AZ의 동기식 대기 서버, Multi-AZ Redis, 영역 중복 Blob 스토리지. 표준 프로덕션 구성입니다. |
| 리전 간 DR | 몇 분~몇 시간 | 몇 시간 | Postgres, ClickHouse, Blob 스토리지의 백업을 두 번째 리전으로 복사하고 필요할 때 복원합니다. Postgres RPO를 더 줄이기 위해 선택적으로 Postgres 리전 간 복제본을 사용합니다. 비용이 가장 높고 Multi-AZ보다 복구가 느리지만 리전 장애로부터 보호합니다. |

## Postgres

LangSmith는 운영 및 트랜잭션 데이터의 기본 저장소로 PostgreSQL을 사용합니다. **Postgres와의 모든 통신은 재시도 가능한 오류에 대해 재시도를 사용하므로**, 장애 조치 중의 짧은 중단은 보통 사용자에게 오류로 드러나지 않습니다. 중단이 길어지면 LangSmith API를 사용할 수 없게 됩니다.

### 관리형 서비스 사용하기

프로덕션에서는 관리형 서비스에서 Postgres를 실행할 것을 강력히 권장합니다. 관리형 서비스는 자동 백업, PITR, HA 장애 조치를 기본으로 제공합니다. 설정은 [외부 Postgres 연결하기](self-host-external-postgres.md)를 참고하세요.

=== "AWS"

    [Amazon RDS for PostgreSQL](https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/CHAP_GettingStarted.CreatingConnecting.PostgreSQL.html)이나 [Aurora PostgreSQL](https://docs.aws.amazon.com/AmazonRDS/latest/AuroraUserGuide/Aurora.Overview.html)을 Multi-AZ 모드로 실행하세요.

    - **백업:** 규정 준수 요건에 맞는 보존 기간(보통 7~35일)으로 [자동 백업](https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/USER_WorkingWithAutomatedBackups.html)을 활성화하세요.
    - **PITR:** 자동 백업에는 보존 기간 내의 PITR이 포함됩니다.
    - **HA:** Multi-AZ 배포는 자동 장애 조치가 되는 동기식 대기 서버를 두 번째 가용 영역에 유지합니다.
    - **리전 간 DR:** Aurora에서는 [Aurora Global Database](https://docs.aws.amazon.com/AmazonRDS/latest/AuroraUserGuide/aurora-global-database.html)를 구성하세요. RDS에서는 [리전 간 읽기 복제본](https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/USER_ReadRepl.XRgn.html)을 사용하거나 자동 스냅샷을 보조 리전으로 복사하세요.
    - **암호화:** 고객 관리형 [KMS](https://aws.amazon.com/kms/) 키로 스토리지 암호화를 활성화하세요.

=== "GCP"

    [고가용성](https://cloud.google.com/sql/docs/postgres/high-availability)을 활성화한 [Cloud SQL for PostgreSQL](https://cloud.google.com/sql/docs/postgres)을 실행하세요.

    - **백업:** PITR과 함께 [자동 백업](https://cloud.google.com/sql/docs/postgres/backup-recovery/backups)을 활성화하세요.
    - **HA:** 리전 인스턴스는 두 번째 영역의 대기 서버로 동기식 복제합니다.
    - **리전 간 DR:** [리전 간 읽기 복제본](https://cloud.google.com/sql/docs/postgres/replication/cross-region-replicas)을 구성하고 리전 장애 시 승격하세요.
    - **암호화:** [Cloud KMS 고객 관리형 암호화 키](https://docs.cloud.google.com/sql/docs/postgres/cmek)를 사용하세요.

=== "Azure"

    영역 중복 HA를 사용하는 [Azure Database for PostgreSQL 유연한 서버](https://learn.microsoft.com/en-us/azure/postgresql/flexible-server/overview)를 실행하세요.

    - **백업:** 지역 중복 백업 스토리지로 [자동 백업](https://learn.microsoft.com/en-us/azure/postgresql/flexible-server/concepts-backup-restore)을 활성화하세요.
    - **HA:** 영역 중복 HA는 다른 가용 영역에 동기식 대기 서버를 유지합니다.
    - **리전 간 DR:** 리전 장애 시 승격할 수 있도록 보조 리전에 [읽기 복제본](https://learn.microsoft.com/en-us/azure/postgresql/flexible-server/concepts-read-replicas)을 사용하세요.

### 클러스터 내 Postgres

번들 차트로 Postgres를 클러스터 안에서 실행해야 한다면 기반 PersistentVolume의 백업은 고객이 책임집니다. CSI 드라이버의 스냅샷 클래스를 사용해 정기적으로 PVC 스냅샷을 만들고, 스냅샷을 객체 스토리지나 다른 리전으로 복사하세요. **프로덕션에서는 이 방법을 권장하지 않습니다.**

## ClickHouse

ClickHouse는 대용량 트레이스와 피드백 데이터를 보관하며 보통 LangSmith 배포에서 가장 큰 데이터 저장소입니다. 비용과 복원 시간에 미치는 영향을 고려해 백업과 복제를 계획해야 합니다.

### 관리형 ClickHouse

복원력 있는 ClickHouse를 갖추는 가장 빠른 방법은 관리형 옵션입니다. [외부 ClickHouse 연결하기](self-host-external-clickhouse.md)를 참고하세요.

- **[LangSmith 관리형 ClickHouse](https://docs.langchain.com/langsmith/langsmith-managed-clickhouse):** LangChain이 백업과 복제를 포함해 ClickHouse 클러스터를 운영합니다. VPC 피어링으로 LangSmith 설치에 연결합니다.
- **[ClickHouse Cloud](https://clickhouse.cloud/):** 백업, 복제, HA를 기본으로 제공합니다. AWS, GCP, Azure 마켓플레이스에서 사용할 수 있습니다.

### 자체 관리형 복제 클러스터

규정 준수나 에어갭을 이유로 ClickHouse를 직접 관리한다면 복제 클러스터를 사용하세요. 단일 노드 ClickHouse 인스턴스는 의미 있는 RPO를 충족할 수 없습니다.

- [Keeper 또는 ZooKeeper](https://clickhouse.com/docs/architecture/replication)를 통한 복제로 다중 노드 ClickHouse 클러스터를 구성하세요.
- 마이그레이션이 처음부터 `Replicated` 테이블 엔진을 만들도록 LangSmith 차트의 `cluster` 값을 설정하세요. **클러스터 설정은 새 스키마에 대해 구성해야 하며**, 나중에 독립형 인스턴스를 클러스터로 변환할 수 없습니다.
- 복제본을 여러 가용 영역에 분산하세요.
- RPO에 맞는 주기로 객체 스토리지에 [`BACKUP TABLE` 또는 `BACKUP DATABASE`](https://clickhouse.com/docs/operations/backup)를 예약하세요. 커뮤니티의 [`clickhouse-backup`](https://github.com/Altinity/clickhouse-backup) 도구도 S3, GCS, Azure Blob을 기본 지원하는 예약 증분 백업에 널리 쓰입니다.
- 리전 간 DR을 위해 백업 버킷을 보조 리전으로 복사하세요. 리전 간 ClickHouse 복제는 자체 관리 배포에서 일반적으로 지원되지 않으며 ClickHouse Cloud도 제공하지 않으므로, 핫 복제본이 아니라 백업/복원 장애 조치 모델을 계획하세요.

복제 구성의 예는 Helm 저장소의 [복제 ClickHouse 예제](https://github.com/langchain-ai/helm/blob/main/charts/langsmith/examples/replicated-clickhouse/README.md)를 참고하세요.

!!! warning

    트레이스 테이블이 크기 때문에 같은 데이터양이라도 ClickHouse 복원은 Postgres 복원보다 훨씬 오래 걸릴 수 있습니다. RTO를 설정할 때 이를 고려하세요. DR 훈련 중에 대표적인 데이터셋으로 복원 시간을 검증하세요.

## Blob 스토리지

[Blob 스토리지](self-host-blob-storage.md)를 활성화했다면(프로덕션에 권장) 실행 입력, 출력, 오류, 매니페스트, 추가 데이터, 이벤트, 첨부 파일이 S3, GCS, Azure Blob Storage에 저장됩니다. 클라우드 Blob 서비스는 설계상 내구성이 있지만, 실수로 인한 삭제와 리전 장애에 대한 보호는 별도로 구성해야 합니다.

=== "AWS"

    - 실수로 인한 삭제와 덮어쓰기로부터 보호하도록 [S3 버전 관리](https://docs.aws.amazon.com/AmazonS3/latest/userguide/Versioning.html)를 활성화하세요.
    - 보안 요건이 높은 버킷에는 [MFA Delete](https://docs.aws.amazon.com/AmazonS3/latest/userguide/MultiFactorAuthenticationDelete.html)를 활성화하세요.
    - 리전 간 DR을 위해 DR 리전의 버킷으로 [리전 간 복제(CRR)](https://docs.aws.amazon.com/AmazonS3/latest/userguide/replication.html)를 구성하세요.
    - WORM(write-once-read-many) 보존에는 [S3 객체 잠금](https://docs.aws.amazon.com/AmazonS3/latest/userguide/object-lock.html)을 사용하세요.
    - [SSE-KMS](https://docs.aws.amazon.com/AmazonS3/latest/userguide/UsingKMSEncryption.html)로 암호화하세요. LangSmith는 특정 KMS 키 ARN을 전달하는 기능을 지원합니다. [KMS 암호화 헤더 지원](self-host-blob-storage.md#kms-encryption-header-support)을 참고하세요.

=== "GCP"

    - 버킷에서 [객체 버전 관리](https://cloud.google.com/storage/docs/object-versioning)를 활성화하세요.
    - 지역 중복성을 위해 [이중 리전 또는 멀티 리전 버킷](https://cloud.google.com/storage/docs/locations)을 사용하세요.
    - 리전 간 DR을 위해 [Storage Transfer Service](https://cloud.google.com/storage-transfer-service)나 복제 정책과 함께 [객체 수명 주기 관리](https://cloud.google.com/storage/docs/lifecycle)를 사용하세요.
    - [고객 관리형 암호화 키(CMEK)](https://cloud.google.com/storage/docs/encryption/customer-managed-keys)로 암호화하세요.

=== "Azure"

    - DR 목표에 맞는 [중복성 계층](https://learn.microsoft.com/en-us/azure/storage/common/storage-redundancy)을 선택하세요. 주 리전 장애 중에 리전 간 읽기 접근이 필요하면 **RA-GRS** 또는 **RA-GZRS**를 사용하세요.
    - [소프트 삭제와 Blob 버전 관리](https://learn.microsoft.com/en-us/azure/storage/blobs/soft-delete-blob-overview)를 활성화하세요.
    - [Key Vault의 고객 관리형 키](https://learn.microsoft.com/en-us/azure/storage/common/customer-managed-keys-overview)로 암호화하세요.

!!! warning

    **DR 버킷에도 TTL 수명 주기 규칙을 유지하세요.** 데이터를 DR 버킷으로 복사한다면 `ttl_s/`, `ttl_l/`, 사용자 지정 `ttl_XXd/` 접두사의 수명 주기 규칙도 복제하세요. 자동화 규칙을 사용한다면 `run_rules/outcomes/`의 30일 규칙도 복제하세요. DR 버킷에 규칙이 없으면 장애 조치 후 데이터가 무기한 보존됩니다. [TTL 구성](self-host-blob-storage.md#ttl-configuration)과 [자동화 결과 보존](self-host-blob-storage.md#automation-outcome-retention)을 참고하세요.

## Redis

Redis는 임시 메타데이터, 큐 상태, 인스턴스 간 pub/sub를 저장합니다. **영속 데이터는 Redis에 저장되지 않으므로 백업할 필요가 없습니다.** Redis와의 통신은 재시도 가능한 오류에 대해 재시도됩니다. 복구 설계는 활성 리전 안에서 Redis의 고가용성을 확보하고 DR 리전에서는 처음부터 다시 프로비저닝하는 것입니다.

- 사용하는 클라우드의 관리형 서비스를 사용하세요: [Amazon ElastiCache](https://aws.amazon.com/elasticache/redis/), [Google Cloud Memorystore](https://cloud.google.com/memorystore), [Azure Cache for Redis](https://azure.microsoft.com/en-us/products/cache).
- Multi-AZ 장애 조치를 활성화하세요.
- 리전 간 DR을 위해 장애 조치 중에 DR 리전에 새 Redis 인스턴스를 프로비저닝하세요. 새 클러스터에서 활성 리전의 Redis URI를 재사용하지 **마세요**.

!!! warning

    각 LangSmith 설치는 자체 전용 Redis 인스턴스를 사용해야 합니다. 어느 시점에든 둘 다 활성화될 수 있는 주 설치와 DR 복제본을 포함해, **두 설치에서 Redis 인스턴스를 공유하지 마세요**. Redis를 공유하면 배포 작업이 잘못된 클러스터로 라우팅됩니다. [외부 Redis 연결하기](self-host-external-redis.md)를 참고하세요.

## Kubernetes 구성과 시크릿

Helm 차트 값, Kubernetes `Secret`, ID 바인딩은 데이터 백업만큼 중요합니다. 완전히 복원하려면 둘 다 필요합니다.

- **Helm 값:** `values.yaml`을 소스 관리에 저장하세요. 환경별 재정의는 따로 추적하세요.
- **이미지 버전:** 복구할 때 같은 소프트웨어 버전이 설치되도록 LangSmith 차트 버전과 이미지 태그를 고정하세요. [셀프 호스팅 업그레이드](self-host-upgrades.md)와 [의존성 버전](self-host-dependency-versions.md)을 참고하세요.
- **시크릿:** LangSmith는 Kubernetes `Secret`에서 데이터베이스, Blob, 라이선스 자격 증명을 읽습니다. 이를 DR 클러스터의 시크릿 관리자([AWS Secrets Manager](https://aws.amazon.com/secrets-manager/), [GCP Secret Manager](https://cloud.google.com/secret-manager), [Azure Key Vault](https://azure.microsoft.com/en-us/products/key-vault/))로 미러링하세요. [기존 시크릿 사용하기](self-host-using-an-existing-secret.md)를 참고하세요.
- **TLS 자료:** LangSmith 인그레스에서 TLS를 종료한다면 인증서와 키를 백업하거나 DR 리전에서 사설 CA로 다시 발급하세요. [사용자 지정 TLS 인증서](self-host-custom-tls-certificates.md)를 참고하세요.
- **IRSA / Workload Identity 바인딩:** DR 리전에서 IAM 역할과 서비스 계정 바인딩을 다시 만드세요. 서비스 계정 ARN과 어노테이션은 리전 범위입니다.
- **라이선스 키:** LangSmith 라이선스 키를 다른 복구 시크릿과 함께 보관하세요.

## 참조 배포 패턴

### Multi-AZ HA를 사용하는 단일 리전(권장 기준선)

프로덕션에 필요한 최소 구성이며 영역 장애로부터 보호합니다. 리전 장애로부터는 보호하지 않습니다.

- 최소 두 개의 가용 영역에 걸친 Kubernetes 노드 풀.
- Multi-AZ HA 모드의 Postgres(RDS Multi-AZ, Cloud SQL HA, 유연한 서버 영역 중복).
- 관리형 서비스 ClickHouse 또는 여러 AZ에 분산된 3노드 복제 클러스터.
- Multi-AZ 장애 조치가 활성화된 Redis.
- 버전 관리가 활성화되고 최소 영역 중복 이상의 중복성 계층을 사용하는 Blob 스토리지.
- 최소 7일 동안 보존되는 모든 데이터 저장소의 일일 스냅샷.

### 리전 간 활성/수동 DR

리전 장애로부터 보호합니다. 비용이 훨씬 많이 들지만 1등급(tier-1) 배포에 적합한 패턴입니다.

- DR 리전의 두 번째 Kubernetes 클러스터. LangSmith Helm 차트를 설치하되 복제본 수를 적게(웜) 또는 0으로(콜드) 축소합니다.
- Postgres 리전 간 복제본(RDS 또는 Aurora 리전 간 복제본, Cloud SQL 리전 간 복제본, Azure 유연한 서버 리전 간 복제본). 장애 조치 시 승격합니다.
- 리전 장애 조치 계획이 있는 ClickHouse Cloud 또는 LangSmith 관리형 ClickHouse, **또는** DR 리전으로 복사하고 장애 조치 시 새 자체 관리 클러스터로 복원하는 ClickHouse 백업. 리전 간 ClickHouse 복제는 일반적으로 지원되지 않으므로(ClickHouse Cloud도 제공하지 않음) 핫 DR 복제본이 아니라 백업/복원을 계획하세요.
- 버전 관리와 일치하는 수명 주기 규칙을 갖춘 DR 버킷으로 복제되는 Blob 스토리지.
- 장애 조치 중에 DR 리전에 새로 프로비저닝하는 Redis.
- 각 리전의 LangSmith 프런트엔드 인그레스를 가리키는 상태 확인과 장애 조치 정책이 있는 [Route 53](https://aws.amazon.com/route53/), [Cloud DNS](https://cloud.google.com/dns), [Azure DNS](https://azure.microsoft.com/en-us/products/dns/)로 관리되는 DNS.

!!! note

    LangSmith는 단일 쓰기 플랫폼입니다. 리전 간 배포는 활성/활성이 아니라 **활성/수동**이어야 합니다. 같은 논리적 설치에 대해 두 리전에 동시에 쓰는 것은 지원되지 않으며 데이터 불일치를 일으킵니다.

## 복구 절차

### 영역 장애 후 복원하기

단일 리전 Multi-AZ 배포에서는 클라우드 제공자가 영역 장애를 자동으로 처리합니다.

1. 관리형 Postgres가 다른 AZ의 대기 서버로 장애 조치합니다. LangSmith 파드는 재시도 후 클러스터 엔드포인트를 통해 다시 연결합니다.
2. 관리형 Redis도 비슷하게 장애 조치합니다. LangSmith 재시도가 자동으로 다시 연결합니다.
3. Kubernetes가 남은 AZ의 정상 노드에 LangSmith 파드를 다시 스케줄링합니다. 노드 풀과 Horizontal Pod Autoscaler 한도가 이 여유분을 허용하는지 확인하세요.
4. SDK에서 테스트 트레이스를 제출하고 UI에 나타나는지 확인해 수집을 검증하세요.

### 리전 장애 후 복원하기

리전 간 장애 조치 런북입니다. 구체적인 인프라에 맞게 조정하세요.

1. **장애 조치 선언하기**

    주 리전을 사용할 수 없는지 확인합니다. 장애 조치를 진행한다는 사실과 예상 RTO를 이해관계자에게 알립니다.

2. **데이터 저장소 승격하기**

    Postgres 리전 간 복제본을 DR 리전의 주 서버로 승격합니다. ClickHouse Cloud나 LangSmith 관리형 ClickHouse에서는 문서화된 리전 장애 조치를 시작합니다. 자체 관리 ClickHouse에서는 최신 백업을 DR 클러스터에 복원합니다(보통 가장 오래 걸리는 단계입니다).

3. **Blob 스토리지 대상 변경하기**

    LangSmith Helm의 `config.blobStorage.bucketName`과 `apiURL`이 DR 버킷을 가리키도록 업데이트합니다. 버킷에 같은 TTL 수명 주기 규칙이 있는지 확인합니다. [Blob 스토리지 구성](self-host-blob-storage.md#configuration)을 참고하세요.

4. **Redis 프로비저닝하기**

    DR 리전에 새 관리형 Redis 인스턴스를 만듭니다. LangSmith Helm의 `redis.external` 값이 이를 가리키도록 업데이트합니다. **주 Redis의 덤프를 가져오지 마세요**. 빈 상태로 프로비저닝하세요.

5. **DR 클러스터 확장하기**

    웜/콜드 상태로 운영 중이라면 LangSmith 배포를 프로덕션 복제본 수로 확장합니다. 소스 관리에서 대기 중인 Helm 값 업데이트를 적용합니다.

6. **스모크 테스트 실행하기**

    테스트 트레이스를 제출하고 ClickHouse와 (Blob 스토리지가 활성화되어 있다면) DR 버킷에 들어가는지 확인합니다. UI를 열어 트레이스, 데이터셋, 프로젝트가 로드되는지 확인합니다. 인증을 검증합니다. [진단](diagnostics-self-hosted.md)을 참고하세요.

7. **DNS 전환하기**

    트래픽을 DR 인그레스로 라우팅하도록 DNS를 업데이트합니다. 이해관계자에게 전환을 알립니다.

8. **장애 복귀 계획하기**

    주 리전이 정상화되면 통제된 장애 복귀를 계획합니다. 보통 유지 보수 기간에 일정을 잡으며, 주 리전을 새 DR 복제본으로 다시 구축한 뒤 다시 전환합니다.

### 스냅샷에서 복원하기

기본 데이터 저장소를 완전히 잃어 스냅샷에서 복원해야 한다면 다음과 같이 하세요.

1. **수집 중지하기**

    복원하는 동안 새 트레이스가 기록되지 않도록 `langsmith-queue`와 `langsmith-ingest-queue`를 0으로 축소합니다.

2. **Postgres 복원하기**

    Postgres 백업을 새 인스턴스에 복원하거나 사고 이전의 최신 타임스탬프로 PITR을 수행합니다. LangSmith Helm의 `postgres.external` 연결 정보가 복원된 인스턴스를 가리키도록 업데이트합니다.

3. **ClickHouse 복원하기**

    Postgres 복원 지점과 시간상 일치하는 가장 최근의 ClickHouse 백업을 복원합니다. 복원 시간은 데이터 크기에 비례합니다.

4. **Blob 스토리지 복원하기**

    Blob 데이터를 잃었다면(드묾) S3/GCS/Azure에서 버전 관리된 객체를 복원하거나 복제된 DR 버킷에서 복사합니다.

5. **수집 재개하기**

    `langsmith-queue`와 `langsmith-ingest-queue`를 프로덕션 복제본 수로 다시 확장합니다. 스모크 테스트 트레이스를 제출하고 저장되는지 확인합니다.

!!! warning

    Postgres, ClickHouse, Blob 스토리지는 항상 가능한 한 가까운 조율된 시점으로 복원하세요. Postgres를 ClickHouse보다 더 최근 시점으로 복원하면 UI에서 끊어진 프로젝트 참조와 누락된 트레이스가 생길 수 있습니다.

## DR 계획 테스트하기

백업의 가치는 마지막으로 성공한 복원만큼입니다. 다음 훈련을 예약하세요.

- **분기별:** Postgres와 ClickHouse 스냅샷을 비프로덕션 환경에 복원하고 [진단 도구](diagnostics-self-hosted.md)와 스모크 트레이스 테스트를 실행합니다. 실제 복원 시간을 측정해 RTO 이내인지 확인합니다.
- **연 2회:** 스테이징 설치를 대상으로 전체 리전 간 장애 조치 훈련을 수행합니다. 복제본을 승격하고, Blob 스토리지 대상을 변경하고, DR 클러스터를 확장하고, 스모크 테스트를 실행하고, 되돌립니다.
- **차트를 업그레이드할 때마다:** 업그레이드 경로가 DR 계획을 무효화하지 않는지 확인합니다(예: 주 서버에만 적용된 스키마 마이그레이션은 DR 복제본에도 복제되어야 합니다). [셀프 호스팅 업그레이드](self-host-upgrades.md)를 참고하세요.

## 관련 페이지

- [셀프 호스팅 SSO의 복구용 관리자 로그인](self-host-sso-recovery.md)
- [확장성과 복원력](scalability-and-resilience.md)
- [셀프 호스팅 공동 책임 모델](self-hosted-shared-responsibility.md)
- [외부 Postgres 연결하기](self-host-external-postgres.md)
- [외부 ClickHouse 연결하기](self-host-external-clickhouse.md)
- [외부 Redis 연결하기](self-host-external-redis.md)
- [Blob 스토리지 활성화하기](self-host-blob-storage.md)
- [셀프 호스팅 업그레이드](self-host-upgrades.md)
- [기존 시크릿 사용하기](self-host-using-an-existing-secret.md)
- [셀프 호스팅 진단](diagnostics-self-hosted.md)
- [AWS 셀프 호스팅 참조 아키텍처](aws-self-hosted.md)
- [GCP 셀프 호스팅 참조 아키텍처](gcp-self-hosted.md)
- [Azure 셀프 호스팅 참조 아키텍처](azure-self-hosted.md)
