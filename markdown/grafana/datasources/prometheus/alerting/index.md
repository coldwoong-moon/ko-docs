<!-- 원문: https://grafana.com/docs/grafana/latest/datasources/prometheus/alerting/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# Prometheus 경보

Prometheus와 함께 Grafana Alerting을 사용하여 시계열 데이터를 기반으로 경보를 만들 수 있습니다. 이를 통해 메트릭을 모니터링하고, 이상을 감지하고, 특정 조건이 충족되면 알림을 받을 수 있습니다.

Grafana Alerting에 대한 일반 정보는 [Grafana Alerting](../../../alerting/index.md)을 참고하세요.

## 시작하기 전에

Prometheus로 경보를 만들기 전에 다음이 준비되어 있는지 확인하세요.

- Grafana에 설정된 Prometheus 데이터 소스
- 경보 규칙을 만들 수 있는 적절한 권한
- 모니터링하려는 PromQL 메트릭에 대한 이해

## 경보 규칙 유형

Prometheus는 Grafana에서 두 가지 경보 워크플로를 지원합니다.

| 유형 | 설명 |
| ------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Grafana 관리형 경보 규칙** | Prometheus를 쿼리 데이터 소스로 사용하여 Grafana 안에서 정의되고 평가되는 경보 규칙. Grafana Alerting UI에서 전적으로 만들고 관리합니다. |
| **데이터 소스 관리형 규칙** | Prometheus 자체(`prometheus.yml` 또는 규칙 파일)에 정의된 경보 규칙. 데이터 소스 설정에서 **Manage alerts via Alerting UI**가 활성화되면 Grafana가 이러한 기존 규칙을 Alerting UI에 표시합니다. Prometheus의 경우 (Mimir와 달리) 읽기 전용입니다. |

## Grafana 관리형 경보 규칙 만들기

Prometheus를 사용하여 Grafana 관리형 경보 규칙을 만들려면 다음과 같이 합니다.

1. **Alerting** > **Alert rules**로 이동합니다.
1. **New alert rule**을 클릭합니다.
1. 경보 규칙의 이름을 입력합니다.
1. **Prometheus** 데이터 소스를 선택합니다.
1. 쿼리 편집기에서 PromQL 쿼리를 작성합니다.
1. 경보 조건을 설정합니다(예: 마지막 값이 임계값을 초과할 때).
1. 평가 간격과 대기 기간을 설정합니다.
1. 알림과 레이블을 설정합니다.
1. **Save rule**을 클릭합니다.

자세한 지침은 [Grafana 관리형 경보 규칙 만들기](../../../alerting/alerting-rules/create-grafana-managed-rule.md)를 참고하세요.

## 데이터 소스 관리형 규칙 보기

Prometheus 데이터 소스 설정에서 **Manage alerts via Alerting UI**가 활성화되면 Grafana는 Prometheus에 정의된 경보 규칙을 가져와 표시합니다. 이러한 규칙은 Alerting UI에 Grafana 관리형 규칙과 함께 나타나지만 데이터 소스 관리형으로 표시됩니다.

Prometheus 데이터 소스의 경우 이 뷰는 읽기 전용입니다. 이러한 규칙을 수정하려면 Prometheus 규칙 파일을 직접 업데이트하세요.

!!! note

    Mimir 및 Cortex 데이터 소스의 경우 Alerting UI는 데이터 소스 관리형 규칙의 보기와 만들기를 모두 지원합니다. Prometheus는 보기만 지원합니다.

## 평가 그룹과 간격

경보 규칙은 평가 그룹으로 구성됩니다. 각 그룹에는 해당 그룹의 규칙이 얼마나 자주 평가되는지 결정하는 평가 간격이 있습니다. 예를 들어 평가 간격이 `1m`이면 경보 쿼리가 60초마다 실행됩니다.

**대기 기간(pending period)**은 경보가 발생하기 전에 조건이 얼마나 오래 연속으로 참이어야 하는지 결정합니다. 예를 들어 평가 간격이 1분이고 대기 기간이 5분이면 경보가 발생하기 전에 조건이 연속 5번의 평가에서 참이어야 합니다.

용도에 따라 평가 간격을 선택하세요.

- **15s–30s:** 빠른 감지가 중요한 핵심 인프라 경보.
- **1m:** 표준 모니터링 경보(권장 기본값).
- **5m:** 평가 부하를 줄이려는 긴급하지 않거나 노이즈가 많은 메트릭.

## 경보 쿼리 예제

다음 예제는 Prometheus를 사용하는 일반적인 경보 시나리오를 보여 줍니다. 각 예제에서 PromQL 쿼리와 경보 조건을 설정하는 방법을 보여 줍니다.

