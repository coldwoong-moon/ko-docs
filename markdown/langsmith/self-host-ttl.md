<!-- 원문: https://docs.langchain.com/langsmith/self-host-ttl | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# TTL과 데이터 보존 활성화하기

셀프 호스팅 LangSmith는 트레이스에 대한 자동 TTL과 데이터 보존을 지원합니다. 데이터 개인정보 보호 규정을 준수하거나, 오래된 트레이스를 자동으로 정리해 스토리지를 줄이는 데 사용하세요. 실행 규칙과 그 밖의 해당 동작이 트레이스의 보존 기간을 자동으로 연장할 수도 있습니다.

!!! note

    **셀프 호스팅 [Enterprise](https://docs.langchain.com/langsmith/pricing-plans) 고객:** UI에서 워크스페이스 수준의 확장 데이터 보존을 구성할 수 있습니다. 환경 변수를 변경할 필요가 없습니다. [확장 보존 정책 사용자 지정하기](https://docs.langchain.com/langsmith/data-purging-compliance#customize-extended-retention-policy)를 참고하세요. 이 페이지의 시스템 전체 TTL 구성도 계속 지원됩니다.

## TTL 구성 우선순위 {#ttl-configuration-precedence}

LangSmith는 트레이스를 얼마나 오래 보관할지 두 단계로 결정합니다. 먼저 트레이스가 속한 보존 등급을 정하고, 다음으로 그 등급에 적용할 기간을 정합니다.

[워크스페이스 보존 제한](https://docs.langchain.com/langsmith/data-purging-compliance#disable-extended-trace-retention)은 새 트레이스의 등급 지정을 재정의하고 새로운 업그레이드를 차단합니다. 활성화되면 프로젝트에 저장된 기본값이 `longlived`여도 새 트레이스는 `shortlived`를 사용합니다. 보존 기간이나 기존 트레이스의 만료 날짜는 바뀌지 않습니다.

워크스페이스가 확장 보존을 허용하면 LangSmith는 다음 순서로 등급을 지정합니다. 위에 있을수록 우선순위가 높습니다.

1. **트레이스 업그레이드**: 실행 규칙이나 그 밖의 해당 동작이 개별 트레이스를 `longlived`로 승격하며, 이는 원래 적용될 등급을 재정의합니다.
2. **환경 등급**: 에이전트 환경에 구성된 등급입니다.
3. **워크스페이스 기본값**: 새 에이전트 환경이 이 등급을 상속합니다. 이를 변경하면 모든 기존 환경에 적용하지 않는 한 새 환경에만 영향을 줍니다.
4. **조직 기본값**: 자체 기본값이 없는 워크스페이스에 적용됩니다.
5. **`shortlived`**: 기본값이 설정되지 않았을 때 사용됩니다.

그런 다음 LangSmith는 지정된 등급의 보존 기간을 결정합니다.

- **`longlived`**: 프로젝트 확장 보존 기간(설정한 경우, [셀프 호스팅용 프로젝트 수준 확장 보존](https://docs.langchain.com/langsmith/data-purging-compliance#project-level-extended-retention-for-self-hosted) 참고), 없으면 워크스페이스 확장 보존 기간(UI에서 설정한 경우), 그것도 없으면 [Helm 구성](#requirements)의 `longlived` 값입니다. UI에서 Base로 설정한 프로젝트에는 자체 기간이 없습니다. 따라서 API로 프로젝트에 기간을 설정하지 않았다면 업그레이드된 트레이스는 워크스페이스 기간을 사용합니다.
- **`shortlived`**: [Helm 구성](#requirements)의 `shortlived` 값입니다.

Helm 차트의 기본값은 `shortlived`가 14일, `longlived`가 400일입니다.

## 요구 사항 {#requirements}

Helm이나 환경 변수 설정으로 보존을 구성하세요.

- **활성화 여부**: 자동 데이터 보존을 활성화하거나 비활성화합니다. 활성화하면 UI에서 기본 조직 및 프로젝트 TTL 등급을 설정하세요([데이터 보존 가이드](usage-and-billing.md#data-retention) 참고).
- **보존 기간**: `shortlived`와 `longlived` 트레이스의 시스템 전체 보존 기간을 설정합니다. 설정한 뒤에는 프로젝트 수준에서 보존을 관리하거나 새 프로젝트의 조직 전체 기본값을 설정하세요.
- **프로젝트별 확장 보존**: v0.18.0부터 사용할 수 있으며 기본으로 비활성화되어 있습니다. 활성화하려면 `config.ttl.perProjectRetention.enabled: true`를 설정하세요. `config.ttl.enabled`도 `true`일 때만 적용됩니다. ClickHouse 설치와 SmithDB 설치 모두에서 동작합니다. SmithDB 설치에서는 같은 플래그가 프로젝트 기간을 SmithDB에 동기화하는 작업도 켭니다. [셀프 호스팅용 프로젝트 수준 확장 보존](https://docs.langchain.com/langsmith/data-purging-compliance#project-level-extended-retention-for-self-hosted)을 참고하세요.
- **확장 보존 기간**(선택 사항): 사용자가 확장 보존에 선택할 수 있는 기간을 일 단위로 설정합니다. [사용자가 고를 수 있는 확장 보존 기간 정하기](#choose-the-extended-retention-periods-users-can-pick)를 참고하세요.

```yaml title="Helm"
config:
  ttl:
    enabled: true
    ttl_period_seconds:
      # -- 400 day longlived and 14 day shortlived
      longlived: "34560000"
      shortlived: "1209600"
    perProjectRetention:
      enabled: true # Optional. Requires v0.18.0 or later.
```

## 사용자가 고를 수 있는 확장 보존 기간 정하기 {#choose-the-extended-retention-periods-users-can-pick}

!!! note

    확장 보존 기간을 구성하려면 LangSmith v0.18.0 이상이 필요합니다.

`config.ttl.longlivedAllowedDays`를 사용자가 워크스페이스와 프로젝트의 확장 보존에 선택할 수 있는 기간(일)으로 설정하세요. 2년처럼 기본 옵션에 없는 기간을 제공하는 데 사용합니다.

```yaml title="Helm"
config:
  ttl:
    enabled: true
    ttl_period_seconds:
      longlived: "34560000" # 400 days
      shortlived: "1209600"
    longlivedAllowedDays: [30, 90, 180, 365, 730]
```

이 구성에서 사용자는 30, 90, 180, 365, 400, 730일 중에서 선택합니다.

- **목록의 값**: 30, 90, 180, 365, 730일.
- **`longlived` 기간**: 400일. 목록에 없더라도 LangSmith가 항상 제공합니다.

`longlived` 기간은 제한이 아니라 기본값입니다. 자체 기간이 없는 워크스페이스와 프로젝트가 이를 사용하며, 사용자는 이보다 긴 목록 값을 선택할 수 있습니다.

`longlivedAllowedDays`가 없으면 사용자는 30, 60, 90, 120, 150, 180, 240, 300, 365, 400일 중 `longlived` 기간 이하의 값과 `longlived` 기간 자체에서 선택합니다.

목록은 다음 규칙을 따라야 하며, 그렇지 않으면 Helm 차트와 LangSmith가 거부합니다.

- 값은 최대 10개.
- 각 값은 14일 이상.

각 값에는 해당 `ttl_<N>d/` 접두사에 대한 자체 Blob 스토리지 수명 주기 규칙이 필요합니다. 그 규칙이 없으면 해당 접두사 아래의 Blob 데이터는 절대 삭제되지 않습니다. [사용자 지정 보존 접두사](https://docs.langchain.com/langsmith/self-host-blob-storage#custom-retention-prefixes)를 참고하세요.

## ClickHouse TTL 정리 작업

버전 0.11부터 ClickHouse의 내장 TTL 메커니즘이 정리하지 못했을 수 있는 만료된 데이터를 삭제하는 크론 작업이 주말에 실행됩니다.

!!! warning

    이 작업은 ClickHouse 성능에 영향을 줄 수 있는 비용이 큰 작업인 **뮤테이션**(`ALTER TABLE DELETE`)을 사용합니다. 사용량이 적은 시간(밤과 주말)에만 실행하세요. **동시 활성** 뮤테이션 **1개**(기본값)로 테스트했을 때는 CPU, 메모리, 지연 시간이 크게 늘지 않았습니다.

### 기본 일정

기본적으로 정리 작업은 다음 시간에 실행됩니다.

- **토요일**: UTC 오후 8시와 오후 10시.
- **일요일**: UTC 오전 0시, 오전 2시, 오전 4시.

### 작업 비활성화하기

정리 작업을 완전히 비활성화하려면 다음과 같이 하세요.

```yaml
queue:
  deployment:
    extraEnv:
      - name: "ENABLE_CLICKHOUSE_TTL_CLEANUP_CRON"
        value: "false"
```

### 일정 구성하기

크론 표현식을 수정해 정리 작업이 실행되는 시간을 사용자 지정합니다.

```yaml
queue:
  deployment:
    extraEnv:
      # UTC: Sunday 12am/2am/4am
      - name: "CLICKHOUSE_TTL_CLEANUP_CRON_WEEKEND_MORNING"
        value: "0 0,2,4 * * 0"
      # UTC: Saturday 8pm/10pm
      - name: "CLICKHOUSE_TTL_CLEANUP_CRON_WEEKEND_EVENING"
        value: "0 20,22 * * 6"
```

!!! tip

    단일 크론 일정을 사용하려면 `CLICKHOUSE_TTL_CLEANUP_CRON_WEEKEND_EVENING`과 `CLICKHOUSE_TTL_CLEANUP_CRON_WEEKEND_MORNING`을 같은 값으로 설정하세요. 작업 잠금이 실행이 겹치는 것을 막습니다.

### 파트당 최소 만료 행 수 구성하기

작업은 테이블을 한 번에 하나씩 처리합니다. 각 테이블 안에서 파트를 스캔하고, 만료된 행이 최소 개수 이상 있는 파트에서 데이터를 삭제합니다. 이 임계값은 효율성과 철저함 사이의 균형을 맞춥니다.

- **너무 낮음**: 아주 적은 데이터를 지우려고 파트 전체를 스캔합니다(비효율적).
- **너무 높음**: 만료된 데이터가 상당히 많은 파트를 건너뜁니다.

```yaml
queue:
  deployment:
    extraEnv:
      - name: "CLICKHOUSE_TTL_CRON_MIN_EXPIRED_ROWS_PER_PART"
        value: "100000" # 100k expired rows
```

#### 만료된 행 확인하기

다음 쿼리를 실행해 테이블 파트별 만료된 행을 확인한 다음 최솟값을 조정하세요.

```sql
-- Query for Runs table. For other tables, replace 'ttl_seconds' with 'trace_ttl_seconds'
SELECT
    _part,
    count() AS expired_rows
FROM runs
WHERE trace_first_received_at IS NOT NULL
AND ttl_seconds IS NOT NULL
AND toDateTime(assumeNotNull(trace_first_received_at) + toIntervalSecond(assumeNotNull(ttl_seconds))) < now()
GROUP BY _part
ORDER BY expired_rows DESC
```

### 최대 활성 뮤테이션 수 구성하기

삭제 작업은 100 GB 파트에 약 50분이 걸릴 수 있습니다. 정리 속도를 높이려면 동시 뮤테이션 수를 늘리세요.

```yaml
queue:
  deployment:
    extraEnv:
      - name: "CLICKHOUSE_TTL_CRON_MAX_ACTIVE_MUTATIONS"
        value: "1"
```

!!! warning

    동시 `DELETE` 작업이 많아지면 삽입과 읽기가 크게 느려질 수 있습니다. 삽입 및 읽기 지연 시간이 늘어나도 괜찮을 때만 이 값을 늘리고, 늘린 뒤에는 시스템을 모니터링하세요.

### 긴급: 실행 중인 뮤테이션 중지하기

지연 시간이 급증해 실행 중인 뮤테이션을 중지해야 하면 다음과 같이 하세요.

1. **활성 뮤테이션 찾기**:

    ```sql
    SELECT * FROM system.mutations WHERE is_done = 0;
    ```

    `command` 열에 `DELETE` 문이 있는 `mutation_id`를 찾습니다.

2. **뮤테이션 종료하기**:

    ```sql
    KILL MUTATION WHERE mutation_id = '<mutation_id>';
    ```

### 백업과 데이터 보존

작업이 실행된 뒤에도 디스크 공간이 줄지 않거나 계속 늘어나면 백업이 원인일 수 있습니다. 백업 프로세스는 ClickHouse가 데이터를 해제하지 못하게 하는 파일시스템 하드 링크를 만듭니다.

ClickHouse 파드 안에서 다음 디렉터리를 확인하세요.

- `/var/lib/clickhouse/backup`
- `/var/lib/clickhouse/shadow`

백업이 있으면 외부 스토리지(예: S3)로 복사한 다음 디렉터리를 비우세요. 몇 분 안에 디스크 공간이 해제되기 시작합니다.

## 트레이스가 만료된 뒤에도 실행 통계 유지하기

트레이스가 만료된 뒤에도 LangSmith는 확장(`longlived`) 보존 기간이 지날 때까지 실행 수, 지연 시간, 오류율 같은 실행 통계를 유지합니다. 그런 다음 LangSmith가 남은 저장 데이터를 제거하면 해당 실행 통계를 더 이상 사용할 수 없습니다. LangSmith가 `longlived` 기간을 결정하는 방식은 [TTL 구성 우선순위](#ttl-configuration-precedence)를 참고하세요.

!!! note

    이 내용은 LangSmith 0.18(Helm 차트 `0.18.0` 이상)의 [SmithDB](https://docs.langchain.com/langsmith/self-host-smithdb) 설치에 적용됩니다.

실행 통계를 더 오래 유지하려면 `SMITHDB_COMPACTION__EXPIRY_CYCLE__RETENTION_CLEANUP_BUFFER`를 `30d`나 `720h` 같은 기간으로 설정하세요. LangSmith는 `longlived` 기간이 지난 뒤 이 시간만큼 더 기다렸다가 데이터를 제거합니다. 기본값은 `0s`입니다.

예를 들어 기본 400일 `longlived` 기간과 `30d` 버퍼를 사용하면, LangSmith가 트레이스를 받은 뒤 최소 430일 동안 실행 통계를 사용할 수 있습니다.

```yaml title="Helm"
smithdb:
  compaction:
    deployment:
      extraEnv:
        - name: SMITHDB_COMPACTION__EXPIRY_CYCLE__RETENTION_CLEANUP_BUFFER
          value: "30d"
```

SmithDB가 단일 파드로 실행되면 대신 `smithdb.single.deployment.extraEnv` 아래에 변수를 설정하세요.
