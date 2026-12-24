<!-- 원문: https://prometheus.io/docs/prometheus/latest/getting_started/ | Prometheus 3.17.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 시작하기

이 가이드는 간단한 Prometheus 인스턴스를 설치하고 설정하고 사용하는 방법을 보여 주는 "Hello World" 방식의 튜토리얼입니다. Prometheus를 로컬에 다운로드해 실행하고, 자기 자신과 예제 애플리케이션을 스크레이프하도록 설정한 다음, 쿼리, 규칙, 그래프를 다루며 수집한 시계열 데이터를 사용합니다.

## Prometheus 다운로드 및 실행

사용하는 플랫폼에 맞는 Prometheus의 [최신 릴리스를 다운로드](https://prometheus.io/download)한 다음, 압축을 풀고 실행합니다.

```bash
tar xvfz prometheus-*.tar.gz
cd prometheus-*/
```

Prometheus를 시작하기 전에 설정을 해 보겠습니다.

## 자기 자신을 모니터링하도록 Prometheus 설정하기

Prometheus는 *타깃*의 메트릭 HTTP 엔드포인트를 스크레이프하여 메트릭을 수집합니다. Prometheus는 자신에 관한 데이터도 같은 방식으로 노출하므로, 자기 자신의 상태도 스크레이프하고 모니터링할 수 있습니다.

자신에 관한 데이터만 수집하는 Prometheus 서버는 그다지 유용하지 않지만, 좋은 시작 예제입니다. 다음의 기본적인 Prometheus 설정을 `prometheus.yml`이라는 파일로 저장합니다.

```yaml
global:
  scrape_interval:     15s # By default, scrape targets every 15 seconds.

  # Attach these labels to any time series or alerts when communicating with
  # external systems (federation, remote storage, Alertmanager).
  external_labels:
    monitor: 'codelab-monitor'

# A scrape configuration containing exactly one endpoint to scrape:
# Here it's Prometheus itself.
scrape_configs:
  # The job name is added as a label `job=<job_name>` to any timeseries scraped from this config.
  - job_name: 'prometheus'

    # Override the global default and scrape targets from this job every 5 seconds.
    scrape_interval: 5s

    static_configs:
      - targets: ['localhost:9090']
```

설정 옵션의 전체 명세는 [설정 문서](configuration/configuration.md)를 참고하세요.

## Prometheus 시작하기

새로 만든 설정 파일로 Prometheus를 시작하려면 Prometheus 바이너리가 있는 디렉터리로 이동하여 다음을 실행합니다.

```bash
# Start Prometheus.
# By default, Prometheus stores its database in ./data (flag --storage.tsdb.path).
./prometheus --config.file=prometheus.yml
```

Prometheus가 시작될 것입니다. 브라우저에서 [localhost:9090](http://localhost:9090)으로 이동해 Prometheus 자신에 관한 상태 페이지도 볼 수 있어야 합니다. 자체 HTTP 메트릭 엔드포인트에서 자신에 관한 데이터를 수집하도록 몇 초 정도 기다리세요.

메트릭 엔드포인트인 [localhost:9090/metrics](http://localhost:9090/metrics)로 이동하여 Prometheus가 자신에 관한 메트릭을 제공하고 있는지도 확인할 수 있습니다.

## 표현식 브라우저 사용하기

Prometheus가 자신에 관해 수집한 데이터를 살펴보겠습니다. Prometheus에 내장된 표현식 브라우저를 사용하려면 http://localhost:9090/query 로 이동하여 "Graph" 탭을 선택합니다.

[localhost:9090/metrics](http://localhost:9090/metrics)에서 알 수 있듯이, Prometheus가 자신에 관해 내보내는 메트릭 중 하나는 `prometheus_target_interval_length_seconds`(타깃 스크레이프 사이의 실제 시간)입니다. 표현식 콘솔에 아래 내용을 입력한 다음 "Execute"를 클릭합니다.

```
prometheus_target_interval_length_seconds
```

그러면 메트릭 이름은 모두 `prometheus_target_interval_length_seconds`이지만 레이블이 서로 다른 여러 시계열이 (각각 기록된 최신 값과 함께) 반환됩니다. 이 레이블들은 서로 다른 지연 시간 백분위수와 타깃 그룹 간격을 나타냅니다.

99번째 백분위수 지연 시간에만 관심이 있다면 다음 쿼리를 사용할 수 있습니다.

```
prometheus_target_interval_length_seconds{quantile="0.99"}
```

반환된 시계열의 수를 세려면 다음과 같이 작성할 수 있습니다.

```
count(prometheus_target_interval_length_seconds)
```

표현식 언어에 관한 자세한 내용은 [표현식 언어 문서](querying/basics.md)를 참고하세요.

## 그래프 인터페이스 사용하기

표현식을 그래프로 그리려면 http://localhost:9090/query 로 이동하여 "Graph" 탭을 사용합니다.

예를 들어, 자기 자신을 스크레이프하는 Prometheus에서 초당 생성되는 청크의 비율을 그래프로 그리려면 다음 표현식을 입력합니다.

```
rate(prometheus_tsdb_head_chunks_created_total[1m])
```

그래프 범위 매개변수와 다른 설정으로 이것저것 시도해 보세요.

## 샘플 타깃 시작하기

Prometheus가 스크레이프할 타깃을 추가해 보겠습니다.

여기서는 Node Exporter를 예제 타깃으로 사용합니다. 사용 방법에 관한 자세한 내용은 [이 안내를 참고하세요.](../guides/node-exporter.md)

```bash
tar -xzvf node_exporter-*.*.tar.gz
cd node_exporter-*.*/

# Start 3 example targets in separate terminals:
./node_exporter --web.listen-address 127.0.0.1:8080
./node_exporter --web.listen-address 127.0.0.1:8081
./node_exporter --web.listen-address 127.0.0.1:8082
```

이제 http://localhost:8080/metrics, http://localhost:8081/metrics, http://localhost:8082/metrics 에서 수신 대기하는 예제 타깃이 있어야 합니다.

## 샘플 타깃을 모니터링하도록 Prometheus 설정하기

이제 이 새 타깃들을 스크레이프하도록 Prometheus를 설정하겠습니다. 세 엔드포인트를 모두 `node`라는 하나의 작업으로 묶어 보겠습니다. 처음 두 엔드포인트는 프로덕션 타깃이고 세 번째는 카나리 인스턴스라고 가정합니다. Prometheus에서 이를 모델링하려면 하나의 작업에 여러 엔드포인트 그룹을 추가하고 각 타깃 그룹에 추가 레이블을 붙일 수 있습니다. 이 예제에서는 첫 번째 타깃 그룹에 `group="production"` 레이블을, 두 번째 그룹에 `group="canary"`를 추가합니다.

이렇게 하려면 `prometheus.yml`의 `scrape_configs` 섹션에 다음 작업 정의를 추가하고 Prometheus 인스턴스를 다시 시작합니다.

```yaml
scrape_configs:
  - job_name:       'node'

    # Override the global default and scrape targets from this job every 5 seconds.
    scrape_interval: 5s

    static_configs:
      - targets: ['localhost:8080', 'localhost:8081']
        labels:
          group: 'production'

      - targets: ['localhost:8082']
        labels:
          group: 'canary'
```

표현식 브라우저로 이동하여 이제 Prometheus가 이 예제 엔드포인트들이 노출하는 시계열(예: `node_cpu_seconds_total`)에 관한 정보를 갖고 있는지 확인합니다.

Prometheus가 새 타깃을 스크레이프하고 있는지 확인하려면 [localhost:9090/targets](http://localhost:9090/targets)로 이동하거나 **Status** 메뉴를 열고 **Target health**를 선택합니다. `node` 작업 아래에 상태가 각각 `UP`인 엔드포인트 세 개가 보여야 합니다. 위의 설정에 따라 `localhost:8080`과 `localhost:8081`에는 `group="production"` 레이블이, `localhost:8082`에는 `group="canary"` 레이블이 붙습니다. 엔드포인트가 `DOWN`으로 표시되면 해당 Node Exporter가 그 포트에서 여전히 실행 중인지 확인하세요.

메트릭을 사용할 수 있는지 확인하려면 먼저 타깃의 `/metrics` 엔드포인트(예: [localhost:8080/metrics](http://localhost:8080/metrics))를 직접 열어 노출되는 원시 메트릭 이름을 확인합니다. 그런 다음 그중 하나(예: `node_cpu_seconds_total`)를 표현식 브라우저에 입력하고 "Execute"를 클릭합니다. 그러면 각 인스턴스의 CPU와 모드마다 시계열이 하나씩 반환되어야 합니다. 예를 들면 다음과 같습니다.

​```
node_cpu_seconds_total{cpu="0",group="production",instance="localhost:8080",job="node",mode="idle"}
​```

현재 사용할 수 있는 모든 메트릭 이름을 둘러보려면 쿼리 옵션 메뉴(표현식 입력란 오른쪽의 점 세 개 버튼)를 열고 **Explore metrics**를 선택합니다.

## 스크레이프한 데이터를 새 시계열로 집계하는 규칙 설정하기

이 예제에서는 문제가 되지 않지만, 수천 개의 시계열을 집계하는 쿼리는 그때그때 계산하면 느려질 수 있습니다. 이를 더 효율적으로 만들기 위해 Prometheus는 설정된 *기록 규칙*을 통해 표현식을 새로운 영구 시계열로 미리 기록할 수 있습니다. 5분 창에 걸쳐 측정한, 인스턴스별 모든 CPU에 대해 평균한 초당 CPU 시간 비율(`node_cpu_seconds_total`)을 (`job`, `instance`, `mode` 차원은 유지하면서) 기록하는 데 관심이 있다고 해 보겠습니다. 다음과 같이 작성할 수 있습니다.

```
avg by (job, instance, mode) (rate(node_cpu_seconds_total[5m]))
```

이 표현식을 그래프로 그려 보세요.

이 표현식의 결과 시계열을 `job_instance_mode:node_cpu_seconds:avg_rate5m`이라는 새 메트릭으로 기록하려면, 다음 기록 규칙이 담긴 파일을 만들어 `prometheus.rules.yml`로 저장합니다.

```yaml
groups:
- name: cpu-node
  rules:
  - record: job_instance_mode:node_cpu_seconds:avg_rate5m
    expr: avg by (job, instance, mode) (rate(node_cpu_seconds_total[5m]))
```

Prometheus가 이 새 규칙을 사용하게 하려면 `prometheus.yml`에 `rule_files` 문을 추가합니다. 설정은 이제 다음과 같아야 합니다.

```yaml
global:
  scrape_interval:     15s # By default, scrape targets every 15 seconds.
  evaluation_interval: 15s # Evaluate rules every 15 seconds.

  # Attach these extra labels to all timeseries collected by this Prometheus instance.
  external_labels:
    monitor: 'codelab-monitor'

rule_files:
  - 'prometheus.rules.yml'

scrape_configs:
  - job_name: 'prometheus'

    # Override the global default and scrape targets from this job every 5 seconds.
    scrape_interval: 5s

    static_configs:
      - targets: ['localhost:9090']

  - job_name:       'node'

    # Override the global default and scrape targets from this job every 5 seconds.
    scrape_interval: 5s

    static_configs:
      - targets: ['localhost:8080', 'localhost:8081']
        labels:
          group: 'production'

      - targets: ['localhost:8082']
        labels:
          group: 'canary'
```

새 설정으로 Prometheus를 다시 시작하고, 표현식 브라우저에서 쿼리하거나 그래프로 그려 메트릭 이름이 `job_instance_mode:node_cpu_seconds:avg_rate5m`인 새 시계열을 사용할 수 있는지 확인합니다.

## 설정 다시 불러오기

[설정 문서](configuration/configuration.md)에서 언급했듯이, `SIGHUP` 시그널을 사용하면 프로세스를 다시 시작하지 않고도 Prometheus 인스턴스의 설정을 다시 불러올 수 있습니다. Linux에서 실행 중이라면 `kill -s SIGHUP <PID>`를 사용해 수행할 수 있으며, `<PID>`는 Prometheus 프로세스 ID로 바꿉니다.

## 인스턴스를 정상적으로 종료하기

Prometheus에는 갑작스러운 프로세스 장애가 발생했을 때를 위한 복구 메커니즘이 있지만, Prometheus 인스턴스를 깔끔하게 종료하려면 시그널이나 인터럽트를 사용하는 것이 좋습니다. Linux에서는 Prometheus 프로세스에 `SIGTERM`이나 `SIGINT` 시그널을 보내면 됩니다. 예를 들어 `kill -s <SIGNAL> <PID>`를 사용할 수 있으며, `<SIGNAL>`은 시그널 이름으로, `<PID>`는 Prometheus 프로세스 ID로 바꿉니다. 또는 제어 터미널에서 인터럽트 문자를 누를 수도 있으며, 기본값은 `^C`(Control-C)입니다.
