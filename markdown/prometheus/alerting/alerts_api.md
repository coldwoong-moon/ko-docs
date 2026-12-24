<!-- 원문: https://prometheus.io/docs/alerting/latest/alerts_api/ | Prometheus 3.17.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 경보 API

**중요**: Prometheus가 Alertmanager로 경보를 보내는 일을 처리합니다. Prometheus는 Alertmanager가 충돌하거나 재시작하더라도 경보가 전달되도록 여러 특수한 경우를 지원하므로, 경보 API로 경보를 보내기보다 시계열 데이터를 기반으로 Prometheus에서 경보 규칙을 설정하는 것이 좋습니다.

경보는 APIv2를 통해 Alertmanager로 보냅니다. APIv2는 [여기](https://github.com/prometheus/alertmanager/blob/master/api/v2/openapi.yaml)에서 볼 수 있는 OpenAPI 명세로 명시되어 있습니다.

APIv1은 Alertmanager 버전 0.16.0에서 사용 중단되었고 버전 0.27.0에서 제거되었습니다.

APIv2로 경보를 보내려면 `api/v2/alerts`에 POST 요청을 합니다. `Content-Type` 헤더를 `application/json`으로 설정하고 경보 배열이 들어 있는 JSON 데이터를 보내야 합니다.

예제는 다음과 같습니다.

```json
[
  {
    "labels": {
      "alertname": "<required_value>",
      "<name>": "<value>",
      ...
    },
    "annotations": {
      "<name>": "<value>",
    },
    "startsAt": "<RFC3339>",
    "endsAt": "<RFC3339>",
    "generatorURL": "<value>"
  },
  ...
]
```

모든 경보에는 레이블, 어노테이션, 선택적 `startsAt` 타임스탬프, 선택적 `endsAt` 타임스탬프가 있습니다. 모든 타임스탬프는 RFC3339 형식이어야 합니다.

레이블은 같은 경보의 동일한 인스턴스를 중복 제거하는 데 사용되고, 어노테이션은 요약, 설명, 런북 URL처럼 경보에 대한 다른 정보를 포함하는 데 사용됩니다.

`startsAt` 타임스탬프는 경보가 발생한 시간입니다. 생략하면 Alertmanager가 `startsAt`을 현재 시간으로 설정합니다.

`endsAt` 타임스탬프는 경보가 해결되어야 하는 시간입니다. 생략하면 Alertmanager가 `endsAt`을 현재 시간 + `resolve_timeout`으로 설정합니다.

`generatorURL`은 경보의 원본으로 연결되는 고유한 URL입니다. 예를 들어 Prometheus의 발생 중인 규칙으로 연결될 수 있습니다.

## 클라이언트에 기대하는 동작

클라이언트는 경보가 해결될 때까지 정기적인 간격으로 발생 중인 경보를 Alertmanager에 다시 보내야 합니다.

정확한 간격은 `endsAt` 타임스탬프나, 생략한 경우 `resolve_timeout`의 값 같은 여러 변수에 따라 달라집니다. `endsAt` 타임스탬프를 생략하면 Alertmanager는 경보의 기존 `endsAt` 타임스탬프를 현재 시간 + `resolve_timeout`으로 업데이트합니다.

발생 중인 경보는 `endsAt` 타임스탬프가 지나면 해결됩니다.

해결된 경보에 대해 해결 알림이 전송되도록, 클라이언트는 경보가 해결된 뒤 최대 5분 동안 해결된 경보를 Alertmanager에 다시 보내야 합니다. Alertmanager는 상태가 없으므로, 이렇게 하면 Alertmanager가 충돌하거나 재시작되더라도 해결 알림이 전송됩니다.
