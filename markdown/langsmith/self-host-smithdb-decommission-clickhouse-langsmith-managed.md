<!-- 원문: https://docs.langchain.com/langsmith/self-host-smithdb-decommission-clickhouse-langsmith-managed | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# LangSmith 관리형 ClickHouse 해체하기

LangChain 지원팀과 함께 LangSmith 관리형 ClickHouse 서비스를 해체합니다. 지원팀은 롤백을 위해 서비스를 계속 실행한 다음 삭제합니다.

[LangSmith 관리형 ClickHouse](https://docs.langchain.com/langsmith/langsmith-managed-clickhouse) 서비스는 LangChain이 운영하므로 LangChain 지원팀과 함께 해체합니다. 혼자서는 완료할 수 없습니다. LangChain이 언제 ClickHouse를 비활성화해도 되는지 확인해 주고 롤백 기간에 서비스를 계속 실행합니다. 그 뒤 LangChain이 서비스를 삭제합니다. 클러스터 내부 ClickHouse나 직접 관리하는 외부 ClickHouse는 [ClickHouse 배포 식별하기](https://docs.langchain.com/langsmith/self-host-smithdb-decommission-clickhouse#identify-your-clickhouse-deployment)를 참고하세요.

## 역할 분담

| 단계 | 사용자 | LangChain |
|---|---|---|
| [1~3단계](https://docs.langchain.com/langsmith/self-host-smithdb-decommission-clickhouse#prepare-every-deployment) | ClickHouse 읽기를 중단하고 읽기가 없는 상태로 7일을 기다립니다. | **Instance** 페이지와 [`get_clickhouse_reads.sh`](https://docs.langchain.com/langsmith/self-host-smithdb-decommission-clickhouse#step-3-wait-for-7-days-with-no-reads) 스크립트가 모두 ClickHouse 쿼리 로그를 읽을 수 없으면 LangChain 측에서 읽기를 확인합니다. |
| [4단계](#step-4-agree-on-a-schedule-with-langchain) | 지원 포털 요청을 열고, 일정과 롤백 기간을 합의하고, ClickHouse를 비활성화하기 전에 LangChain의 확인을 기다립니다. | 계획을 검토하고 일정과 롤백 기간을 확인합니다. |
| [5단계](#step-5-move-the-credentials-into-your-own-secret)부터 [7단계](#step-7-verify-the-removal)까지 | 자격 증명을 옮기고, ClickHouse를 비활성화하고, 확인합니다. | 없음. |
| [8단계](#step-8-delete-the-clickhouse-data) | LangChain이 서비스를 삭제해도 된다고 확인한 다음 자격 증명 Secret을 삭제합니다. | 서비스를 사용하는 모든 설치의 연결이 끊어진 뒤 관리형 서비스와 그 데이터를 삭제합니다. |
| [롤백하기](#roll-back) | Helm 값을 복원합니다. | 서비스가 여전히 실행 중인지 확인합니다. |

각 변경은 프로덕션보다 스테이징 설치에 먼저 적용하세요.

## 4단계. LangChain과 일정 합의하기 {#step-4-agree-on-a-schedule-with-langchain}

[지원 포털](https://support.langchain.com/)에서 요청을 열고 일정과 [롤백 기간](https://docs.langchain.com/langsmith/self-host-smithdb-decommission-clickhouse#before-you-begin)을 LangChain과 합의하세요. [3단계](https://docs.langchain.com/langsmith/self-host-smithdb-decommission-clickhouse#step-3-wait-for-7-days-with-no-reads)의 7일 대기 중에 요청을 열 수 있습니다.

[여러 설치가 서비스를 공유](https://docs.langchain.com/langsmith/self-host-smithdb-decommission-clickhouse#prepare-every-deployment)하면 서비스 전체에 대해 요청 하나를 열고 그 서비스를 사용하는 모든 설치를 나열하세요. 어느 한 설치에서라도 ClickHouse를 비활성화하기 전에 모든 설치에서 1~3단계를 완료하세요.

1~3단계를 완료하고 **Settings** > **Infrastructure** > **Instance**의 **ClickHouse** 섹션에 **Safe to turn off**가 표시되면, ClickHouse를 비활성화할 준비가 되었다고 요청을 통해 LangChain에 알리세요. LangChain이 일정과 롤백 기간을 확인할 때까지 계속하지 마세요.

관리형 서비스는 [8단계](#step-8-delete-the-clickhouse-data)까지 모든 데이터와 함께 계속 실행되므로 그때까지 롤백할 수 있습니다.

## 5단계. 자격 증명을 자체 Secret으로 옮기기 {#step-5-move-the-credentials-into-your-own-secret}

ClickHouse를 비활성화하면 차트는 ClickHouse 자격 증명 Secret을 삭제하지만, 차트가 만든 경우에만 그렇게 합니다. 롤백에는 Helm이 Secret을 다시 만들기 전에 자격 증명이 필요하므로 자신이 소유한 Secret에 보관하세요. `clickhouse.external.existingSecretName`이나 `clickhouse.disableSecretCreation`으로 이미 자체 Secret을 제공하고 있다면 이 단계를 건너뛰고 그 이름을 `CLICKHOUSE_SECRET_NAME`으로 사용하세요.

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

## 6단계. ClickHouse 비활성화하기 {#step-6-disable-clickhouse}

Helm 값을 다음과 같이 변경하세요.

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

    릴리스를 적용하세요. 관리형 ClickHouse 서비스와 그 데이터는 영향을 받지 않습니다.

## 7단계. 제거 확인하기 {#step-7-verify-the-removal}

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

    이 명령은 `CLICKHOUSE_SECRET_NAME`을 나열합니다. 없으면 롤백에 필요하므로, 계속하기 전에 [지원 포털](https://support.langchain.com/)로 LangChain에 문의해 자격 증명을 받아 다시 만드세요.

1. LangSmith UI에 새 트레이스가 나타나는지 확인합니다.

## 8단계. ClickHouse 데이터 삭제하기 {#step-8-delete-the-clickhouse-data}

!!! warning

    이 단계는 서비스를 사용하는 모든 설치의 ClickHouse 데이터를 **영구적으로** 삭제합니다. 그 뒤에는 롤백할 수 없습니다.

LangChain은 개별 데이터베이스가 아니라 관리형 서비스 전체를 삭제합니다. 여러 설치가 서비스를 공유한다면 먼저 모든 설치에서 ClickHouse를 비활성화하세요. 그때까지 서비스와 모든 데이터는 그대로 유지됩니다.

[4단계](#step-4-agree-on-a-schedule-with-langchain)에서 합의한 롤백 기간이 모든 설치에서 끝나면, LangChain이 서비스를 삭제해도 된다고 지원 요청에서 확인해 주세요. 그러면 LangChain이 서비스와 그 데이터를 삭제합니다. LangChain이 삭제를 확인한 뒤 `CLICKHOUSE_SECRET_NAME` Secret을 삭제하세요.

최상위 `commonEnv` 목록에 `CLICKHOUSE_QUERY_ENABLED` 항목이 있으면 제거하고, 다른 항목은 유지한 다음 릴리스를 적용하세요.

## 롤백하기 {#roll-back}

LangChain이 [8단계](#step-8-delete-the-clickhouse-data)에서 관리형 서비스를 삭제하기 전까지 각 설치를 개별적으로 롤백할 수 있습니다. 롤백하면 ClickHouse가 다시 활성화되지만 쿼리는 SmithDB에 유지됩니다. ClickHouse가 비활성화된 동안 수집된 트레이스는 SmithDB에만 있습니다.

1. 자격 증명 Secret이 여전히 존재하는지 확인합니다.

    ```bash
    kubectl get secret CLICKHOUSE_SECRET_NAME -n NAMESPACE
    ```

1. LangChain이 서비스를 삭제하지 않도록 [지원 포털](https://support.langchain.com/)로 롤백 중이라고 알립니다. LangChain이 서비스가 여전히 실행 중이라고 확인할 때까지 기다리세요.
1. 다음 Helm 값을 설정하고, `existingSecretName`과 [6단계](#step-6-disable-clickhouse)의 SmithDB 설정은 변경하지 않은 채 릴리스를 적용합니다.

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
