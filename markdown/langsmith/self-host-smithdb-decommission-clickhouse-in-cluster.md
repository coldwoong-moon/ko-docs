<!-- 원문: https://docs.langchain.com/langsmith/self-host-smithdb-decommission-clickhouse-in-cluster | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# 클러스터 내부 ClickHouse 해체하기

LangSmith Helm 차트가 실행하는 ClickHouse StatefulSet을 백업하고, 비활성화하고, 제거하며, 필요하면 롤백합니다.

이 가이드는 LangSmith Helm 차트가 클러스터에서 실행하는 ClickHouse StatefulSet을 제거합니다. LangSmith 관리형 ClickHouse나 직접 관리하는 외부 ClickHouse는 [ClickHouse 배포 식별하기](https://docs.langchain.com/langsmith/self-host-smithdb-decommission-clickhouse#identify-your-clickhouse-deployment)를 참고하세요.

[4단계](#step-4-find-the-clickhouse-resources)를 시작하기 전에 ClickHouse 해체하기의 [1~3단계](https://docs.langchain.com/langsmith/self-host-smithdb-decommission-clickhouse#prepare-every-deployment)를 완료했는지 확인하세요. **Settings** > **Infrastructure** > **Instance**의 **ClickHouse** 섹션에 **Safe to turn off**가 표시되어야 합니다. 각 변경은 프로덕션보다 스테이징 설치에 먼저 적용하세요.

## 4단계. ClickHouse 리소스 찾기 {#step-4-find-the-clickhouse-resources}

릴리스 네임스페이스에서 ClickHouse Secret과 PVC를 나열합니다.

```bash
kubectl get secret,pvc -n NAMESPACE | grep clickhouse
```

두 이름을 기록하세요. 다음 단계에서 이 이름을 자리표시자로 사용합니다.

- **`CLICKHOUSE_SECRET_NAME`**: ClickHouse 자격 증명이 들어 있는 Secret. 예: `langsmith-clickhouse`.
- **`CLICKHOUSE_PVC_NAME`**: ClickHouse 데이터가 들어 있는 PVC. 예: `data-langsmith-clickhouse-0`.

직접 제공하지 않으면 차트가 ClickHouse Secret을 만듭니다. Helm 값에 `clickhouse.external.existingSecretName`을 설정했다면 클러스터 내부 ClickHouse에서도 차트가 그 Secret을 대신 사용합니다. 이 경우 그 이름을 `CLICKHOUSE_SECRET_NAME`으로 사용하세요.

## 5단계. 자격 증명과 데이터 백업하기

!!! warning

    ClickHouse를 비활성화하면 차트가 관리하는 StatefulSet, Service, ConfigMap, 자격 증명 Secret이 삭제됩니다. 이 단계의 백업이 없으면 롤백할 수 없습니다.

차트는 자신이 만든 자격 증명 Secret만 삭제합니다. `clickhouse.external.existingSecretName`이나 `clickhouse.disableSecretCreation`으로 자체 Secret을 제공하면 그대로 남지만, 롤백 기간에 변경되거나 제거될 수 있으므로 어쨌든 백업하세요.

1. 자격 증명 Secret을 내보냅니다. 이 명령은 Secret 복원을 막을 수 있는 필드를 제거하고, 롤백할 때 Helm이 Secret을 인계받는 데 사용하는 레이블과 어노테이션은 유지합니다. 파일에 ClickHouse 비밀번호가 들어 있으므로 안전하게 보관하세요.

    ```bash
    kubectl get secret CLICKHOUSE_SECRET_NAME -n NAMESPACE -o json \
      | jq 'del(.metadata.resourceVersion, .metadata.uid, .metadata.creationTimestamp, .metadata.managedFields)' \
      > clickhouse-secret.json
    ```

1. 클라우드 제공자의 볼륨 스냅샷 도구로 `CLICKHOUSE_PVC_NAME`의 스냅샷을 만듭니다. ClickHouse는 그때까지 계속 쓰기를 받으므로 [6단계](#step-6-disable-clickhouse) 직전에 스냅샷을 만드세요.
1. 제공자가 스냅샷이 준비되었다고 보고할 때까지 기다립니다. 준비되기 전에는 계속하지 마세요.

## 6단계. ClickHouse 비활성화하기 {#step-6-disable-clickhouse}

Helm 값에서 `clickhouse.enabled`를 `false`로 설정하고 SmithDB 설정은 변경하지 마세요.

```yaml
clickhouse:
  enabled: false
smithdb:
  enabled: true
  langsmith:
    ingestion:
      enabled: true
    query:
      enabled: true
    migration:
      enabled: false
```

릴리스를 적용하세요. 차트가 ClickHouse StatefulSet, Service, ConfigMap, 차트가 관리하는 자격 증명 Secret을 삭제합니다. LangSmith에는 수집과 쿼리 각각에 적어도 하나의 백엔드가 필요하므로, SmithDB 수집이나 쿼리가 꺼져 있으면 차트가 렌더링을 거부합니다.

`clickhouse.statefulSet.persistentVolumeClaimRetentionPolicy`가 비어 있으면(기본값) Kubernetes는 `CLICKHOUSE_PVC_NAME`을 유지합니다. `whenDeleted: Delete` 정책은 StatefulSet과 함께 PVC를 삭제합니다. 자동 정리(pruning)를 켠 Argo CD로 배포한다면 적용하기 전에 동기화 내용을 검토하고 `CLICKHOUSE_PVC_NAME`이 정리 대상으로 표시되지 않았는지 확인하세요.

## 7단계. 제거 확인하기

1. LangSmith가 더 이상 ClickHouse를 사용하지 않는지 확인합니다.

    ```bash
    curl -s https://LANGSMITH_HOST/api/v1/info | jq '.instance_flags | {ch_query_enabled, ch_ingestion_enabled, sdb_query_enabled, sdb_ingestion_enabled}'
    ```

    출력이 다음과 일치해야 합니다.

    ```json
    {
      "ch_query_enabled": false,
      "ch_ingestion_enabled": false,
      "sdb_query_enabled": true,
      "sdb_ingestion_enabled": true
    }
    ```

1. ClickHouse 파드가 실행되고 있지 않고 PVC가 여전히 존재하는지 확인합니다.

    ```bash
    kubectl get pods -n NAMESPACE | grep clickhouse
    kubectl get pvc CLICKHOUSE_PVC_NAME -n NAMESPACE
    ```

    첫 번째 명령은 파드를 나열하지 않습니다. 두 번째 명령은 `CLICKHOUSE_PVC_NAME`을 나열합니다. PVC가 없으면 스냅샷을 보관하세요. 이제 그것이 ClickHouse 데이터의 유일한 사본입니다.

1. LangSmith UI에 새 트레이스가 나타나는지 확인합니다.

## 8단계. ClickHouse 데이터 삭제하기 {#step-8-delete-the-clickhouse-data}

!!! warning

    이 단계는 ClickHouse 데이터를 **영구적으로** 삭제합니다. 그 뒤에는 롤백할 수 없습니다.

[롤백 기간](https://docs.langchain.com/langsmith/self-host-smithdb-decommission-clickhouse#before-you-begin)이 끝나면 `CLICKHOUSE_PVC_NAME`, 그 스냅샷, `clickhouse-secret.json`을 삭제하세요.

```bash
kubectl delete pvc CLICKHOUSE_PVC_NAME -n NAMESPACE
```

최상위 `commonEnv` 목록에 `CLICKHOUSE_QUERY_ENABLED` 항목이 있으면 제거하고, 다른 항목은 유지한 다음 릴리스를 적용하세요.

## 롤백하기

[8단계](#step-8-delete-the-clickhouse-data)를 완료하기 전까지 롤백할 수 있습니다. 롤백하면 ClickHouse가 다시 활성화되지만 쿼리는 SmithDB에 유지됩니다. ClickHouse가 비활성화된 동안 수집된 트레이스는 SmithDB에만 있습니다.

`CLICKHOUSE_PVC_NAME`이 더 이상 없으면 먼저 같은 이름으로 같은 네임스페이스에 스냅샷에서 복원하세요. StatefulSet은 이름으로 PVC에 바인딩됩니다.

롤백은 다음 Helm 값을 설정합니다. [6단계](#step-6-disable-clickhouse)의 SmithDB 설정은 변경하지 마세요.

```yaml
clickhouse:
  enabled: true
  query:
    enabled: false
```

아무것도 ClickHouse를 읽지 않도록 `clickhouse.query.enabled`를 `false`로 유지하세요.

=== "Plain Helm"

    Helm은 ClickHouse Secret과 StatefulSet을 만들기 전에 차트의 업그레이드 전(pre-upgrade) Job을 실행합니다. 이 Job에는 Secret이 필요하고, ClickHouse 마이그레이션 Job에는 실행 중인 ClickHouse도 필요합니다. 이를 우회하려면 Secret을 직접 복원하고 한 번의 업그레이드에서 ClickHouse 마이그레이션을 건너뛰세요.

    1. Secret을 복원합니다.

        ```bash
        kubectl apply --server-side --field-manager=helm --force-conflicts -f clickhouse-secret.json
        ```

        자체 ClickHouse Secret을 제공했고 그것이 여전히 존재하면 이 단계를 건너뛰세요.

    1. 롤백 값과 `--set backend.clickhouseMigrations.enabled=false`로 릴리스를 업그레이드합니다.
    1. ClickHouse 파드가 준비될 때까지 기다립니다.
    1. 롤백 값만으로 릴리스를 다시 업그레이드합니다.

=== "Argo CD"

    1. Secret을 복원합니다.

        ```bash
        kubectl apply -f clickhouse-secret.json
        ```

        자체 ClickHouse Secret을 제공했고 그것이 여전히 존재하면 이 단계를 건너뛰세요.

    1. 롤백 값을 커밋하고 애플리케이션을 동기화합니다.

마지막 업그레이드나 동기화가 끝나면 롤백을 확인하세요.

1. 10분 안에 `ch-migrations` Job이 완료되었는지 확인합니다. 차트는 Job이 끝나고 10분 뒤에 삭제합니다. 놓쳤다면 릴리스를 다시 적용하세요.

    ```bash
    kubectl get jobs -n NAMESPACE | grep ch-migrations
    ```

1. LangSmith가 다시 ClickHouse에 쓰고 쿼리는 SmithDB에 유지하는지 확인합니다.

    ```bash
    curl -s https://LANGSMITH_HOST/api/v1/info | jq '.instance_flags | {ch_query_enabled, ch_ingestion_enabled, sdb_query_enabled, sdb_ingestion_enabled}'
    ```

    출력이 다음과 일치해야 합니다.

    ```json
    {
      "ch_query_enabled": false,
      "ch_ingestion_enabled": true,
      "sdb_query_enabled": true,
      "sdb_ingestion_enabled": true
    }
    ```

1. LangSmith UI에 새 트레이스가 나타나는지 확인합니다.