### 높은 CPU 사용량에 대한 경보

CPU 사용량을 모니터링하고 90%를 초과하면 경보를 보냅니다.

**쿼리 A:**

```promql
100 - (avg by (instance) (rate(node_cpu_seconds_total{mode="idle"}[$__rate_interval])) * 100)
```

**조건:** **A**의 마지막 값이 `90`을 초과하면 경보를 보내도록 임계값을 설정합니다.

이 방법은 메트릭 쿼리와 임계값을 분리하므로 나중에 PromQL을 편집하지 않고 임계값을 더 쉽게 조정할 수 있습니다.

### 높은 메모리 사용량에 대한 경보

노드 전체의 메모리 사용량을 모니터링합니다.

**쿼리 A:**

```promql
(1 - node_memory_MemAvailable_bytes / node_memory_MemTotal_bytes) * 100
```

**조건:** **A**의 마지막 값이 `85`를 초과하면 경보를 보냅니다.

### 높은 오류율에 대한 경보

서비스별 HTTP 오류율을 모니터링합니다.

**쿼리 A:**

```promql
sum(rate(http_requests_total{status=~"5.."}[$__rate_interval])) by (job)
  /
sum(rate(http_requests_total[$__rate_interval])) by (job)
  * 100
```

**조건:** **A**의 마지막 값이 `5`를 초과하면(오류율 5% 초과를 의미) 경보를 보냅니다.

### 타깃 다운에 대한 경보

Prometheus 스크레이프 타깃에 도달할 수 있는지 모니터링합니다.

**쿼리 A:**

```promql
up{job="myservice"}
```

**조건:** **A**의 마지막 값이 `1` 미만이면 경보를 보냅니다.

### 메트릭이 사라질 때의 경보

`absent()`를 사용하여 서비스가 다운되어 더 이상 메트릭을 보고하지 않는 경우처럼 메트릭 스크레이프가 완전히 중단된 것을 감지합니다.

**쿼리 A:**

```promql
absent(up{job="myservice"})
```

**조건:** **A**의 마지막 값이 `1`과 같으면 경보를 보냅니다(`absent()` 함수는 메트릭이 없으면 1을 반환하고 메트릭이 있으면 아무것도 반환하지 않습니다).

시간 윈도에 걸친 스테일 상태(메트릭은 존재하지만 최근에 보고되지 않음)를 감지하려면 다음을 사용합니다.

```promql
absent_over_time(up{job="myservice"}[5m])
```

### 다중 조건 경보(높은 지연 시간 AND 높은 트래픽)

여러 쿼리와 표현식을 사용하여 여러 조건이 동시에 참일 때만 경보를 보냅니다. 트래픽이 적은 기간에 경보를 피하여 노이즈를 줄입니다.

**쿼리 A**(P95 지연 시간):

```promql
histogram_quantile(0.95, sum(rate(http_request_duration_seconds_bucket{job="api"}[$__rate_interval])) by (le))
```

**쿼리 B**(요청률):

```promql
sum(rate(http_requests_total{job="api"}[$__rate_interval]))
```

**표현식 C**(Math, 두 조건 결합):

```
$A > 2 && $B > 100
```

**조건:** **C**에 값이 있으면 경보를 보냅니다(지연 시간이 2초를 초과하고 AND 요청률이 100 req/s를 초과할 때만 데이터를 반환합니다).

## 기록 규칙

[Grafana 관리형 기록 규칙](../../../alerting/alerting-rules/create-recording-rules/create-grafana-managed-recording-rules.md)은 비용이 큰 PromQL 표현식을 일정에 따라 미리 계산하고 결과를 새 메트릭으로 Prometheus 호환 데이터 소스에 다시 씁니다. 이를 통해 대시보드를 로드하거나 경보를 평가할 때마다 비용이 큰 표현식을 다시 평가하는 대신 미리 집계된 메트릭을 쿼리할 수 있습니다.

### 기록 규칙을 사용하는 경우

- **비용이 큰 같은 표현식을 반복해서 쿼리하는 대시보드 패널:** 한 번 미리 계산하고 결과를 쿼리합니다.
- **복잡한 표현식에 대한 경보 규칙:** 미리 집계된 메트릭에 경보를 설정하여 경보 쿼리를 단순화합니다.
- **카디널리티가 높은 집계:** 수천 개의 시리즈를 미리 계산된 소수의 시리즈로 줄입니다.

### Prometheus용 Grafana 관리형 기록 규칙 설정하기

1. **데이터 소스를 기록 규칙 대상으로 활성화:** Prometheus 데이터 소스 설정에서 **Allow as recording rules target**이 켜져 있는지 확인합니다(기본적으로 켜져 있음). 그러면 Grafana가 기록 규칙 결과를 이 인스턴스에 다시 쓸 수 있습니다.

