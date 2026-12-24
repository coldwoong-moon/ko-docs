<!-- 원문: https://prometheus.io/docs/prometheus/latest/migration/ | Prometheus 3.17.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Prometheus 3.0 마이그레이션 가이드

[안정성 약속](stability.md)에 따라 Prometheus 3.0 릴리스에는 이전 버전과 호환되지 않는 여러 변경 사항이 포함되어 있습니다. 이 문서는 Prometheus 2.x에서 Prometheus 3.0 이상 버전으로 마이그레이션하는 방법을 안내합니다.

## 플래그

- 다음 기능 플래그는 제거되었으며 Prometheus v3의 기본 동작에 추가되었습니다.
    - `promql-at-modifier`
    - `promql-negative-offset`
    - `new-service-discovery-manager`
    - `expand-external-labels`
        - 외부 레이블 값의 환경 변수 참조 `${var}` 또는 `$var`는 현재 환경 변수의 값에 따라 대체됩니다.
        - 정의되지 않은 변수에 대한 참조는 빈 문자열로 대체됩니다. `$` 문자는 `$$`를 사용해 이스케이프할 수 있습니다.
    - `no-default-scrape-port`
        - Prometheus v3는 더 이상 지정된 스킴에 따라 스크레이프 타깃에 포트를 추가하지 않습니다. 이제 타깃은 설정된 그대로 레이블에 나타납니다.
        - `https://example.com/metrics`나 `http://example.com/metrics` 같은 스크레이프 타깃이 각각 `https://example.com/metrics:443`과 `http://example.com/metrics:80`으로 표현되는 것에 의존한다면, 타깃 URL에 포트를 추가하세요.
    - `agent`
        - 대신 전용 `--agent` CLI 플래그를 사용하세요.
    - `remote-write-receiver`
        - 대신 전용 `--web.enable-remote-write-receiver` CLI 플래그를 사용해 원격 쓰기 수신기를 활성화하세요.
    - `auto-gomemlimit`
        - Prometheus v3는 `GOMEMLIMIT`를 Linux 컨테이너 메모리 제한에 맞게 자동으로 설정합니다. 컨테이너 제한이 없거나 프로세스가 컨테이너 밖에서 실행 중이면 시스템 메모리 총량이 사용됩니다. 이를 비활성화하려면 `--no-auto-gomemlimit`를 사용할 수 있습니다.
    - `auto-gomaxprocs`
        - Prometheus v3는 `GOMAXPROCS`를 Linux 컨테이너 CPU 할당량에 맞게 자동으로 설정합니다. 이를 비활성화하려면 `--no-auto-gomaxprocs`를 사용할 수 있습니다.

    이들을 계속 `--enable-feature`에 전달하면 Prometheus v3는 경고를 로그로 남깁니다.

- v3.9부터 기능 플래그 `native-histograms`는 아무 동작도 하지 않습니다. 네이티브 히스토그램은 이제 안정 기능이지만, 이를 스크레이프하려면 `scrape_native_histograms` 전역 또는 스크레이프별 설정 옵션(v3.8에서 추가됨)으로 활성화해야 합니다.

## 설정

- 스크레이프 작업 수준 설정 옵션 `scrape_classic_histograms`의 이름이 `always_scrape_classic_histograms`로 바뀌었습니다. `scrape_native_histograms` 스크레이프 설정 옵션을 사용해 네이티브 히스토그램을 수집하면서 엔드포인트가 네이티브 히스토그램과 함께 노출할 수 있는 클래식 히스토그램도 수집하려면, 이 설정을 추가하거나 설정을 이전 이름에서 변경하세요.
- `remote_write` 항목에 있는 `http_config.enable_http2`의 기본값이 `false`로 바뀌었습니다. Prometheus v2에서는 원격 쓰기 http 클라이언트가 기본적으로 http2를 사용했습니다. 여러 원격 쓰기 큐를 여러 소켓에 걸쳐 병렬화하려면 기본적으로 http2를 사용하지 않는 편이 낫습니다. 원격 쓰기에 http2를 사용하고 싶다면 이제 `remote_write` 설정 섹션에서 `http_config.enable_http2: true`를 설정해야 합니다.

## PromQL

### 정규식이 줄바꿈과 일치함

