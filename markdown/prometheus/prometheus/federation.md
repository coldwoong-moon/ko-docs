<!-- 원문: https://prometheus.io/docs/prometheus/latest/federation/ | Prometheus 3.17.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 페더레이션

페더레이션을 사용하면 한 Prometheus 서버가 다른 Prometheus 서버에서 선택한 시계열을 스크레이프할 수 있습니다.

*네이티브 히스토그램에 관한 참고: 페더레이션을 통해 네이티브 히스토그램을 스크레이프하려면 스크레이프하는 Prometheus 서버가 스크레이프 설정에서 `scrape_native_histograms: true`를 설정해야 하며, 이는 스크레이프에 protobuf 형식을 사용한다는 뜻입니다. 페더레이션된 메트릭에 같은 메트릭 이름에 대해 서로 다른 샘플 타입(모든 성격의 부동소수점, 카운터 히스토그램 또는 게이지 히스토그램)이 섞여 있으면, 페더레이션 페이로드에는 이름은 같지만 타입이 다른 여러 메트릭 패밀리가 포함됩니다(기술적인 이유로 부동소수점 샘플은 항상 `untyped`로 페더레이션되고 히스토그램 샘플은 전체 타입 정보와 함께 페더레이션됨). 엄밀히 말하면 이는 protobuf 노출 형식의 규칙을 위반하지만, 그럼에도 Prometheus는 모든 메트릭을 올바르게 수집할 수 있습니다.*

## 사용 사례

페더레이션에는 여러 가지 사용 사례가 있습니다. 일반적으로 확장 가능한 Prometheus 모니터링 구성을 만들거나, 한 서비스의 Prometheus에서 관련 메트릭을 다른 Prometheus로 가져오는 데 사용합니다.

### 계층적 페더레이션

계층적 페더레이션을 사용하면 Prometheus를 수십 개의 데이터 센터와 수백만 개의 노드가 있는 환경으로 확장할 수 있습니다. 이 사용 사례에서 페더레이션 토폴로지는 트리와 비슷하며, 상위 수준의 Prometheus 서버가 많은 수의 하위 서버에서 집계된 시계열 데이터를 수집합니다.

예를 들어 데이터를 매우 상세하게(인스턴스 수준 드릴다운) 수집하는 데이터 센터별 Prometheus 서버 여러 대와, 그 로컬 서버에서 집계된 데이터(작업 수준 드릴다운)만 수집하고 저장하는 전역 Prometheus 서버 집합으로 구성할 수 있습니다. 이렇게 하면 집계된 전역 뷰와 상세한 로컬 뷰를 얻습니다.

### 서비스 간 페더레이션

서비스 간 페더레이션에서는 한 서비스의 Prometheus 서버가 다른 서비스의 Prometheus 서버에서 선택한 데이터를 스크레이프하도록 설정하여, 단일 서버 안에서 두 데이터세트 모두에 대해 경보를 보내고 쿼리할 수 있게 합니다.

예를 들어 여러 서비스를 실행하는 클러스터 스케줄러는 클러스터에서 실행 중인 서비스 인스턴스에 대한 리소스 사용 정보(메모리와 CPU 사용량 등)를 노출할 수 있습니다. 반면 그 클러스터에서 실행되는 서비스는 애플리케이션별 서비스 메트릭만 노출합니다. 이 두 메트릭 집합은 별개의 Prometheus 서버가 스크레이프하는 경우가 많습니다. 페더레이션을 사용하면 서비스 수준 메트릭이 있는 Prometheus 서버가 클러스터 Prometheus에서 자신의 특정 서비스에 대한 클러스터 리소스 사용 메트릭을 가져올 수 있으므로, 두 메트릭 집합을 모두 그 서버 안에서 사용할 수 있습니다.

## 페더레이션 설정

모든 Prometheus 서버에서 `/federate` 엔드포인트를 사용하면 그 서버의 선택한 시계열 집합에 대한 현재 값을 가져올 수 있습니다. 노출할 시계열을 선택하려면 `match[]` URL 매개변수를 하나 이상 지정해야 합니다. 각 `match[]` 인수는 `up` 또는 `{job="api-server"}` 같은 [인스턴트 벡터 셀렉터](querying/basics.md#instant-vector-selectors)를 지정해야 합니다. 여러 `match[]` 매개변수를 제공하면 일치하는 모든 시계열의 합집합이 선택됩니다.

한 서버에서 다른 서버로 메트릭을 페더레이션하려면, 대상 Prometheus 서버가 원본 서버의 `/federate` 엔드포인트에서 스크레이프하도록 설정하면서 `honor_labels` 스크레이프 옵션을 활성화하고(원본 서버가 노출하는 레이블을 덮어쓰지 않기 위함) 원하는 `match[]` 매개변수를 전달합니다. 예를 들어 다음 `scrape_configs`는 `source-prometheus-{1,2,3}:9090`의 Prometheus 서버에서 레이블이 `job="prometheus"`이거나 메트릭 이름이 `job:`으로 시작하는 모든 시계열을 스크레이프하는 Prometheus로 페더레이션합니다.

```yaml
scrape_configs:
  - job_name: 'federate'
    scrape_interval: 15s

    honor_labels: true
    metrics_path: '/federate'

    params:
      'match[]':
        - '{job="prometheus"}'
        - '{__name__=~"job:.*"}'

    static_configs:
      - targets:
        - 'source-prometheus-1:9090'
        - 'source-prometheus-2:9090'
        - 'source-prometheus-3:9090'
```