1. **쓰기 권한 확인:** Prometheus 호환 백엔드가 원격 쓰기를 지원해야 합니다. Grafana Cloud Metrics(Mimir)와 자체 관리형 Mimir는 이를 기본적으로 지원합니다. 표준 Prometheus에는 `--web.enable-remote-write-receiver` 플래그(Prometheus 2.33+)가 필요합니다.

1. **기록 규칙 만들기:**
    1. **Alerting** > **Alert rules**로 이동합니다.
    1. **New alert rule**을 클릭합니다.
    1. 규칙 유형으로 (Grafana-managed 섹션 아래의) **Recording rule**을 선택합니다.
    1. 미리 계산하려는 PromQL 표현식을 입력합니다.

        ```promql
        sum(rate(http_requests_total[$__rate_interval])) by (service)
        ```

    1. 결과의 메트릭 이름을 입력합니다(예: `service:http_requests:rate5m`). Prometheus [기록 규칙 명명 규칙](https://prometheus.io/docs/practices/rules/#naming-and-aggregation)인 `level:metric:operations`를 따르세요.
    1. 결과가 기록되는 Prometheus 인스턴스인 **Target data source**를 선택합니다.
    1. 평가 간격을 설정합니다(예: 1분마다).
    1. **Save rule**을 클릭합니다.

1. **기록된 메트릭 쿼리하기:** 첫 번째 평가 후 새 메트릭을 대시보드와 경보에서 사용할 수 있습니다.

    ```promql
    service:http_requests:rate5m{service="api"}
    ```

### PDC를 사용하는 기록 규칙

Prometheus 인스턴스가 [Private data source connect(PDC)](../configure/index.md#private-data-source-connect) 뒤에 있는 경우 Grafana는 PDC 터널을 통해 기록 규칙 결과를 쓸 수 있습니다. PDC는 읽기와 쓰기를 모두 지원하므로 추가 설정이 필요하지 않습니다.

### 제한 사항

- 기록 규칙을 사용하려면 대상 데이터 소스가 원격 쓰기를 지원해야 합니다. 표준 Prometheus에는 `--web.enable-remote-write-receiver` 플래그가 필요합니다.
- Thanos는 쓰기 대상으로서의 기록 규칙을 지원하지 않습니다([Prometheus 유형 비교](../configure/index.md#performance) 참고).
- 기록 규칙 평가는 대시보드 시간 범위가 아니라 설정된 평가 간격을 사용합니다. `$__rate_interval` 대신 고정된 범위 벡터(예: `[5m]`)를 사용하세요.

자세한 내용은 [Grafana 관리형 기록 규칙 만들기](../../../alerting/alerting-rules/create-recording-rules/create-grafana-managed-recording-rules.md)를 참고하세요.

## 제한 사항

Grafana Alerting과 함께 Prometheus를 사용할 때는 다음 제한 사항에 유의하세요.

### 템플릿 변수가 지원되지 않음

경보 쿼리는 템플릿 변수를 지원하지 않습니다. Grafana는 대시보드 컨텍스트 없이 백엔드에서 경보 규칙을 평가하므로 `$instance`나 `$job` 같은 변수가 확인되지 않습니다.

대시보드 쿼리에서 템플릿 변수를 사용하는 경우 하드코딩된 값으로 별도의 경보용 쿼리를 만들거나 레이블 매처를 직접 사용하세요.

### 쿼리 복잡성

중첩된 함수가 많거나 결과 집합이 큰 복잡한 쿼리는 타임아웃되거나 평가에 실패할 수 있습니다. 다음과 같이 경보용 쿼리를 단순화하세요.

- 범위 벡터에서 사용하는 시간 범위 줄이기
- 적절한 집계를 사용하여 반환되는 시리즈 수 제한하기
- 레이블 필터를 추가하여 스캔하는 데이터 좁히기
- 기록 규칙을 사용하여 비용이 큰 표현식 미리 계산하기

### Explore와 Alerting의 OAuth 토큰 처리 차이

OAuth로 인증되는 Prometheus 엔드포인트(Google Managed Prometheus, Azure Managed Prometheus)를 사용할 때 쿼리가 Explore와 대시보드에서는 성공하지만 경보 평가 중에는 간헐적으로 실패할 수 있습니다. 이는 경보 백엔드가 대화형 쿼리 경로와 다르게 토큰 갱신을 처리하기 때문에 발생합니다.

GCP를 사용하는 경우 **datasource-syncer** 패턴을 고려하세요. 이는 OAuth 토큰을 갱신하고 토큰 수명보다 짧은 일정으로 데이터 소스 자격 증명을 업데이트하는 사이드카 프로세스입니다.

자세한 문제 해결 단계는 [OAuth 토큰 만료 오류](../troubleshooting/index.md#oauth-token-expiration-errors-gcp-and-azure)를 참고하세요.

### 데이터 소스 관리형 규칙은 읽기 전용

Grafana는 Prometheus 경보 규칙을 표시할 수 있지만 UI에서 만들거나 수정할 수는 없습니다. Prometheus 고유의 경보 규칙을 관리하려면 Prometheus 규칙 파일을 직접 편집하고 설정을 다시 불러오세요.

## 실행 오류에 대한 경보 상태 설정하기

기본적으로 Grafana 관리형 경보 규칙이 실행 오류나 타임아웃(예: 네트워크 순간 장애, i/o 타임아웃 또는 Prometheus의 일시적인 502)을 만나면 규칙은 경보를 발생시키는 **Error** 상태로 들어갑니다. 근본적인 문제가 실제 임계값 위반이 아니라 짧은 연결 중단인 경우 이로 인해 오경보가 발생하고 온콜 팀에 알림이 쏟아질 수 있습니다.

일시적인 오류로 인한 오탐을 방지하려면 각 경보 규칙에서 **Alert state if execution error or timeout** 설정을 구성하세요.

1. 편집할 경보 규칙을 엽니다.
1. 경보 조건 섹션에서 **Alert state if execution error or timeout**을 찾습니다.
1. 값을 **Alerting**(기본값)에서 다음 중 하나로 변경합니다.
    - **Keep Last State:** 성공적인 평가가 이루어질 때까지 경보가 이전 상태(발생 중 또는 정상)를 유지합니다. 대부분의 Prometheus 경보 규칙에 권장되는 설정입니다.
    - **OK:** 오류 동안 경보가 정상으로 설정되어 발생하지 않습니다.
1. **Save rule**을 클릭합니다.

!!! note

    경보 규칙이 자주 오류 상태로 들어간다면 이 설정에만 의존하여 알림을 억제하지 말고 근본 원인(네트워크 안정성, Prometheus 리소스 제한, 쿼리 타임아웃 설정)을 조사하세요.

이 동작을 일으키는 흔한 일시적 오류는 다음과 같습니다.

- 경보 상태 기록의 `sse.dependencyError` 또는 `sse.dataQueryError`
- "context deadline exceeded" 또는 "i/o timeout" 메시지
- Prometheus 서버의 HTTP 502 또는 500 응답

이러한 오류의 문제 해결에 대한 자세한 내용은 [Prometheus 데이터 소스 문제 해결하기](../troubleshooting/index.md#transient-alert-errors-triggering-false-alarms)를 참고하세요.

## 모범 사례

Prometheus 경보를 만들 때 다음 모범 사례를 따르세요.

- **오류 상태 처리 설정하기:** 일시적인 백엔드 오류가 오경보를 일으키지 않도록 **Alert state if execution error or timeout**을 **Keep Last State**로 설정합니다.
- **`$__rate_interval` 사용하기:** 경보 쿼리에서 `rate()`나 `increase()`를 사용할 때 `$__rate_interval`을 사용하여 범위 윈도가 항상 스크레이프 간격에 비해 충분히 크도록 합니다. Grafana는 평가 간격과 스크레이프 간격 설정에 따라 이 변수를 확인합니다.
- **레이블 필터 추가하기:** 관련 데이터에 집중하고 쿼리 성능을 개선하도록 특정 레이블 매처를 포함합니다.
- **현실적인 대기 기간 설정하기:** 대기 기간을 사용하여 짧은 급증에 대한 경보를 피합니다. 예를 들어 5분의 대기 기간을 설정하면 조건이 지속되어야 경보가 발생합니다.
- **먼저 쿼리 테스트하기:** 경보를 만들기 전에 Explore에서 쿼리가 예상한 결과를 반환하는지 확인합니다.
- **의미 있는 이름 사용하기:** 경보 규칙에 무엇을 모니터링하는지와 심각도를 나타내는 설명적인 이름을 지정합니다.
- **기록 규칙으로 미리 집계하기:** 복잡하거나 자주 평가되는 표현식에는 기록 규칙을 만들고 미리 집계된 메트릭에 경보를 설정합니다.
- **가용성 모니터링에 `absent()` 사용하기:** 메트릭 보고가 중단된 것을 감지합니다. 이는 서비스가 다운되었거나 응답하지 않음을 나타내는 경우가 많습니다.

경보 규칙을 만들거나 평가할 때 오류가 발생하면 [Prometheus 데이터 소스 문제 해결하기](../troubleshooting/index.md#alerting-errors)를 참고하세요.