PromQL의 정규식에서 `.` 패턴은 줄바꿈 문자와 일치합니다. 이 변경으로 `.*` 같은 정규식은 `\n`이 포함된 문자열과 일치합니다. 이는 쿼리의 매처와 레이블 재지정 설정에 적용됩니다.

예를 들어 다음 정규식은 이제 함께 적힌 문자열과 일치하지만, Prometheus v2에서는 이 조합이 일치하지 않았습니다.
    - `.*`는 `foo\n`과 `Foo\nBar`와도 일치함
    - `foo.?bar`는 `foo\nbar`와도 일치함
    - `foo.+bar`는 `foo\nbar`와도 일치함

Prometheus v3가 v2처럼 동작하기를 원한다면 모든 `.` 패턴을 `[^\n]`로 바꿔 정규식을 변경해야 합니다. 예: `foo[^\n]*`.

### 범위 셀렉터와 룩백이 왼쪽 경계와 일치하는 샘플을 제외함

룩백과 범위 셀렉터는 이제 왼쪽이 열리고 오른쪽이 닫힌 구간이므로(이전에는 왼쪽과 오른쪽 모두 닫힘) 동작이 더 일관됩니다. 이 변경은 범위의 왼쪽 경계나 룩백 델타가 하나 이상의 샘플의 타임스탬프와 일치하는 쿼리에 영향을 줍니다.

예를 들어 샘플이 정확히 1분 간격으로 균등하게 있는 시계열을 쿼리한다고 합시다. Prometheus v3 이전에는 `5m`을 사용하는 범위 쿼리가 보통 샘플 5개를 반환했습니다. 그러나 쿼리 평가가 스크레이프와 완벽하게 맞으면 샘플 6개를 반환했습니다. Prometheus v3에서는 간격이 균등하면 이런 쿼리가 항상 샘플 5개를 반환합니다.

이 변경은 일반적으로 서브쿼리에 영향을 줍니다. 서브쿼리의 평가 시점은 본래 완벽하게 균등한 간격이며 서브쿼리 해상도의 배수인 타임스탬프에 맞춰지기 때문입니다. 더욱이 쿼리 프런트엔드는 서브쿼리를 단계 크기의 배수에 맞추는 경우가 많습니다. 이 둘이 결합되면 사용자가 의도하지 않고 알지도 못하는 사이에 서로 완벽하게 맞는 상황이 쉽게 만들어지므로, 새 동작이 뜻밖일 수 있습니다. Prometheus V3 이전에는 이런 시스템에서 `foo[1m:1m]` 서브쿼리가 항상 두 포인트를 반환하여 비율 계산이 가능했을 수 있습니다. 그러나 Prometheus V3에서는 이런 서브쿼리가 포인트 하나만 반환하며, 이는 rate나 increase 계산에 충분하지 않으므로 No Data가 반환됩니다.

이러한 쿼리는 구간을 확장하여 둘 이상의 포인트를 제대로 포괄하도록 다시 작성해야 합니다. 이 예에서 `foo[2m:1m]`은 쿼리 정렬과 관계없이 항상 두 포인트를 반환합니다. 다시 작성한 쿼리의 정확한 형태는 의도한 결과에 따라 달라질 수 있으며, 동작이 바뀐 쿼리에 대해 보편적으로 그대로 바꿔 넣을 수 있는 대체 방법은 없습니다.

테스트도 마찬가지로 영향을 받을 가능성이 더 큽니다. 이를 고치려면 예상 샘플 수를 조정하거나 범위를 확장하세요.

### holt_winters 함수의 이름 변경

`holt_winters` 함수의 이름이 `double_exponential_smoothing`으로 바뀌었으며 이제 `promql-experimental-functions` 기능 플래그로 보호됩니다. `holt_winters`를 계속 사용하려면 다음 두 가지를 모두 해야 합니다.

- 쿼리에서 `holt_winters`의 이름을 `double_exponential_smoothing`으로 바꿉니다.
- Prometheus CLI 실행 시 `--enable-feature=promql-experimental-functions`를 전달합니다.

## 스크레이프 프로토콜
Prometheus v3는 스크레이프할 때 받는 Content-Type 헤더에 대해 더 엄격합니다. Prometheus v2는 스크레이프되는 타깃이 Content-Type 헤더를 지정하지 않았거나 헤더를 파싱하거나 인식할 수 없으면 표준 Prometheus 텍스트 프로토콜을 기본으로 사용했습니다. 이로 인해 스크레이프에서 잘못된 데이터가 파싱될 수 있었습니다. 이제 Prometheus v3는 이런 경우 스크레이프를 실패시킵니다.

