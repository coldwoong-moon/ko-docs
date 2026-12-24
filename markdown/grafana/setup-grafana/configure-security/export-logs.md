<!-- 원문: https://grafana.com/docs/grafana/latest/setup-grafana/configure-security/export-logs/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# 사용 인사이트 로그 내보내기

!!! note

    [Grafana Enterprise](../../introduction/grafana-enterprise.md)와 일부 Grafana Cloud 요금제 고객이 사용할 수 있습니다. 가격 정보는 [가격](https://grafana.com/pricing/)을 방문하거나 영업 팀에 문의하세요.

사용 로그를 Loki로 내보내면 로그를 직접 쿼리하고 대시보드 오류, 가장 활발한 조직, 가장 많이 사용된 상위 10개 쿼리처럼 가장 중요한 정보의 대시보드를 만들 수 있습니다. Grafana Cloud에서는 이 설정이 프로비저닝된 대시보드와 함께 이미 되어 있습니다. 이에 대해서는 [Grafana Cloud 문서](https://grafana.com/docs/grafana-cloud/usage-insights/)를 읽어 보세요.

## 사용 인사이트 로그

사용 인사이트 로그는 다음과 같은 특정 사용자 활동을 나타내는 JSON 객체입니다.

- 사용자가 대시보드를 엽니다.
- 데이터 소스로 쿼리가 전송됩니다.

### 범위

로그는 다음과 같은 때마다 만들어집니다.

- 사용자가 대시보드를 엽니다.
- 대시보드 뷰에서 데이터 소스로 쿼리가 전송될 때.
- Explore를 통해 쿼리가 수행될 때.

### Format

사용 인사이트 로그에는 다음 필드가 포함됩니다. \*가 붙은 필드는 항상 사용할 수 있고 나머지는 로깅된 이벤트에 따라 다릅니다.

| 필드 이름 | 유형 | 설명 |
| ----------------- | ------ | ------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `eventName`\* | string | 이벤트의 유형으로, `data-request` 또는 `dashboard-view`일 수 있습니다. |
| `folderName`\* | string | 대시보드 폴더의 이름입니다. |
| `dashboardName`\* | string | 이벤트가 발생한 대시보드의 이름입니다. |
| `dashboardId`\* | number | 이벤트가 발생한 대시보드의 ID입니다. |
| `datasourceName` | string | 쿼리된 데이터 소스의 이름입니다. |
| `datasourceType` | string | 쿼리된 데이터 소스의 유형입니다. 예를 들어 `prometheus`, `elasticsearch`, `loki`입니다. |
| `datasourceId` | number | 쿼리된 데이터 소스의 ID입니다. |
| `panelId` | number | 쿼리의 패널 ID입니다. |
| `panelName` | string | 쿼리의 패널 이름입니다. |
| `error` | string | 쿼리가 반환한 오류입니다. |
| `duration` | number | 쿼리의 소요 시간입니다. |
| `source` | string | 쿼리의 출처입니다. 예를 들어 `dashboard` 또는 `explore`입니다. |
| `orgId`\* | number | 사용자 조직의 ID입니다. |
| `orgName`\* | string | 사용자 조직의 이름입니다. |
| `timestamp`\* | string | 요청이 이루어진 날짜와 시간으로, [RFC3339](https://tools.ietf.org/html/rfc3339#section-5.6) 형식의 협정 세계시(UTC)입니다. |
| `tokenId`\* | number | 사용자 인증 토큰의 ID입니다. |
| `username`\* | string | 요청을 보낸 Grafana 사용자의 이름입니다. |
| `userId`\* | number | 요청을 보낸 Grafana 사용자의 ID입니다. |
| `totalQueries`\* | number | 데이터 요청을 위해 실행된 쿼리의 수입니다. |
| `cachedQueries`\* | number | 캐시에서 가져온 쿼리의 수입니다. |

## 설정

!!! caution

    Grafana Cloud는 사용 인사이트를 위한 프로비저닝된 대시보드를 제공합니다. 자세한 내용은 [Grafana Cloud 문서](https://grafana.com/docs/grafana-cloud/usage-insights/)를 참고하세요. 사용 인사이트를 별도의 Loki 인스턴스로 내보내면 이러한 대시보드는 더 이상 사용 인사이트 데이터를 받지 못합니다. 이는 현재 Grafana Cloud에서 이 기능이 갖는 제한 사항입니다.

로그를 내보내려면 사용 인사이트 기능을 활성화하고 설정 파일에서 내보내기 위치를 [설정](../configure-grafana/index.md)합니다.

```ini
[usage_insights.export]
# Enable the usage insights export feature
enabled = true
# Storage type
storage = loki
```

스토리지 유형의 옵션은 `loki`와 `logger`(Grafana Enterprise 8.2에서 추가됨)입니다.

스토리지 유형을 `loki`로 설정하면 Loki 수집 서버로 내보내도록 Grafana도 설정해야 합니다.
이를 위해서는 Loki가 설치되어 있어야 합니다.
Loki를 설치하는 방법에 대한 안내는
[Loki 설치하기](https://grafana.com/docs/loki/latest/installation/)를 참고하세요.

```ini
[usage_insights.export.storage.loki]
# Set the communication protocol to use with Loki (can be grpc or http)
type = grpc
# Set the address for writing logs to Loki (format must be host:port)
url = localhost:9095
# Defaults to true. If true, it establishes a secure connection to Loki
tls = true
# Set the tenant ID for Loki communication, which is disabled by default.
# The tenant ID is required to interact with Loki running in multi-tenant mode.
tenant_id =
# How long to wait before sending a request to Loki with the batch of events. Uses duration format: e.g. 5s, 1m
# Whatever happens first between `batch_wait_duration` and `batch_size_bytes` will trigger the batch to be sent to Loki.
# If the wait duration is very long and the `batch_size_bytes` is very high, events may take a long time to be sent.
batch_wait_duration = 5s
# How many events (in bytes) to accumulate in a single batch before sending it to Loki.
# Whatever happens first between `batch_wait_duration` and `batch_size_bytes` will trigger the batch to be sent to Loki.
# If you wish to always wait for the `batch_wait_duration`, set this to a very high number.
batch_size_bytes = 102400 # 100KiB
```

`logger`를 사용하면 사용 인사이트가 [Grafana 서버 로그](../configure-grafana/index.md#log)에 출력됩니다.
`logger` 스토리지 유형을 설정하는 옵션은 없습니다.

## Grafana에서 Loki 사용 인사이트 시각화하기

로그를 Loki로 내보내면 Grafana 대시보드를 만들어 Grafana 인스턴스 사용 현황을 이해할 수 있습니다.

1. Loki를 데이터 소스로 추가합니다. [Grafana 기초 튜토리얼](https://grafana.com/tutorials/grafana-fundamentals/#6)을 참고하세요.
1. 다음 대시보드 중 하나를 가져옵니다.
    - [사용 인사이트](https://grafana.com/grafana/dashboards/13785)
    - [사용 인사이트 데이터 소스 세부 정보](https://grafana.com/grafana/dashboards/13786)
1. 사용 인사이트를 직접 다루어 보며 이해합니다.
    - Explore에서 쿼리 `{datasource="gdev-loki",kind="usage_insights"}`를 사용하여 `gdev-loki` 데이터 소스와 관련된 모든 로그를 가져올 수 있습니다.
    - 대시보드에서 쿼리 `topk(10, sum by (error) (count_over_time({kind="usage_insights", datasource="gdev-prometheus"} | json | error != "" [$__interval])))`로 테이블 패널을 만들어 사용자가 `gdev-prometheus` 데이터 소스를 사용할 때 보는 가장 흔한 오류 10개를 표시할 수 있습니다.
    - 대시보드에서 쿼리 `sum by(host) (count_over_time({kind="usage_insights"} | json | eventName="data-request" | error != "" [$__interval]))`와 `sum by(host) (count_over_time({kind="usage_insights"} | json | eventName="data-request" | error = "" [$__interval]))`로 그래프 패널을 만들어 시간에 따른 데이터 요청 수의 변화를 보여 줄 수 있습니다. Grafana를 [고가용성](../set-up-for-high-availability.md)으로 설정한 경우 `by (host)`를 사용하면 각 Grafana 서버에 대한 더 많은 정보를 얻을 수 있습니다.
