<!-- 원문: https://grafana.com/docs/grafana/latest/whatsnew/whats-new-in-v10/whats-new-in-v10-1/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# Grafana v10.1의 새로운 기능

Grafana 10.1에 오신 것을 환영합니다! 대시보드와 시각화, 데이터 소스, 보안과 인증 등의 변경 사항을 알아보세요. 특히 Explore 모드에서 [Loki](https://grafana.com/products/cloud/logs/)와 기타 로깅 데이터 소스의 로그를 시각화하는 기능의 여러 개선 사항과, [Pyroscope](https://grafana.com/blog/2023/03/15/pyroscope-grafana-phlare-join-for-oss-continuous-profiling/?pg=oss-phlare&plcmt=top-promo-banner)와 기타 지속적 프로파일링 데이터 소스의 프로파일링 데이터를 시각화하는 데 사용하는 플레임 그래프 패널에 큰 기대를 걸고 있습니다.

이번 릴리스의 모든 변경 사항에 대한 더 자세한 내용은 [변경 로그](https://github.com/grafana/grafana/blob/main/CHANGELOG.md)를 참고하세요. v10.1로 업그레이드할 때 권장하는 구체적인 단계는 [업그레이드 가이드](https://archive.grafana.com/docs/grafana/v10.1/upgrade-guide/upgrade-v10.1/)를 확인하세요.

## 대시보드와 시각화

### 플레임 그래프 개선

_Grafana의 모든 에디션에서 정식 출시_

플레임 그래프 시각화에 네 가지 새로운 기능을 추가했습니다.

- **샌드위치 뷰**: 이제 플레임 그래프에 있는 모든 심볼의 샌드위치 뷰를 표시할 수 있습니다. 샌드위치 뷰는 위쪽에 심볼의 모든 호출자를, 아래쪽에 모든 피호출자를 표시합니다. 심볼의 컨텍스트를 확인하려는 경우에 유용합니다.
- **색 구성표 전환**: 이제 심볼의 상대적 값에 따른 색상 그라데이션과 심볼의 패키지 이름에 따른 색 구성표 사이를 전환할 수 있습니다.
- **심볼 이름 정렬 전환**: 이름이 긴 심볼은 접두사가 같으면 구별하기 어려울 수 있습니다. 이 새로운 옵션을 사용하면 텍스트를 왼쪽이나 오른쪽으로 정렬하여 심볼 이름에서 중요한 부분을 볼 수 있습니다.
- **탐색 개선**: 테이블에서 심볼을 강조 표시하거나 심볼의 샌드위치 뷰를 활성화할 수 있습니다. 또한 플레임 그래프 위쪽의 새로운 상태 표시줄에 어떤 뷰가 활성화되어 있는지 표시됩니다.

[동영상](https://grafana.com/media/docs/grafana/panels-visualizations/screen-recording-grafana-10.1-flamegraph-whatsnew.mp4)

### 위젯과 시각화의 구분

_Grafana의 모든 에디션에서 실험적 기능으로 제공_

이 실험적 기능은 패널 플러그인 유형을 서로 다른 두 범주로 명확히 구분합니다. 하나는 데이터 소스를 사용하는 시각화 패널이고, 다른 하나는 데이터 소스가 필요하지 않은 *위젯*이라는 새로운 유형입니다.

이제 데이터 소스를 선택하지 않고도 텍스트, 뉴스, 어노테이션 목록과 같은 위젯을 쉽게 추가할 수 있습니다. 플러그인 목록과 라이브러리 패널은 위젯을 선택했는지 시각화를 선택했는지에 따라 필터링되므로 편집 환경이 간소화됩니다.

Grafana OSS 또는 Enterprise에서 위젯 편집기를 보려면 `vizAndWidgetSplit` 기능 토글을 활성화하세요. Grafana Cloud를 사용 중이고 이 기능을 활성화하려면 고객 지원팀에 문의하세요.

[그림: 빈 대시보드에 추가된 새 위젯 옵션](https://grafana.com/media/docs/grafana/dashboards/WidgetVizSplit.png)

### 변환 재설계

_Grafana의 모든 에디션에서 공개 프리뷰로 제공_

변환 탭의 사용자 경험이 개선되고 시각적 디자인이 새로워졌습니다. 이제 변환이 범주별로 분류되며, 각 변환 유형에 그림이 있어 알맞은 변환을 고르는 데 도움이 됩니다.

[그림: 변환 재설계](https://grafana.com/media/docs/grafana/screenshot-grafana-10-1-transformations.png)

### Format Time 변환

_Grafana의 모든 에디션에서 공개 프리뷰로 제공_

날짜 및 시간 데이터로 작업할 때는 다양한 시간 형식이 있으면 유용합니다. 새로운 Format Time 변환을 사용하면 어떤 시간 형식이든 [Moment.js](https://momentjs.com/docs/#/displaying/)가 지원하는 다른 형식으로 변환할 수 있습니다. *Group by* 변환과 함께 사용하면 일, 주, 기타 시간 구간을 버킷으로 묶는 데에도 사용할 수 있습니다.

[그림: Format time 변환](https://grafana.com/media/docs/grafana/format-time-10-1.gif)

### Join by fields 변환의 outer join (tabular) 옵션

_Grafana의 모든 에디션에서 정식 출시_

Join by field 변환에 새로운 옵션인 outer join (tabular)이 추가되었습니다. 이 옵션은 테이블 형식(SQL과 유사한) 데이터를 위한 진정한 외부 조인입니다. 이제 고유하지 않은 필드 값을 기준으로 데이터를 조인할 수 있습니다. 이는 조인 값이 절대 반복되지 않는 시계열 데이터에 최적화된 기존 외부 조인과 다릅니다.

### 시계열, 추세, 상태 타임라인 시각화에서 값 연결 끊기

_Grafana의 모든 에디션에서 정식 출시_

이제 데이터의 값 연결을 끊을 기준이 되는 임곗값을 설정할지 선택할 수 있습니다. 센서가 정해진 간격으로 값을 보고하지만 센서가 응답하지 않을 때는 값의 연결을 끊고 싶은 경우에 유용합니다. 이 기능은 기존의 [null 값 연결 기능](../../visualizations/panels-visualizations/visualizations/time-series/index.md#connect-null-values)을 보완합니다.

자세한 내용은 [값 연결 끊기 문서](../../visualizations/panels-visualizations/visualizations/time-series/index.md#disconnect-values)를 참고하세요.

[그림: 시계열, 추세, 상태 타임라인 시각화에서 값 연결 끊기](https://grafana.com/media/docs/grafana/screenshot-grafana-10-1-disconnect-values-examples.png)

### 지오맵 네트워크 레이어

_Grafana의 모든 에디션에서 공개 프리뷰로 제공_

이제 새로운 베타 네트워크 레이어를 사용하여 지오맵 시각화에 네트워크 데이터를 표시할 수 있습니다. 이 레이어는 [노드 그래프 시각화](../../visualizations/panels-visualizations/visualizations/node-graph/index.md#data-api)와 동일한 데이터 형식을 지원합니다.

자세한 내용은 [지오맵 네트워크 레이어 문서](../../visualizations/panels-visualizations/visualizations/geomap/index.md#network-layer-beta)를 참고하세요.

[그림: 지오맵 네트워크 레이어](https://grafana.com/media/docs/grafana/screenshot-grafana-10-1-geomap-network-layer-v2.png)

### 히트맵 시각화의 데이터 링크 지원

_Grafana의 모든 에디션에서 정식 출시_

이제 히트맵 시각화에 데이터 링크를 추가할 수 있습니다. 이를 통해 히트맵의 데이터와 관련된 다른 대시보드, 패널, 외부 URL로 가는 링크를 추가할 수 있습니다. 이 기능이 커뮤니티의 기여로 만들어졌다는 점을 알리게 되어 기쁩니다.

자세한 내용은 [히트맵 문서](../../visualizations/panels-visualizations/visualizations/heatmap/index.md)와 [데이터 링크 설정하기 문서](../../visualizations/panels-visualizations/configure-data-links/index.md)를 참고하세요.

[그림: 히트맵 데이터 링크 지원](https://grafana.com/media/docs/grafana/screenshot-grafana-10-1-heatmap-datalinks.png)

### 초안 보고서 활성화

_Grafana Enterprise, Cloud Free, Cloud Pro, Cloud Advanced에서 정식 출시_

이제 보고서 재개 및 일시 중지 기능을 사용하여 필수 필드가 모두 입력된 초안 보고서를 활성화할 수 있습니다.

자세한 내용은 [보고서 만들기 및 관리하기 문서](../../visualizations/dashboards/create-reports/index.md)를 참고하세요.

## 데이터 소스

### Loki의 Step 편집기

_Grafana의 모든 에디션에서 정식 출시_

새로운 **Step** 편집기 필드를 추가하여 Loki 쿼리 편집기를 개선했습니다. 이 필드를 사용하면 Loki 쿼리의 `step` 매개변수 값을 지정할 수 있습니다. Loki에 메트릭 쿼리를 보내거나 쿼리에서 행렬 응답을 받으려는 경우 이 매개변수를 사용할 수 있습니다.

기본적으로 `step` 매개변수는 `$__interval` 변수의 값으로 설정됩니다. 이 변수는 시간 범위와 그래프의 너비(픽셀 단위)를 기준으로 계산됩니다. Loki `step` 매개변수에 대한 자세한 내용은 [Loki step 매개변수 문서](https://grafana.com/docs/loki/latest/api/#step-versus-interval)를 참고하세요.

[그림: 새로운 Loki step 편집기](https://grafana.com/media/docs/grafana/data-sources/loki-step-editor.png)

### Loki 로그 줄 링크 복사

_Grafana의 모든 에디션에서 정식 출시_

Explore에서 Loki 로그 줄에 링크를 거는 새로운 기능을 사용하면 특정 로그 항목으로 빠르게 이동하여 정밀하게 분석할 수 있습니다. 로그 줄의 **Copy shortlink** 버튼을 클릭하면 절대 시간 범위 안에서 정확한 로그 항목에 바로 접근할 수 있는 [짧은 URL](../../developer-resources/api-reference/http-api/api-legacy/short_url.md)을 생성하고 복사할 수 있습니다. 링크를 열면 Grafana가 해당 로그 줄로 자동 스크롤하고 강조 표시하므로 관련 정보를 쉽게 찾아 집중할 수 있습니다.

[그림: 새로운 Loki 로그 줄 링크](https://grafana.com/media/docs/grafana/data-sources/loki-shortlink.png)

### Tempo의 TraceQL 응답 스트리밍

_Grafana의 모든 에디션에서 실험적 기능으로 제공_

이제 Grafana의 Tempo 데이터 소스가 TraceQL 쿼리에 대한 *스트리밍* 응답을 지원합니다. 이 기능을 사용하면 부분 쿼리 결과를 들어오는 대로 볼 수 있으므로 전체 쿼리가 끝날 때까지 기다릴 필요가 없습니다. 응답을 반환하는 데 오래 걸리는 큰 쿼리에 안성맞춤입니다.

이 기능을 사용하려면 `traceQLStreaming` 기능 토글을 활성화하세요. Grafana Cloud를 사용 중이고 이 기능을 활성화하려면 고객 지원팀에 문의하세요.

스트리밍은 **Search**와 **TraceQL** 쿼리 유형 모두에서 사용할 수 있으며, 들어오는 트레이스를 결과 테이블에서 즉시 확인할 수 있습니다. 이러한 매끄러운 통합 덕분에 데이터 탐색이 쉬워지고 의사 결정이 빨라집니다.

[동영상](https://grafana.com/media/docs/grafana/data-sources/tempo-streaming-v2.mp4)

### TraceQL 기반의 Tempo Search

_Grafana의 모든 에디션에서 정식 출시_

**Search** 쿼리 유형이 TraceQL 기반의 새로운 편집기로 교체되었습니다. 이 새로운 편집기를 사용하면 Search 쿼리와 TraceQL 쿼리에 같은 쿼리 언어를 사용할 수 있습니다. 또한 이 변경으로 TraceQL이 제공하는 강력한 기능을 사용하면서 쿼리를 더 쉽게 작성하고 데이터를 탐색할 수 있는 새로운 UI가 도입됩니다.

이전 Search 인터페이스는 이제 사용 중단되었으며 향후 릴리스에서 제거됩니다. 가능한 한 빨리 새 편집기를 사용하기 시작하고 기존 대시보드를 마이그레이션하는 것이 좋습니다.

[그림: TraceQL 기반의 Tempo Search 편집기](https://grafana.com/media/docs/grafana/data-sources/tempo-search.png)

### 트레이스의 스팬 필터링 정식 출시

_Grafana의 모든 에디션에서 정식 출시_

지난 릴리스 이후 스팬 필터링에 여러 가지 개선을 했습니다. 이제 스팬 필터를 공개 프리뷰에서 정식 출시로 승격합니다.

스팬 필터를 사용하면 많은 수의 스팬으로 구성된 트레이스를 훨씬 더 효율적으로 다룰 수 있습니다. 스팬 필터는 트레이스 뷰 위에 있으며, 트레이스 뷰에 표시되는 스팬을 필터링할 수 있게 해 줍니다. 필터를 많이 추가할수록 필터링된 스팬이 더 구체적으로 좁혀집니다.

현재 다음 필터 중 하나 이상을 추가할 수 있습니다.

- 서비스 이름
- 스팬 이름
- 지속 시간
- 태그(태그, 프로세스 태그, 로그 필드 포함)

일치하는 스팬만 표시하려면 **Show matches only** 토글을 활성화하면 됩니다.

스팬 필터링에 대한 자세한 내용은 [Tempo 데이터 소스 문서](../../datasources/tempo/index.md#span-filters)를 참고하세요.

[그림: 트레이스 스팬 필터링](https://grafana.com/media/docs/tempo/screenshot-grafana-tempo-span-filters-v10-1.png)

### Loki와 Elasticsearch의 설정 페이지 재설계

_Grafana의 모든 에디션에서 정식 출시_

데이터 소스를 시작하고 설정하는 과정을 최대한 간단하고 이해하기 쉽게 만들기 위해 Loki와 Elasticsearch 데이터 소스 설정 페이지를 재설계했습니다. 이제 문서 페이지 링크가 있는 새로운 하위 섹션과 함께, 데이터 소스를 설정하고 사용자 지정하는 데 도움이 되는 툴팁을 볼 수 있습니다.

### 더 사용하기 쉬워진 Elasticsearch 쿼리 편집기

_Grafana의 모든 에디션에서 정식 출시_

이제 Elasticsearch 쿼리 편집기의 상단에서 로그, 메트릭, 원시 데이터 사이를 바로 편리하게 전환할 수 있으므로 메트릭 선택기를 거칠 필요가 없습니다.

### Metrics explorer

_Grafana의 모든 에디션에서 정식 출시_

Metrics explorer는 Prometheus 쿼리 빌더에서 메트릭 탐색을 향상하는 새로운 기능입니다. Metrics explorer를 사용하면 알맞은 메트릭을 더 쉽게 찾고 PromQL에 익숙해질 수 있습니다. 이제 추가 메타데이터와 함께 메트릭을 탐색하고, 메트릭 이름이나 설명에 대해 퍼지 검색을 수행하고, Prometheus 유형으로 필터링할 수 있습니다.

[그림: Metrics explorer에서 검색하기](https://grafana.com/media/docs/grafana/screenshot-grafana-10-1-metrics-explorer.png)

### Redshift와 Athena: 비동기 쿼리 데이터 지원

_Grafana의 모든 에디션에서 정식 출시_

Redshift와 Athena의 비동기 쿼리 데이터 지원은 단일 요청 쿼리 대신 여러 요청(시작, 상태 확인, 결과 가져오기)에 걸쳐 쿼리를 수행합니다. 오래 실행되어 타임아웃이 발생할 수 있는 쿼리에 유용합니다. 이 기능은 이전에는 기능 토글을 통해 사용할 수 있었으며, 이제 정식 출시되고 기본적으로 활성화됩니다.

### Redshift와 Athena: 비동기 쿼리 캐싱

_Grafana Enterprise, Cloud Pro, Cloud Advanced에서 실험적 기능으로 제공_

이 기능은 Athena와 Redshift 데이터 소스 플러그인에 비동기 쿼리의 쿼리 캐싱 지원을 추가합니다. 이 기능을 사용해 보려면 `useCachingService`와 `awsAsyncQueryCaching` 기능 토글을 모두 활성화하세요. Grafana Cloud를 사용 중이고 이 실험적 기능을 활성화하려면 고객 지원팀에 문의하세요.

### CloudWatch 로그 Monaco 쿼리 편집기

_Grafana의 모든 에디션에서 실험적 기능으로 제공_

CloudWatch 로그 쿼리 편집기가 Slate 기반 편집기에서 Monaco 기반 편집기로 전환되고 있습니다. 이 새로운 Monaco 기반 편집기는 향상된 구문 강조와 자동 완성을 제공합니다. Monaco 기반 쿼리 편집기를 사용하려면 `cloudWatchLogsMonacoEditor` 기능 토글을 활성화하세요. Grafana Cloud를 사용 중이고 이 기능을 활성화하려면 고객 지원팀에 문의하세요.

### InfluxDB 백엔드 모드

_Grafana의 모든 에디션에서 공개 프리뷰로 제공_

이전에도 InfluxDB 백엔드 모드를 사용할 수 있었지만 해결해야 할 호환성 문제가 있었습니다. 이번 릴리스에서는 이러한 문제를 해결하고 이 기능을 실험적 기능에서 공개 프리뷰로 승격했습니다. 앞으로 백엔드 모드가 기본값이 되고 프런트엔드 모드는 사용 중단될 예정입니다. 백엔드 모드를 사용해 보려면 `influxdbBackendMigration` 기능 토글을 활성화하세요. Grafana Cloud를 사용 중이고 이 기능을 활성화하려면 고객 지원팀에 문의하세요.

## Explore

### 로그: 로그 줄에 표시할 필드 선택

_Grafana의 모든 에디션에서 정식 출시_

Explore에서 로그를 탐색할 때 이제 행 안의 눈 아이콘을 클릭하여 로그 줄의 내용을 하나 이상의 로그 필드나 레이블 값으로 바꿀 수 있습니다. 로그를 훑어볼 때 유용합니다.

[그림: 로그 행 메뉴](https://grafana.com/media/docs/grafana/log-field-picker-10-1.gif)

### 로그: 로그 줄의 렌더링 성능 개선

_Grafana의 모든 에디션에서 정식 출시_

로그 관련 컴포넌트에 일련의 성능 최적화를 적용하여 로그 줄을 그 어느 때보다 빠르게 탐색할 수 있습니다.

### 로그: 로그 컨텍스트에서 더 많은 로그 줄 보기

_Grafana의 모든 에디션에서 정식 출시_

로그 컨텍스트를 사용하면 특정 로그 항목 주변의 추가 줄을 볼 수 있습니다. 이번 개선으로 로그 컨텍스트 안에서 필요한 만큼 많은 로그 줄에 접근할 수 있습니다. 로그를 스크롤하면 Grafana가 더 많은 로그 줄을 동적으로 불러오므로 매끄럽고 끊김 없이 볼 수 있습니다.

### Elasticsearch 로그 샘플

_Grafana의 모든 에디션에서 정식 출시_

이제 Explore의 Elasticsearch 메트릭 쿼리에서 표시된 결과에 기여한 로그 줄의 샘플을 볼 수 있습니다. 이러한 로그를 보려면 그래프나 테이블 패널 아래에 접혀 있는 로그 샘플 패널을 클릭하세요. 로그 줄과 상호작용하거나 로그 쿼리를 수정하려면 **Open logs in split view** 버튼을 클릭하세요. 그러면 로그 쿼리가 분할 뷰에서 실행됩니다.

### Explore의 패널 플러그인

_Grafana의 모든 에디션에서 실험적 기능으로 제공_

이제 데이터 소스 플러그인 개발자는 어떤 플러그인이든 사용하여 Explore에서 데이터를 시각화할 수 있습니다. `preferredVisualizationType`과 비슷하게, 플러그인 ID로 시각화를 렌더링하는 실험적 API를 도입했습니다. 반환하는 데이터 프레임에서 메타 옵션 `preferredVisualisationPluginId`를 해당 데이터 프레임의 데이터를 표시할 때 사용할 플러그인 ID로 설정하세요.

## Alerting

_모든 Alerting 기능은 Grafana의 모든 에디션에서 정식 출시됩니다_

경보 규칙 생성 과정을 간소화하기 위한 여러 가지 개선과 함께 수신 지점과 경보 관리도 개선했습니다. 모든 세부 정보는 [Alerting 문서](../../alerting/index.md)를 참고하세요.

### 경보 규칙

경보 규칙을 다음과 같이 변경했습니다.

#### 경보 인스턴스 라우팅 미리 보기

_이 기능은 Grafana 관리형 경보 규칙에만 적용됩니다._

경보 규칙을 만드는 동안 경보 인스턴스가 발생하면 어떻게 라우팅될지 미리 볼 수 있습니다. Grafana 관리형 경보를 수신하도록 설정한 각 Alertmanager의 라우팅을 확인할 수 있으며, 필요하면 사용자 지정 레이블을 쉽게 조정하여 경보 인스턴스가 라우팅되는 방식을 변경할 수 있습니다.

[그림: 경보 인스턴스 라우팅 미리 보기](https://grafana.com/media/docs/alerting/alert-routing-preview.png)

#### 경보 규칙 유형

데이터 소스가 경보 규칙 생성을 지원하도록 설정되어 있으면(Ruler API 활성화) 데이터 소스 관리형 경보 규칙으로 전환할 수 있습니다. 기본적으로 경보 규칙 유형은 Grafana 관리형입니다.

[그림: 경보 규칙 유형](https://grafana.com/media/docs/alerting/alert-rule-types.png)

#### UI 개선

- **경보 평가 동작**: 폴더를 만들고 평가 그룹을 추가하는 새로운 UI 컴포넌트와 함께 텍스트와 유효성 검사를 개선했습니다.
- **경보 규칙 목록 페이지**: 이제 기록 규칙을 만드는 과정(**More** 드롭다운)이 Grafana 관리형 및 데이터 소스 관리형 경보 규칙을 만드는 과정(**+New alert rule**)과 분리되었습니다.
- **어노테이션 표시**: 이제 요약, 설명, 런북 URL을 어노테이션으로 추가하는 것은 선택 사항입니다. 또한 대시보드와 패널 이름이 직접 링크되어 더 쉽게 접근할 수 있습니다.
- **View YAML 버튼**: Grafana 관리형 경보 규칙 양식과 Grafana 관리형의 프로비저닝된 경보 규칙 및 프로비저닝되지 않은 경보 규칙 세부 정보 뷰에서 경보 규칙 설정을 YAML 형식으로 표시합니다.
- **쿼리와 표현식**: **Add expression**을 드롭다운으로 만들고 **Conditions**를 헤더로 옮기는 등 쿼리와 표현식의 표시를 여러모로 개선했습니다.
- **Min interval 옵션**: 경보 쿼리에 사용되는 데이터의 최소 해상도를 조정할 수 있게 하여 쿼리 비용과 성능을 더 잘 제어할 수 있습니다.
- **경보 규칙 생성을 위한 인앱 안내**: 추가 컨텍스트와 Alerting 문서 링크를 제공하는 인앱 안내를 통해 경보 규칙을 만드는 방법을 대화형으로 알아볼 수 있습니다.
- **공통 레이블 전환 지원**: 개별 경보 인스턴스마다 레이블 표시와 숨기기를 전환할 수 있습니다.

### 수신 지점

수신 지점을 다음과 같이 변경했습니다.

#### 외부 Alertmanager용 추가 수신 지점

외부 Alertmanager를 사용할 때 다음 수신 지점에 대한 지원을 추가했습니다.

- WeChat
- Amazon SNS
- Telegram
- Cisco Webex Teams

#### 수신 지점 프로비저닝 파일 내보내기

이 업데이트는 수신 지점의 파일 프로비저닝과 유지 관리를 쉽게 해 줍니다. 이 기능은 수신 지점을 내보내는 프로비저닝 API 내보내기 엔드포인트를 구현하고 UI의 수신 지점 목록에 내보내기 버튼을 추가합니다.

### 알림 정책

알림 정책을 다음과 같이 변경했습니다.

#### 알림 정책 프로비저닝 파일 내보내기

이 업데이트는 알림 정책의 파일 프로비저닝과 유지 관리를 쉽게 해 줍니다. 이 기능은 알림 정책을 내보내는 프로비저닝 API 내보내기 엔드포인트를 구현하고 UI의 루트 알림 정책에 내보내기 버튼을 추가합니다.

### 경보 관리

경보 관리를 다음과 같이 변경했습니다.

#### 음소거 시간의 시간대 지원

다양한 시간대와 위치에 대한 지원과 요일을 고르는 시각적 선택기를 추가하고, 로딩과 오류 처리를 개선했으며, 시간 범위에 대해 더 나은 유효성 검사를 제공합니다.

[그림: 시간대 지원](https://grafana.com/media/docs/alerting/timezone-support.png)

#### 경보 인스턴스의 레이블 색상

레이블 키에 따라 레이블에 색상이 지정되므로 여러 경보 인스턴스에 걸쳐 레이블을 더 쉽게 추적하고 볼 수 있습니다.

## 인증과 권한 부여

### OAuth 역할 매핑 적용 강제

_Grafana의 모든 에디션에서 정식 출시_

이 변경은 `GitHub`, `GitLab`, `Okta`, `Generic` OAuth에 영향을 줍니다.

이전에는 사용자가 OAuth로 연결할 때 조직 역할 매핑을 찾을 수 없으면 Grafana가 사용자의 조직 역할을 업데이트하지 않았습니다.

이제는 로그인할 때마다 `role_attribute_path` 프로퍼티가 역할을 반환하지 않으면 사용자에게 `auto_assign_org_role` 옵션으로 지정된 역할이나 조직의 기본 역할(기본적으로 Viewer)이 할당됩니다.

수동으로 설정한 역할이 재정의되지 않게 하려면 영향을 받는 사용자가 처음 로그인하기 전에 OAuth 제공자의 Grafana 설정에서 `skip_org_role_sync` 옵션을 활성화하세요.

### 외부에서 동기화된 역할의 수동 업데이트 방지

_Grafana의 모든 에디션에서 정식 출시_

이 변경은 외부 인증 제공자를 사용하고 역할 매핑이 활성화된 모든 인스턴스에 영향을 줍니다.

이전에는 외부 인증 제공자가 사용자의 조직 역할(Viewer, Editor, Admin, Grafana Admin)을 관리하더라도 이 역할을 수동으로 업데이트할 수 있었습니다.
즉, 사용자 세션이 지속되는 동안에는 역할을 수동으로 설정할 수 있었지만, 사용자가 다음에 로그인하면 외부 인증 제공자가 역할을 재정의했습니다.
`onlyExternalOrgRoleSync` 기능 토글이 활성화된 경우에만 외부에서 관리하는 역할의 수동 업데이트가 허용되지 않았습니다.

이제 외부에서 관리하는 조직 역할은 더 이상 수동으로 업데이트할 수 없습니다.
`onlyExternalOrgRoleSync` 기능 토글을 제거했으며, 외부 제공자가 인증한 사용자의 조직 역할을 기본적으로 잠그도록 했습니다.

사용자의 조직 역할을 수동으로 관리하려면 인증 제공자의 Grafana 설정에서 `skip_org_role_sync` 옵션을 활성화하세요.

이 변경에 이르기까지 진행된 이전 작업의 배경은 [Grafana v9.5의 새로운 기능](../whats-new-in-v9/whats-new-in-v9-5.md#auth-lock-organization-roles-synced-from-auth-providers)을 참고하세요.

### GitLab OIDC 지원

_Grafana의 모든 에디션에서 정식 출시_

이제 Grafana는 기존 `GitLab` OAuth2 제공자에 더해 `GitLab` OAuth 제공자를 통한 GitLab OIDC를 지원합니다. 이를 통해 GitLab OIDC를 사용하여 Grafana에서 사용자를 인증할 수 있습니다.

또한 이 변경으로 Grafana는 전체 읽기 API 접근 대신 인증과 권한 부여에 필요한 범위로만 접근 범위를 줄일 수 있습니다.

GitLab OAuth2 설정을 OIDC로 마이그레이션하는 방법은 [GitLab 인증 문서](../../setup-grafana/configure-access/configure-authentication/gitlab/index.md)를 참고하세요.

### Google OIDC와 팀 동기화 지원

_Grafana의 모든 에디션에서 정식 출시_

이제 Grafana는 기존 `Google` OAuth2 제공자에 더해 `Google` OAuth 제공자를 통한 Google OIDC를 지원합니다. 이를 통해 Google OIDC를 사용하여 Grafana에서 사용자를 인증할 수 있으며, 그 결과 Grafana는 인증과 권한 부여에 필요한 범위로만 접근 범위를 줄일 수 있습니다.

이번 릴리스에는 팀 동기화의 Google OIDC 지원도 추가되었습니다. 이제 사용자의 Google 그룹을 사용하여 사용자를 팀에 쉽게 추가할 수 있습니다.

Google OAuth2 설정을 OIDC로 마이그레이션하는 방법과 팀 동기화를 설정하는 방법은 [Google 인증 문서](../../setup-grafana/configure-access/configure-authentication/google/index.md)를 참고하세요.

## 플러그인

### Angular 사용 중단 관련 변경 사항

_Grafana의 모든 에디션에서 정식 출시_

[Angular 사용 중단](https://archive.grafana.com/docs/grafana/v12.2/developers/angular_deprecation/)과 그것이 향후 Grafana 릴리스에 미치는 영향을 더 잘 알리기 위해 다음과 같이 업데이트했습니다.

#### UI 변경 사항

- 플러그인 카탈로그에서 영향을 받는 플러그인 옆에 **Angular** 배지를 추가했습니다.
- Angular 플러그인을 탐색할 때 플러그인 카탈로그의 플러그인 페이지 상단에 경고를 추가했습니다.
- Angular 데이터 소스 플러그인을 사용하는 패널을 편집할 때 쿼리 편집기 상단에 경고를 추가했습니다.

#### 기타 변경 사항

- [angular_support_enabled](../../setup-grafana/configure-grafana/index.md#angular_support_enabled)가 `false`로 설정되어 있으면 Angular 플러그인이 로드되지 않습니다.

자세한 내용은 [Angular 지원 사용 중단 문서](https://archive.grafana.com/docs/grafana/v12.2/developers/angular_deprecation/)를 참고하세요.

### 유효하지 않은 UID를 가진 데이터 소스의 프로비저닝 사용 중단

_Grafana의 모든 에디션에서 정식 출시_

이제 Grafana는 유효하지 않은 UID를 가진 데이터 소스를 프로비저닝할 때 오류를 로그에 기록합니다. 유효한 UID는 a-z, A-Z, 0-9(영숫자), `-`(대시), `_`(밑줄)의 조합이며 최대 길이는 40자입니다.

유효하지 않은 UID를 가진 데이터 소스의 프로비저닝은 향후 Grafana 버전에서 제거되며, 대신 오류를 반환하게 됩니다.

## 하위 폴더: 폴더 선택

_Grafana의 모든 에디션에서 공개 프리뷰로 제공_

이제 대시보드를 저장하거나 이동할 때 대상 폴더를 선택하면서 전체 폴더 트리를 볼 수 있습니다.

하위 폴더 만들기를 시작하려면 `nestedFolders` 기능 토글을 활성화하세요. 이 기능은 프로덕션 환경이 아닌 테스트 또는 개발 인스턴스에서만 활성화하는 것이 좋습니다.

[그림: Grafana에서 폴더 선택하기](https://grafana.com/media/docs/grafana/screenshot-grafana-10.1-subfolders-folder-picker.png)
