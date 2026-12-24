<!-- 원문: https://docs.langchain.com/langsmith/self-host-smithdb-decommission-clickhouse-external | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# 직접 관리하는 외부 ClickHouse 해체하기

직접 운영하는 ClickHouse 배포에서 셀프 호스팅 LangSmith의 연결을 끊은 다음 그 배포를 제거합니다.

이 가이드는 Kubernetes 오퍼레이터가 관리하는 배포나 자체 ClickHouse Cloud 서비스처럼 직접 운영하는 외부 ClickHouse 배포에서 LangSmith의 연결을 끊은 다음 그 배포를 제거합니다. 제거는 자체 도구로 실행합니다. 클러스터 내부 ClickHouse나 LangSmith 관리형 ClickHouse는 [ClickHouse 배포 식별하기](https://docs.langchain.com/langsmith/self-host-smithdb-decommission-clickhouse#identify-your-clickhouse-deployment)를 참고하세요.

[4단계](#step-4-move-the-credentials-into-your-own-secret)를 시작하기 전에 ClickHouse 해체하기의 [1~3단계](https://docs.langchain.com/langsmith/self-host-smithdb-decommission-clickhouse#prepare-every-deployment)를 완료하세요. **Settings** > **Infrastructure** > **Instance**의 **ClickHouse** 섹션에 **Safe to turn off**가 표시되어야 합니다. 각 변경은 프로덕션보다 스테이징 설치에 먼저 적용하세요.

ClickHouse 배포는 [7단계](#step-7-delete-the-clickhouse-data)까지 계속 실행됩니다. 그때까지 롤백은 LangSmith Helm 값만 변경합니다.

## 4단계. 자격 증명을 자체 Secret으로 옮기기 {#step-4-move-the-credentials-into-your-own-secret}

ClickHouse를 비활성화하면 차트는 ClickHouse 자격 증명 Secret을 삭제하지만, 차트가 만든 경우에만 그렇게 합니다. 롤백에는 Helm이 Secret을 다시 만들기 전에 자격 증명이 필요하므로, [롤백 기간](https://docs.langchain.com/langsmith/self-host-smithdb-decommission-clickhouse#before-you-begin)이 끝날 때까지 자신이 소유한 Secret에 보관하세요. `clickhouse.external.existingSecretName`이나 `clickhouse.disableSecretCreation`으로 이미 자체 Secret을 제공하고 있다면 이 단계를 건너뛰고 그 이름을 `CLICKHOUSE_SECRET_NAME`으로 사용하세요.

1. 차트가 관리하는 Secret을 찾습니다.

    ```bash
    kubectl get secret -n NAMESPACE | grep clickhouse
    ```

    그 이름을 `CHART_SECRET_NAME`으로 기록하세요. 예: `langsmith-clickhouse`.

1. 자격 증명을 원하는 이름의 새 Secret으로 복사합니다. 다음 단계에서는 이 이름을 `CLICKHOUSE_SECRET_NAME`이라고 합니다.

    ```bash
    kubectl get secret CHART_SECRET_NAME -n NAMESPACE -o json \
      | jq '{apiVersion, kind, type, data, metadata: {name: "CLICKHOUSE_SECRET_NAME", namespace: .metadata.namespace}}' \
      | kubectl apply -f -
    ```

    이 명령은 모든 키와 값을 복사하고 차트의 레이블과 어노테이션은 뺍니다. 이것이 없으면 Helm은 새 Secret을 자기 것으로 취급하지 않으며 ClickHouse를 비활성화할 때 삭제하지 않습니다.

1. Helm 값에서 새 Secret을 참조하고 릴리스를 적용합니다.

    ```yaml
    clickhouse:
      external:
        existingSecretName: CLICKHOUSE_SECRET_NAME
    ```

1. 모든 LangSmith 파드가 실행 중이고 LangSmith UI에 새 트레이스가 나타나는지 확인합니다.

자세한 내용은 [기존 시크릿 사용하기](self-host-using-an-existing-secret.md)를 참고하세요.

## 5단계. ClickHouse에서 LangSmith 연결 끊기 {#step-5-disconnect-langsmith-from-clickhouse}

LangSmith Helm 값을 다음과 같이 변경하세요.

1. `clickhouse.enabled`와 `clickhouse.external.enabled`를 `false`로 설정합니다. `clickhouse.external.enabled`가 `true`로 남아 있으면 차트가 렌더링을 거부합니다.
1. 롤백할 수 있도록 `clickhouse.external.existingSecretName`을 유지합니다.
1. SmithDB 설정은 변경하지 않습니다.

    ```yaml
    clickhouse:
      enabled: false
      external:
        enabled: false
        existingSecretName: CLICKHOUSE_SECRET_NAME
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

    릴리스를 적용하세요. 아직 ClickHouse 배포는 변경하지 마세요.

## 6단계. 제거 확인하기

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

1. 자격 증명 Secret이 여전히 존재하는지 확인합니다.

    ```bash
    kubectl get secret CLICKHOUSE_SECRET_NAME -n NAMESPACE
    ```

    이 명령은 `CLICKHOUSE_SECRET_NAME`을 나열합니다. 없으면 롤백에 필요하므로, 계속하기 전에 ClickHouse 배포의 자격 증명으로 다시 만드세요.

1. LangSmith UI에 새 트레이스가 나타나는지 확인합니다.

## 7단계. ClickHouse 데이터 삭제하기 {#step-7-delete-the-clickhouse-data}

!!! warning

    이 단계는 ClickHouse 데이터를 **영구적으로** 삭제합니다. 그 뒤에는 롤백할 수 없습니다.

[여러 설치가 ClickHouse 배포를 공유](https://docs.langchain.com/langsmith/self-host-smithdb-decommission-clickhouse#prepare-every-deployment)하면 먼저 모든 설치의 연결을 끊으세요. 그때까지 배포는 계속 실행되며 각 설치를 개별적으로 롤백할 수 있습니다. 배포를 제거하면 그것을 사용하는 모든 설치의 데이터가 삭제됩니다.

마지막 설치의 롤백 기간이 끝나면 ClickHouse 배포를 제거하세요.

1. ClickHouse 클러스터 리소스를 제거하고 해당 파드가 사라질 때까지 기다립니다.
1. Kubernetes 오퍼레이터가 ClickHouse를 관리한다면 오퍼레이터를 마지막에 제거합니다. 오퍼레이터를 먼저 제거하면 클러스터 리소스가 파이널라이저에서 멈출 수 있습니다.
1. StorageClass가 `reclaimPolicy: Retain`을 사용하면 PVC를 삭제한 뒤에도 디스크가 남습니다. 디스크를 삭제하세요.
1. `CLICKHOUSE_SECRET_NAME` Secret을 삭제합니다.
1. 최상위 `commonEnv` 목록에 `CLICKHOUSE_QUERY_ENABLED` 항목이 있으면 제거하고, 다른 항목은 유지한 다음 릴리스를 적용합니다.

## 롤백하기

[7단계](#step-7-delete-the-clickhouse-data)를 완료하기 전까지 롤백할 수 있습니다. 롤백하면 ClickHouse가 다시 활성화되지만 쿼리는 SmithDB에 유지됩니다. ClickHouse가 비활성화된 동안 수집된 트레이스는 SmithDB에만 있습니다.

1. 자격 증명 Secret이 여전히 존재하는지 확인합니다.
1. 다음 Helm 값을 설정하고, `existingSecretName`과 [5단계](#step-5-disconnect-langsmith-from-clickhouse)의 SmithDB 설정은 변경하지 않은 채 릴리스를 적용합니다.

    ```yaml
    clickhouse:
      enabled: true
      query:
        enabled: false
      external:
        enabled: true
    ```

    아무것도 ClickHouse를 읽지 않도록 `clickhouse.query.enabled`를 `false`로 유지하세요.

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
