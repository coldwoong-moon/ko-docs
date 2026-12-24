<!-- 원문: https://neo4j.com/docs/getting-started/graph-visualization/graph-visualization/ | Neo4j Cypher 25, 드라이버 6.0 | 라이선스: 문서별: Apache-2.0, CC BY-NC-SA 4.0, CC BY-SA 4.0 | 번역 상태: 완료 -->

# Neo4j에서 데이터 시각화하기

이 섹션에서는 그래프 시각화 도구의 선택지와 시각화 도구를 사용하여 데이터에서 인사이트를 얻는 방법을 설명합니다.

<a id="about-graph-vis"></a>

Neo4j는 본질적으로 매우 시각적으로 설계되었습니다. Neo4j와 같은 네이티브 그래프 데이터베이스는 관계에 초점을 맞춥니다.  이러한 관계를 시각화하면 기존의 테이블이나 비즈니스 인텔리전스 패키지로는 얻기 어렵거나 불가능한, 데이터에 대한 독특한 "큰 그림"을 얻을 수 있습니다.

그래프 시각화는 다양한 형식으로 그래프를 그려 사용자가 더 친숙한 방식으로 데이터와 상호 작용할 수 있게 함으로써 이러한 기능을 한 단계 더 발전시킵니다. 시각화 도구를 사용하면 전체 그래프나 부분 그래프에 생명을 불어넣어 사용자가 탐색하고, 다양한 규칙이나 뷰를 설정하여 여러 관점에서 분석할 수 있습니다.

이 섹션은 Neo4j의 그래프 데이터를 내보내 시각화로 표시하는 방법을 이해하는 데 도움을 주고, 필요에 맞는 것을 선택할 수 있도록 선택지를 나열하기 위해 만들어졌습니다.

## 그래프를 시각화하는 이유는? {#why-vis-graph}

데이터를 다루는 데는 JSON, XML, 표 형식 등 많은 선택지가 있습니다. 왜 시각적으로 표현할까요?

그래프를 검토하는 사람은 누구나 연결을 보고, 관심 영역을 판단하고, 데이터의 현재 상태와 구성을 빠르게 평가할 수 있습니다. 짐작할 수 있듯이 이는 다른 유형의 데이터 형식으로는 얻을 수 없는 인사이트를 제공하여 엄청난 가치를 가져다줍니다. 시각화는 이상 징후나 관련 패턴을 두드러지게 하여 사람의 눈과 뇌가 이를 감지하도록 돕지만, 다른 유형의 데이터 형식은 숨겨진 구조를 그만큼 잘 드러내지 못할 수 있습니다.

**그래프**

앞의 데이터 모델링 섹션 가이드에서 사용한 영화 데이터로 아주 기초적인 예를 살펴보겠습니다. 위의 그래프 뷰에서는 `Lana Wachowski`가 영화 `Cloud Atlas`와 `The Matrix`를 모두 감독했다는 것을 쉽게 알아볼 수 있지만, 표 형식 표현에서는 이 정보가 그만큼 명확하거나 찾기 쉽지 않습니다.

**테이블**

표 형식에서도 관계를 찾기가 어렵지 않다고 느끼더라도, 이 사람들의 전체 영화 경력과 수백 명의 다른 배우, 감독, 영화 제작진이 들어 있는 그래프를 보고 있다고 상상해 보세요. 시각적이지 않은 표현에서는 연결을 쉽게 놓칠 수 있습니다.

## Neo4j 시각화 도구와 제품 {#neo4j-vis-tools}

