<!-- 원문: https://grafana.com/docs/grafana/latest/datasources/tempo/configure-tempo-data-source/configure-trace-to-logs/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# 트레이스에서 로그로의 상관관계 설정하기

트레이스에서 로그로의 상관관계를 사용하면 Tempo의 스팬에서 Loki의 일치하는 로그로, 그리고 Loki의 로그 줄에서 Tempo의 해당 트레이스로 직접 이동할 수 있습니다. 설정하면 트레이스 뷰에 **Logs for this span** 링크가 나타나고, 트레이스 ID가 포함된 로그 줄에 설정된 트레이싱 데이터 소스로 가는 링크가 나타납니다.

이 설정에는 두 데이터 소스가 필요합니다.

- **Tempo 데이터 소스:** 스팬을 클릭할 때 Grafana가 로그를 쿼리하는 방식을 제어합니다. 시간 윈도, 쿼리, 일치시킬 태그가 포함됩니다.
- **Loki 데이터 소스:** 로그 줄에서 트레이스 ID를 추출하고 다시 트레이스로 연결하는 방식을 제어합니다.

상관관계가 양방향으로 작동하려면 양쪽을 모두 설정해야 합니다.

[그림: Trace to logs 설정](https://grafana.com/media/docs/grafana/data-sources/tempo/tempo-data-source-trace-to-logs.png)

## 시작하기 전에

트레이스에서 로그로의 상관관계를 설정하려면 다음이 필요합니다.

- Grafana에 설정된 [Tempo 데이터 소스](index.md)
- Grafana에 설정된 [Loki 데이터 소스](../../loki/configure/index.md)
- 트레이스 ID나 서비스 이름, 또는 둘 다와 같은 공유 식별자와 함께 트레이스와 로그를 내보내는 애플리케이션
- Grafana의 Editor 또는 Admin 권한

!!! note

    프로비저닝된 데이터 소스는 Grafana UI에서 수정할 수 없습니다. Grafana Cloud Traces(Grafana Cloud에 미리 설정된 트레이싱 데이터 소스)를 사용하는 경우 설정은 읽기 전용입니다. 트레이스에서 로그로의 연결을 설정하려면 [데이터 소스를 복제](provision.md#clone-a-provisioned-data-source-for-grafana-cloud)하여 편집 가능한 사본을 만들거나, 자체 관리형 인스턴스의 경우 프로비저닝 파일을 업데이트하세요. 자세한 내용은 [트레이스에서 로그로 설정 프로비저닝하기](#provision-trace-to-logs-settings)를 참고하세요.

## Tempo 데이터 소스 설정하기

이 설정은 트레이스 뷰에서 스팬을 클릭할 때 Grafana가 로그 데이터 소스를 쿼리하는 방식을 제어합니다. 이 안내서에서는 Loki를 사용하지만, Trace to logs는 Elasticsearch, Splunk, OpenSearch, Falcon LogScale, Google Cloud Logging, VictoriaMetrics Logs도 지원합니다.

!!! note

    Elasticsearch에서 Loki로 바꾸는 경우처럼 대상 로그 데이터 소스를 변경하려면 다음 단계의 **Data source** 드롭다운에서 새 데이터 소스를 선택하고 태그와 사용자 지정 쿼리를 해당 쿼리 언어에 맞게 업데이트하세요. 로그 줄에서 다시 트레이스로 가는 반대 방향은 로그 데이터 소스 자체에서 설정하며 메커니즘은 유형에 따라 다릅니다. Loki는 [파생 필드](../../loki/configure/index.md#derived-fields)를 사용하고 Elasticsearch와 Splunk는 [데이터 링크](https://grafana.com/docs/grafana/latest/datasources/elasticsearch/configure/#data-links)를 사용합니다.

1. **Connections** > **Data sources**로 이동하여 Tempo 데이터 소스를 선택합니다.
1. **Trace to logs** 섹션으로 스크롤합니다.
1. **Data source** 드롭다운 목록에서 Loki 데이터 소스를 선택합니다.
1. **Span start time shift** 및 **Span end time shift** 필드를 설정합니다.

    이 필드는 스팬의 시작 및 종료 타임스탬프를 중심으로 로그 쿼리 시간 윈도를 넓힙니다. 스팬의 타임스탬프는 밀리초 단위로 정확하지만, 로그 줄은 스팬 경계보다 약간 앞이나 뒤에 기록되는 경우가 많습니다. 타임스탬프가 정확히 맞지 않으면 기본값 `0`으로는 로그가 반환되지 않을 수 있습니다. 일반적인 시작점은 시작 이동에 `-2s`, 종료 이동에 `2s`입니다.

    느린 작업이나 배치 작업을 나타내는 스팬의 경우 이 값을 예를 들어 `5s`로 늘릴 수 있습니다.

1. **Tags**를 설정하여 스팬 어트리뷰트를 Loki 레이블 이름에 매핑합니다.

    Grafana는 이 태그를 사용하여 올바른 서비스, Pod 또는 클러스터로 로그를 필터링합니다. 입력하는 Loki 레이블 이름은 Loki 스트림의 레이블 이름과 정확히 일치해야 합니다. 일치하지 않으면 오류가 표시되지 않은 채 상관관계가 조용히 끊어집니다.

    태그를 설정하지 않으면 Grafana는 기본값 `cluster`, `hostname`, `namespace`, `pod`, `service.name`(`service_name`으로 다시 매핑), `service.namespace`(`service_namespace`로 다시 매핑)를 사용합니다. 점을 밑줄로 바꾸는 자동 재매핑은 이 기본 태그에만 적용됩니다. 사용자 지정 태그의 경우 재매핑된 이름을 명시적으로 지정해야 합니다.

    매핑을 사용자 지정하려면 **Add tag** 버튼을 사용하여 각 행을 추가합니다. 다음 표는 일반적인 태그와 이에 대응하는 일반적인 Loki 레이블을 보여 줍니다.

    | 스팬 어트리뷰트 | Loki 레이블 |
    | ------------------- | ------------------- |
    | `service.name` | `service_name` |
    | `service.namespace` | `service_namespace` |
    | `cluster` | `cluster` |
    | `namespace` | `namespace` |
    | `pod` | `pod` |
    | `hostname` | `hostname` |

    카디널리티가 낮은 레이블을 선택하세요. Loki에서는 레이블 값의 고유한 조합마다 별도의 스트림이 만들어집니다. `pod`, `host`, `thread`, `duration`, `traceId`, `spanId`처럼 서로 다른 값을 많이 가지는 레이블은 수십만 개에서 수백만 개의 스트림을 만들어 느린 쿼리, 높은 메모리 사용량, 수집 시 로그 손실을 일으킬 수 있습니다. 위에 나열된 레이블(`service_name`, `namespace`, `cluster`)은 제한된 작은 값 집합을 가지므로 좋은 선택입니다. 트레이스 ID나 Pod 이름처럼 카디널리티가 높은 값을 쿼리해야 하는 경우에는 대신 [구조화된 메타데이터](https://grafana.com/docs/loki/latest/get-started/labels/structured-metadata/)로 저장하세요. 추가 스트림을 만들지 않고 쿼리할 수 있습니다. 자세한 내용은 [카디널리티](https://grafana.com/docs/loki/latest/get-started/labels/cardinality/)를 참고하세요.

    !!! note

        Loki를 사용하는 경우 설정된 태그 중 하나 이상이 해당 스팬에 있을 때만 스팬에 **Logs for this span** 링크가 나타납니다. 일치하는 태그가 없으면 링크가 나타나지 않고 오류도 표시되지 않습니다.

1. **Filter by trace ID** 및 **Filter by span ID** 토글을 설정합니다.
    - **Filter by trace ID:** Loki 결과를 선택한 스팬만이 아니라 전체 트레이스의 모든 로그로 필터링합니다. 대부분의 사용 사례에 적합합니다.
    - **Filter by span ID:** 단일 스팬의 로그로 필터링합니다. 로그에 스팬 ID 필드가 포함된 경우에만 작동합니다.

    **Use custom query**가 활성화되면 사용자 지정 쿼리가 필터링을 직접 제어하므로 이 토글은 비활성화됩니다.

    **Logs for this span**을 클릭하면 스팬 ID가 아니라 트레이스 ID로 필터링되므로, 결과에는 해당 스팬 동안 내보낸 로그만이 아니라 일치하는 트레이스 ID가 포함된 전체 트레이스의 모든 로그가 포함됩니다. 결과가 예상보다 넓어 보인다면 이는 예상된 동작입니다. 결과를 특정 스팬의 활동으로 좁히려면 스팬 ID나, 애플리케이션이 기록하는 경우 스팬별 어트리뷰트로 필터링하는 사용자 지정 LogQL 쿼리를 작성하세요. 예: `{service_name="my-service"} | json | spanId=""`. 이 기능이 작동하려면 애플리케이션이 OpenTelemetry SDK 구조화된 로깅 등을 사용하여 로그 줄에 트레이스 ID를 삽입해야 합니다. 로그에 트레이스 ID가 없으면 쿼리는 시간 범위 필터로 대체됩니다.

1. 선택 사항: **Use custom query**를 활성화하고 자동 생성된 쿼리를 대체할 LogQL 표현식을 작성합니다.

    `${__tags}`를 사용하면 매핑된 태그 필터를 자동으로 삽입합니다.

    ```logql
    {${__tags}} | logfmt | trace_id=`${__trace.traceId}`
    ```

    `pod` 같은 태그가 인덱싱된 레이블이 아니라 Loki [구조화된 메타데이터](https://grafana.com/docs/loki/latest/get-started/labels/structured-metadata/)로 저장되어 있으면 스트림 선택기 `{}`에 나타날 수 없습니다. 대신 파이프라인 필터로 옮기세요.

    ```logql
    {${__tags}} | pod=`${__span.tags["k8s.pod.name"]}` |= `${__trace.traceId}`
    ```

    사용 가능한 변수의 전체 목록은 [사용자 지정 쿼리 변수](index.md#custom-query-variables)를 참고하세요.

1. **Save & test**를 클릭합니다.

## Loki 데이터 소스 설정하기

이 설정은 Loki 로그 줄에 **Tempo** 링크를 활성화하여 로그 항목에서 해당 트레이스로 이동할 수 있게 합니다.

!!! note

    Loki 데이터 소스를 설정하지 않고 Tempo 데이터 소스만 설정하는 것은 흔한 실수입니다. 이 단계를 건너뛰면 로그 줄을 클릭해도 트레이스가 열리지 않습니다. 양쪽 모두 필요합니다.

1. **Connections** > **Data sources**로 이동하여 Loki 데이터 소스를 선택합니다.
1. **Additional settings** 섹션에서 **Derived fields**로 스크롤합니다.
1. **Add**를 클릭하여 새 파생 필드를 추가합니다.
1. 필드의 **Name**을 입력합니다. 예: `TraceID`.
1. **Type**을 선택하고 로그 줄에서 트레이스 ID를 추출할 패턴을 입력합니다.

    **Regex in log line**을 선택하면 캡처 그룹이 하나 있는 정규식을 입력합니다. 다음 표는 일반적인 패턴을 보여 줍니다.

    | 로그 형식 | 정규식 |
    | --------------------------------- | ------------------- |
    | `traceID=<VALUE>` | `traceID=(\w+)` |
    | `trace_id=<VALUE>` | `trace_id=(\w+)` |
    | JSON 필드 `"traceId": "<VALUE>"` | `"traceId":"(\w+)"` |

    **Label**을 선택하면 레이블 키와 일치하는 정규식을 입력합니다. 예를 들어 `trace[_]?id`는 `traceid`와 `trace_id` 모두와 일치합니다.

    !!! tip

        애플리케이션마다 다른 트레이스 ID 필드 이름을 사용하면 형식마다 별도의 파생 필드 항목이 필요합니다. 이를 단순화하려면 트레이스 ID가 일관된 레이블로 저장되도록 OpenTelemetry 구조화된 메타데이터로 표준화하세요.

1. **Internal link** 토글을 활성화하고 드롭다운 목록에서 Tempo 데이터 소스를 선택합니다.
1. **Query** 필드에 `${__value.raw}`를 입력합니다.

    링크를 클릭하면 추출된 트레이스 ID가 Tempo로 전달됩니다. 필드에 `${__value.raw}`가 자리 표시자 텍스트로 표시되지만 실제 값으로 직접 입력해야 합니다.

1. **Save & test**를 클릭합니다.

파생 필드 옵션에 대한 자세한 내용은 Loki 데이터 소스 문서의 [파생 필드](../../loki/configure/index.md#derived-fields)를 참고하세요.

## 트레이스에서 로그로 설정 프로비저닝하기

데이터 소스 YAML 파일에서 `tracesToLogsV2` 블록을 사용하여 트레이스에서 로그로의 설정을 프로비저닝할 수 있습니다. 모든 Tempo 설정을 포함한 전체 프로비저닝 YAML 예제는 [Tempo 데이터 소스 프로비저닝하기](provision.md)를 참고하세요. 일반적인 프로비저닝 안내는 [데이터 소스 프로비저닝하기](../../../administration/provisioning/index.md#data-sources)를 참고하세요.

## 예제: NGINX 서비스

이 예제에서는 다음을 가정합니다.

- Kubernetes에서 실행되며 OpenTelemetry 트레이스를 Tempo로 내보내는 애플리케이션
- `service_name`, `namespace`, `pod` 레이블과 함께 Loki로 전송되는 로그
- `trace_id=<VALUE>`로 로그에 기록되는 트레이스 ID

Tempo 데이터 소스 설정은 다음과 같습니다.

| 필드 | 값 |
| ------------------------- | ----------------------------------------------------------- |
| **Data source** | Loki |
| **Span start time shift** | `-2s` |
| **Span end time shift** | `2s` |
| **Tags** | `service.name`을 `service_name`에 매핑, `namespace`, `pod` |
| **Filter by trace ID** | 활성화 |
| **Filter by span ID** | 비활성화 |

Loki 데이터 소스의 파생 필드 설정은 다음과 같습니다.

| 필드 | 값 |
| ----------------- | --------------------- |
| **Name** | TraceID |
| **Type** | Regex in log line |
| **Regex** | `trace_id=(\w+)` |
| **Internal link** | 활성화, Tempo 선택 |
| **Query** | `${__value.raw}` |

### 예상 결과

두 데이터 소스를 설정하고 나면 다음과 같이 동작합니다.

- Tempo 데이터 소스를 선택한 **Explore**에서 스팬을 클릭한 다음 **Logs for this span**을 클릭합니다. 스팬 전후로 설정된 시간 윈도 안에서 `service_name=nginx` 및 `namespace=production`으로 필터링된 Loki가 열립니다.
- Loki 데이터 소스를 선택한 **Explore**에서 `trace_id=...`가 포함된 모든 로그 줄에 Tempo 데이터 소스로 가는 링크가 표시됩니다. 링크를 클릭하면 Tempo에서 전체 트레이스가 열립니다.

## 문제 해결

트레이스에서 로그로 가는 링크가 나타나지 않거나, 데이터를 반환하지 않거나, 일부 서비스에서만 작동하는 경우 문제 해결 안내서의 [트레이스에서 로그/메트릭/프로파일로 연결 문제](https://grafana.com/docs/grafana/latest/datasources/tempo/troubleshooting/#trace-to-logsmetricsprofiles-issues)를 참고하세요.

설정 필드가 회색으로 표시되어 있으면 데이터 소스가 프로비저닝된 것입니다. 사용할 수 있는 옵션은 [트레이스에서 로그로 설정 프로비저닝하기](#provision-trace-to-logs-settings)를 참고하세요.

## 다음 단계

- [트레이스에서 메트릭으로의 상관관계 설정하기](configure-trace-to-metrics.md): 스팬을 Prometheus의 메트릭 쿼리에 연결합니다.
- [트레이스에서 프로파일로의 상관관계 설정하기](configure-trace-to-profiles.md): 스팬을 Grafana Pyroscope의 프로파일링 데이터에 연결합니다.
- [Tempo 데이터 소스 설정하기](index.md): 연결, 인증, 스트리밍 설정으로 돌아갑니다.
