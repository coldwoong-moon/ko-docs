<!-- 원문: https://prometheus.io/docs/prometheus/latest/configuration/recording_rules/ | Prometheus 3.17.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 기록 규칙 정의하기

## 규칙 설정하기

Prometheus는 설정한 뒤 일정한 간격으로 평가하는 두 가지 유형의 규칙, 즉 기록 규칙과 [경보 규칙](alerting_rules.md)을 지원합니다. Prometheus에 규칙을 포함하려면 필요한 규칙 문이 담긴 파일을 만들고, [Prometheus 설정](configuration.md)의 `rule_files` 필드를 통해 Prometheus가 그 파일을 불러오게 합니다. 규칙 파일은 YAML을 사용합니다.

규칙 파일은 런타임에 Prometheus 프로세스로 `SIGHUP`을 보내 다시 불러올 수 있습니다. 변경 사항은 모든 규칙 파일의 형식이 올바른 경우에만 적용됩니다.

## 규칙 문법 검사하기

Prometheus 서버를 시작하지 않고 규칙 파일의 문법이 올바른지 빠르게 확인하려면 Prometheus의 `promtool` 명령줄 유틸리티 도구를 사용할 수 있습니다.

```bash
promtool check rules /path/to/example.rules.yml
```

`promtool` 바이너리는 프로젝트의 [다운로드 페이지](https://prometheus.io/download/)에서 제공하는 `prometheus` 아카이브에 들어 있습니다.

파일의 문법이 유효하면 검사기는 파싱된 규칙의 텍스트 표현을 표준 출력에 출력한 다음 반환 상태 `0`으로 종료합니다.

문법 오류나 유효하지 않은 입력 인수가 있으면 표준 오류에 오류 메시지를 출력하고 반환 상태 `1`로 종료합니다.

## 기록 규칙

기록 규칙을 사용하면 자주 필요하거나 계산 비용이 큰 표현식을 미리 계산하고 그 결과를 새로운 시계열 집합으로 저장할 수 있습니다. 그러면 미리 계산된 결과를 쿼리하는 것이 필요할 때마다 원래 표현식을 실행하는 것보다 훨씬 빠른 경우가 많습니다. 새로 고칠 때마다 같은 표현식을 반복해서 쿼리해야 하는 대시보드에 특히 유용합니다.

기록 규칙과 경보 규칙은 규칙 그룹 안에 존재합니다. 그룹 안의 규칙은 일정한 간격으로 같은 평가 시간을 사용해 순차적으로 실행됩니다. 기록 규칙의 이름은 [유효한 메트릭 이름](../../concepts/data_model.md#metric-names-and-labels)이어야 합니다. 경보 규칙의 이름은 [유효한 레이블 값](../../concepts/data_model.md#metric-names-and-labels)이어야 합니다.

규칙 파일의 문법은 다음과 같습니다.

```yaml
groups:
  [ - <rule_group> ]
```

간단한 규칙 파일의 예는 다음과 같습니다.

```yaml
groups:
  - name: example
    rules:
    - record: code:prometheus_http_requests_total:sum
      expr: sum by (code) (prometheus_http_requests_total)
```

### `<rule_group>`

```yaml
# The name of the group. Must be unique within a file.
name: <string>

# How often rules in the group are evaluated.
[ interval: <duration> | default = global.evaluation_interval ]

# Limit the number of alerts an alerting rule and series a recording
# rule can produce. 0 is no limit.
[ limit: <int> | default = 0 ]

# Offset the rule evaluation timestamp of this particular group by the specified duration into the past.
[ query_offset: <duration> | default = global.rule_query_offset ]

# Labels to add or overwrite before storing the result for its rules.
# Labels defined in <rule> will override the key if it has a collision.
labels:
  [ <labelname>: <labelvalue> ]

rules:
  [ - <rule> ... ]
```

### `<rule>`

기록 규칙의 문법은 다음과 같습니다.

```yaml
# The name of the time series to output to. Must be a valid metric name.
record: <string>

# The PromQL expression to evaluate. Every evaluation cycle this is
# evaluated at the current time, and the result recorded as a new set of
# time series with the metric name as given by 'record'.
expr: <string>

# Labels to add or overwrite before storing the result.
labels:
  [ <labelname>: <labelvalue> ]

# Optional metric metadata for the recorded time series.
# Overrides automatic runtime metadata deduction (--enable-feature=auto-recording-metadata) when set (unknown is treated as unset, and native histogram samples require histogram or gaugehistogram).
metadata:
  [ help: <string> ]
  [ type: <string> ] # One of counter, gauge, histogram, gaugehistogram, summary, info, stateset, unknown.
  [ unit: <string> ]
```

[`--enable-feature=auto-recording-metadata`](../feature_flags.md#automatic-recording-rule-metadata)가 ([`--enable-feature=metadata-wal-records`](../feature_flags.md#metadata-wal-records) 또는 [`--enable-feature=type-and-unit-labels`](../feature_flags.md#type-and-unit-labels)와 함께) 활성화되면, Prometheus는 평가할 때 기록된 시계열의 `type`과 `unit`을 자동으로 추론하고 `metadata:` 아래의 호환되는 필드를 재정의 값으로 사용합니다.

경보 규칙의 문법은 다음과 같습니다.

```yaml
# The name of the alert. Must be a valid label value.
alert: <string>

# The PromQL expression to evaluate. Every evaluation cycle this is
# evaluated at the current time, and all resultant time series become
# pending/firing alerts.
expr: <string>

# Alerts are considered firing once they have been returned for this long.
# Alerts which have not yet fired for long enough are considered pending.
[ for: <duration> | default = 0s ]

# How long an alert will continue firing after the condition that triggered it
# has cleared.
[ keep_firing_for: <duration> | default = 0s ]

# Labels to add or overwrite for each alert.
labels:
  [ <labelname>: <tmpl_string> ]

# Annotations to add to each alert.
annotations:
  [ <labelname>: <tmpl_string> ]
```

[기록 규칙이 만드는 메트릭의 이름 지정 모범 사례](../../practices/rules.md#recording-rules)도 참고하세요.

## 경보와 시계열 제한하기

경보 규칙이 생성하는 경보와 기록 규칙이 생성하는 시계열의 제한을 그룹별로 설정할 수 있습니다. 제한을 초과하면 그 규칙이 생성한 *모든* 시계열이 버려지고, 경보 규칙이라면 활성, 대기, 비활성을 막론하고 그 규칙의 *모든* 경보도 지워집니다. 이 이벤트는 평가에서 오류로 기록되며, 따라서 스테일 마커는 기록되지 않습니다.

## 규칙 쿼리 오프셋
이는 기반 메트릭이 수신되어 Prometheus에 저장되었음을 보장하는 데 유용합니다. 메트릭 가용성 지연은 분산 시스템의 특성 때문에 Prometheus가 원격 쓰기 대상으로 실행 중일 때 발생할 가능성이 더 크지만, 스크레이프에 이상이 있거나 평가 간격이 짧을 때도 발생할 수 있습니다.

## 느린 평가로 인한 규칙 평가 실패

규칙 그룹이 (`evaluation_interval`로 정의된) 다음 평가가 시작되어야 할 때까지 평가를 끝내지 못하면 다음 평가를 건너뜁니다. 처음 평가가 완료되거나 타임아웃될 때까지 규칙 그룹의 이후 평가도 계속 건너뜁니다. 이런 일이 생기면 기록 규칙이 생성하는 메트릭에 공백이 생깁니다. 규칙 그룹이 놓친 반복마다 `rule_group_iterations_missed_total` 메트릭이 증가합니다.
