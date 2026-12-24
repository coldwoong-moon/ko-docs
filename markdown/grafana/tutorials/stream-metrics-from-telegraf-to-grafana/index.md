<!-- 원문: https://grafana.com/docs/grafana/latest/tutorials/stream-metrics-from-telegraf-to-grafana/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# Telegraf에서 Grafana로 메트릭 스트리밍하기

## 소개

Grafana v8에는 거의 실시간으로 UI 패널에 데이터를 푸시하는 방법인 스트리밍 기능이 도입되었습니다. 이 튜토리얼에서는 Grafana의 실시간 스트리밍 기능을 Telegraf와 함께 사용하여 시스템 측정값을 즉시 표시하는 방법을 보여 줍니다.

이 튜토리얼에서는 다음을 수행합니다.

- Telegraf를 설정하고 측정값을 Grafana 시계열 패널로 거의 실시간으로 직접 출력하기

#### 사전 요구 사항

- Grafana 8.0 이상
- Telegraf

## Grafana를 실행하고 관리자 토큰 만들기

1. 운영 체제에 맞는 [설치 안내](../../setup-grafana/installation/index.md)에 따라 Grafana를 실행합니다.
1. 로그인하고 Configuration -> API Keys로 이동합니다.
1. "Add API key" 버튼을 누르고 **Admin** 역할로 새 API 토큰을 만듭니다.

## Telegraf 설정하고 실행하기

Telegraf는 데이터베이스, 시스템, IoT 센서에서 메트릭과 이벤트를 수집하고 전송하는 플러그인 기반 서버 에이전트입니다.

[공식 설치 안내](https://docs.influxdata.com/telegraf/latest/introduction/installation/)에 따라 설치할 수 있습니다.

이 튜토리얼에서는 Telegraf HTTP 출력 플러그인을 사용하여 Influx 형식의 메트릭을 Grafana로 보냅니다. 다음과 같은 설정을 사용할 수 있습니다.

```
[agent]
  interval = "1s"
  flush_interval = "1s"

[[inputs.cpu]]
  percpu = false
  totalcpu = true

[[outputs.http]]
  url = "http://localhost:3000/api/live/push/custom_stream_id"
  data_format = "influx"
  [outputs.http.headers]
    Authorization = "Bearer <Your API Key>"
```

`<Your API Key>` 자리 표시자를 이전 단계에서 만든 실제 API 키로 바꾸세요. 이 설정을 `telegraf.conf` 파일에 저장하고 이 설정 파일을 가리키도록 Telegraf를 실행합니다. Telegraf는 주기적으로(1초에 한 번) 호스트의 전체 CPU 사용량 상태를 Grafana(`http://localhost:3000`에서 실행 중이어야 함)에 보고합니다. 물론 `custom_stream_id`를 사용 사례에 더 의미 있는 이름으로 바꿀 수 있습니다.

Grafana 내부에서 Influx 데이터는 Grafana 데이터 프레임으로 변환된 다음 프레임이 Grafana Live 채널에 게시됩니다. 이 경우 CPU 데이터가 게시되는 채널은 `stream/custom_stream_id/cpu`입니다. `stream` 범위는 상수이고, `custom_stream_id` 네임스페이스는 Telegraf 설정에 지정된 API URL(`http://localhost:3000/api/live/push/telegraf`)의 마지막 부분이며, 경로는 측정값의 이름인 `cpu`입니다.

이제 남은 일은 스트리밍 데이터가 있는 대시보드를 만드는 것뿐입니다.

## 스트리밍 데이터로 대시보드 만들기

1. 왼쪽 메뉴에서 **Dashboards**를 클릭합니다.
1. **New**를 클릭하고 **New Dashboard**를 선택합니다.
1. 빈 대시보드에서 **+ Add visualization**을 클릭합니다.
1. 열리는 모달에서 `-- Grafana --` 데이터 소스를 선택합니다.
1. `Live Measurements` 쿼리 유형을 선택합니다.
1. Channel 필드에서 `stream/custom_stream_id/cpu` 측정값을 찾아 선택합니다.
1. 대시보드 변경 사항을 저장합니다.

이 단계를 마치면 Grafana UI가 `stream/custom_stream_id/cpu` 채널을 구독하고, Telegraf에서 거의 실시간으로 들어오는 CPU 데이터 업데이트가 표시됩니다.

## WebSocket 엔드포인트를 사용하여 스트리밍하기

높은 빈도로 업데이트를 전송하려면 위에서 사용한 HTTP 출력 플러그인 대신 Telegraf의 WebSocket 출력 플러그인(Telegraf v1.19.0에서 도입)을 사용할 수 있습니다. WebSocket 출력 플러그인을 다음과 같이 설정합니다.

```
[agent]
  interval = "500ms"
  flush_interval = "500ms"

[[inputs.cpu]]
  percpu = false
  totalcpu = true

[[outputs.websocket]]
  url = "ws://localhost:3000/api/live/push/custom_stream_id"
  data_format = "influx"
  [outputs.websocket.headers]
    Authorization = "Bearer <Your API Key>"
```

WebSocket은 Telegraf의 각 요청마다 모든 Grafana HTTP 미들웨어를 실행하지 않으므로 Grafana 백엔드의 CPU 사용량을 크게 줄입니다.

## 요약

이 튜토리얼에서는 Telegraf를 사용하여 실시간 메트릭을 Grafana로 스트리밍하는 방법을 배웠습니다.
