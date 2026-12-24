<!-- 원문: https://prometheus.io/docs/guides/query-log/ | Prometheus 3.17.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Prometheus 쿼리 로그 사용하기

Prometheus는 2.16.0부터 엔진이 실행한 모든 쿼리를 로그 파일에 기록할 수 있습니다. 이 가이드는 그 로그 파일을 사용하는 방법과 여기에 들어 있는 필드를 보여 주고, 로그 파일을 운영하는 고급 팁을 제공합니다.

## 쿼리 로그 활성화

쿼리 로그는 런타임에 켜고 끌 수 있습니다. 따라서 Prometheus 인스턴스의 느려짐이나 높은 부하를 조사하려 할 때 활성화할 수 있습니다.

쿼리 로그를 활성화하거나 비활성화하려면 두 단계가 필요합니다.

1. 쿼리 로그 설정을 추가하거나 제거하도록 설정을 조정합니다.
1. Prometheus 서버 설정을 다시 로드합니다.

### 모든 쿼리를 파일에 기록하기

이 예제는 모든 쿼리를 `/prometheus/query.log`라는 파일에 기록하는 방법을 보여 줍니다. `/prometheus`가 데이터 디렉터리이며 Prometheus에 쓰기 권한이 있다고 가정합니다.

먼저 `prometheus.yml` 설정 파일을 조정합니다.

```yaml
global:
  scrape_interval:     15s
  evaluation_interval: 15s
  query_log_file: /prometheus/query.log
scrape_configs:
- job_name: 'prometheus'
  static_configs:
  - targets: ['localhost:9090']
```

그런 다음 Prometheus 설정을 [다시 로드](../prometheus/management_api.md#reload)합니다.

```shell
$ curl -X POST http://127.0.0.1:9090/-/reload
```

또는 Prometheus를 `--web.enable-lifecycle`로 시작하지 않았고 Windows에서 실행 중이 아니라면, Prometheus 프로세스에 SIGHUP을 보내 다시 로드를 트리거할 수 있습니다.

이제 `/prometheus/query.log` 파일이 존재하고 모든 쿼리가 그 파일에 기록되어야 합니다.

쿼리 로그를 비활성화하려면 같은 작업을 반복하되 설정에서 `query_log_file`을 제거합니다.

## 쿼리 로그가 활성화되었는지 확인하기

Prometheus는 쿼리 로그가 활성화되어 작동하는지 나타내는 메트릭을 편리하게 노출합니다.

```
# HELP prometheus_engine_query_log_enabled State of the query log.
# TYPE prometheus_engine_query_log_enabled gauge
prometheus_engine_query_log_enabled 0
# HELP prometheus_engine_query_log_failures_total The number of query log failures.
# TYPE prometheus_engine_query_log_failures_total counter
prometheus_engine_query_log_failures_total 0
```

첫 번째 메트릭인 `prometheus_engine_query_log_enabled`는 쿼리 로그가 활성화되어 있으면 1로, 그렇지 않으면 0으로 설정됩니다.
두 번째인 `prometheus_engine_query_log_failures_total`은 기록할 수 없었던 쿼리의 수를 나타냅니다.

## 쿼리 로그의 형식

쿼리 로그는 JSON 형식의 로그입니다. 다음은 쿼리에 있는 필드의 개요입니다.

```
{
    "params": {
        "end": "2020-02-08T14:59:50.368Z",
        "query": "up == 0",
        "start": "2020-02-08T13:59:50.368Z",
        "step": 5
    },
    "stats": {
        "timings": {
            "evalTotalTime": 0.000447452,
            "execQueueTime": 7.599e-06,
            "execTotalTime": 0.000461232,
            "innerEvalTime": 0.000427033,
            "queryPreparationTime": 1.4177e-05,
            "resultSortTime": 6.48e-07
        }
    },
    "ts": "2020-02-08T14:59:50.387Z"
}
```

- `params`: 쿼리. 시작 및 종료 타임스탬프, 단계, 실제 쿼리 문.
- `stats`: 통계. 현재 내부 엔진 타이머가 들어 있습니다.
- `ts`: 쿼리가 끝난 시점의 타임스탬프.

또한 무엇이 요청을 트리거했는지에 따라 JSON 줄에 추가 필드가 있습니다.

### API 쿼리와 콘솔

HTTP 요청에는 클라이언트 IP, 메서드, 경로가 들어 있습니다.

```
{
    "httpRequest": {
        "clientIP": "127.0.0.1",
        "method": "GET",
        "path": "/api/v1/query_range"
    }
}
```

웹 접두사가 설정되어 있으면 경로에 포함되며, 경로는 콘솔을 가리킬 수도 있습니다.

클라이언트 IP는 네트워크 IP 주소이며 `X-Forwarded-For` 같은 헤더를 고려하지 않습니다. 프록시 뒤의 원래 호출자를 기록하려면 프록시 자체에서 기록해야 합니다.

### 기록 규칙과 경보

기록 규칙과 경보에는 파일의 경로와 그룹의 이름이 들어 있는 ruleGroup 요소가 있습니다.

```
{
    "ruleGroup": {
        "file": "rules.yml",
        "name": "partners"
    }
}
```

## 쿼리 로그 순환

Prometheus는 쿼리 로그를 스스로 순환하지 않습니다. 대신 외부 도구를 사용해 순환할 수 있습니다.

그런 도구 중 하나가 logrotate입니다. 대부분의 Linux 배포판에서 기본적으로 활성화되어 있습니다.

다음은 `/etc/logrotate.d/prometheus`로 추가할 수 있는 파일의 예입니다.

```
/prometheus/query.log {
    daily
    rotate 7
    compress
    delaycompress
    postrotate
        killall -HUP prometheus
    endscript
}
```

이렇게 하면 파일이 매일 순환되고 1주일분의 기록이 유지됩니다.