Neo4j에는 Neo4j 그래프 데이터베이스의 데이터를 다루도록 특별히 설계되고 만들어진 두 가지 주요 시각화 도구인 [Neo4j Browser](https://neo4j.com/developer/neo4j-browser/)와 [Neo4j Bloom](https://neo4j.com/bloom/)이 있습니다. 여기서 각각의 핵심 내용을 간단히 살펴보겠습니다.

### Neo4j Bloom {#_neo4j_bloom}

Bloom은 시각화에 초점을 맞춘 제품으로, 모든 [AuraDB 인스턴스](https://neo4j.com/cloud/aura/?ref=developer-guides)에 포함되어 있습니다. Neo4j Desktop과 함께 사용할 수도 있고 독립 실행형으로도 사용할 수 있습니다. 비즈니스 분석가와 그 밖의 비개발자가 코드를 작성하지 않고도 그래프 데이터와 상호 작용할 수 있도록 설계되었습니다.

사용자는 자연어를 사용하여 데이터베이스를 쿼리하고 그래프 데이터의 패턴, 클러스터, 순회를 탐색할 수 있습니다. 추가 분석을 위해 그래프 데이터의 여러 측면과 조각을 볼 수 있도록 그래프를 여러 가지로 나눈 것(perspective라고 함)을 만들 수도 있습니다.

### Neo4j Browser {#_neo4j_browser}

Neo4j Browser는 그래프와 상호 작용하고 그 안의 정보를 시각화할 수 있게 하는 개발자용 대화형 Cypher 명령 셸입니다. Neo4j Browser는 Neo4j에 번들로 포함되어 있으며 Neo4j의 모든 에디션과 버전에서 사용할 수 있습니다.

시각화 기능은 주어진 Cypher 쿼리에 대한 응답으로 데이터베이스에 저장된 기반 데이터의 노드 그래프 표현을 표시하도록 설계되었으며, 노드는 원으로, 관계는 선으로 보여 줍니다. Neo4j Browser는 노드 레이블과 관계 타입에 따라 색과 크기로 스타일을 지정하는 기능도 제공하며, Neo4j Browser가 참조할 GRASS(그래프 스타일시트) 파일을 가져와 자체 스타일을 사용자 지정할 수도 있습니다. 쿼리 결과 창에 내장된 드롭다운 버튼을 사용하여 데이터를 [PNG, SVG, CSV 형식](https://neo4j.com/docs/browser/)으로 쉽게 내보낼 수도 있습니다.

### Neo4j Visualization Library {#_neo4j_visualization_library}

NVL은 자체 그래프 시각화를 만들려는 경우 사용할 수 있는 라이브러리 모음입니다. 같은 시각화가 Neo4j Bloom과 Explore에서도 사용됩니다. NVL에 대한 자세한 내용은 [NVL](https://neo4j.com/docs/nvl/current) 문서와 [NVL API](https://neo4j.com/docs/api/nvl/current) 문서를 참고하세요.

### Neo4j Python Graph Visualization Library {#_neo4j_python_graph_visualization_library}

Neo4j Python Graph Visualization Library는 그래프 데이터를 시각화하는 도구를 제공하는 Python 라이브러리입니다. Neo4j Visualization Library 위에 구축되었으며 그래프 시각화를 만들기 위한 Python 인터페이스를 제공합니다. Neo4j Python Graph Visualization Library에 대한 자세한 내용은 [문서](https://neo4j.com/docs/python-graph-visualization/current/)를 참고하세요.

## 그래프 데이터의 다른 시각화 방법 {#other-vis}

모든 그래프 시각화가 노드와 관계를 원과 선으로 나타내는 것은 아닙니다. 사용자는 다양한 차트 기반, 지도 기반, 3D 형식으로 데이터를 보고 싶을 수 있습니다.

### 차트 기반 시각화 {#graph-vis-chart}

다양한 사용자와 비즈니스 요구에 따라 막대 차트, 히스토그램, 원형 차트, 다이얼, 미터 및 그 밖의 표현과 같은 익숙한 차트 형식으로 데이터를 보는 것이 선호될 수 있습니다. 메트릭과 대시보드를 위해 이러한 유형의 차트를 지원하는 도구가 있습니다.

사용할 수 있는 오픈 소스 도구가 여러 가지 있지만, 전에 사용해 본 몇 가지를 링크와 함께 소개합니다. 다른 도구도 자유롭게 살펴보세요!

#### Tableau {#_tableau}

Tableau는 다양한 소스에서 데이터를 가져와 사용자의 지정에 따라 데이터를 혼합하거나 분할할 수 있는 데이터 분석 도구입니다. [Neo4j Connector for BI](https://neo4j.com/bi-connector/)를 사용하면 다른 SQL 데이터베이스와 마찬가지로 Neo4j와 Tableau를 연결하고 데이터를 직접 시각화할 수 있습니다.

데이터가 Tableau에 들어오면 사용자는 끌어서 놓는 방식의 Tableau GUI와 상호 작용하여 다양한 데이터 조합을 집계하고, 이어 붙이고, 스타일을 지정하여 수많은 형식의 색상 있는 시각화로 만들 수 있습니다.

#### amCharts {#_amcharts}

블로그 게시물: [Charts for Neo4j query results with amCharts+Structr](https://medium.com/neo4j/showing-charts-for-neo4j-query-results-using-amcharts-and-structr-efae0b7a04f0)

#### Chart.js {#_chart_js}

블로그 게시물: [Charting Neo4j](https://neo4j.com/blog/charting-neo4j-3-0/)

#### Nivo {#_nivo}

블로그 게시물: [Neo4j Spatial with Nivo charts](https://medium.com/neo4j/working-with-neo4j-date-and-spatial-types-in-a-react-js-app-5475b5042b50)

### 지도 기반 시각화 {#graph-vis-map}

그래프 데이터는 엔티티와 연결(위치/지점과 그 위치로 가는 경로)로 배치되므로 지리 데이터를 매핑하고 표현하는 데 매우 적합합니다. Neo4j는 위도와 경도, 다각형 지오메트리, 경로, 거리를 표시하는 데 도움을 줄 수 있으므로, 이 데이터의 프런트엔드에 지도 시각화를 겹쳐 보여 주는 도구는 영역과 상호 작용하고 탐색하는 데 큰 가치를 제공합니다.

Tom Sawyer와 Keylines의 상용 도구도 이러한 유형의 시각화를 지원합니다.

****Leaflet.js / Mapbox****

Leaflet.js는 여러 레이어를 만들고 다양한 레이어를 표시하거나 숨길 수 있게 하는 오픈 소스 라이브러리입니다. 대화형으로 설계되었으며 기존 기기뿐만 아니라 휴대폰에서도 작동합니다. Mapbox를 비롯한 다양한 플러그인으로 기능을 확장할 수 있습니다. 이러한 도구를 사용하면 (지도 타일과 같은) 기본 지도 레이어를 만들 수 있으며, 데이터 시각화는 지도 타일 위에 그려지는 지도 레이어에 표시됩니다. Mapbox를 사용하면 대화형 지도를 추가할 수도 있습니다.

#### Leaflet.js 자료 {#_leaflet_js_resources}

- Leaflet.js 웹사이트: [Leaflet.js](https://leafletjs.com/)
- 블로그 게시물: [Leaflet.js to visualize Paradise Papers data](https://www.lyonwj.com/2017/11/28/geocoding-paradise-papers-neo4j-spatial-visualization/)
- 블로그 게시물: [Using Leaflet.js and Mapbox to visualize spatial data in Neo4j](https://medium.com/neo4j/working-with-neo4j-date-and-spatial-types-in-a-react-js-app-5475b5042b50)
- 예제 소스 코드: [Leaflet/Mapbox spatial Neo4j](https://github.com/johnymontana/spacetime-reviews)
- 예제 소스 코드: [Leaflet/Mapbox interactive map](https://github.com/johnymontana/osm-routing-app)
- 동영상: [GraphConnect spatial Neo4j with Leaflet/Mapbox](https://neo4j.com/graphconnect-2018/session/neo4j-spatial-mapping)

### 히트맵 시각화 {#graph-vis-heatmap}

히트맵은 색을 사용하여 데이터 값을 나타내는 데이터 시각화입니다. 지도 위에 겹쳐 놓는 경우가 많지만 행렬에 표시할 수도 있습니다. 지도에 히트맵을 사용하면 활동이 모인 곳이 흩어져 있을 수 있으므로 어떤 형태로든 보간을 사용하는 경우가 많습니다.

지금까지 접한 도구를 나열하며, 더 많은 도구를 접하게 되면 추가할 예정입니다.

- **Leaflet.js 플러그인:**
  - 블로그 게시물: [Leaflet.js heatcanvas plugin](https://www.lyonwj.com/2017/11/28/geocoding-paradise-papers-neo4j-spatial-visualization/)

### 3D 시각화 {#graph-vis-3d}

![그래프 3D 시각화](https://dist.neo4j.com/wp-content/uploads/graph_vis_3d.jpg)

세 번째 차원을 추가하면 시각화가 다소 복잡해질 수 있지만 가치도 더해집니다. 데이터를 3D로 탐색하면 대량의 데이터를 더 잘, 더 명확하게 살펴보는 데 도움이 될 수 있습니다. 세 번째 차원을 사용하면 데이터를 더 넓게 펼칠 수 있으므로 3D 시각화에서는 클러스터링도 더 뚜렷하게 드러나는 반면, 2D에서는 그룹이 겹치거나 더 가깝게 표시될 수 있습니다.

Kineviz(상용 도구)도 이러한 유형의 시각화를 지원합니다.

****3d-force-graph****

이 오픈 소스 라이브러리에는 3차원의 물리 연산을 처리하는 구성 요소와 시각화를 실제로 렌더링하는 구성 요소가 따로 있습니다. 반복적인 접근 방식으로 3D 렌더링을 수행하며 멋진 대화형 시각화를 만듭니다. 이 도구에는 노드와 관계의 스타일 사용자 지정, 컨테이너 레이아웃, 렌더링 제어, 시뮬레이션 구성, 사용자 상호 작용 기능이 포함되어 있습니다. 필요한 데이터 구조는 앞에서 본 도구와 비슷하게 노드와 관계의 컬렉션으로 이루어집니다. 3d-force-graph는 시각화를 가상 현실과 함께 사용하는 기능도 제공합니다.

#### 3d-force-graph 자료 {#_3d_force_graph_resources}

- 소스 코드: [3d-force-graph Github](https://github.com/vasturiano/3d-force-graph)
- 작성자 게시물: [Example](https://bl.ocks.org/vasturiano/02affe306ce445e423f992faeea13521)
- 블로그 게시물: [Visualizing Graphs in 3D](https://medium.com/neo4j/visualizing-graphs-in-3d-with-webgl-9adaaff6fe43)

#### **기타 범주** {#graph-vis-other}

지금까지 다룬 범주에 꼭 들어맞지 않는 다른 시각화 도구도 있습니다. 이러한 도구는 현재의 경계를 넓히고 그래프 기술을 활용하는 독특하고 강력한 방법을 찾습니다. 틀을 벗어난 사고는 그래프의 가능성을 더욱 넓혀 줍니다!

****Graphileon****

Graphileon은 함수와 UI 요소를 조합하여 그래프 기반 애플리케이션을 구축하는 플랫폼입니다. 컨설턴트나 디자이너와 같은 사용자가 스타일 지정과 대시보드에 활용할 수 있습니다. 개발자는 다른 기술과 통합하여 애플리케이션을 사용자 지정하고, 뷰를 포함하고, 기능을 확장할 수도 있습니다.

## 파트너 및 커뮤니티 시각화 도구 {#vis-tools}

Neo4j가 제공하는 것 외에도 파트너와 커뮤니티 구성원이 Neo4j의 그래프 데이터를 더 많은 그래프 시각화와 연결하는 도구와 통합을 만들었습니다. 이러한 도구의 선택지와 기능에 대해서는 다음 섹션에서 자세히 알아보세요.

## 자료 {#graph-vis-resources}

- [Neo4j Browser](https://neo4j.com/docs/browser-manual/current/)
- [블로그 게시물: Neo4j Bloom](https://neo4j.com/blog/neo4j-bloom-everywhere-this-spring/)
- [블로그 게시물: 15 Tools for Visualizing Your Neo4j Graph Database](https://neo4j.com/developer-blog/15-tools-for-visualizing-your-neo4j-graph-database/)
