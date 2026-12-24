<!-- 원문: https://grafana.com/docs/grafana/latest/whatsnew/whats-new-in-v10/whats-new-in-v10-2/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# Grafana v10.2의 새로운 기능

Grafana 10.2에 오신 것을 환영합니다! 대시보드와 시각화, 데이터 소스, 보안과 인증 등의 변경 사항을 계속 읽어 보세요. 특히 대시보드용 생성형 AI 기능, 새로운 종류의 기본 역할, 시각화 변환의 개선 사항이 추가되어 매우 기쁩니다.

이 릴리스의 모든 변경 사항에 대한 더 자세한 내용은 [변경 로그](https://github.com/grafana/grafana/blob/main/CHANGELOG.md)를 참고하세요. v10.2로 업그레이드할 때 권장하는 구체적인 단계는 [업그레이드 가이드](https://archive.grafana.com/docs/grafana/v10.2/upgrade-guide/upgrade-v10.2/)를 확인하세요.

## 전 세계와 대시보드 공유하기: 공개 대시보드 정식 출시

_모든 Grafana 에디션에서 정식 출시_

공개 대시보드를 사용하면 로그인 없이도 더 폭넓은 대상과 시각화 및 인사이트를 공유할 수 있습니다. 현재의 공유 모델을 손쉽게 사용하여 공개 대시보드 URL을 만들고, 생성된 공개 URL 링크로 누구와도 공유할 수 있습니다. 자세히 알아보려면 [공개 대시보드 문서](../../visualizations/dashboards/share-dashboards-panels/shared-dashboards.md)와 다음 동영상 데모를 참고하세요.

[동영상](https://www.youtube.com/watch?v=XHwwRCdxHMg?rel=0)

## 콘텐츠 개요로 Explore에서 길고 혼합된 데이터 탐색하기

_모든 Grafana 에디션에서 정식 출시_

Grafana Explore의 콘텐츠 개요(Content Outline)를 소개합니다. 복잡한 혼합 쿼리를 실행하거나 로그와 트레이스 사이를 전환하다 보면 현재 위치를 놓치기 쉽습니다. 콘텐츠 개요는 로그 줄에서 트레이스로, 다시 쿼리로 매끄럽게 이동하기 위한 첫걸음으로, 컨텍스트를 유지하면서 더 빠르게 검색할 수 있게 합니다. Grafana Explore의 이번 업데이트로 효율적이고 맥락에 맞는 조사를 경험해 보세요. 자세히 알아보려면 [콘텐츠 개요 문서](../../visualizations/explore/index.md#content-outline)와 다음 동영상 데모를 참고하세요.

[동영상](https://www.youtube.com/watch?v=cE7J1-S4ZCQ?rel=0)

## 상관관계

Grafana 상관관계는 네임스페이스, 호스트, 레이블 값 같은 데이터를 전달하면서 임의의 데이터 소스 쿼리에서 다른 임의의 쿼리로 링크를 설정하는 데 사용할 수 있는 새로운 공개 프리뷰 기능입니다. 다양한 데이터 소스로 근본 원인 분석을 수행할 때 매우 강력합니다. 자세한 내용은 [문서](../../administration/correlations/index.md)를 참고하세요.

### Grafana Explore에서 쉽게 상관관계 만들기

_모든 Grafana 에디션에서 공개 프리뷰로 사용 가능_

상관관계를 만들기가 더 쉬워졌습니다. 상단 표시줄이나 명령 팔레트에서 **+ Add > Add correlation** 옵션을 선택하여 Explore의 새로운 상관관계 편집기를 사용해 보세요. 편집기는 데이터 링크를 배치할 수 있는 모든 위치를 표시하고 대상 쿼리를 작성하고 테스트하는 과정을 안내합니다. 자세한 내용은 [문서](../../administration/correlations/index.md)를 참고하세요.

**상관관계**를 사용해 보려면 `correlations` [기능 토글](../../setup-grafana/configure-grafana/feature-toggles/index.md#preview-feature-toggles)을 활성화하세요.

[그림: Grafana Explore 안에서 변수를 사용하여 상관관계 만들기](https://grafana.com/media/docs/grafana/correlations-explore-editor-10-2.png)

### 프로비저닝된 데이터 소스의 상관관계 만들기

_모든 Grafana 에디션에서 공개 프리뷰로 사용 가능_

이전 버전의 Grafana에서는 데이터 소스가 프로비저닝된 경우 상관관계를 추가하는 방법도 프로비저닝뿐이었습니다. 이제는 그렇지 않으며, **Administration** 페이지를 사용하는 방법과 프로비저닝을 함께 사용하여 새 상관관계를 쉽게 만들 수 있습니다. 자세한 내용은 [문서](../../administration/correlations/index.md)를 참고하세요.

**상관관계**를 사용해 보려면 `correlations` [기능 토글](../../setup-grafana/configure-grafana/feature-toggles/index.md#preview-feature-toggles)을 활성화하세요.

## 대시보드와 시각화

### AI를 사용하여 제목, 설명, 변경 요약 생성하기

_모든 Grafana 에디션에서 공개 프리뷰로 사용 가능_

이제 Grafana 대시보드에서 생성형 AI의 도움을 받을 수 있습니다. 현재까지 생성형 AI는 다음 작업을 도울 수 있습니다.

- **패널과 대시보드의 제목 및 설명 생성** - 이제 패널이나 대시보드에 추가한 데이터를 바탕으로 제목과 설명을 생성할 수 있습니다. 데이터를 빠르게 시각화하고 싶고 제목이나 설명을 생각해 내는 데 시간을 쓰고 싶지 않을 때 유용합니다.
- **대시보드 저장 변경 요약 생성** - 이제 대시보드를 저장할 때 변경한 내용의 요약을 생성할 수 있습니다. 대시보드의 기록을 손쉽게 추적하는 데 아주 좋습니다.

이러한 기능을 활성화하려면 먼저 `dashgpt` [기능 토글](../../setup-grafana/configure-grafana/feature-toggles/index.md#experimental-feature-toggles)을 활성화해야 합니다. 그런 다음 Grafana의 LLM 앱 플러그인을 설치하고 설정합니다. 자세한 내용은 [Grafana LLM 앱 플러그인 문서](https://grafana.com/docs/grafana-cloud/alerting-and-irm/machine-learning/configure/llm-plugin/)를 참고하세요.

활성화한 뒤에는 패널과 대시보드의 **Title** 및 **Description** 필드 옆이나 **Save** 버튼을 누를 때 나타나는 **✨ Auto generate** 옵션을 찾아보세요.

[동영상](https://www.youtube.com/watch?v=tgBussaYJww?rel=0)

### 새로운 대시보드 찾아보기 화면으로 대시보드를 더 빠르게 찾기

_모든 Grafana 에디션에서 정식 출시_

대시보드의 새로운 찾아보기 화면은 디자인이 더 간결해져 폴더와 대시보드를 더 쉽게 탐색하고 검색하고 관리할 수 있습니다. 새 인터페이스는 특히 폴더와 대시보드가 많은 인스턴스에서 성능도 여러모로 개선되었습니다.

폴더를 더 쉽고 일관되게 사용할 수 있도록 특별한 **General** 폴더가 더 이상 존재하지 않습니다. 폴더가 없는 대시보드나 이전에 **General** 폴더에 있던 대시보드는 이제 루트 수준에 표시됩니다.

사용해 보려면 Grafana 인스턴스의 **Dashboards** 섹션으로 이동하세요.

[동영상](https://www.youtube.com/watch?v=-S_Jjuwj74k?rel=0)

### 캔버스 시각화에서 대화형 버튼 만들기

_모든 Grafana 에디션에서 공개 프리뷰로 사용 가능_

이제 캔버스 시각화에 버튼을 추가할 수 있습니다. 버튼은 API 엔드포인트를 호출하도록 설정할 수 있습니다. 이는 Grafana의 기능을 새로운 차원으로 끌어올려, 외부 시스템을 제어하는 데 사용할 수 있는 대화형 대시보드를 만들 수 있게 합니다.

자세히 알아보려면 [캔버스 버튼 요소 문서](../../visualizations/panels-visualizations/visualizations/canvas/index.md#button)와 다음 동영상 데모를 참고하세요.

[동영상](https://www.youtube.com/watch?v=T6fg1TpfBUg?rel=0)

### 시계열 및 캔들스틱 시각화의 y축 확대하기

_모든 Grafana 에디션에서 정식 출시_

이제 시계열 및 캔들스틱 시각화의 y축을 확대할 수 있습니다. 특정 값 범위에 집중하고 싶을 때 유용합니다. 지원되는 시각화에서 y축을 확대하려면 Shift 키를 누른 채 클릭하고 드래그하세요. 확대를 재설정하려면 두 번 클릭합니다.

[동영상](https://grafana.com/media/docs/grafana/screen-recording-10-2-y-axis-zoom-demo.mp4)

### 필드별로 시각화의 최솟값/최댓값 계산하기

_모든 Grafana 에디션에서 정식 출시_

값의 분포 폭이 넓은 여러 필드를 시각화할 때 모든 필드를 기준으로 시각화의 최솟값이나 최댓값을 계산하면 유용한 세부 정보가 가려질 수 있습니다.

[그림: 모든 필드에서 최솟값/최댓값을 계산한 통계 시각화](https://grafana.com/media/docs/grafana/panels-visualizations/globalminmax.png)

통계 시각화의 이 예제에서는 각 시계열의 값이 해당 시계열의 과거 값과 어떤 관계인지 파악하기 어렵습니다. A 시계열은 과거 최댓값의 10%보다 낮은데도 10% 임계값을 초과합니다.

이제 개별 필드의 가장 낮은 값과 가장 높은 값을 기준으로 시각화된 각 필드의 최솟값이나 최댓값을 자동으로 계산할 수 있습니다. 이 설정은 대부분의 시각화에서 표준 옵션으로 사용할 수 있습니다.

[그림: 필드별로 최솟값/최댓값을 계산한 통계 시각화](https://grafana.com/media/docs/grafana/panels-visualizations/localminmax.png)

같은 데이터를 사용하되 개별 필드마다 최솟값과 최댓값을 계산한 이 예제에서는 현재 값이 과거 값과 어떤 관계인지 훨씬 더 잘 이해할 수 있습니다. A 시계열은 더 이상 10% 임계값을 초과하지 않으며, 오히려 과거 최저 수준이라는 점이 이제 분명해집니다.

이는 통계 시각화에서만 유용한 것이 아닙니다. 게이지, 막대 게이지, 상태 기록 시각화와 임계값으로 서식을 지정한 테이블 셀, 게이지 테이블 셀에도 모두 도움이 됩니다.

### 데이터 시각화의 사용 편의성 개선

_모든 Grafana 에디션에서 정식 출시_

Grafana의 데이터 시각화 경험에 작은 개선 사항을 여럿 적용했습니다.

#### 지오맵 마커 기호 정렬 옵션

이제 지오맵 마커 기호를 기본 데이터 포인트에서 떨어진 위치에 표시할 수 있습니다.

[그림: 지오맵 마커 기호 정렬](https://grafana.com/media/docs/grafana/gif-grafana-10-2-geomap-marker-symbol-alignment.gif)

#### 게이지 시각화 오버플로 지원

이제 오버플로를 사용하여 게이지를 세로 및 가로 방향으로 시각화할 수 있습니다. 이로써 게이지 수가 사용 가능한 공간을 초과하면 디자인이 깨지던 문제가 해결되었습니다.

[그림: 게이지 오버플로](https://grafana.com/media/docs/grafana/gif-grafana-10-2-gauge-overflow.gif)

#### 막대 차트 축 개선

이제 막대 차트 축의 중심을 0에 맞추고 축의 테두리와 색상 설정을 구성할 수 있습니다.

[그림: 막대 차트 개선 사항](https://grafana.com/media/docs/grafana/screenshot-grafana-10-2-bar-chart-axes-improvements.png)

## 데이터 소스와 쿼리

### Tempo 데이터 소스

지난 몇 달 동안 새로운 기능, 쿼리 성능 개선, 더 나은 쿼리 경험으로 Tempo 데이터 소스에 특히 집중했습니다.

#### "Aggregate By" 검색 옵션으로 어트리뷰트별로 집계한 스팬의 RED 메트릭 계산하기

_모든 Grafana 에디션에서 실험적 기능_

Tempo 또는 Grafana Enterprise Traces(GET) v2.2 이상이 필요합니다.

Tempo의 [메트릭 요약 API](https://grafana.com/docs/tempo/latest/api_docs/metrics-summary/)를 활용할 수 있도록 [TraceQL 쿼리 편집기](../../datasources/tempo/query-editor/traceql-search.md#write-traceql-queries-using-search)에 **Aggregate By** 옵션을 추가했습니다. 지난 1시간 동안 수신된 `kind=server`인 스팬 중 필터 기준에 일치하는 스팬의 RED 메트릭(총 스팬 수, 오류 스팬 비율, 지연 시간 정보)을 지정한 어트리뷰트별로 그룹화하여 계산할 수 있습니다.

이 기능은 기본적으로 비활성화되어 있습니다. 활성화하려면 `metricsSummary` [실험적 기능 토글](../../setup-grafana/configure-grafana/feature-toggles/index.md#experimental-feature-toggles)을 사용하세요.

자세한 내용은 [문서](../../datasources/tempo/query-editor/traceql-search.md#optional-use-aggregate-by)와 다음 동영상 데모를 참고하세요.

[동영상](https://www.youtube.com/watch?v=g97CjKOZqT4?rel=0)

#### 개선된 TraceQL 편집기로 트레이스를 더 쉽게 쿼리하기

_모든 Grafana 에디션에서 정식 출시_

TraceQL 쿼리를 쉽게 만들 수 있도록 [TraceQL 쿼리 편집기](https://grafana.com/docs/tempo/latest/traceql/#traceql-query-editor)를 개선했습니다. 특히 자동 완성, 구문 강조, 오류 보고가 개선되었습니다.

[동영상](https://grafana.com/media/docs/tempo/screen-recording-grafana-10.2-traceql-query-editor-improvements.mp4)

#### 트레이스별로 여러 스팬셋 그룹화하기

_모든 Grafana 에디션에서 정식 출시_

TraceQL 쿼리에서 트레이스별로 여러 스팬을 쉽게 그룹화할 수 있도록 [TraceQL 쿼리 편집기](https://grafana.com/docs/tempo/latest/traceql/#traceql-query-editor)를 개선했습니다. 예를 들어 TraceQL 쿼리에 `by(resource.service.name)`을 추가하면 각 트레이스의 스팬을 `resource.service.name`별로 그룹화합니다.

[동영상](https://www.youtube.com/watch?v=fraepWra00Y?rel=0)

#### Tempo 데이터 소스의 쿼리 유형 템플릿 변수 만들기

_모든 Grafana 에디션에서 정식 출시_

이제 Tempo 데이터 소스에서 쿼리 유형 템플릿 변수를 지원합니다. 이번 업데이트로 Tempo가 수신한 스팬에서 확인된 어트리뷰트 이름이나 어트리뷰트 값의 목록을 값으로 갖는 변수를 만들 수 있습니다.

자세히 알아보려면 다음 동영상 데모와 [Grafana 변수 문서](../../visualizations/dashboards/variables/index.md)를 참고하세요.

[동영상](https://grafana.com/media/docs/tempo/screen-recording-grafana-10.2-tempo-query-type-template-variables.mp4)

### SAP HANA®: 테넌트 데이터베이스 인스턴스 이름과 번호로 데이터 소스 설정하기

_Grafana Enterprise와 Grafana Cloud에서 정식 출시_

이제 SAP HANA® 데이터 소스에서 데이터베이스 이름, 인스턴스 번호 또는 둘 다를 사용하는 테넌트 데이터베이스 연결을 지원합니다. 이 값들은 데이터베이스의 포트보다 변경될 가능성이 낮으므로 도움이 됩니다. 자세한 내용은 [SAP HANA® 설정 문서](https://grafana.com/docs/plugins/grafana-saphana-datasource/latest/#configuration)를 참고하세요.

[동영상](https://grafana.com/media/docs/sap-hana/tenant.mp4)

### Datadog: 로그를 집계하여 메트릭과 시계열 계산하기

_Grafana Enterprise와 Grafana Cloud에서 정식 출시_

이제 Datadog 데이터 소스에서 로그 집계를 지원합니다. 이 기능은 로그/이벤트를 버킷으로 집계하고 메트릭과 시계열을 계산하는 데 도움이 됩니다. 자세한 내용은 [Datadog 로그 집계](https://grafana.com/docs/plugins/grafana-datadog-datasource/latest#logs-analytics--aggregation)를 참고하세요.

[동영상](https://grafana.com/media/docs/datadog/datadog-log-aggregation.mp4)

### Datadog: Datadog 데이터 소스의 요청 속도 제한하기

_Grafana Enterprise와 Grafana Cloud에서 정식 출시_

이제 Datadog 데이터 소스에서 업스트림 속도 제한을 기준으로 메트릭 쿼리의 API 요청을 차단할 수 있습니다. 이번 업데이트로 플러그인이 쿼리 전송을 중지하는 속도 제한 백분율을 설정할 수 있습니다.

자세히 알아보려면 [Datadog 데이터 소스 설정](https://grafana.com/docs/plugins/grafana-datadog-datasource/latest#configure-the-data-source)과 다음 동영상 데모를 참고하세요.

[동영상](https://grafana.com/media/docs/datadog/datadog-rate-limit.mp4)

### Microsoft SQL Server: Azure 인증(서비스 주체/MSI) 지원

_모든 Grafana 에디션에서 정식 출시_

SQL Managed Instance 데이터베이스에 저장된 콘텐츠를 인증하고 쿼리할 수 있도록 MS SQL 플러그인에 Azure 인증(서비스 주체/MSI) 지원을 추가했습니다.

이 기능을 활성화하려면 설정 파일(/conf/&lt;your_config_file&gt;.ini)의 `Azure` 제목 아래에 있는 `managed_identity_enabled` 프로퍼티를 `true`로 설정하세요. 그런 다음 Microsoft SQL Server 데이터 소스 설정 UI에서 다음 단계를 수행하세요.

1. **Authentication** 아래의 드롭다운에서 **Azure AD Authentication**을 선택하여 **Azure Authentication Settings** 섹션을 표시합니다.
2. 이 섹션에서 **Managed Identity** 또는 **App Registration**을 선택합니다.
3. 그에 맞게 자격 증명을 입력합니다.

[그림: Azure MSI 인증](https://grafana.com/media/docs/grafana/data-sources/screenshot-managed-identity-mssql-ui-cropped.png)

자세한 내용은 [Microsoft SQL Server 문서](../../datasources/mssql/index.md)에서 알아보세요.

## 변환

데이터 변환의 사용자 경험을 개선하는 작업을 계속하면서 변환에 새로운 기능도 추가해 왔습니다.

### 변환에서 대시보드 변수 사용하기

_모든 Grafana 에디션에서 실험적 기능_

이전에는 [대시보드 변수](../../visualizations/dashboards/variables/index.md)를 지원하는 변환이 **Add field from calculation** 변환뿐이었습니다. 이제 변수 지원을 **Filter by value**, **Create heatmap**, **Histogram**, **Sort by**, **Limit**, **Filter by name**, **Join by field** 변환으로 확대했습니다.

또한 변수를 지원하는 필드에서 사용 가능한 변수를 드롭다운에 표시하거나, **$**를 입력하거나 Ctrl + Space를 누를 때 제안으로 표시하여 올바른 대시보드 변수를 더 쉽게 찾을 수 있게 했습니다.

[동영상](https://www.youtube.com/watch?v=WE0tt69ApO4?rel=0)

### Add field from calculation 변환의 새로운 모드

_모든 Grafana 에디션에서 정식 출시_

**Add field from calculation** 변환이 업데이트되었습니다.

**Unary operation**은 필드에 수학 연산을 적용할 수 있는 새로운 모드입니다. 현재 지원되는 연산은 다음과 같습니다.

- **Absolute value (abs)** - 주어진 표현식의 절댓값을 반환합니다. 0으로부터의 거리를 양수로 나타냅니다.
- **Natural exponential (exp)** - *e*를 주어진 표현식만큼 거듭제곱한 값을 반환합니다.
- **Natural logarithm (ln)** - 주어진 표현식의 자연로그를 반환합니다.
- **Floor (floor)** - 주어진 표현식보다 작거나 같은 가장 큰 정수를 반환합니다.
- **Ceiling (ceil)** - 주어진 표현식보다 크거나 같은 가장 작은 정수를 반환합니다.

[그림: 단항 연산 옵션](https://grafana.com/media/docs/grafana/transformations/unary-operation.png)

또한 이제 **Row index**에서 인덱스를 백분율로 표시할 수 있습니다.

자세한 내용은 [Add field from calculation 문서](../../visualizations/panels-visualizations/query-transform-data/transform-data/index.md#add-field-from-calculation)에서 알아보세요.

### 변환으로 문자열 서식 지정하기

_모든 Grafana 에디션에서 실험적 기능_

새로운 **Format string** 변환을 사용하면 문자열 필드를 조작하여 표시 방식을 개선할 수 있습니다. 현재 지원되는 연산은 다음과 같습니다.

- **Change case**는 문자열의 대소문자를 대문자, 소문자, 문장 첫 글자 대문자(sentence case), 단어 첫 글자 대문자(title case), 파스칼 케이스, 카멜 케이스, 스네이크 케이스로 변경합니다.
- **Trim**은 문자열의 시작과 끝에 있는 공백 문자를 제거합니다.
- **Substring**은 문자열 필드의 일부를 선택합니다.

자세한 내용은 [Format string 문서](../../visualizations/panels-visualizations/query-transform-data/transform-data/index.md#format-string)에서 알아보세요.

### 데이터에 사용할 수 있는 변환 확인하기

_모든 Grafana 에디션에서 공개 프리뷰로 사용 가능_

현재 데이터를 기준으로 여러 변환이 제대로 작동하지 않는 상황을 감지하는 초기 지원을 추가했습니다. 이전에는 적절한 변환을 선택하고 올바르게 설정하려면 시행착오를 거치거나 해당 변환의 작동 방식을 이미 알고 있어야 했습니다. 이제 사용할 수 없는 것으로 감지된 변환은 인터페이스에서 음영으로 표시되며, 그 이유를 설명하는 유용한 메시지가 함께 나타납니다.

[그림: 필요한 데이터가 없어 비활성화된 변환](https://grafana.com/media/docs/grafana/transformations/disabled-transformation.png)

`transformationsRedesign` 기능 플래그가 설정되어 있으면 이 기능을 바로 사용할 수 있습니다. 사용해 보려면 [Grafana 설정](../../setup-grafana/configure-grafana/index.md#feature_toggles)에서 이 기능 플래그를 활성화하세요.

### Format time 및 Convert field type 변환에서 시간대 선택하기

_모든 Grafana 에디션에서 정식 출시_

**Format time** 및 **Convert field type** 변환을 사용하여 시간을 문자열 형식으로 지정할 때 시간대를 수동으로 설정하는 기능을 추가했습니다. 이를 통해 전 세계 어느 시간대를 기준으로든 시간 서식을 지정할 수 있습니다.

[그림: Format time 변환의 시간대 지원](https://grafana.com/media/docs/grafana/transformations/format-timezone.png)

## Alerting

### Alerting의 Grafana OnCall 통합

_모든 Grafana 에디션에서 정식 출시_

Grafana Alerting - Grafana OnCall 통합을 사용하여 Grafana Alerting에서 생성된 경보를 Grafana OnCall과 손쉽게 연결하세요. 그런 다음 정의된 에스컬레이션 체인과 일정에 따라 경보를 라우팅할 수 있습니다.

자세히 알아보려면 [Alerting의 Grafana OnCall 통합 문서](../../alerting/configure-notifications/manage-contact-points/integrations/configure-irm.md)와 다음 동영상 데모를 참고하세요.

[동영상](https://www.youtube.com/watch?v=abRn5I61hxs?rel=0)

### 경보 리소스를 Terraform으로 내보내기

_모든 Grafana 에디션에서 정식 출시_

경보 규칙, 수신 지점, 알림 정책 같은 경보 리소스를 Terraform 리소스로 내보냅니다. 경보 규칙의 새로운 “Modify export” 모드를 사용하면 프로비저닝된 경보 규칙을 편집하고 수정된 버전을 내보낼 수 있습니다.

### 외부 Alertmanager의 수신 지점 추가

_Grafana Open Source와 Enterprise에서 정식 출시_

외부 Alertmanager를 사용할 때 Microsoft Teams 수신 지점을 지원하도록 추가했습니다.

## 인증과 권한 부여

### 기본 역할 없음(No basic role)

_Grafana Enterprise와 Grafana Cloud에서 정식 출시_

권한이 없는 새로운 기본 역할인 "No basic role"을 소개하게 되어 기쁩니다. Grafana의 기본 역할은 사용자나 엔터티가 수행할 수 있는 작업의 집합, 즉 권한을 결정합니다. 이 새로운 역할은 서비스 계정이나 사용자에게 맞춤화된 RBAC 권한을 부여하려는 경우 특히 유용합니다. API나 UI를 통해 이를 기본 역할로 설정할 수 있습니다.

이전에는 미리 정의된 기능 집합을 기준으로 권한이 부여되었습니다. 이제 "No basic role"을 사용하면 훨씬 더 세분화할 수 있는 유연성을 얻습니다.

기본 역할과 권한에 대한 자세한 내용은 [문서](../../administration/roles-and-permissions/index.md)를 참고하세요.

### 새로운 서비스 계정 권한

[서비스 계정](../../administration/service-accounts/index.md)을 사용하면 Grafana의 API와 대시보드에 접근하기 위한 토큰을 만들 수 있습니다. 서비스 계정은 Grafana의 API에 인증하고 데이터 소스에 접근하기 위한 강력한 도구입니다. 하지만 적절한 접근 제어가 없으면 서비스 계정이 Grafana 인스턴스에 보안 위험을 초래할 수 있습니다. Grafana 10.2에서는 서비스 계정이 접근해야 하는 리소스로만 접근을 제한하는 새로운 도구를 추가했습니다.

#### 서비스 계정에 대시보드 및 폴더 권한 추가하기

_모든 Grafana 에디션에서 정식 출시_

이번 릴리스에서는 서비스 계정에 대시보드 및 폴더 권한을 할당하는 기능을 추가했습니다.
즉, 이제 특정 대시보드에만 접근하고 다른 것에는 접근할 수 없는 서비스 계정을 만들 수 있습니다.

Grafana 인스턴스에 대한 서비스 계정의 접근을 제한하려는 경우 유용합니다.

자세한 내용은 [대시보드 및 폴더 권한 문서](../../administration/user-management/manage-dashboard-permissions/index.md#manage-dashboard-permissions)에서 알아보세요.

#### 서비스 계정에 데이터 소스 권한 추가하기

_Grafana Cloud와 Grafana Enterprise에서 정식 출시_

Grafana 10.2에서는 Grafana Cloud 및 Enterprise 사용자가 서비스 계정에 *데이터 소스* 권한을 할당하는 기능도 도입했습니다.
이 기능을 사용하면 특정 데이터 소스에만 접근하고 다른 것에는 접근할 수 없는 서비스 계정을 만들 수 있습니다.
Grafana 인스턴스에 대한 서비스 계정의 접근을 제한하려는 상황에서 유용합니다.

예를 들어 새로운 기능을 개발하기 위해 특정 데이터 소스에 접근해야 하는 개발자 팀이 있다고 가정해 보겠습니다.
Grafana 인스턴스에 대한 전체 접근 권한을 부여하는 대신 해당 데이터 소스에만 접근할 수 있는 서비스 계정을 만들 수 있습니다.
이렇게 하면 서비스 계정이 침해되었을 때 발생할 수 있는 피해를 제한할 수 있습니다.

자세한 내용은 [데이터 소스 권한 문서](../../administration/data-source-management/index.md#data-source-permissions)에서 알아보세요.

[그림: 10.2의 데이터 소스 권한](https://grafana.com/media/docs/grafana/screenshot-grafana-10-2-sa-managed-permissions.png)

### Google OIDC의 역할 매핑 지원

_모든 Grafana 에디션에서 정식 출시_

이제 Google OIDC를 사용할 때 Google 그룹을 Grafana 조직 역할에 매핑할 수 있습니다.
Grafana 인스턴스에 대한 사용자의 접근을 제한하려는 경우 유용합니다.

또한 Google OIDC를 사용할 때 허용되는 그룹을 제어하는 기능도 추가했습니다.

이러한 새 옵션을 사용하는 방법은 [Google 인증 문서](../../setup-grafana/configure-access/configure-authentication/google/index.md)를 참고하세요.

### OAuth 공급자별로 새로 고침 토큰 처리 설정하기

_모든 Grafana 에디션에서 공개 프리뷰로 사용 가능_

Grafana v9.3에서는 `accessTokenExpirationCheck`라는 [기능 토글](../../setup-grafana/configure-grafana/feature-toggles/index.md)을 도입했습니다. 이 토글은 사용자가 OAuth 공급자 중 하나를 사용하여 로그인한 경우 액세스 토큰의 만료를 확인하고 만료된 액세스 토큰을 자동으로 새로 고쳐 Grafana의 보안을 강화합니다.

이번 릴리스에서는 각 OAuth 공급자에 `use_refresh_token`이라는 새로운 설정 옵션을 도입했습니다. 이 옵션으로 액세스 토큰이 만료될 때 특정 OAuth 통합에서 새로 고침 토큰을 사용하여 액세스 토큰을 자동으로 새로 고칠지 설정할 수 있습니다. 또한 보안을 더욱 강화하고 안전한 기본값을 제공하기 위해, 토큰 자동 새로 고침이나 클라이언트가 제어하는 새로 고침 토큰 가져오기를 지원하는 공급자에서는 `use_refresh_token`이 기본적으로 활성화됩니다. 기본적으로 활성화되는 OAuth 공급자는 `AzureAD`, `GitLab`, `Google`입니다.

새로 고침 토큰 처리를 설정하는 방법에 대한 자세한 내용은 [해당 OAuth 공급자의 문서](../../setup-grafana/configure-access/configure-authentication/index.md)를 참고하세요.

!!! note

    `use_refresh_token` 설정은 `accessTokenExpirationCheck` [기능 토글](../../setup-grafana/configure-grafana/feature-toggles/index.md)과 함께 사용해야 합니다. `accessTokenExpirationCheck` 기능 토글을 비활성화하면 `use_refresh_token` 설정이 `true`로 되어 있어도 Grafana는 액세스 토큰의 만료를 확인하지 않으며 만료된 액세스 토큰을 자동으로 새로 고치지 않습니다.

    `accessTokenExpirationCheck` 기능 토글은 Grafana v10.3에서 제거될 예정입니다.

### 사용자 지정 역할을 만들고 업데이트할 때의 권한 유효성 검사

_Grafana Enterprise와 Grafana Cloud에서 정식 출시_

이번 릴리스에서는 RBAC 권한 유효성 검사(`rbac.permission_validation_enabled` 설정)를 기본적으로 활성화했습니다. 즉, 사용자 지정 역할을 만들거나 업데이트하는 요청에 제공된 권한을 [사용 가능한 권한과 그 범위](../../administration/roles-and-permissions/access-control/custom-role-actions-scopes/index.md#action-definitions)의 목록과 대조하여 검증합니다. 요청에 사용할 수 없는 권한이 포함되어 있거나 권한의 범위가 유효하지 않으면 오류 메시지와 함께 요청이 거부됩니다.

## 기록된 쿼리: 단일 쿼리에서 여러 메트릭 기록하기

_Grafana Enterprise와 Grafana Cloud에서 정식 출시_

기록된 쿼리는 *정적* 숫자(예: 특정 시점에 열려 있는 GitHub 이슈의 수 또는 데이터베이스 테이블의 행 수)를 가져와 주기적으로 Prometheus 메트릭으로 기록하는 방법을 제공합니다. 시간에 따른 숫자를 추적하여 나중에 빠르게 쿼리하기에 아주 좋습니다. 이전에는 기록된 쿼리가 단일 시계열로 제한되어 있어, 기록하려면 쿼리 결과를 숫자 하나로 좁혀야 했습니다. 이제 기록된 쿼리 하나로 여러 메트릭을 기록할 수 있어 기록된 쿼리가 더 강력해지고 *또한* 만들고 관리하기도 더 쉬워졌습니다.