스크레이프 타깃이 올바른 Content-Type 헤더를 제공하지 않으면 `fallback_scrape_protocol` 매개변수를 사용해 대체 프로토콜을 지정할 수 있습니다. [Prometheus scrape_config 문서](configuration/configuration.md#scrape_config)를 참고하세요.

Prometheus v2에서 성공했을 스크레이프가 이 대체 프로토콜을 지정하지 않으면 이제 실패할 수 있으므로, 이는 **호환성을 깨는 변경**입니다. 스크레이프 엔드포인트가 지원되는 Content-type 헤더 중 하나로 응답하는지 확인하세요.

- `application/vnd.google.protobuf;proto=io.prometheus.client.MetricFamily;encoding=delimited`
- `text/plain;version=0.0.4`
- `text/plain;version=1.0.0`
- `application/openmetrics-text;version=0.0.1`
- `application/openmetrics-text;version=1.0.0`

## 기타

### TSDB 형식과 다운그레이드

인덱스 형식 변경을 준비하기 위해 Prometheus v2.55에서 TSDB 형식이 약간 바뀌었습니다. 따라서 Prometheus v3 TSDB는 Prometheus v2.55 이상에서만 읽을 수 있습니다. v3로 업그레이드할 때 이 점을 유념하세요. TSDB의 영속 데이터를 잃지 않고 다운그레이드할 수 있는 버전은 v2.55까지이며 그보다 낮은 버전으로는 다운그레이드할 수 없습니다.

추가 안전 조치로, v3로 업그레이드하기 전에 먼저 v2.55로 업그레이드하여 Prometheus가 예상대로 작동하는지 확인하는 방법을 고려할 수 있습니다.

### TSDB 저장소 규약

이제 TSDB 호환 저장소는 지정된 셀렉터와 일치하는 결과를 반환해야 합니다. 이는 일부 타사 구현, 특히 `remote_read`를 구현하는 것에 영향을 줄 수 있습니다.

이 규약은 명시적으로 강제되지 않지만, 정의되지 않은 동작을 일으킬 수 있습니다.

### UTF-8 이름

Prometheus v3는 메트릭 이름과 레이블 이름에서 UTF-8을 지원합니다. 즉, 업그레이드한 뒤에는 엔드포인트가 노출하는 내용에 따라 메트릭 이름과 레이블 이름이 바뀔 수 있습니다. 또한 이전에는 유효하지 않은 것으로 표시되었을 메트릭 이름과 레이블 이름이 더 이상 그렇게 표시되지 않습니다.

원래의 유효성 검사 동작을 유지하려면 Prometheus YAML 설정을 업데이트하여 레거시 유효성 검사 방식을 지정할 수 있습니다.

```
global:
  metric_name_validation_scheme: legacy
```

또는 스크레이프별로 지정할 수 있습니다.

```
scrape_configs:
  - job_name: job1
    metric_name_validation_scheme: utf8
  - job_name: job2
    metric_name_validation_scheme: legacy
```

### 로그 메시지 형식
Prometheus v3는 이전의 `go-kit/log` 대신 `log/slog`를 채택했습니다. 그 결과 로그 메시지 형식이 바뀌었습니다. 이전 로그 형식의 예는 다음과 같습니다.

```
ts=2024-10-23T22:01:06.074Z caller=main.go:627 level=info msg="No time or size retention was set so using the default time retention" duration=15d
ts=2024-10-23T22:01:06.074Z caller=main.go:671 level=info msg="Starting Prometheus Server" mode=server version="(version=, branch=, revision=91d80252c3e528728b0f88d254dd720f6be07cb8-modified)"
ts=2024-10-23T22:01:06.074Z caller=main.go:676 level=info build_context="(go=go1.23.0, platform=linux/amd64, user=, date=, tags=unknown)"
ts=2024-10-23T22:01:06.074Z caller=main.go:677 level=info host_details="(Linux 5.15.0-124-generic #134-Ubuntu SMP Fri Sep 27 20:20:17 UTC 2024 x86_64 gigafips (none))"
```

새 로그 형식에서 비슷한 시퀀스는 다음과 같습니다.

```
time=2024-10-24T00:03:07.542+02:00 level=INFO source=/home/user/go/src/github.com/prometheus/prometheus/cmd/prometheus/main.go:640 msg="No time or size retention was set so using the default time retention" duration=15d
time=2024-10-24T00:03:07.542+02:00 level=INFO source=/home/user/go/src/github.com/prometheus/prometheus/cmd/prometheus/main.go:681 msg="Starting Prometheus Server" mode=server version="(version=, branch=, revision=7c7116fea8343795cae6da42960cacd0207a2af8)"
time=2024-10-24T00:03:07.542+02:00 level=INFO source=/home/user/go/src/github.com/prometheus/prometheus/cmd/prometheus/main.go:686 msg="operational information" build_context="(go=go1.23.0, platform=linux/amd64, user=, date=, tags=unknown)" host_details="(Linux 5.15.0-124-generic #134-Ubuntu SMP Fri Sep 27 20:20:17 UTC 2024 x86_64 gigafips (none))" fd_limits="(soft=1048576, hard=1048576)" vm_limits="(soft=unlimited, hard=unlimited)"
```

### `le`와 `quantile` 레이블 값
Prometheus v3에서는 클래식 히스토그램의 `le` 레이블 값과 서머리의 `quantile` 레이블 값이 수집 시 정규화됩니다. Prometheus v2에서는 일부 상황에서 이 레이블들의 값이 스크레이프 프로토콜(protobuf 또는 텍스트 형식)에 따라 달라졌습니다. 이로 인해 스크레이프 프로토콜에 따라 레이블 값이 바뀌었습니다. 예를 들어 `my_classic_hist{le="1"}`로 노출된 메트릭은 텍스트 형식을 통해서는 `my_classic_hist{le="1"}`로 수집되었지만 protobuf를 통해서는 `my_classic_hist{le="1.0"}`으로 수집되었습니다. 이는 메트릭의 정체성을 바꾸고 메트릭을 쿼리할 때 문제를 일으켰습니다. Prometheus v3에서는 이 레이블 값들이 항상 부동소수점과 비슷한 표현으로 정규화됩니다. 즉, 위의 예는 어떤 프로토콜을 사용하든 항상 `my_classic_hist{le="1.0"}`이 Prometheus에 수집됩니다. 이 변경의 영향으로 `le="1"`처럼 레이블 값을 정수로 직접 참조하는 경보, 기록 규칙, 대시보드는 작동하지 않게 됩니다.

전역 또는 메트릭별로 이 변경에 대응하는 방법은 다음과 같습니다.

- 정수 `le`, `quantile` 레이블 값에 대한 참조를 고치되, 그 밖에는 아무것도 하지 않고 전환 시점에 걸쳐 있는 일부 쿼리가 부정확하거나 예상치 못한 결과를 낼 수 있음을 받아들입니다. *이것이 권장되는 해결책입니다.*
- `metric_relabel_config`를 사용해 타깃을 스크레이프할 때 이전 레이블을 유지합니다. 이는 현재 그러한 레이블을 만드는 메트릭에**만** 적용해야 합니다.

```yaml
    metric_relabel_configs:
      - source_labels:
          - quantile
        target_label: quantile
        regex: (\d+)\.0+
      - source_labels:
          - le
          - __name__
        target_label: le
        regex: (\d+)\.0+;.*_bucket
```

### v1 API로 Alertmanager를 설정하는 것을 허용하지 않음
Prometheus 3는 더 이상 Alertmanager의 v1 API를 지원하지 않습니다. 사실상 Prometheus 3에는 [Alertmanager 0.16.0](https://github.com/prometheus/alertmanager/releases/tag/v0.16.0) 이상이 필요합니다. 이전 Alertmanager 버전이나 `alerting: alertmanagers: [api_version: v1]`을 사용하는 설정이 있다면 Alertmanager를 업그레이드하고 `api_version: v2`를 사용하도록 설정을 변경해야 합니다.

## Prometheus 2.0 마이그레이션 가이드

Prometheus 1.8에서 2.0으로의 마이그레이션 가이드는 [Prometheus v2.55 문서](https://prometheus.io/docs/prometheus/2.55/migration/)를 참고하세요.
