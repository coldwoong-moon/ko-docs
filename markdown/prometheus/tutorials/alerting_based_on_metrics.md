<!-- 원문: https://prometheus.io/docs/tutorials/alerting_based_on_metrics/ | Prometheus 3.17.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 메트릭 기반 경보

이 튜토리얼에서는 앞서 [Go로 작성한 HTTP 서버 계측하기](instrumenting_http_server_in_go.md) 튜토리얼에서 계측한 `ping_request_count` 메트릭에 대한 경보를 만듭니다.

이 튜토리얼에서는 `ping_request_count` 메트릭이 5보다 클 때 경보를 보냅니다. 경보 원칙을 더 알아보려면 실제 [모범 사례](../practices/alerting.md)를 확인하세요.

운영 체제에 맞는 Alertmanager의 최신 릴리스를 [여기](https://github.com/prometheus/alertmanager/releases)에서 다운로드합니다.

Alertmanager는 경보가 발생 중일 때 알릴 수 있는 `email`, `webhook`, `pagerduty`, `slack` 등 다양한 수신자를 지원합니다. 수신자 목록과 설정 방법은 [여기](../alerting/configuration.md)에서 볼 수 있습니다. 이 튜토리얼에서는 `webhook`을 수신자로 사용합니다. [webhook.site](https://webhook.site)로 이동해 웹훅 URL을 복사합니다. 이 URL은 나중에 Alertmanager를 설정할 때 사용합니다.

먼저 웹훅 수신자로 Alertmanager를 설정합니다.

> alertmanager.yml

```yaml
global:
  resolve_timeout: 5m
route:
  receiver: webhook_receiver
receivers:
    - name: webhook_receiver
      webhook_configs:
        - url: '<INSERT-YOUR-WEBHOOK>'
          send_resolved: false
```
alertmanager.yml 파일에서 `<INSERT-YOUR-WEBHOOK>`을 앞에서 복사한 웹훅으로 바꾸고 다음 명령으로 Alertmanager를 실행합니다.

`alertmanager --config.file=alertmanager.yml`

Alertmanager가 실행되면 [http://localhost:9093](http://localhost:9093)으로 이동해 접근할 수 있어야 합니다.

<iframe width="560" height="315" src="https://www.youtube.com/embed/RKXwHhQZ5RE" frameborder="0" allowfullscreen></iframe>

웹훅 수신자로 Alertmanager를 설정했으므로 이제 Prometheus 설정에 규칙을 추가하겠습니다.

> prometheus.yml

```yaml
global:
 scrape_interval: 15s
 evaluation_interval: 10s
rule_files:
  - rules.yml
alerting:
  alertmanagers:
  - static_configs:
    - targets:
       - localhost:9093
scrape_configs:
 - job_name: prometheus
   static_configs:
       - targets: ["localhost:9090"]
 - job_name: simple_server
   static_configs:
       - targets: ["localhost:8090"]
```

Prometheus 설정에 `evaluation_interval`, `rule_files`, `alerting` 섹션이 추가되었다는 점에 주목하세요. `evaluation_interval`은 규칙을 평가하는 간격을 정의하고, `rule_files`는 규칙을 정의하는 yaml 파일의 배열을 받으며, `alerting` 섹션은 Alertmanager 설정을 정의합니다. 이 튜토리얼의 시작 부분에서 언급했듯이 `ping_request_count` 값이 5보다 클 때 경보를 발생시키는 기본 규칙을 만들겠습니다.

> rules.yml

```yaml
groups:
 - name: Count greater than 5
   rules:
   - alert: CountGreaterThan5
     expr: ping_request_count > 5
     for: 10s
```

이제 다음 명령으로 Prometheus를 실행합니다.

`prometheus --config.file=./prometheus.yml`

브라우저에서 [http://localhost:9090/rules](http://localhost:9090/rules)를 열어 규칙을 확인합니다. 다음으로 계측된 ping 서버를 실행하고 [http://localhost:8090/ping](http://localhost:8090/ping) 엔드포인트를 방문해 페이지를 최소 6번 새로 고칩니다. [http://localhost:8090/metrics](http://localhost:8090/metrics) 엔드포인트로 이동하면 ping 횟수를 확인할 수 있습니다. 경보의 상태를 보려면 [http://localhost:9090/alerts](http://localhost:9090/alerts)를 방문합니다. `ping_request_count > 5` 조건이 10초 넘게 참이면 `state`가 `FIRING`이 됩니다. 이제 `webhook.site` URL로 돌아가면 경보 메시지가 보입니다.

<iframe width="560" height="315" src="https://www.youtube.com/embed/xaMXVrle98M" frameborder="0" allowfullscreen></iframe>

마찬가지로 경보가 발생 중일 때 알리도록 다른 수신자로 Alertmanager를 설정할 수 있습니다.
