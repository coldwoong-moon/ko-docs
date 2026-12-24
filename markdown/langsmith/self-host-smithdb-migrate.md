<!-- 원문: https://docs.langchain.com/langsmith/self-host-smithdb-migrate | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# ClickHouse 기록을 SmithDB로 마이그레이션하기

셀프 호스팅 LangSmith 설치에서 ClickHouse의 과거 데이터를 SmithDB로 옮기는 마이그레이션을 실행합니다.

ClickHouse 기록을 SmithDB로 쿼리할 수 있어야 할 때 이 마이그레이션을 실행하세요. 그럴 필요가 없으면 이 페이지를 건너뛰고 쿼리 전환으로 계속하세요.

!!! note

    이 가이드를 시작하기 전에 [SmithDB와 함께 LangSmith 설치하기](https://docs.langchain.com/langsmith/self-host-smithdb-install)의 1단계부터 4단계까지 완료하세요. 마이그레이션 정리가 끝나면 그 문서로 돌아가 **쿼리를 SmithDB로 전환하기**를 진행하세요.

## 마이그레이션 작동 방식

마이그레이션 Job은 ClickHouse에서 실행을 읽고, SmithDB 객체 스토리지에 기록하고, 결과를 검증하고, 각 배치를 SmithDB 메타스토어로 승격합니다. 마이그레이션 중에만 사용하는 별도의 PostgreSQL 데이터베이스인 TaskDB 덕분에 마이그레이션 파드는 작업을 나누고, 중단에서 복구하고, 처음부터 다시 시작하지 않고 재개할 수 있습니다. TaskDB는 LangSmith PostgreSQL과도, SmithDB 메타스토어와도 별개입니다.

## 범위와 사전 준비

시작하기 전에 다음을 확인하세요.

- 기존 ClickHouse 구성을 변경하지 않고 활성화된 상태로 유지합니다.
- SmithDB 서비스와 이중 수집이 정상이고 새 쓰기가 계속 ClickHouse에 도달하는지 확인합니다.

## 마이그레이션 용량 계획하기

### 마이그레이션 워커 크기 정하기

다음 Helm 제어 항목으로 마이그레이션을 확장하세요.

- **`smithdb.migration.job.parallelism`**: 동시에 실행할 수 있는 마이그레이션 Job 파드 수.
- **`smithdb.migration.job.resources`**: 각 마이그레이션 파드에 할당되는 CPU, 메모리, 임시 스토리지. LangSmith 0.16에서는 이 키가 `smithdb.migration.deployment.resources`입니다.

다음 공식을 어림잡는 기준으로 사용하세요.

```text
estimated allocated vCPUs = historical run count / 5,000,000 / target duration in days
```

마이그레이션 파드당 8 vCPU와 32 GiB라는 차트 기본값에서 시작하고, 32 GiB는 CPU에 비례하는 값이 아니라 실질적인 최솟값으로 생각하세요. 따라서 하루에 1억 개의 실행을 마이그레이션하려면 Job 파드 전체에 약 20개의 할당된 vCPU, 예를 들어 기본 크기의 파드 세 개가 필요합니다. 이는 파드 수나 파드별 리소스가 아니라 총 CPU를 추정한 값입니다. 실제 요구 사항은 데이터와 환경에 따라 다릅니다.

워커 하나만 실행할 수도 있고 TaskDB가 진행 상황을 저장하지만, 기록이 많으면 이 방식으로는 비현실적으로 오래 걸릴 수 있습니다. 추정한 vCPU와 사용 가능한 용량을 바탕으로 병렬성과 파드별 리소스를 함께 정하고, 둘 다 [마이그레이션 활성화하기](#enable-migration) 아래의 값 블록에 설정하세요.

### TaskDB 확장하기

병렬성을 높일 때 TaskDB CPU, 메모리, 활성 연결을 모니터링하고 필요에 따라 `smithdb.migration.taskdb.postgres.statefulSet.resources`를 늘리세요. 주 LangSmith PostgreSQL 데이터베이스나 SmithDB 메타스토어를 TaskDB로 사용하지 마세요.

## 마이그레이션 활성화하기 {#enable-migration}

차트가 관리하는 TaskDB를 사용하려면 LangSmith 네임스페이스에 Secret을 만들고 `postgres_password` 아래에 강력하게 생성한 비밀번호를 넣으세요. 이 비밀번호를 Helm 값이나 소스 관리에 절대 저장하지 마세요. [설치에 기존 시크릿 사용하기](self-host-using-an-existing-secret.md)를 참고하세요. 외부 PostgreSQL을 사용한다면 대신 차트의 외부 TaskDB 설정을 사용하세요.

TaskDB Secret을 참조하고 마이그레이션을 활성화하세요. 아래 블록은 모든 마이그레이션 설정을 한곳에 모은 것입니다. `langsmith` 플래그와 TaskDB Secret은 필수이고, 나머지는 확장할 때만 변경하는 차트 기본값입니다.

??? note "마이그레이션 Helm 값 예시"

    === "LangSmith 0.17"

        ```yaml
        smithdb:
          enabled: true
          langsmith:
            ingestion:
              enabled: true    # required: keep dual ingestion on
            migration:
              enabled: true    # required: runs the migration Job and TaskDB
            query:
              enabled: false   # required: keep queries on ClickHouse until migration completes
          migration:
            job:
              parallelism: 1   # default: raise to run more migration pods
              resources:       # default per pod: 32Gi is a practical minimum
                requests:
                  cpu: "8"
                  memory: "32Gi"
                limits:
                  cpu: "8"
                  memory: "32Gi"
            taskdb:
              postgres:
                auth:
                  existingSecretName: "smithdb-migration-taskdb"   # required for chart-managed TaskDB
                  passwordSecretKey: "postgres_password"
                maxConnectionsPerMigrationPod: 10   # default: server limit is (parallelism + 1) × this
                statefulSet:
                  resources:   # default: raise for high parallelism
                    requests:
                      cpu: "2"
                      memory: "4Gi"
                    limits:
                      cpu: "4"
                      memory: "8Gi"
        ```

    === "LangSmith 0.16"

        ```yaml
        smithdb:
          enabled: true
          langsmith:
            ingestion:
              enabled: true    # required: keep dual ingestion on
            migration:
              enabled: true    # required: runs the migration Job and TaskDB
            query:
              enabled: false   # required: keep queries on ClickHouse until migration completes
          migration:
            job:
              parallelism: 1   # default: raise to run more migration pods
            deployment:
              resources:       # default per pod: 32Gi is a practical minimum
                requests:
                  cpu: "8"
                  memory: "32Gi"
                  ephemeral-storage: "100Gi"
                limits:
                  cpu: "8"
                  memory: "32Gi"
                  ephemeral-storage: "100Gi"
            taskdb:
              postgres:
                auth:
                  existingSecretName: "smithdb-migration-taskdb"   # required for chart-managed TaskDB
                  passwordSecretKey: "postgres_password"
                maxConnectionsPerMigrationPod: 10   # default: server limit is (parallelism + 1) × this
                statefulSet:
                  resources:   # default: raise for high parallelism
                    requests:
                      cpu: "2"
                      memory: "4Gi"
                    limits:
                      cpu: "4"
                      memory: "8Gi"
        ```

평소 워크플로로 차트를 적용하세요. TaskDB와, 완료될 때까지 실행한 뒤 종료하는 일회성 마이그레이션 Job이 만들어집니다.

## 마이그레이션 일시 중지와 재개

마이그레이션을 일시 중지하면 파드는 중지되지만 Job, TaskDB, 마이그레이션 진행 상황은 유지됩니다.

!!! note

    모든 0.17 Helm 차트와 0.16 계열의 0.16.40 이상 버전에서 사용할 수 있습니다.

일시 중지하려면 `smithdb.migration.job.suspend: true`를 설정하고 차트를 적용하세요. `smithdb.langsmith.migration.enabled: true`는 그대로 두세요. 저장된 진행 상황에서 재개하려면 `smithdb.migration.job.suspend: false`를 설정하고 다시 적용하세요.

!!! warning

    `smithdb.langsmith.migration.enabled: false`로 일시 중지하지 마세요. 그러면 Job, 차트가 관리하는 TaskDB, 그리고 기본적으로 마이그레이션 진행 상황이 들어 있는 TaskDB PVC가 제거됩니다.

## 완료 기다리기

과거 데이터 마이그레이션 Job이 Kubernetes 조건 `Complete`를 보고할 때까지 SmithDB 기반 쿼리를 비활성화된 상태로 두세요.

완료된 마이그레이션 Job은 로그를 살펴볼 수 있도록 기본적으로 7일 동안 남습니다. 로그는 진단용일 뿐이며, 마이그레이션이 끝났다는 신호는 `Complete` 조건입니다. 진단에 필요할 때만 TaskDB를 유지하세요. Job이 실패하면 Job과 TaskDB를 보존한 다음 [마이그레이션 Job 실패](self-host-smithdb-troubleshooting.md#migration-job-failures)를 참고하세요.

[SmithDB와 함께 LangSmith 설치하기](https://docs.langchain.com/langsmith/self-host-smithdb-install#step-6-switch-queries-to-smithdb)로 돌아가 **쿼리를 SmithDB로 전환하기** 단계를 완료하세요.
