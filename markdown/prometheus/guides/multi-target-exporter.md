<!-- 원문: https://prometheus.io/docs/guides/multi-target-exporter/ | Prometheus 3.17.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 다중 타깃 익스포터 패턴의 이해와 사용

이 가이드는 다중 타깃 익스포터 패턴을 소개합니다. 이를 위해 다음을 수행합니다.

* 다중 타깃 익스포터 패턴과 이를 사용하는 이유 설명
* 패턴의 예로 [blackbox](https://github.com/prometheus/blackbox_exporter) exporter 실행
* blackbox exporter를 위한 사용자 지정 쿼리 모듈 설정
* blackbox exporter가 Prometheus [웹사이트](https://prometheus.io)에 대해 기본 메트릭 쿼리를 실행하게 하기
* 레이블 재지정을 사용해 익스포터를 스크레이프하도록 Prometheus를 설정하는 널리 쓰이는 패턴 살펴보기

## 다중 타깃 익스포터 패턴이란?

다중 타깃 [익스포터](../instrumenting/exporters.md) 패턴이란 다음과 같은 특정 설계를 말합니다.

* 익스포터가 네트워크 프로토콜을 통해 타깃의 메트릭을 가져옵니다.
* 익스포터가 메트릭을 가져오는 머신에서 실행될 필요가 없습니다.
* 익스포터가 타깃과 쿼리 설정 문자열을 Prometheus의 GET 요청 매개변수로 받습니다.
* 이후 익스포터는 Prometheus의 GET 요청을 받은 뒤 스크레이프를 시작하고, 스크레이프가 끝나면 결과를 돌려줍니다.
* 익스포터가 여러 타깃을 쿼리할 수 있습니다.

이 패턴은 [blackbox](https://github.com/prometheus/blackbox_exporter)와 [SNMP exporter](https://github.com/prometheus/snmp_exporter) 같은 특정 익스포터에만 사용됩니다.

그 이유는 SNMP를 사용하는 네트워크 장비처럼 타깃에서 익스포터를 실행할 수 없거나, 네트워크 외부의 특정 지점에서 본 웹사이트의 지연 시간과 도달 가능성처럼 거리 자체에 명시적으로 관심이 있기 때문입니다. 후자는 [blackbox](https://github.com/prometheus/blackbox_exporter) exporter의 일반적인 사용 사례입니다.

## 다중 타깃 익스포터 실행하기

다중 타깃 익스포터는 환경에 관해 유연하며 여러 방법으로 실행할 수 있습니다. 일반 프로그램으로, 컨테이너에서, 백그라운드 서비스로, 베어메탈에서, 가상 머신에서 실행할 수 있습니다. 네트워크를 통해 쿼리를 받고 쿼리를 하므로 적절한 포트가 열려 있어야 합니다. 그 외에는 요구하는 것이 적습니다.

이제 직접 해 보겠습니다!

터미널에서 다음을 실행하여 [Docker](https://www.docker.com/)로 blackbox exporter 컨테이너를 시작합니다. 시스템 설정에 따라 명령 앞에 `sudo`를 붙여야 할 수도 있습니다.

```bash
docker run -p 9115:9115 prom/blackbox-exporter
```

몇 줄의 로그가 표시되고, 모든 것이 잘되었다면 마지막 줄에 다음과 같이 `msg="Listening on address"`가 표시되어야 합니다.

```
level=info ts=2018-10-17T15:41:35.4997596Z caller=main.go:324 msg="Listening on address" address=:9115
```

## 다중 타깃 익스포터의 기본 쿼리

쿼리하는 방법은 두 가지입니다.

1. 익스포터 자체를 쿼리합니다. 익스포터에는 보통 `/metrics`에서 사용할 수 있는 자체 메트릭이 있습니다.
1. 다른 타깃을 스크레이프하도록 익스포터를 쿼리합니다. 보통 `/probe` 같은 "설명적인" 엔드포인트에서 사용할 수 있습니다. 다중 타깃 익스포터를 사용할 때 주로 관심을 갖는 것은 아마 이것입니다.

첫 번째 쿼리 유형은 다른 터미널에서 curl로 직접 시도하거나 이 [링크](http://localhost:9115/metrics)를 사용할 수 있습니다.

<a name="query-exporter"></a>

```bash
curl 'localhost:9115/metrics'
```

응답은 다음과 비슷해야 합니다.

```
# HELP blackbox_exporter_build_info A metric with a constant '1' value labeled by version, revision, branch, and goversion from which blackbox_exporter was built.
# TYPE blackbox_exporter_build_info gauge
blackbox_exporter_build_info{branch="HEAD",goversion="go1.10",revision="4a22506cf0cf139d9b2f9cde099f0012d9fcabde",version="0.12.0"} 1
# HELP go_gc_duration_seconds A summary of the GC invocation durations.
# TYPE go_gc_duration_seconds summary
go_gc_duration_seconds{quantile="0"} 0
go_gc_duration_seconds{quantile="0.25"} 0
go_gc_duration_seconds{quantile="0.5"} 0
go_gc_duration_seconds{quantile="0.75"} 0
go_gc_duration_seconds{quantile="1"} 0
go_gc_duration_seconds_sum 0
go_gc_duration_seconds_count 0
# HELP go_goroutines Number of goroutines that currently exist.
# TYPE go_goroutines gauge
go_goroutines 9

[…]

# HELP process_cpu_seconds_total Total user and system CPU time spent in seconds.
# TYPE process_cpu_seconds_total counter
process_cpu_seconds_total 0.05
# HELP process_max_fds Maximum number of open file descriptors.
# TYPE process_max_fds gauge
process_max_fds 1.048576e+06
# HELP process_open_fds Number of open file descriptors.
# TYPE process_open_fds gauge
process_open_fds 7
# HELP process_resident_memory_bytes Resident memory size in bytes.
# TYPE process_resident_memory_bytes gauge
process_resident_memory_bytes 7.8848e+06
# HELP process_start_time_seconds Start time of the process since unix epoch in seconds.
# TYPE process_start_time_seconds gauge
process_start_time_seconds 1.54115492874e+09
# HELP process_virtual_memory_bytes Virtual memory size in bytes.
# TYPE process_virtual_memory_bytes gauge
process_virtual_memory_bytes 1.5609856e+07
```

이는 Prometheus [형식](../instrumenting/exposition_formats.md#example)의 메트릭입니다. 익스포터의 [계측](../practices/instrumentation.md)에서 나온 것이며 실행 중인 익스포터 자체의 상태를 알려 줍니다. 이를 화이트박스 모니터링이라고 하며 일상적인 운영에서 매우 유용합니다. 궁금하다면 [자체 애플리케이션을 계측](go-application.md)하는 방법에 대한 가이드를 시도해 보세요.

두 번째 쿼리 유형에서는 HTTP GET 요청의 매개변수로 타깃과 모듈을 제공해야 합니다. 타깃은 URI 또는 IP이고, 모듈은 익스포터의 설정에 정의되어 있어야 합니다. blackbox exporter 컨테이너에는 의미 있는 기본 설정이 함께 제공됩니다.
여기서는 타깃 `prometheus.io`와 미리 정의된 모듈 `http_2xx`를 사용합니다. 이 모듈은 브라우저로 `prometheus.io`에 접속할 때처럼 GET 요청을 하고 [200 OK](https://en.wikipedia.org/wiki/List_of_HTTP_status_codes#2xx_Success) 응답을 기대하도록 익스포터에 지시합니다.

이제 터미널에서 curl을 사용해 blackbox exporter에 `prometheus.io`를 쿼리하도록 지시할 수 있습니다.

```bash
curl 'localhost:9115/probe?target=prometheus.io&module=http_2xx'
```

그러면 많은 메트릭이 반환됩니다.

```
# HELP probe_dns_lookup_time_seconds Returns the time taken for probe dns lookup in seconds
# TYPE probe_dns_lookup_time_seconds gauge
probe_dns_lookup_time_seconds 0.061087943
# HELP probe_duration_seconds Returns how long the probe took to complete in seconds
# TYPE probe_duration_seconds gauge
probe_duration_seconds 0.065580871
# HELP probe_failed_due_to_regex Indicates if probe failed due to regex
# TYPE probe_failed_due_to_regex gauge
probe_failed_due_to_regex 0
# HELP probe_http_content_length Length of http content response
# TYPE probe_http_content_length gauge
probe_http_content_length 0
# HELP probe_http_duration_seconds Duration of http request by phase, summed over all redirects
# TYPE probe_http_duration_seconds gauge
probe_http_duration_seconds{phase="connect"} 0
probe_http_duration_seconds{phase="processing"} 0
probe_http_duration_seconds{phase="resolve"} 0.061087943
probe_http_duration_seconds{phase="tls"} 0
probe_http_duration_seconds{phase="transfer"} 0
# HELP probe_http_redirects The number of redirects
# TYPE probe_http_redirects gauge
probe_http_redirects 0
# HELP probe_http_ssl Indicates if SSL was used for the final redirect
# TYPE probe_http_ssl gauge
probe_http_ssl 0
# HELP probe_http_status_code Response HTTP status code
# TYPE probe_http_status_code gauge
probe_http_status_code 0
# HELP probe_http_version Returns the version of HTTP of the probe response
# TYPE probe_http_version gauge
probe_http_version 0
# HELP probe_ip_protocol Specifies whether probe ip protocol is IP4 or IP6
# TYPE probe_ip_protocol gauge
probe_ip_protocol 6
# HELP probe_success Displays whether or not the probe was a success
# TYPE probe_success gauge
probe_success 0
```

거의 모든 메트릭의 값이 `0`이라는 점에 주목하세요. 마지막 줄은 `probe_success 0`입니다. 이는 프로버가 `prometheus.io`에 성공적으로 도달하지 못했음을 뜻합니다. 그 이유는 값이 `6`인 `probe_ip_protocol` 메트릭에 숨어 있습니다. 기본적으로 프로버는 달리 지시받을 때까지 [IPv6](https://en.wikipedia.org/wiki/IPv6)를 사용합니다. 그러나 Docker 데몬은 달리 지시받을 때까지 IPv6를 차단합니다. 따라서 Docker 컨테이너에서 실행 중인 blackbox exporter는 IPv6로 연결할 수 없습니다.

이제 Docker가 IPv6를 허용하도록 하거나 blackbox exporter가 IPv4를 사용하도록 할 수 있습니다. 실제로는 둘 다 타당할 수 있으며, 흔히 그렇듯 "무엇을 해야 하는가?"라는 질문의 답은 "상황에 따라 다르다"입니다. 이 문서는 익스포터 가이드이므로 익스포터를 변경하고, 이 기회에 사용자 지정 모듈을 설정하겠습니다.

## 모듈 설정

모듈은 docker 컨테이너 안의 `config.yml`이라는 파일에 미리 정의되어 있으며, 이는 github 저장소에 있는 [blackbox.yml](https://github.com/prometheus/blackbox_exporter/blob/master/blackbox.yml)의 사본입니다.

이 파일을 복사해 필요에 맞게 [조정](https://github.com/prometheus/blackbox_exporter/blob/master/CONFIGURATION.md)하고, 컨테이너에 포함된 것 대신 이 설정 파일을 사용하도록 익스포터에 지시하겠습니다.

먼저 curl이나 브라우저를 사용해 파일을 다운로드합니다.

```bash
curl -o blackbox.yml https://raw.githubusercontent.com/prometheus/blackbox_exporter/master/blackbox.yml
```

편집기에서 엽니다. 처음 몇 줄은 다음과 같습니다.

```yaml
modules:
  http_2xx:
    prober: http
  http_post_2xx:
    prober: http
    http:
      method: POST
```

[YAML](https://en.wikipedia.org/wiki/YAML)은 공백 들여쓰기로 계층 구조를 표현하므로, `http_2xx`와 `http_post_2xx`라는 두 `modules`가 정의되어 있고, 둘 다 프로버가 `http`이며, 하나는 메서드 값이 `POST`로 특별히 설정되어 있음을 알 수 있습니다.
이제 프로버 `http`의 `preferred_ip_protocol`을 문자열 `ip4`로 명시적으로 설정하여 모듈 `http_2xx`를 변경합니다.

```yaml
modules:
  http_2xx:
    prober: http
    http:
      preferred_ip_protocol: "ip4"
  http_post_2xx:
    prober: http
    http:
      method: POST
```

사용할 수 있는 프로버와 옵션을 더 알고 싶다면 [문서](https://github.com/prometheus/blackbox_exporter/blob/master/CONFIGURATION.md)를 확인하세요.

이제 방금 변경한 파일을 사용하도록 blackbox exporter에 지시해야 합니다. `--config.file="blackbox.yml"` 플래그로 할 수 있습니다. 그러나 Docker를 사용하고 있으므로 먼저 `--mount` 명령으로 이 파일을 컨테이너 안에서 [사용할 수 있게](https://docs.docker.com/storage/bind-mounts/) 해야 합니다.

!!! note

    macOS를 사용한다면 먼저 Docker 데몬이 `blackbox.yml`이 있는 디렉터리에 접근하도록 허용해야 합니다. 메뉴 막대의 작은 Docker 고래를 클릭한 다음 `Preferences`->`File Sharing`->`+`를 클릭하면 됩니다. 그런 다음 `Apply & Restart`를 누릅니다.

먼저 이전 컨테이너의 터미널로 이동해 `ctrl+c`를 눌러 컨테이너를 중지합니다.
`blackbox.yml`이 있는 디렉터리에 있는지 확인합니다.
그런 다음 이 명령을 실행합니다. 길지만 설명하겠습니다.

<a name="run-exporter"></a>

```bash
docker \
  run -p 9115:9115 \
  --mount type=bind,source="$(pwd)"/blackbox.yml,target=/blackbox.yml,readonly \
  prom/blackbox-exporter \
  --config.file="/blackbox.yml"
```

이 명령으로 `docker`에 다음을 지시했습니다.

1. 컨테이너 외부의 포트 `9115`를 컨테이너 내부의 포트 `9115`에 매핑하여 컨테이너를 실행(`run`)합니다.
1. 현재 디렉터리(`$(pwd)`는 print working directory를 뜻함)에서 `blackbox.yml` 파일을 `readonly` 모드로 `/blackbox.yml`에 마운트(`mount`)합니다.
1. [Docker hub](https://hub.docker.com/r/prom/blackbox-exporter/)의 이미지 `prom/blackbox-exporter`를 사용합니다.
1. `/blackbox.yml`을 설정 파일로 사용하도록 지시하는 `--config.file` 플래그로 blackbox-exporter를 실행합니다.

모든 것이 올바르면 다음과 비슷한 내용이 표시됩니다.

```
level=info ts=2018-10-19T12:40:51.650462756Z caller=main.go:213 msg="Starting blackbox_exporter" version="(version=0.12.0, branch=HEAD, revision=4a22506cf0cf139d9b2f9cde099f0012d9fcabde)"
level=info ts=2018-10-19T12:40:51.653357722Z caller=main.go:220 msg="Loaded config file"
level=info ts=2018-10-19T12:40:51.65349635Z caller=main.go:324 msg="Listening on address" address=:9115
```

이제 터미널에서 IPv4를 사용하는 새 모듈 `http_2xx`를 시도해 볼 수 있습니다.

```bash
curl 'localhost:9115/probe?target=prometheus.io&module=http_2xx'
```

그러면 다음과 같은 Prometheus 메트릭이 반환되어야 합니다.

```
# HELP probe_dns_lookup_time_seconds Returns the time taken for probe dns lookup in seconds
# TYPE probe_dns_lookup_time_seconds gauge
probe_dns_lookup_time_seconds 0.02679421
# HELP probe_duration_seconds Returns how long the probe took to complete in seconds
# TYPE probe_duration_seconds gauge
probe_duration_seconds 0.461619124
# HELP probe_failed_due_to_regex Indicates if probe failed due to regex
# TYPE probe_failed_due_to_regex gauge
probe_failed_due_to_regex 0
# HELP probe_http_content_length Length of http content response
# TYPE probe_http_content_length gauge
probe_http_content_length -1
# HELP probe_http_duration_seconds Duration of http request by phase, summed over all redirects
# TYPE probe_http_duration_seconds gauge
probe_http_duration_seconds{phase="connect"} 0.062076202999999996
probe_http_duration_seconds{phase="processing"} 0.23481845699999998
probe_http_duration_seconds{phase="resolve"} 0.029594103
probe_http_duration_seconds{phase="tls"} 0.163420078
probe_http_duration_seconds{phase="transfer"} 0.002243199
# HELP probe_http_redirects The number of redirects
# TYPE probe_http_redirects gauge
probe_http_redirects 1
# HELP probe_http_ssl Indicates if SSL was used for the final redirect
# TYPE probe_http_ssl gauge
probe_http_ssl 1
# HELP probe_http_status_code Response HTTP status code
# TYPE probe_http_status_code gauge
probe_http_status_code 200
# HELP probe_http_uncompressed_body_length Length of uncompressed response body
# TYPE probe_http_uncompressed_body_length gauge
probe_http_uncompressed_body_length 14516
# HELP probe_http_version Returns the version of HTTP of the probe response
# TYPE probe_http_version gauge
probe_http_version 1.1
# HELP probe_ip_protocol Specifies whether probe ip protocol is IP4 or IP6
# TYPE probe_ip_protocol gauge
probe_ip_protocol 4
# HELP probe_ssl_earliest_cert_expiry Returns earliest SSL cert expiry in unixtime
# TYPE probe_ssl_earliest_cert_expiry gauge
probe_ssl_earliest_cert_expiry 1.581897599e+09
# HELP probe_success Displays whether or not the probe was a success
# TYPE probe_success gauge
probe_success 1
# HELP probe_tls_version_info Contains the TLS version used
# TYPE probe_tls_version_info gauge
probe_tls_version_info{version="TLS 1.3"} 1
```

프로브가 성공했음을 볼 수 있으며, 단계별 지연 시간, 상태 코드, ssl 상태, [Unix 시간](https://en.wikipedia.org/wiki/Unix_time)으로 나타낸 인증서 만료 같은 유용한 메트릭을 많이 얻을 수 있습니다.
blackbox exporter는 최근 프로브 몇 개, 로드된 설정, 디버그 정보를 확인할 수 있는 작은 웹 인터페이스도 [localhost:9115](http://localhost:9115)에서 제공합니다. `prometheus.io`를 프로브하는 직접 링크까지 제공합니다. 무언가가 왜 작동하지 않는지 궁금할 때 편리합니다.

## Prometheus로 다중 타깃 익스포터 쿼리하기

지금까지는 순조롭습니다. 스스로 축하하세요. blackbox exporter가 작동하며 원격 타깃을 쿼리하도록 수동으로 지시할 수 있습니다. 거의 다 왔습니다. 이제 Prometheus가 대신 쿼리하도록 지시해야 합니다.

아래는 최소한의 prometheus 설정입니다. [앞에서](#query-exporter) `curl 'localhost:9115/metrics'`를 사용해 했던 것처럼 익스포터 자체를 스크레이프하도록 Prometheus에 지시합니다.

!!! note

    Docker for Mac이나 Docker for Windows를 사용한다면 마지막 줄에 `localhost:9115`를 사용할 수 없으며 `host.docker.internal:9115`를 사용해야 합니다. 이는 해당 운영 체제에서 Docker를 구현하는 데 사용되는 가상 머신과 관련이 있습니다. 프로덕션에서는 이를 사용하지 않아야 합니다.

Linux용 `prometheus.yml`:

```yaml
global:
  scrape_interval: 5s

scrape_configs:
- job_name: blackbox # To get metrics about the exporter itself
  metrics_path: /metrics
  static_configs:
    - targets:
      - localhost:9115
```

macOS와 Windows용 `prometheus.yml`:

```yaml
global:
  scrape_interval: 5s

scrape_configs:
- job_name: blackbox # To get metrics about the exporter itself
  metrics_path: /metrics
  static_configs:
    - targets:
      - host.docker.internal:9115
```

이제 Prometheus 컨테이너를 실행하고 위의 설정 파일을 마운트하도록 지시합니다. 컨테이너에서 호스트의 네트워크 주소를 지정하는 방식 때문에 Linux에서는 MacOS 및 Windows와 약간 다른 명령을 사용해야 합니다.

<a name=run-prometheus></a>

Linux에서 Prometheus 실행(프로덕션에서는 `--network="host"`를 사용하지 마세요):

```bash
docker \
  run --network="host"\
  --mount type=bind,source="$(pwd)"/prometheus.yml,target=/prometheus.yml,readonly \
  prom/prometheus \
  --config.file="/prometheus.yml"
```

MacOS와 Windows에서 Prometheus 실행:

```bash
docker \
  run -p 9090:9090 \
  --mount type=bind,source="$(pwd)"/prometheus.yml,target=/prometheus.yml,readonly \
  prom/prometheus \
  --config.file="/prometheus.yml"
```

이 명령은 [설정 파일을 사용해 blackbox exporter를 실행](#run-exporter)하는 것과 비슷하게 작동합니다.

모든 것이 작동했다면 [localhost:9090/targets](http://localhost:9090/targets)로 이동해 `blackbox` 아래에서 초록색 `UP` 상태의 엔드포인트를 볼 수 있습니다. 빨간색 `DOWN`이 표시되면 [위에서](#run-exporter) 시작한 blackbox exporter가 여전히 실행 중인지 확인하세요. 아무것도 보이지 않거나 노란색 `UNKNOWN`이 보이면 매우 빠르게 진행한 것이므로, 몇 초 더 기다린 뒤 브라우저 탭을 새로 고치세요.

Prometheus가 `"localhost:9115/probe?target=prometheus.io&module=http_2xx"`를 쿼리하도록 지시하려면, Prometheus 설정 파일 `prometheus.yml`에서 `metrics_path`를 `/probe`로 설정하고 `params:` 아래에 매개변수를 설정한 또 다른 스크레이프 작업 `blackbox-http`를 추가합니다.

<a name="prometheus-config"></a>

```yaml
global:
  scrape_interval: 5s

scrape_configs:
- job_name: blackbox # To get metrics about the exporter itself
  metrics_path: /metrics
  static_configs:
    - targets:
      - localhost:9115   # For Windows and macOS replace with - host.docker.internal:9115

- job_name: blackbox-http # To get metrics about the exporter’s targets
  metrics_path: /probe
  params:
    module: [http_2xx]
    target: [prometheus.io]
  static_configs:
    - targets:
      - localhost:9115   # For Windows and macOS replace with - host.docker.internal:9115
```

설정 파일을 저장한 뒤 Prometheus docker 컨테이너가 있는 터미널로 전환해 `ctrl+C`를 눌러 중지하고, 설정을 다시 로드하기 위해 기존 [명령](#run-prometheus)으로 다시 시작합니다.

터미널에 `"Server is ready to receive web requests."` 메시지가 반환되고, 몇 초 뒤 [Prometheus](http://localhost:9090/graph?g0.range_input=5m&g0.stacked=0&g0.expr=probe_http_duration_seconds&g0.tab=0)에서 알록달록한 그래프가 보이기 시작해야 합니다.

이는 작동하지만 몇 가지 단점이 있습니다.

1. 실제 타깃이 param 설정에 있는데, 이는 매우 이례적이고 나중에 이해하기 어렵습니다.
1. `instance` 레이블의 값이 blackbox exporter의 주소입니다. 기술적으로는 맞지만 관심 있는 값이 아닙니다.
1. 어떤 URL을 프로브했는지 볼 수 없습니다. 이는 실용적이지 않으며, 여러 URL을 프로브하면 서로 다른 메트릭이 하나로 섞이게 됩니다.

이를 해결하기 위해 [레이블 재지정](../prometheus/configuration/configuration.md#relabel_config)을 사용합니다.
Prometheus의 많은 것이 내부적으로 내부 레이블로 설정되므로 여기서 레이블 재지정이 유용합니다.
세부 사항은 복잡하며 이 가이드의 범위를 벗어납니다. 따라서 필요한 것만 다루겠습니다. 더 알고 싶다면 이 [강연](https://www.youtube.com/watch?v=b5-SvvZ7AwI)을 확인하세요. 지금은 다음만 이해하면 충분합니다.

* `__`로 시작하는 모든 레이블은 스크레이프 후에 삭제됩니다. 대부분의 내부 레이블은 `__`로 시작합니다.
* `__param_<name>`이라는 내부 레이블을 설정할 수 있습니다. 이는 스크레이프 요청에 `<name>` 키를 가진 URL 매개변수를 설정합니다.
* `static_configs` 아래의 `targets`로 설정되며 값이 스크레이프 요청의 호스트 이름인 `__address__`라는 내부 레이블이 있습니다. 기본적으로 이는 나중에 `instance` 레이블의 값을 설정하는 데 사용되며, 이 레이블은 각 메트릭에 붙어 메트릭의 출처를 알려 줍니다.

다음은 이를 위해 사용할 설정입니다. 한 번에 조금 많아 보여도 걱정하지 마세요. 단계별로 살펴보겠습니다.

```yaml
global:
  scrape_interval: 5s

scrape_configs:
- job_name: blackbox # To get metrics about the exporter itself
  metrics_path: /metrics
  static_configs:
    - targets:
      - localhost:9115   # For Windows and macOS replace with - host.docker.internal:9115

- job_name: blackbox-http # To get metrics about the exporter’s targets
  metrics_path: /probe
  params:
    module: [http_2xx]
  static_configs:
    - targets:
      - http://prometheus.io    # Target to probe with http
      - https://prometheus.io   # Target to probe with https
      - http://example.com:8080 # Target to probe with http on port 8080
  relabel_configs:
    - source_labels: [__address__]
      target_label: __param_target
    - source_labels: [__param_target]
      target_label: instance
    - target_label: __address__
      replacement: localhost:9115  # The blackbox exporter’s real hostname:port. For Windows and macOS replace with - host.docker.internal:9115
```

[이전 설정](#prometheus-config)과 비교해 무엇이 새로울까요?

`params`에는 더 이상 `target`이 포함되지 않습니다. 대신 `static configs:` `targets` 아래에 실제 타깃을 추가합니다. 이제 가능해졌으므로 여러 개를 사용합니다.

```yaml
  params:
    module: [http_2xx]
  static_configs:
    - targets:
      - http://prometheus.io    # Target to probe with http
      - https://prometheus.io   # Target to probe with https
      - http://example.com:8080 # Target to probe with http on port 8080
```

`relabel_configs`에는 새로운 레이블 재지정 규칙이 들어 있습니다.

```yaml
  relabel_configs:
    - source_labels: [__address__]
      target_label: __param_target
    - source_labels: [__param_target]
      target_label: instance
    - target_label: __address__
      replacement: localhost:9115  # The blackbox exporter’s real hostname:port. For Windows and macOS replace with - host.docker.internal:9115
```

레이블 재지정 규칙을 적용하기 전에 Prometheus가 보낼 요청의 URI는 다음과 같습니다.
`"http://prometheus.io/probe?module=http_2xx"`. 레이블 재지정 후에는 `"http://localhost:9115/probe?target=http://prometheus.io&module=http_2xx"`와 같이 됩니다.

이제 각 규칙이 어떻게 그렇게 하는지 살펴보겠습니다.

먼저 `__address__` 레이블에서 값(`targets`의 값이 들어 있음)을 가져와 새 레이블 `__param_target`에 씁니다. 이 레이블은 Prometheus 스크레이프 요청에 `target` 매개변수를 추가합니다.

```yaml
  relabel_configs:
    - source_labels: [__address__]
      target_label: __param_target
```

이제 가상의 Prometheus 요청 URI에 target 매개변수가 생깁니다: `"http://prometheus.io/probe?target=http://prometheus.io&module=http_2xx"`.

그런 다음 `__param_target` 레이블에서 값을 가져와 그 값으로 instance 레이블을 만듭니다.

```yaml
  relabel_configs:
    - source_labels: [__param_target]
      target_label: instance
```

요청은 바뀌지 않지만, 이제 요청에서 돌아오는 메트릭에는 `instance="http://prometheus.io"` 레이블이 붙습니다.

그다음 `localhost:9115`(익스포터의 URI) 값을 `__address__` 레이블에 씁니다. 이는 Prometheus 스크레이프 요청의 호스트 이름과 포트로 사용됩니다. 따라서 타깃 URI를 직접 쿼리하지 않고 익스포터를 쿼리합니다.

```yaml
  relabel_configs:
    - target_label: __address__
      replacement: localhost:9115  # The blackbox exporter’s real hostname:port. For Windows and macOS replace with - host.docker.internal:9115
```

이제 요청은 `"localhost:9115/probe?target=http://prometheus.io&module=http_2xx"`입니다. 이렇게 하면 실제 타깃을 그곳에 두고 `instance` 레이블 값으로 얻으면서, Prometheus가 blackbox exporter에 요청을 보내게 할 수 있습니다.

사람들은 이를 특정 서비스 디스커버리와 결합하는 경우가 많습니다. 자세한 내용은 [설정 문서](../prometheus/configuration/configuration.md)를 확인하세요. 서비스 디스커버리도 `static_configs` 아래에 정의된 `targets`와 마찬가지로 `__address__` 레이블에 쓰므로 사용하는 데 문제가 없습니다.

이것으로 끝입니다. Prometheus docker 컨테이너를 재시작하고 [메트릭](http://localhost:9090/graph?g0.range_input=30m&g0.stacked=0&g0.expr=probe_http_duration_seconds&g0.tab=0)을 살펴보세요. 메트릭이 실제로 수집된 기간을 선택했는지 주의하세요.

## 예제 설정: 하나의 Prometheus 작업에 여러 타깃과 여러 모듈

위의 예제에서는 blackbox exporter 프로브 모듈을 하나만 사용했습니다. `module`은 `blackbox-http` 작업의 작업 수준 매개변수로 지정됩니다. 이는 목록이므로 여러 요소를 담을 수 있지만, blackbox exporter는 첫 번째 것만 사용합니다.
그러나 별개의 타깃 그룹을 각각 적절한 모듈로 프로브해야 한다면 단일 작업에서 여러 blackbox exporter 모듈을 사용할 수 있습니다.
작업의 `module` param을 지정하는 대신 각 `static_config`에 `module` 레이블을 지정할 수 있습니다.
또한 이 시점에 요청에 모듈을 (`__param_module`로) 주입해야 하므로 `relabel_configs` 시퀀스를 새 항목으로 확장해야 합니다.

```yaml
global:
  scrape_interval: 5s

scrape_configs:
- job_name: blackbox                # To get metrics about the exporter itself
  metrics_path: /metrics
  static_configs:
    - targets:
      - localhost:9115              # The blackbox exporter’s real hostname:port

- job_name: blackbox-probes         # To get metrics about the exporter’s targets with different modules
  metrics_path: /probe
  static_configs:
    - targets:                      # static_config: targets and http_2xx module
      - http://prometheus.io
      - https://prometheus.io
      - http://example.com:8080
      labels:
        module: http_2xx
    - targets:                      # static_config: targets and icmp module
      - prometheus.io
      - example.com
      labels:
        module: icmp
  relabel_configs:
    - source_labels: [__address__]
      target_label: __param_target
    - source_labels: [__param_target]
      target_label: instance
    - source_labels: [module]
      target_label: __param_module
    - target_label: __address__
      replacement: localhost:9115   # The blackbox exporter’s real hostname:port
```

# 요약

이 가이드에서는 다중 타깃 익스포터 패턴의 작동 방식, 사용자 지정 모듈로 blackbox exporter를 실행하는 방법, 레이블 재지정을 사용해 프로버 레이블이 있는 메트릭을 스크레이프하도록 Prometheus를 설정하는 방법을 배웠습니다.
