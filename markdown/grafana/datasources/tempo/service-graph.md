<!-- 원문: https://grafana.com/docs/grafana/latest/datasources/tempo/service-graph/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# Service Graph 및 Service Graph 보기

Service Graph는 분산 시스템에서 서비스 간의 관계를 시각적으로 표현한 것입니다. 각 노드는 API나 데이터베이스 같은 서비스를 나타내고 각 엣지는 서비스 간의 요청을 나타냅니다.

Service Graph를 사용하여 성능 문제를 감지하고, 서비스 전체의 오류 및 지연 시간 추세를 추적하고, 원인이 된 트레이스로 이동하세요.

Service Graph는 세 가지 신호에 초점을 맞춘 모니터링 방법론인 RED 메트릭을 기반으로 합니다.

- **비율(Rate):** 초당 요청 수
- **오류(Errors):** 초당 실패한 요청 수
- **기간(Duration):** 지연 시간 분포(예: p50, p95, p99)

서비스 그래프 데이터는 트레이스에서 메트릭 파이프라인을 거쳐 Grafana로 흐릅니다.

1. 애플리케이션이 Tempo로 트레이스를 내보냅니다.
1. [Tempo 메트릭 생성기](https://grafana.com/docs/tempo/latest/metrics-from-traces/service_graphs/) 또는 [Grafana Alloy](https://grafana.com/docs/tempo/latest/metrics-from-traces/service_graphs/enable-service-graphs/)가 트레이스를 처리하고 Prometheus 호환 백엔드에 서비스 그래프 메트릭을 씁니다.
1. Grafana가 연결된 Prometheus 데이터 소스에서 해당 메트릭을 읽고 그래프를 렌더링합니다.

[그림: 요청 성공률과 실패율을 나타내는 색상 원으로 서비스 의존성을 보여 주는 노드 그래프](https://grafana.com/media/docs/grafana/data-sources/tempo/query-editor/tempo-ds-query-node-graph.png)

## 시작하기 전에

Service Graph를 사용하려면 다음이 필요합니다.

- [Grafana Alloy](https://grafana.com/docs/tempo/latest/metrics-from-traces/service_graphs/enable-service-graphs/) 또는 [Tempo 메트릭 생성기](https://grafana.com/docs/tempo/latest/metrics-from-traces/service_graphs/)에 설정된 **서비스 그래프 메트릭 생성**. 이 설정이 없으면 서비스 그래프 데이터가 존재하지 않습니다.
- 생성된 메트릭을 수신하는 Grafana의 **Prometheus 데이터 소스**.
- Tempo 데이터 소스 설정의 [Service graph](configure-tempo-data-source/additional-settings.md#service-graph)에 **연결된 Prometheus 데이터 소스**. 자세한 내용은 [추가 설정](configure-tempo-data-source/additional-settings.md#service-graph)을, YAML 설정은 [데이터 소스 프로비저닝하기](configure-tempo-data-source/provision.md)를 참고하세요.

Service Graph 쿼리를 실행했는데 결과가 비어 있으면 이 페이지의 [문제 해결](#troubleshoot)을 참고하세요.

## 작동 방식

메트릭 생성기나 Alloy는 [OpenTelemetry 시맨틱 규칙](https://opentelemetry.io/docs/specs/semconv/general/trace/)을 사용하여 트레이스 스팬에서 요청을 나타내는 부모-자식 관계를 검사합니다. 그리고 다음 메트릭을 Prometheus 백엔드에 씁니다.

- `traces_service_graph_request_total`: 두 서비스 간의 총 요청 수(카운터).
- `traces_service_graph_request_failed_total`: 두 서비스 간의 실패한 요청 수(카운터).
- `traces_service_graph_request_server_seconds`: 서버에서 관측한 응답 시간(히스토그램).
- `traces_service_graph_request_client_seconds`: 클라이언트에서 관측한 응답 시간(히스토그램).

Grafana는 연결된 Prometheus 데이터 소스에서 이 메트릭을 읽어 노드 그래프를 렌더링하고 요청 비율, 오류 비율, 응답 시간을 계산합니다.

레이블, 가상 노드, 추가 메트릭을 포함한 전체 메트릭 참조는 Tempo 문서의 [서비스 그래프](https://grafana.com/docs/tempo/latest/metrics-from-traces/service_graphs/)를 참고하세요.

## Service Graph 표시하기

Service Graph를 표시하는 방법은 다음과 같습니다.

1. [Explore](../../visualizations/explore/index.md)로 이동합니다.
1. Tempo 데이터 소스를 선택합니다.
1. **Service Graph** 쿼리 유형을 선택합니다.
1. 쿼리를 실행합니다.
1. *(선택 사항)* 서비스 이름으로 필터링합니다.

그래프의 각 원은 서비스를 나타냅니다. 원 안의 숫자는 응답 시간과 초당 요청 수를 나타냅니다.

각 원의 색은 성공한 요청과 실패한 요청의 비율을 나타냅니다.

| 색 | 의미 |
| ---------- | ------------------- |
| **녹색** | 성공 |
| **빨간색** | 결함 |
| **노란색** | 오류 |
| **보라색** | 스로틀링된 응답 |

각 원의 색 구성은 각 상태의 비율을 보여 줍니다. 대부분 녹색인 원은 정상 트래픽을 나타내며, 눈에 보이는 빨간색, 노란색, 보라색 호는 각각 결함, 오류, 스로틀링을 나타냅니다.

트레이스, 메트릭, 관련 뷰로 빠르게 이동할 수 있는 링크가 있는 컨텍스트 메뉴를 열려면 서비스를 클릭하세요.

그래프 레이아웃을 탐색하고 확대/축소하고 상호 작용하는 방법에 대한 자세한 내용은 [노드 그래프 패널](../../visualizations/panels-visualizations/visualizations/node-graph/index.md) 문서를 참고하세요.

오류 비율이 높은 서비스를 조사하려면 TraceQL을 사용하세요.

```traceql
{ resource.service.name = "<SERVICE_NAME>" && status = error }
```

`<SERVICE_NAME>`을 Service Graph 노드에 표시된 이름으로 바꾸세요. Service Graph에서 관찰한 내용을 바탕으로 실행할 수 있는 더 많은 쿼리는 [TraceQL 쿼리 예제](query-editor/traceql-query-examples.md)를 참고하세요.

## Service Graph 보기

Service Graph 보기는 노드 그래프와 함께 RED 메트릭(비율, 오류 비율, 기간) 테이블을 표시합니다. 테이블은 노드 그래프와 다른 메트릭 집합을 사용합니다.

- `traces_spanmetrics_calls_total`: 비율 및 오류 비율 열.
- `traces_spanmetrics_latency_bucket`, 또는 네이티브 히스토그램의 경우 `traces_spanmetrics_latency`: 기간 열.

연결된 Prometheus 데이터 소스에 이 스팬 메트릭이 있어야 합니다. Tempo나 Alloy 설정에서 스팬 메트릭 생성을 활성화해야 합니다. Tempo 문서의 [서비스 그래프 활성화하기](https://grafana.com/docs/tempo/latest/metrics-from-traces/service_graphs/enable-service-graphs/)를 참고하세요.

[그림: 노드 그래프와 함께 RED 메트릭 테이블을 보여 주는 Service Graph 보기 스크린샷](https://grafana.com/media/docs/grafana/data-sources/tempo/query-editor/tempo-ds-query-service-graph.png)

Service Graph 보기에 대한 자세한 내용은 [Service Graph 보기 문서](https://grafana.com/docs/tempo/latest/metrics-generator/service-graph-view/)를 참고하세요.

Service Graph 보기를 열려면 [Service Graph 표시하기](#display-the-service-graph)와 같은 단계를 따르세요. 쿼리를 실행하면 노드 그래프와 함께 테이블이 나타납니다.

해당 행의 스팬 이름이 쿼리에 자동으로 설정된 Prometheus 쿼리를 열려면 **rate**, **error rate** 또는 **duration** 열의 행을 클릭하세요.

[그림: Service Graph 보기의 비율 열에서 연 연결된 Prometheus 쿼리](https://grafana.com/media/docs/grafana/data-sources/tempo/query-editor/tempo-ds-query-service-graph-prom.png)

해당 행의 스팬 이름이 쿼리에 자동으로 설정된 Tempo 쿼리를 열려면 **links** 열의 행을 클릭하세요.

TraceQL을 사용하여 같은 데이터를 프로그래밍 방식으로 쿼리할 수도 있습니다. Service Graph에서 관찰한 내용을 쿼리로 옮기려면 [TraceQL 쿼리 예제](query-editor/traceql-query-examples.md)를 참고하세요.

## 문제 해결

Service Graph에 데이터가 표시되지 않거나, 테이블이 비어 있거나, 높은 카디널리티 경고가 표시되면 문제 해결 안내서의 [서비스 그래프 문제](https://grafana.com/docs/grafana/latest/datasources/tempo/troubleshooting/#service-graph-issues)를 참고하세요.

## 다음 단계

- [서비스 그래프 활성화하기](https://grafana.com/docs/tempo/latest/metrics-from-traces/service_graphs/enable-service-graphs/) - Tempo나 Alloy에서 메트릭 생성을 설정합니다.
- [노드 그래프 패널](../../visualizations/panels-visualizations/visualizations/node-graph/index.md) - 그래프 레이아웃을 탐색하고 사용자 지정합니다.
