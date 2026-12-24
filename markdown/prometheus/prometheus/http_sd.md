<!-- 원문: https://prometheus.io/docs/prometheus/latest/http_sd/ | Prometheus 3.17.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# HTTP 서비스 디스커버리 작성

Prometheus는 HTTP 엔드포인트를 통해 타깃을 발견할 수 있게 하는 범용 [HTTP 서비스 디스커버리](configuration/configuration.md#http_sd_config)를 제공합니다.

HTTP 서비스 디스커버리는 지원되는 서비스 디스커버리 메커니즘을 보완하며, [파일 기반 서비스 디스커버리](../guides/file-sd.md#use-file-based-service-discovery-to-discover-scrape-targets)의 대안입니다.

## 파일 기반 SD와 HTTP SD의 비교

다음은 두 가지 범용 서비스 디스커버리 구현을 비교한 표입니다.

| 항목 | 파일 SD | HTTP SD |
| ---- | ------- | ------- |
| 이벤트 기반 | 예, inotify를 통해 | 아니요 |
| 업데이트 빈도 | 즉시, inotify 덕분 | refresh_interval에 따름 |
| 형식 | YAML 또는 JSON | JSON |
| 전송 | 로컬 파일 | HTTP/HTTPS |
| 보안 | 파일 기반 보안 | TLS, 기본 인증, Authorization 헤더, OAuth2 |

## HTTP SD 엔드포인트의 요구 사항

HTTP SD 엔드포인트를 구현한다면 알아 두어야 할 몇 가지 요구 사항이 있습니다.

응답은 수정 없이 있는 그대로 사용됩니다. 각 새로 고침 간격(기본값: 1분)마다 Prometheus는 HTTP SD 엔드포인트에 GET 요청을 수행합니다. GET 요청에는 새로 고침 간격이 담긴 `X-Prometheus-Refresh-Interval-Seconds` HTTP 헤더가 포함됩니다.

SD 엔드포인트는 HTTP 헤더 `Content-Type: application/json`과 함께 HTTP 200 응답으로 답해야 합니다. 응답은 UTF-8 형식이어야 합니다. 전송할 타깃이 없는 경우에도 빈 목록 `[]`과 함께 HTTP 200을 내보내야 합니다. 타깃 목록에는 순서가 없습니다.

Prometheus는 타깃 목록을 캐시합니다. 업데이트된 타깃 목록을 가져오는 동안 오류가 발생하면 Prometheus는 현재 타깃 목록을 계속 사용합니다. 타깃 목록은 재시작하면 저장되지 않습니다. `prometheus_sd_refresh_failures_total` 카운터 메트릭은 새로 고침 실패 횟수를 추적하고, `prometheus_sd_refresh_duration_seconds` 서머리는 HTTP SD 새로 고침 시도나 성능을 추적하는 데 사용할 수 있습니다. 이 메트릭들은 스크레이프 작업이 제거된 경우처럼 더 이상 이를 업데이트하는 HTTP SD 설정이 없으면 Prometheus 설정을 다시 로드할 때 제거됩니다.

스크레이프할 때마다 전체 타깃 목록을 반환해야 합니다. 증분 업데이트는 지원되지 않습니다. Prometheus 인스턴스는 자신의 호스트 이름을 보내지 않으며, SD 엔드포인트가 SD 요청이 재시작 후 첫 번째 요청인지 알 수 있는 방법은 없습니다.

HTTP SD의 URL은 비밀로 간주되지 않습니다. 인증과 API 키는 적절한 인증 메커니즘으로 전달해야 합니다. Prometheus는 TLS 인증, 기본 인증, OAuth2, Authorization 헤더를 지원합니다.

## HTTP_SD 형식

```json
[
  {
    "targets": [ "<host>", ... ],
    "labels": {
      "<labelname>": "<labelvalue>", ...
    }
  },
  ...
]
```

예는 다음과 같습니다.

```json
[
    {
        "targets": ["10.0.10.2:9100", "10.0.10.3:9100", "10.0.10.4:9100", "10.0.10.5:9100"],
        "labels": {
            "__meta_datacenter": "london",
            "__meta_prometheus_job": "node"
        }
    },
    {
        "targets": ["10.0.40.2:9100", "10.0.40.3:9100"],
        "labels": {
            "__meta_datacenter": "london",
            "__meta_prometheus_job": "alertmanager"
        }
    },
    {
        "targets": ["10.0.40.2:9093", "10.0.40.3:9093"],
        "labels": {
            "__meta_datacenter": "newyork",
            "__meta_prometheus_job": "alertmanager"
        }
    }
]
```

## HTTP SD 통합

기존 HTTP SD 통합 목록은 Prometheus 문서의 [통합 페이지](../operating/integrations.md#http-service-discovery)에서 볼 수 있습니다.
