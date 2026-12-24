<!-- 원문: https://grafana.com/docs/grafana/latest/visualizations/explore/trace-integration/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# Explore의 트레이스

Explore를 사용하여 트레이싱 데이터 소스의 트레이스를 쿼리하고 시각화할 수 있습니다. 지원되는 데이터 소스는 다음과 같습니다.

- [Tempo](https://grafana.com/docs/grafana/latest/datasources/tempo/)
- [Jaeger](https://grafana.com/docs/grafana/latest/datasources/jaeger/)
- [Zipkin](https://grafana.com/docs/grafana/latest/datasources/zipkin/)
- [X-Ray](https://grafana.com/grafana/plugins/grafana-x-ray-datasource)
- [Azure Monitor](https://grafana.com/docs/grafana/latest/datasources/azure-monitor/)
- [ClickHouse](https://github.com/grafana/clickhouse-datasource)
- [New Relic](https://grafana.com/docs/plugins/grafana-newrelic-datasource/latest/)
- [Infinity](https://grafana.com/docs/plugins/yesoreyeram-infinity-datasource/latest/)

트레이스와 그 사용법에 대해 더 알아볼 수 있는 참고 자료는 다음과 같습니다.

- [트레이싱 소개](https://grafana.com/docs/tempo/latest/introduction/)
- [트레이스 구조](https://grafana.com/docs/tempo/latest/traceql/trace-structure/#trace-structure)
- [트레이스와 텔레메트리](https://grafana.com/docs/tempo/latest/introduction/telemetry/)
- [트레이스를 사용하여 문제의 해결책 찾기](https://grafana.com/docs/tempo/latest/introduction/solutions-with-traces/)

## 쿼리 편집기

데이터 소스의 쿼리 편집기를 사용하여 트레이싱 데이터를 쿼리하고 검색할 수 있습니다. Grafana의 데이터 소스에는 고유한 쿼리 편집기가 있습니다.

쿼리 편집기를 사용하여 트레이싱 데이터 소스의 쿼리를 만드는 방법에 대한 정보는 각 개별 데이터 소스의 문서를 참고하세요.

## 트레이스 보기

트레이스 보기는 요청이 시스템을 통과하는 과정을 개괄적으로 보여 줍니다. 다음 절에서는 트레이스 보기의 다양한 요소를 자세히 설명합니다.

[그림: 트레이스 보기](https://grafana.com/media/docs/tempo/screenshot-grafana-trace-view.png)

### 헤더

트레이스 보기 헤더에는 다음이 포함됩니다.

- **헤더 제목** - 루트 스팬의 이름과 트레이스 ID를 표시합니다.
- **검색** - 검색한 텍스트가 포함된 스팬을 강조 표시합니다.
- **메타데이터** - 트레이스에 대한 다양한 메타데이터입니다.

[그림: 트레이스 보기 헤더](https://grafana.com/media/docs/tempo/screenshot-grafana-trace-view-header.png)

### 미니맵

**미니맵**은 트레이스 타임라인의 축약된 보기를 표시합니다. 더 작은 시간 범위로 확대하려면 미니맵 위에서 마우스를 끕니다. 그러면 기본 타임라인도 업데이트되어 더 짧은 스팬을 보기가 쉬워집니다.
확대한 상태에서 미니맵 위에 커서를 올리면 확대를 초기화하는 **Reset selection**이 표시됩니다.

[그림: 트레이스 보기 미니맵 예제](https://grafana.com/media/docs/tempo/screenshot-grafana-trace-view-minimap.png)

### 타임라인

타임라인은 트레이스 안의 스팬 목록을 표시합니다. 각 스팬 행은 다음 구성 요소로 이루어집니다.

- **하위 항목 펼치기** - 선택한 스팬의 모든 하위 스팬을 펼치거나 접습니다.
- **서비스 이름** - 스팬을 기록한 서비스의 이름입니다.
- **작업 이름** - 이 스팬이 나타내는 작업의 이름입니다.
- **스팬 기간 막대** - 트레이스 안의 작업 기간을 시각적으로 나타냅니다.

스팬 세부 정보를 표시하려면 스팬 행의 아무 곳이나 클릭합니다.

[그림: 트레이스 보기 타임라인](https://grafana.com/media/docs/tempo/screenshot-grafana-trace-view-timeline.png)

**스팬 기간 막대**는 트레이스의 임계 경로를 더 어두운 부분으로 강조 표시합니다. 이 더 어두운 부분은 CRISP(Critical Path for Service Performance) 알고리즘에 따라 스팬이 트레이스의 임계 경로에 있음을 의미합니다.

강조 표시를 사용하여 종단 간 지연 시간을 좌우하는 스팬에 집중하세요. 임계 경로 밖의 스팬은 트레이스 기간을 늘리지 않습니다.

[그림: 임계 경로 스팬](https://grafana.com/media/docs/grafana/explore/traces-panel-critical-path.png)

**Span filters** 옵션에서 **Show critical path only** 버튼을 클릭하여 이 경로에 집중할 수도 있습니다.

### 스팬 세부 정보

트레이스는 하나 이상의 스팬으로 구성됩니다.
스팬은 트레이스 안의 작업 단위로, 트레이스의 시작을 기준으로 한 시작 시간, 기간, 작업 단위의 작업 이름이 있습니다.
트레이스의 첫 번째 스팬인 루트 스팬이 아닌 한 일반적으로 상위 스팬에 대한 참조가 있습니다.
요청에 사용된 HTTP 메서드처럼 스팬 자체와 관련된 키/값 어트리뷰트와 함께 서비스 이름, 하위 스팬 이벤트, 다른 스팬에 대한 링크 같은 기타 메타데이터가 포함되는 경우가 많습니다.

트레이스의 모든 스팬을 펼쳐 스팬 및 리소스 어트리뷰트를 포함한 세부 정보를 볼 수 있습니다.

스팬과 트레이스에 대한 자세한 내용은 Tempo 문서의 [트레이싱 소개](https://grafana.com/docs/tempo/latest/introduction/)를 참고하세요.

스팬 세부 정보에는 스팬 어트리뷰트, 리소스 어트리뷰트, 이벤트, 링크가 포함됩니다.

#### 스팬 및 리소스 어트리뷰트

**스팬 어트리뷰트**는 특정 스팬에 대한 메타데이터를 제공하는 키-값 쌍입니다. 요청, 응답 또는 관련 운영 세부 정보처럼 수행 중인 작업에 대한 컨텍스트를 제공합니다. 예를 들어 스팬이 HTTP를 통해 다른 서비스를 호출하는 경우 어트리뷰트에는 HTTP URL(스팬 어트리뷰트 키 `http.url` 등)과 반환된 HTTP 상태 코드(스팬 어트리뷰트 `http.status_code`)가 포함될 수 있습니다.

[그림: 트레이스 보기 스팬 어트리뷰트](https://grafana.com/media/docs/tempo/screenshot-grafana-trace-view-span-span-attributes.png)

**리소스 어트리뷰트**는 트레이스를 생성하는 환경이나 엔터티를 설명하는 키-값 쌍입니다. 애플리케이션 이름이나 서비스 버전처럼 트레이스의 출처에 대한 정적 정보를 담습니다.

[그림: 트레이스 보기 스팬 리소스 어트리뷰트](https://grafana.com/media/docs/tempo/screenshot-grafana-trace-view-span-resource-attributes.png)

스팬 어트리뷰트는 특정 작업에 고유하지만 리소스 어트리뷰트는 전체 트레이스나 스팬을 내보내는 전체 서비스와 연결됩니다. 자세한 내용은 [스팬 및 리소스 어트리뷰트](https://grafana.com/docs/tempo/latest/operations/best-practices/#span-and-resource-attributes)를 참고하세요.

#### 이벤트

이벤트는 스팬에 첨부된 로그와 비슷한 레코드로, 실행 중에 발생한 일을 나타냅니다. 오류, 경고, 체크포인트처럼 스팬의 수명 주기 안에서 주목할 만한 순간이나 발생을 기록합니다. 작업 중에 오류가 발생하면 무엇이 언제 잘못되었는지 나타내기 위해 스팬에 이벤트를 추가할 수 있습니다. 이벤트에는 타임스탬프, 이름, 그리고 이벤트에 대한 추가 컨텍스트나 세부 정보를 제공하는 키-값 쌍 어트리뷰트가 포함됩니다.

[그림: 트레이스 보기 스팬 이벤트](https://grafana.com/media/docs/tempo/screenshot-grafana-trace-view-span-events.png)

#### Links

링크는 직접적인 상위-하위 관계가 아닌 스팬 사이의 관계를 보여 줍니다. 동시에 또는 별도의 트레이스 트리에 걸쳐 발생하는 스팬 사이의 연결을 나타내며, 웹 요청에서 시작된 백그라운드 작업 처리처럼 별도의 출처에서 시작되었지만 논리적으로 연결된 트레이스를 이어 줍니다. 트레이스가 비동기 큐를 통과하거나 서로 다른 서비스의 트레이스를 연관 지을 때 링크를 사용할 수 있습니다.

### 스팬 필터

스팬 필터를 사용하면 트레이스 타임라인 뷰어에 표시되는 스팬을 세분화할 수 있습니다.
필터를 더 많이 추가할수록 필터링된 스팬이 더 구체적이 됩니다.
스팬 필터에 접근하려면 트레이스를 클릭합니다.

[그림: 스팬 필터링 스크린샷](https://grafana.com/media/docs/tempo/screenshot-grafana-tempo-span-filters-v10-1.png)

다음 필터 중 하나 이상을 추가할 수 있습니다.

- **Service name** - 드롭다운에서 서비스 이름을 선택하여 필터링합니다.
- **Span name** - 드롭다운에서 스팬 이름을 선택하여 필터링합니다.
- **Duration** - 기간별로 필터링합니다. 허용되는 단위는 ns, us, ms, s, m, h입니다.
- **Tags** - 스팬의 태그, 프로세스 태그 또는 로그 필드로 필터링합니다.

일치하는 스팬만 표시하려면 **Show matches only**를 토글합니다.

더 자세한 정보는 [스팬 필터](https://grafana.com/docs/grafana/latest/datasources/tempo/span-filters/)를 참고하세요.

### 트레이스에서 로그로

트레이스 보기의 스팬에서 해당 스팬과 관련된 로그로 직접 이동할 수 있습니다.
이 기능은 Tempo, Jaeger, Zipkin 데이터 소스에서 사용할 수 있습니다.
설정 방법은 각 개별 데이터 소스의 문서를 참고하세요.

문서 아이콘을 클릭하면 설정된 데이터 소스로 Explore의 분할 보기를 열고 스팬과 관련된 로그를 쿼리합니다.

[그림: 트레이스에서 로그로](https://grafana.com/media/docs/tempo/screenshot-grafana-trace-view-trace-to-logs.png)

### 트레이스에서 메트릭으로

트레이스 보기의 스팬에서 해당 스팬과 관련된 메트릭으로 직접 이동할 수 있습니다.
이 기능은 Tempo, Jaeger, Zipkin 데이터 소스에서 사용할 수 있습니다.

설정 방법은 각 개별 데이터 소스의 문서를 참고하세요.
Tempo는 [트레이스에서 메트릭으로 설정](https://grafana.com/docs/grafana/latest/datasources/tempo/configure-tempo-data-source/configure-trace-to-metrics/)을 참고하세요.

### 트레이스에서 프로파일로

트레이스에서 프로파일로 기능을 사용하면 트레이스와 프로파일을 연결하는 기능이 추가되어 서로 다른 신호를 연관 짓는 Grafana의 기능을 활용할 수 있습니다.

Tempo의 설정 방법은 [트레이스에서 프로파일로](https://grafana.com/docs/grafana/latest/datasources/tempo/configure-tempo-data-source/configure-trace-to-profiles/)를 참고하세요.

[그림: 스팬의 링크를 선택하면 프로파일 데이터 소스를 쿼리함](https://grafana.com/static/img/docs/tempo/profiles/tempo-trace-to-profile.png)

### 트레이스 상관관계

[상관관계](https://grafana.com/docs/grafana/latest/administration/correlations/)를 사용하여 트레이스와 스팬 정보를 기반으로 트레이스 보기에 나타나는 사용자 지정 링크를 정의할 수 있습니다.

Tempo의 설정 방법은 [트레이스 상관관계](https://grafana.com/docs/grafana/latest/datasources/tempo/configure-tempo-data-source/trace-correlations/)를 참고하세요.

[그림: 트레이스에 상관관계 사용하기](https://grafana.com/media/docs/tempo/screenshot-grafana-trace-view-correlations.png)

## 노드 그래프

표시된 트레이스의 노드 그래프를 펼칠 수도 있습니다. 데이터 소스가 지원하면 트레이스의 스팬을 그래프의 노드로 표시하거나, 현재 트레이스에 기반한 서비스 그래프 같은 추가 컨텍스트를 제공합니다.

추가 정보는 [노드 그래프](https://grafana.com/docs/grafana/latest/visualizations/panels-visualizations/visualizations/node-graph/)를 참고하세요.

!!! note

    노드 그래프가 올바르게 표시되려면 데이터 소스가 특정 형식으로 데이터를 반환해야 합니다. 추가 정보와 설정 방법은 [데이터 API](https://grafana.com/docs/grafana/latest/visualizations/panels-visualizations/visualizations/node-graph/#data-api), [노드 데이터 프레임 구조](https://grafana.com/docs/grafana/latest/visualizations/panels-visualizations/visualizations/node-graph/#nodes-data-frame-structure), [노드 그래프 데이터 요구 사항](https://grafana.com/docs/grafana/latest/visualizations/panels-visualizations/visualizations/node-graph/#data-requirements)을 참고하세요.

[그림: 노드 그래프](https://grafana.com/media/docs/tempo/screenshot-grafana-node-graph.png)

## 서비스 그래프

서비스 그래프는 서비스 관계와 함께 요청률, 오류율, 기간(RED)을 시각화합니다.
요구 사항이 설정되면 미리 설정된 이 보기를 즉시 사용할 수 있습니다.

추가 정보는 다음 문서를 참고하세요.

- [서비스 그래프와 서비스 그래프 보기](https://grafana.com/docs/grafana/latest/datasources/tempo/service-graph/)
- Tempo 문서의 [서비스 그래프 보기](https://grafana.com/docs/tempo/latest/metrics-generator/service-graph-view/)

[그림: 서비스 그래프 보기](https://grafana.com/static/img/docs/grafana-cloud/apm-overview.png)
