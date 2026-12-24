<!-- 원문: https://grafana.com/docs/grafana/latest/whatsnew/whats-new-in-v8-0/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# Grafana v8.0의 새로운 기능

이 문서는 Grafana v8.0의 릴리스 노트를 담고 있습니다. 모든 세부 사항은 전체 [CHANGELOG.md](https://github.com/grafana/grafana/blob/main/CHANGELOG.md)를 읽어 보세요.

## Grafana OSS 기능

다음 기능은 Grafana 오픈 소스 에디션에 포함되어 있습니다.

### Grafana v8.0 경보

Grafana 8.0의 새로운 경보는 선택적으로 켜서 사용하는 기능으로, Grafana 관리형 경보와 Prometheus 호환 데이터 소스에서 온 경보의 경보 정보를 하나의 UI와 API로 모읍니다. Grafana 관리형 경보, Mimir 경보, Loki 경보의 경보 규칙을 만들고 편집할 수 있으며, Prometheus 호환 데이터 소스의 경보 정보를 검색 가능한 하나의 뷰에서 볼 수도 있습니다. 경보와 알림을 만들고 편집하는 방법에 대한 자세한 내용은 [Grafana Alerting](../alerting/index.md)을 참고하세요.

새로운 경보 변경 사항의 일부로, Prometheus Alertmanager에 대한 기본 지원을 포함하는 새로운 데이터 소스인 Alertmanager를 도입했습니다. 현재 알파 단계이며, Grafana 설정에서 알파 플러그인을 활성화하지 않으면 접근할 수 없습니다. 자세한 내용은 [Alertmanager 데이터 소스](../datasources/alertmanager/index.md)를 참고하세요.

> **참고:** Grafana는 기본적으로 기존 Grafana 경보를 계속 지원합니다. 기존 경보는 현재 레거시 경보이며, 향후 릴리스에서 사용 중단될 예정입니다.

새로운 경보와 레거시 경보의 차이점을 더 알아보려면 [Grafana 8 경보의 새로운 기능](https://grafana.com/docs/grafana/latest/alerting/difference-old-new/)을 참고하세요.

### 라이브러리 패널

라이브러리 패널을 사용하면 여러 대시보드에서 사용할 수 있는 패널을 만들 수 있습니다. 공유된 패널을 업데이트하면 그 패널이 있는 모든 대시보드에 자동으로 적용됩니다. 라이브러리 패널을 만들고, 추가하고, 연결을 해제하고, 관리하는 방법은 [라이브러리 패널](../visualizations/dashboards/build-dashboards/manage-library-panels/index.md)을 참고하세요.

### 실시간 스트리밍

이제 데이터 소스가 웹소켓 연결을 통해 대시보드로 실시간 업데이트를 보낼 수 있습니다. 이 기능은 [MQTT 데이터 소스](https://github.com/grafana/mqtt-datasource)와 함께 사용할 수 있습니다.

데이터 소스 통합 외에도, 새로운 라이브 엔드포인트인 `/api/live/push` 엔드포인트에 메트릭을 게시하여 대시보드로 이벤트를 보낼 수 있습니다.

이러한 메트릭은 해당 스트림 엔드포인트에 연결된 모든 대시보드로 브로드캐스트됩니다.

실시간 스트리밍에 대한 자세한 내용은 [Grafana Live 문서](../setup-grafana/set-up-grafana-live.md)를 참고하세요.

### Prometheus 메트릭 브라우저

Prometheus 메트릭 브라우저를 사용하면 메트릭을 빠르게 찾고 관련 레이블을 선택하여 기본 쿼리를 만들 수 있습니다. Prometheus 인스턴스가 지원하는 경우 각 메트릭의 HELP와 TYPE이 툴팁으로 표시됩니다. 자세한 내용은 [메트릭 브라우저 문서](../datasources/prometheus/index.md#metrics-browser)를 참고하세요.

### 막대 차트 시각화(베타)

막대 차트 패널은 범주형 데이터를 지원하는 새로운 시각화입니다. 하나의 데이터 프레임만 지원하며, X축 또는 Y축의 범주로 사용할 문자열 필드가 하나 이상 있어야 하고 숫자 필드도 하나 이상 있어야 합니다.

[그림: 막대 차트 예제](https://grafana.com/static/img/docs/bar-chart-panel/bar-chart-example-v8-0.png)

시계열과 함께 사용하려면 먼저 **Reduce** 변환을 추가해야 합니다.

자세한 내용은 [막대 차트 시각화](../visualizations/panels-visualizations/visualizations/bar-chart/index.md)를 참고하세요.

### 상태 타임라인 시각화(베타)

상태 타임라인 시각화는 시간에 따른 이산적인 상태 변화를 보여 줍니다. 각 필드나 시리즈는 고유한 가로 띠로 렌더링됩니다. 이 패널은 문자열이나 불리언 상태에 잘 맞지만 시계열 데이터와도 함께 사용할 수 있습니다. 시계열 데이터와 함께 사용하면 임계값을 사용하여 숫자 값을 이산적인 상태 영역으로 바꿉니다.

이 패널은 문자열과 불리언 값에 색을 지정할 수 있는 새로운 값 매핑 기능도 활용합니다.

문자열 값을 사용한 예는 다음과 같습니다.

[그림: 문자열 상태를 사용한 상태 타임라인](https://grafana.com/static/img/docs/v8/state_timeline_strings.png)

시계열 데이터와 임계값을 사용한 예는 다음과 같습니다.

[그림: 시계열을 사용한 상태 타임라인](https://grafana.com/static/img/docs/v8/state_timeline_time_series.png)

자세한 내용은 [상태 타임라인 시각화](../visualizations/panels-visualizations/visualizations/state-timeline/index.md)를 참고하세요.

### 상태 기록 시각화(베타)

상태 타임라인의 자매 패널로 새로운 상태 기록 패널 시각화가 있습니다. 주기적인 상태를 격자 보기로 표시할 수 있습니다. 숫자, 문자열, 불리언 상태를 모두 지원합니다. 값 매핑, 임계값 또는 그라데이션 색 구성표를 사용하여 색을 지정할 수 있습니다. 자세한 내용은 [상태 기록](../visualizations/panels-visualizations/visualizations/status-history/index.md)을 참고하세요.

[그림: 상태 격자 시각화](https://grafana.com/static/img/docs/status-grid/status-grid-8-0.png)

### 히스토그램 시각화(베타)

기존 Graph 패널에 숨어 있던 이 기능이 이제 독립된 시각화가 되었습니다. 히스토그램 변환과 막대 차트 시각화를 사용하기 쉬운 하나의 통합 패널로 결합합니다. 어떤 시각화와도 함께 사용할 수 있는 새로운 독립형 히스토그램 변환도 있습니다.

[그림: 히스토그램 예제](https://grafana.com/static/img/docs/histogram/histogram-8-0.png)

자세한 내용은 [히스토그램](../visualizations/panels-visualizations/visualizations/histogram/index.md)을 참고하세요.

### 시계열 시각화 업데이트

시계열이 베타를 벗어났습니다! `Beta` 태그를 제거하고 시계열 시각화를 안정 상태로 승격합니다.

- **시계열**이 이제 **Graph (old)**를 대신하는 기본 시각화 옵션입니다.
- 이제 시계열 패널이 누적을 지원합니다. 자세한 내용은 [누적 시계열 그래프](../visualizations/panels-visualizations/visualizations/time-series/index.md#stack-series)를 참고하세요.
- 이제 기존 Graph 패널처럼 시계열 패널에서도 경보를 추가할 수 있습니다.
- [null 값 연결](../visualizations/panels-visualizations/visualizations/time-series/index.md#connect-null-values) 옵션을 업데이트했습니다.
- 공유 십자선과, 데이터를 더 똑똑하게 표시하는 툴팁에 대한 지원을 추가했습니다.
- 다양한 성능 개선이 이루어졌습니다.

이러한 변경에 따라 [시계열 패널](../visualizations/panels-visualizations/visualizations/time-series/index.md) 문서가 업데이트되었습니다.

### 노드 그래프 시각화 업데이트

이제 Trace to logs 기능을 사용할 때 표시된 트레이스의 노드 그래프를 펼칠 수 있습니다. 데이터 소스에 따라 트레이스의 스팬을 그래프의 노드로 표시하거나, 현재 트레이스를 기반으로 한 서비스 맵 같은 추가 컨텍스트를 표시할 수 있습니다.

격자 보기와 숨겨진 노드를 탐색하는 기능도 추가했습니다.

이러한 변경에 따라 [Explore의 트레이싱](../visualizations/explore/trace-integration.md)과 [노드 그래프](../visualizations/panels-visualizations/visualizations/node-graph/index.md)가 업데이트되었습니다.

### 파이 차트 시각화 업데이트

파이 차트가 베타를 벗어났습니다! `beta` 태그를 제거하고 파이 차트 시각화를 안정 상태로 승격합니다.

### 패널 편집기 업데이트

사용자 연구와 커뮤니티 피드백을 폭넓게 반영하여 패널 편집기를 많이 개선했습니다.

- 이제 모든 옵션이 하나의 창에 표시됩니다.
- 이제 패널 옵션을 검색할 수 있습니다.
- 값 매핑 기능을 완전히 새로 설계했습니다. 자세한 내용은 [값 매핑 설정하기](../visualizations/panels-visualizations/configure-value-mappings/index.md)를 참고하세요.
- 새로운 **Table view** 옵션을 언제나 사용할 수 있습니다.

이러한 변경을 반영하여 [패널](../visualizations/panels-visualizations/index.md) 절이 업데이트되었습니다.

### 모양과 느낌 업데이트

Grafana 8은 접근성을 높이도록 변경한 테마를 비롯하여 새로워진 모양과 느낌을 선보입니다. 개선된 Grafana UI에는 애플리케이션을 더욱 즐겁게 사용할 수 있게 해 주는 여러 조정과 세부 수정이 담겨 있습니다. 새로운 홈 대시보드 디자인을 즐겨 보세요!

내부적으로는 새로운 테마 아키텍처 덕분에 앞으로 더 정교한 테마 제어를 제공할 수 있습니다.

### 로그 다운로드

이제 패널을 검사할 때 로그 결과를 텍스트(.txt) 파일로 다운로드할 수 있습니다.

이 기능에 따라 [로그 결과 다운로드하기](../visualizations/panels-visualizations/panel-inspector/index.md)가 추가되었습니다.

### Explore의 인스펙터

새로운 Explore 인스펙터는 쿼리를 이해하고 문제를 해결하는 데 도움이 됩니다. 원시 데이터를 검사하고, 그 데이터를 쉼표로 구분된 값(CSV) 파일로 내보내고, 로그 결과를 텍스트 형식으로 내보내고, 쿼리 요청을 볼 수 있습니다.

이 기능에 따라 [Explore의 인스펙터](../visualizations/explore/explore-inspector.md)가 추가되었습니다.

### Explore 로그 개선

Explore의 로그 탐색이 크게 개선되었습니다. 로그에 페이지 나누기를 추가하여 필요에 따라 이전 로그나 최신 로그를 클릭해 넘겨 볼 수 있습니다.

이러한 변경에 따라 [Explore의 로그](../visualizations/explore/logs-integration.md)가 업데이트되었습니다.

[그림: Explore에서 로그 탐색하기](https://grafana.com/static/img/docs/explore/navigate-logs-8-0.png)

### 플러그인 카탈로그

이제 플러그인 카탈로그 앱을 사용하여 Grafana 안에서 플러그인을 쉽게 관리할 수 있습니다. 서버를 다시 시작하지 않고도 플러그인을 설치, 업데이트, 제거할 수 있습니다.

이 기능에 따라 [플러그인 카탈로그](../administration/plugin-management/index.md#access-the-plugin-catalog)가 추가되었습니다.

### 성능 개선

Grafana 8.0에는 많은 성능 향상이 포함되어 있습니다.

#### 초기 시작과 로드 성능

Grafana의 초기 다운로드 크기를 약 40%나 줄였습니다. 따라서 느린 연결이나 모바일 연결에서 초기 로그인 페이지나 홈 대시보드가 훨씬 빠르게 로드됩니다.

Flot에서 uPlot으로 마이그레이션한 모든 패널도 라이브러리가 훨씬 효율적이기 때문에 두세 배 빠르게 렌더링됩니다. 현재는 시계열, Stat, 타임라인, 히스토그램, 막대 차트 패널 시각화가 여기에 해당합니다.

#### 운영과 런타임 성능

이러한 개선은 이후의 모든 데이터 업데이트나 상호 작용에 영향을 주며, 다음을 포함합니다.

- 스트리밍 성능
- 확대/축소, 툴팁, 동기화된 커서, 편집 중 패널 업데이트 등 전반적인 상호 작용 속도

### 데이터 소스 업데이트

이 Grafana 릴리스에는 다음 데이터 소스 업데이트가 포함되어 있습니다.

#### Azure Monitor 데이터 소스

이제 Azure Monitor 데이터 소스에서 Azure Resource Graph를 지원합니다. 이는 Azure 리소스를 효율적이고 빠르게 탐색할 수 있게 하여 Azure Resource Management를 확장하도록 설계된 Azure 서비스입니다.

이제 Azure Monitor 데이터 소스가 Azure에서 Grafana를 호스팅하는 사용자를 위해 관리 ID(Managed Identity)를 지원하므로, Grafana에서 Azure Monitor를 더 간단하고 안전하게 구성할 수 있습니다.

또한 Log Analytics 작업 영역을 쿼리하는 것 외에도, 개별 [지원 리소스](https://docs.microsoft.com/en-us/azure/azure-monitor/essentials/metrics-supported) 또는 구독이나 리소스 그룹의 모든 리소스에 대한 로그를 쿼리할 수 있습니다.

> **참고:** Grafana 7.5에서는 Metrics와 Logs를 통해 Application Insights 리소스를 쿼리하는 방식을 우선하여, 별도의 Application Insights 쿼리에 대한 사용 중단을 시작했습니다. Grafana 8.0에서는 새로운 Application Insights 및 Insights Analytics 쿼리를 만들 수 없으며, 기존 쿼리는 읽기 전용이 되었습니다. 자세한 내용은 [Application Insights 사용 중단](../datasources/azure-monitor/index.md#application-insights-and-insights-analytics--removed-)을 참고하세요.

이러한 변경에 따라 [Azure Monitor 데이터 소스](../datasources/azure-monitor/index.md)가 업데이트되었습니다.

#### Elasticsearch 데이터 소스

이러한 변경에 따라 [Elasticsearch 데이터 소스](../datasources/elasticsearch/index.md)와 [프로비저닝](../administration/provisioning/index.md)이 업데이트되었습니다.

##### semver 문자열로 Elasticsearch 버전 식별하기

구성된 Elasticsearch 버전을 처리하는 방식을 변경했습니다. 이제 숫자를 기반으로 한 이전 버전 형식 대신, 프로비저닝을 통해 인스턴스의 전체 semver 문자열 버전(예: “7.12.1”)을 지정할 수 있습니다. 이전 옵션은 올바르게 인식되므로 직접 조치할 필요가 없습니다.

##### 템플릿 변수에 대한 범용 지원

이제 다른 보간 방식을 사용하여 템플릿 변수를 더 폭넓게 사용할 수 있습니다. 자유 입력을 허용하는 모든 쿼리 편집기 필드에서 템플릿 변수를 사용할 수 있습니다.

[그림: Elasticsearch 템플릿 변수](https://grafana.com/static/img/docs/elasticsearch/input-templates-8-0.png)

##### 인라인 스크립트를 지원하는 메트릭에서 필드 생략 허용

스크립트를 제공하면 필드 없이 메트릭 집계를 지정할 수 있습니다. 이제 메트릭 집계가 스크립팅을 지원하는 경우 필드 선택을 해제할 수 있습니다.

이전에는 필드를 한번 선택하면 제거할 수 없었기 때문에, 필드를 선택하지 않고 새 메트릭을 추가할 때만 가능했습니다.

[그림: Elasticsearch 필드 생략](https://grafana.com/static/img/docs/elasticsearch/omit-fields-8-0.png)

##### 로그 쿼리에 사용자 지정 제한 설정 허용

이제 이전에 하드코딩되어 있던 500을 그대로 사용하는 대신, 로그 쿼리에 사용자 지정 줄 수 제한을 설정할 수 있습니다. 로그 쿼리를 실행할 때 관련 필드만 표시하도록 쿼리 편집기도 단순화했습니다.

[그림: Elasticsearch 사용자 지정 로그 제한](https://grafana.com/static/img/docs/elasticsearch/custom-log-limit-8-0.png)

##### 비어 있지 않은 첫 번째 값으로 필드 유형 추정

Elasticsearch 응답에서 응답 값은 항상 문자열로 해석되었으며, 이 때문에 숫자 값을 기반으로 로직을 적용하는 일부 시각화 유형에서 문제가 발생했습니다. 이제 각 응답에서 비어 있지 않은 첫 번째 값으로 값 유형을 감지하는 휴리스틱을 적용합니다.

#### Google Cloud Monitoring 데이터 소스

이전 릴리스에서 Cloud Monitoring은 자체 쿼리 편집기에 *전처리(preprocessing)* 지원을 추가했습니다. 이 기능이 Grafana의 Cloud Monitoring 데이터 소스에 추가되었습니다.

쿼리 편집기에서 메트릭을 선택할 때마다 적합한 전처리 옵션이 자동으로 선택됩니다. 호환성을 깨는 변경을 피하기 위해 기존 쿼리에서는 전처리가 기본적으로 활성화되지 않습니다. 기존 쿼리에 전처리를 사용하려면 쿼리 편집기에서 직접 선택해야 합니다.

이 변경에 따라 [Google Cloud Monitoring 데이터 소스](../datasources/google-cloud-monitoring/index.md#pre-processing)가 업데이트되었습니다.

#### Graphite 데이터 소스

이러한 변경에 따라 [Graphite 데이터 소스](../datasources/graphite/index.md)가 업데이트되었습니다.

##### 변수 메트릭 이름 확장

이제 [Graphite expand API](https://graphite-api.readthedocs.io/en/latest/api.html#metrics-expand)를 사용하여 대시보드 변수의 값을 채울 수 있습니다. 메트릭 쿼리를 expand() 함수로 감싸면 Expand API가 사용됩니다.

이렇게 하면 값에 메트릭 쿼리에서 일치하는 마지막 노드뿐만 아니라 메트릭의 전체 경로도 포함할 수 있습니다. 정규식을 사용하여 특정 노드로 좁힐 수도 있습니다.

##### Graphite 쿼리를 Loki로 매핑하기

이제 Explore에서 데이터 소스를 변경하면 사용자 정의 규칙에 따라 Graphite 쿼리가 Loki 쿼리로 자동 변환됩니다.

#### Jaeger 데이터 소스

이제 더 많은 매개변수를 사용하여 트레이스를 찾을 수 있습니다.

이 변경에 따라 [Jaeger 데이터 소스](../datasources/jaeger/index.md)가 업데이트되었습니다.

### 인증 업데이트

이 Grafana 릴리스에는 다음 인증 업데이트가 포함되어 있습니다.

#### JWT

JWT는 Grafana의 새로운 인증 옵션입니다.

#### JWT 인증 지원 추가

이제 HTTP 헤더로 제공된 JWT 토큰을 받아들이도록 Grafana를 구성할 수 있습니다.

이 기능에 따라 [JWT 인증](../setup-grafana/configure-access/configure-authentication/jwt/index.md)이 추가되고 [구성](../setup-grafana/configure-grafana/index.md#authjwt)이 업데이트되었습니다.

#### OAuth

이러한 변경에 따라 [Generic OAuth 인증](../setup-grafana/configure-access/configure-authentication/generic-oauth/index.md)이 업데이트되었습니다.

##### 빈 스코프에 대한 OAuth 지원 추가

이제 빈 스코프로 generic OAuth를 구성할 수 있습니다. 이를 통해 스코프를 사용하지 않거나 지원하지 않는 OAuth ID 공급자도 Grafana 인증과 함께 사용할 수 있습니다.

##### role_attribute_path의 엄격한 파싱에 대한 OAuth 지원 추가

이제 `role_attribute_path`를 엄격하게 파싱하도록 generic OAuth를 구성할 수 있습니다. 기본적으로 `role_attribute_path` 프로퍼티가 역할을 반환하지 않으면 사용자에게 `Viewer` 역할이 할당됩니다. `role_attribute_strict = true`를 설정하여 이 역할 할당을 비활성화할 수 있습니다. 그러면 역할이 반환되지 않거나 잘못된 역할이 반환될 때 사용자 접근을 거부합니다.

#### Singlestat 패널 사용 중단

Singlestat 패널에 대한 지원이 중단되었습니다. 버전 8.0으로 업그레이드하면 기존의 모든 Singlestat 패널이 자동으로 Stat 패널이 됩니다.
Stat 패널은 플러그인으로 사용할 수 있습니다.

### Grafana 라이선스 업데이트

Grafana의 라이선스가 Apache 2.0에서 GNU Affero General Public License(AGPL)로 변경되었습니다. 자세한 내용은 관련 [블로그 게시물](https://grafana.com/blog/2021/04/20/grafana-loki-tempo-relicensing-to-agplv3/), [Q&A](https://grafana.com/blog/2021/04/20/qa-with-our-ceo-on-relicensing/), [라이선스](https://github.com/grafana/grafana/blob/main/LICENSE)를 참고하세요.

## Enterprise 기능

다음 기능은 Grafana Enterprise 에디션에 포함되어 있습니다.

### 역할 기반 접근 제어

이제 Viewer, Editor, Admin 조직 역할에 세부 권한을 추가하거나 제거하여 사용자에게 Grafana 안에서 꼭 필요한 만큼의 접근 권한을 부여할 수 있습니다. 사용 가능한 권한에는 사용자, 보고서, 접근 제어 API 자체를 보고 관리하는 기능이 포함됩니다. Grafana는 앞으로 몇 달에 걸쳐 점점 더 많은 권한을 지원할 예정입니다.

이 기능에 따라 [역할 기반 접근 제어 문서](../administration/roles-and-permissions/access-control/index.md)가 추가되었습니다.

### 데이터 소스 쿼리 캐싱

Grafana는 백엔드 데이터 소스 쿼리의 결과를 캐시하므로, 여러 사용자가 같은 대시보드나 패널을 볼 때 (Splunk나 Snowflake 같은) 데이터 소스 자체에 같은 쿼리를 여러 번 제출하지 않습니다.

그 결과 대시보드의 평균 로드 시간이 빨라지고 데이터 소스에 대한 중복 쿼리가 전반적으로 줄어들어, 비용이 절감되고 스로틀링, API 제한 도달, 데이터 소스 과부하의 위험이 낮아집니다.

데이터 소스별로 캐싱을 활성화할 수 있으며, TTL(time-to-live)은 전역 및 데이터 소스별로 구성할 수 있습니다. 쿼리 캐싱은 Redis, Memcached 또는 간단한 인메모리 캐시로 설정할 수 있습니다.

자세한 내용은 [데이터 소스 쿼리 캐싱 문서](../administration/data-source-management/index.md#query-and-resource-caching)를 참고하세요.

### 보고서 업데이트

이제 보고서를 만들 때 테이블 패널을 .csv 파일로 내보내 보고서 이메일에 첨부하도록 선택할 수 있습니다. 이렇게 하면 수신자가 데이터를 더 쉽게 보고 다룰 수 있습니다.

Grafana에서 실시간으로 데이터를 보려는 사용자를 위해 이메일에서 대시보드로 바로 연결되는 링크를 넣을 수도 있습니다. 이 릴리스에는 보고서 목록 보기에 대한 몇 가지 개선도 포함되어 있습니다.

자세한 내용은 [보고서 문서](../visualizations/dashboards/create-reports/index.md)를 참고하세요.

### 문서의 라이선스 제한 설명 명확화

Grafana Enterprise 문서를 업데이트하여 라이선스가 부여된 역할을 집계하는 방법, 이를 업데이트하는 방법, 사용자의 라이선스 역할에 영향을 주는 대시보드 및 폴더 권한에 대한 세부 정보를 볼 수 있는 위치를 더 구체적으로 설명했습니다.

자세한 내용은 [라이선스 제한 문서](../administration/enterprise-licensing/index.md#license-restrictions)를 참고하세요.

## 호환성을 깨는 변경 사항

이 릴리스에는 호환성을 깨는 다음 변경 사항이 포함되어 있습니다.

### 변수

- 변수에서 **Value groups/tags** 기능을 제거했습니다. 모든 태그가 제거됩니다.
- 쿼리 변수에서 `never` 새로 고침 옵션을 제거했습니다. 기존 변수는 마이그레이션되고 저장된 옵션은 모두 제거됩니다.

이러한 변경을 반영하여 문서가 업데이트되었습니다.

### Elasticsearch: 다중 검색 요청에 application/x-ndjson 콘텐츠 유형 사용

이제 다중 검색(multi-search) 요청에 잘못된 application/json 대신 올바른 application/x-ndjson 콘텐츠 유형을 사용합니다. 대부분의 사용자는 이 변경을 의식할 필요가 없지만, 프록시 뒤에서 Elasticsearch를 실행하는 경우 프록시가 이 콘텐츠 유형의 요청을 올바르게 처리하는지 확인하세요.

### Prometheus: 기존 데이터 소스의 기본 HTTP 메서드를 POST로 업데이트

Prometheus 데이터 소스의 기본 HTTP 메서드가 이전의 GET에서 POST로 바뀌었습니다. POST API는 2018년 1월(Prometheus 2.1.0)부터 제공되었으며 GET API보다 제한이 적습니다. 버전 2.1.0 미만의 Prometheus 인스턴스에서 기본 HTTP 메서드를 사용하는 사용자는 HTTP 메서드를 GET으로 업데이트해야 합니다.
