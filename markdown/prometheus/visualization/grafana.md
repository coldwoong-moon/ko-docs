<!-- 원문: https://prometheus.io/docs/visualization/grafana/ | Prometheus 3.17.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Prometheus를 위한 Grafana 지원

[Grafana](http://grafana.com/)는 다양한 데이터 소스의 메트릭을 모니터링하고 분석하는 데 사용하는 오픈 소스 분석 및 시각화 플랫폼입니다. 사용자는 대화형 대시보드를 만들고 탐색하고 공유할 수 있으며, Prometheus, InfluxDB, Elasticsearch 등의 데이터베이스와의 통합을 지원합니다. Grafana는 관측 가능성을 위해 널리 사용되며, 경보, 플러그인 확장성, 실시간 데이터 시각화를 위한 유연한 쿼리 편집기를 제공합니다.

참고: Prometheus용 Grafana 데이터 소스는 Grafana 2.5.0(2015-10-28)부터 포함되어 있습니다.

다음은 Prometheus에서 데이터를 쿼리하는 Grafana 대시보드의 예입니다.

[![Grafana 스크린샷](../../../prometheus/img/grafana_prometheus.png.webp)](../../../prometheus/img/grafana_prometheus.png.webp)

## 설치하기

Grafana를 설치하려면 [공식 Grafana 문서](https://grafana.com/grafana/download/)를 참고하세요.

## 사용하기

기본적으로 Grafana는 [http://localhost:3000](http://localhost:3000)에서 수신 대기합니다. 기본 로그인은 "admin" / "admin"입니다.

### Prometheus 데이터 소스 만들기

Grafana에서 Prometheus 데이터 소스를 만들려면 다음과 같이 합니다.

1. 사이드바의 "톱니바퀴"를 클릭하여 Configuration 메뉴를 엽니다.
2. "Data Sources"를 클릭합니다.
3. "Add data source"를 클릭합니다.
4. 타입으로 "Prometheus"를 선택합니다.
5. 적절한 Prometheus 서버 URL을 설정합니다(예: `http://localhost:9090/`).
6. 원하는 대로 다른 데이터 소스 설정을 조정합니다(예: 올바른 접근 방법 선택).
7. "Save & Test"를 클릭하여 새 데이터 소스를 저장합니다.

다음은 데이터 소스 설정의 예입니다.

[![데이터 소스 설정](../../../prometheus/img/grafana_configuring_datasource.png.webp)](../../../prometheus/img/grafana_configuring_datasource.png.webp)

### Prometheus 그래프 만들기

새 Grafana 그래프를 추가하는 표준 방법을 따릅니다. 그런 다음:

1. 그래프 제목을 클릭한 다음 "Edit"를 클릭합니다.
2. "Metrics" 탭에서 Prometheus 데이터 소스를 선택합니다(오른쪽 아래).
3. "Query" 필드에 Prometheus 표현식을 입력하고, "Metric" 필드를 사용해 자동 완성으로 메트릭을 조회합니다.
4. 시계열의 범례 이름 형식을 지정하려면 "Legend format" 입력을 사용합니다. 예를 들어 반환된 쿼리 결과의 `method`와 `status` 레이블만 대시로 구분하여 표시하려면 범례 형식 문자열 `{{method}} - {{status}}`를 사용할 수 있습니다.
5. 그래프가 작동할 때까지 다른 그래프 설정을 조정합니다.

다음은 Prometheus 그래프 설정의 예입니다. [![Prometheus 그래프 만들기](../../../prometheus/img/grafana_qps_graph.png.webp)](../../../prometheus/img/grafana_qps_graph.png.webp)

Grafana 7.2 이상에서는 `rate`와 `increase` 함수에 `$__rate_interval` 변수를 사용하는 것이 [권장됩니다](https://grafana.com/docs/grafana/latest/datasources/prometheus/#using-__rate_interval).

### Grafana.com에서 미리 만들어진 대시보드 가져오기

Grafana.com은 독립 실행형 Grafana 인스턴스에 내려받아 사용할 수 있는 [공유 대시보드 모음](https://grafana.com/grafana/dashboards/)을 유지합니다. Grafana.com의 "Filter" 옵션을 사용하면 "Prometheus" 데이터 소스용 대시보드만 찾아볼 수 있습니다.

현재는 내려받은 JSON 파일을 수동으로 편집하여, `datasource:` 항목이 Prometheus 서버에 대해 선택한 Grafana 데이터 소스 이름을 반영하도록 수정해야 합니다. "Dashboards" → "Home" → "Import" 옵션을 사용해 편집한 대시보드 파일을 설치된 Grafana로 가져옵니다.
