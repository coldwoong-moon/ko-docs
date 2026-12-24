<!-- 원문: https://neo4j.com/docs/getting-started/graph-visualization/graph-visualization-tools/ | Neo4j Cypher 25, 드라이버 6.0 | 라이선스: 문서별: Apache-2.0, CC BY-NC-SA 4.0, CC BY-SA 4.0 | 번역 상태: 완료 -->

# 그래프 시각화 도구 {#graph-visualization-tools}

## 그래프 시각화의 유형 {#graph-vis-types}

대부분의 그래프 시각화 도구는 세 가지 아키텍처 범주로 나뉩니다. 각 범주가 내보낸 데이터를 어떻게 처리하는지 살펴보고, 서로 다른 아키텍처의 몇 가지 장단점을 알아봅니다. 시각화 요구에 따라 이러한 범주 중 하나가 비즈니스 요구에 대한 솔루션으로 구현할 수 있는 도구의 집합을 결정할 수 있습니다.

## 1. 독립 실행형 제품 도구 {#neo4j-vis-vendors}

특정 도구와 제품은 코드 없이 Neo4j에 연결하고 저장된 데이터와 상호 작용할 수 있는 독립 실행형 애플리케이션으로 설계되었습니다. 이러한 애플리케이션은 비개발자를 염두에 두고 만들어졌으며, 비즈니스 분석가, 데이터 과학자, 관리자 및 그 밖의 사용자가 노드 그래프 형식으로 Neo4j와 상호 작용할 수 있습니다.

이러한 도구 중 다수는 상용 라이선스와 지원을 수반하지만, 사용 사례와 사용자 지정 요구 사항에 맞게 구성할 수 있습니다. 또한 개발자가 통합하고 설정하는 데 드는 시간이 거의 또는 전혀 필요하지 않습니다.

다음 단락에서 이 영역에 속하는 제품 유형을 살펴봅니다.

### **Neo4j Bloom** {#_neo4j_bloom}

Neo4j Bloom은 그래프의 데이터를 시각화하고, 사용자가 쿼리 언어나 프로그래밍 없이 데이터를 탐색하고 쿼리할 수 있게 하는 데이터 탐색 도구입니다.

사용자는 자연어 질문과 비슷한 패턴을 작성하여 데이터를 검색하고 그래프의 계층을 순회할 수 있습니다. Bloom에서는 누락된 정보나 잘못된 데이터를 발견했을 때 적절한 사용자가 그래프를 편집, 업데이트, 수정할 수도 있습니다.

Neo4j Bloom은 다음 형식으로 제공됩니다.

- 사용자가 Neo4j Desktop을 통해 Bloom에 접근하는 Neo4j Bloom 로컬(로컬 데이터베이스 인스턴스의 경우 무료)
- 사용자가 웹 브라우저를 통해 Bloom에 접근하는 Neo4j Bloom 서버
- [Sandbox](https://sandbox.neo4j.com/?usecase=bloom&ref=developer-vis-tools)를 통한 Neo4j Bloom
- 서비스형 Neo4j 데이터베이스(Neo4j Database as a Service)인 [AuraDB](https://neo4j.com/aura/)를 통한 Neo4j Bloom
- [Neo4j Startup Program](https://neo4j.com/startup-program/)에 포함

#### Bloom 자료 {#_bloom_resources}

- 개발자 가이드: [Neo4j Bloom User Interface Guide](https://neo4j.com/blog/graphxr-graph-app-neo4j-desktop/)
- 블로그 게시물: [Bloom-ing marvellous! Introducing Bloom 1.3](https://medium.com/neo4j/bloom-ing-marvellous-a2be0c3702bb)
- 제품 정보: [Neo4j Bloom 랜딩 페이지](https://neo4j.com/bloom/)

### **NeoDash** {#_neodash}

![neodash](https://neo4j.com/labs/neodash/_images/neodash.png)

NeoDash는 Neo4j용 오픈 소스 로우코드 대시보드 빌더입니다. NeoDash는 [Neo4j Labs](https://neo4j.com/labs)의 일부로, 온라인 [커뮤니티](https://community.neo4j.com)를 통해 개발되고 지원됩니다.

NeoDash를 사용하면 테이블, 그래프, 막대 차트, 선 차트, 지도 등이 있는 대화형 대시보드를 만들 수 있습니다. 대시보드는 Neo4j 데이터베이스에서 직접 저장하고 공유할 수 있습니다.

- 끌어서 놓기 인터페이스를 갖춘 로우코드 대시보드 빌더
- Cypher에서 직접 시각화 만들기
- 대시보드에 사용자 지정과 상호 작용을 추가하는 기능
- 읽기 전용 접근을 위한 대시보드 구축 및 게시

#### NeoDash 자료 {#_neodash_resources}

- 사용자 가이드: [NeoDash User Guide](https://neo4j.com/labs/neodash/2.1/user-guide/)
- 블로그 게시물: [NeoDash 2.0 – A Brand New Way to Visualize Neo4j](https://neo4j.com/developer-blog/neodash-2-0-a-brand-new-way-to-visualize-neo4j/)
- NeoDash 사용해 보기: [NeoDash 온라인 데모](http://neodash.graphapp.io/)

### **GraphXR** {#_graphxr}

GraphXR은 대화형 분석을 위한, 처음부터 끝까지 웹 기반인 시각화 플랫폼입니다. 기술 사용자에게는 임시 분석을 수행할 수 있는 매우 유연하고 확장 가능한 환경입니다. 비즈니스 사용자에게는 코드 없이 조사하고 인사이트를 얻을 수 있는 직관적인 도구입니다.

- Neo4j, SQL 데이터베이스, CSV, Json에서 데이터를 수집합니다.
- 내장 도구와 API 호출로 데이터를 정제하고 보강합니다.
- 통합되고 애니메이션이 적용된 컨텍스트 안에서 링크, 프로퍼티, 시계열, 공간 데이터를 분석합니다.
- Neo4j에 다시 저장하거나, 보고서로 출력하거나, 웹페이지에 포함합니다.

GraphXR은 법 집행, 의학 연구, 지식 관리를 비롯한 다양한 응용 분야를 지원합니다.

Kineviz에는 Neo4j Desktop에 설치할 수 있는 이 도구의 그래프 앱 버전도 있습니다. 그래프 앱에 대한 블로그 게시물은 아래 자료에 포함되어 있습니다.

#### GraphXR 자료 {#_graphxr_resources}

- 블로그 게시물: [Adding GraphXR as a Graph App in Neo4j Desktop](https://neo4j.com/blog/graphxr-graph-app-neo4j-desktop/)
- 블로그 게시물: [Evaluating Investor Performance Using Neo4j, GraphXR and MLl](https://neo4j.com/blog/evaluating-investor-performance-using-neo4j-graphxr-and-ml/)
- 제품 정보: [GraphXR 데이터시트](https://static1.squarespace.com/static/5c58b86e8dfc8c2d0d700050/t/5c6f46559140b7665401785b/1550796373803/GraphXR%2BDatasheet.pdf)

### **yFiles** {#_yfiles}

yWorks는 고품질 상용 소프트웨어 프로그래밍 라이브러리 제품군인 yFiles를 통해 그래프, 다이어그램, 네트워크를 시각화하는 정교한 솔루션을 제공합니다. yFiles 라이브러리를 사용하면 Neo4j 기반의 정교한 그래프 애플리케이션을 쉽게 만들 수 있습니다. 최고의 품질과 성능으로 매우 폭넓은 데스크톱 및 웹 기술과 레이아웃 알고리즘을 지원합니다. 폭넓은 확장성과 풍부한 기능 모음으로 모든 시각화 요구를 충족할 수 있습니다.

yWorks는 yFiles 기술을 기반으로 하는 무료 그래프 탐색기 앱도 제공합니다. 이 앱은 Neo4j Desktop에 설치할 수 있습니다.

#### yFiles 자료 {#_yfiles_resources}

- 블로그 게시물: [Custom Visualization Solutions with yFiles and Neo4j](https://www.yworks.com/blog/neo4j-Custom-Visualization-Solutions)
- 블로그 게시물: [Visualizing Neo4j Database Content Like a Pro](https://www.yworks.com/blog/neo4j-visualization-like-a-pro)
- 웨비나: [Technical intro to yFiles with Neo4j](https://www.youtube.com/watch?v=uDZD3tOTrFc)
- 제품 정보: [yFiles 시각화 라이브러리](https://www.yworks.com/products/yfiles)

### **Linkurious Enterprise** {#_linkurious_enterprise}

Linkurious Enterprise는 그래프 데이터베이스 위에서 작동하는 온프레미스 브라우저 기반 플랫폼입니다. 대량의 연결된 데이터에서 위협을 탐지하고 분석하는 임무를 맡은 분석가에게 그래프 시각화 및 분석 기능을 제공합니다. 프랑스 경제재정부, Zurich Insurance, Bank of Montreal과 같은 조직이 금융 범죄, 테러 네트워크, 사이버 위협에 맞서기 위해 Linkurious Enterprise를 사용합니다.

#### Linkurious 자료 {#_linkurious_resources}

- 블로그 게시물: [Panama Papers Discovery with Neo4j and Linkurious](https://linkurio.us/blog/panama-papers-how-linkurious-enables-icij-to-investigate-the-massive-mossack-fonseca-leaks/)
- 블로그 게시물: [Fraud detection with Neo4j and Linkurious](https://linkurio.us/blog/stolen-credit-cards-and-fraud-detection-with-neo4j/)
- 블로그 게시물: [Detect and Investigate Financial Crime with Neo4j and Linkurious](https://neo4j.com/blog/detect-investigate-financial-crime-patterns-linkurious/)
- 웨비나: [How to visualize Neo4j with Linkurious](https://www.youtube.com/watch?v=SM8JlhFbi1s)
- 솔루션: [Linkurious Enterprise + Neo4j](https://linkurio.us/solution/neo4j/)
- 제품 데이터시트 [Linkurious Enterprise](https://linkurio.us/wp-content/uploads/2019/04/Linkurious_Enterprise_Technical_Datasheet.pdf)

### **GraphAware Hume** {#_graphaware_hume}

GraphAware Hume은 빠르고 직관적인 인텔리전스 분석을 위한 정부급 데이터 분석 플랫폼입니다. 사용자 인터페이스부터 데이터베이스까지, GraphAware Hume은 독특하게 그래프를 기반으로 하며 코드 없는 UI를 통해 Neo4j의 모든 기능을 보여 줍니다.

GraphAware Hume은 구성 가능한 데이터 워크플로를 통해 정형 및 비정형 데이터 소스를 수집하고 연결합니다. 스트리밍 처리와 배치 처리를 모두 지원하여 통합되고 최신 상태인 `single source of truth`를 구축합니다.

더 많은 인텔리전스 소스가 통합되면 다양한 유형의 분석을 지원하는 특화된 그래프를 만들 수 있습니다. 분석가는 그래프 데이터 과학을 활용하여 네트워크 내의 노드 중요도를 이해하고, 링크를 예측하고, 자동화된 그래프 기반 경고를 설정할 수 있습니다.

GraphAware Hume은 (컨테이너화된 환경과 폐쇄망 환경을 포함한) 견고한 배포 옵션, (SSO, RBAC, 감사 로깅과 같은) 강력한 보안 기능, 고가용성, 백업 기능, 개방형 표준과 API를 갖추고 있어, 공급업체에 종속되지 않고 그래프 기반 솔루션을 완전히 소유할 수 있습니다.

#### GraphAware Hume 자료 {#_graphaware_hume_resources}

- 제품: [GraphAware Hume](https://graphaware.com/hume/)
- 기능:
  - [인텔리전스 분석](https://graphaware.com/hume/streamlined-intelligence-analysis/)
  - [데이터 수집](https://graphaware.com/hume/a-single-view-of-truth/)
  - [고급 인텔리전스 분석](https://graphaware.com/hume/advanced-analysis-capabilities/)
  - [인텔리전스 공유](https://graphaware.com/hume/collaborative-decision-making/)

### **Graphistry** {#_graphistry}

Graphistry는 크고 복잡한 데이터의 시대에 사람을 위한 인터페이스를 제공합니다. 데이터를 분석가의 요구에 맞게 만든 대화형 시각적 조사 맵으로 자동 변환합니다. 쿼리를 작성하거나 데이터를 가공하지 않고도 이벤트와 엔티티 간의 관계를 빠르게 드러냅니다. 규모를 걱정하지 않고 모든 데이터를 활용하고, 즉석에서 방향을 바꾸어 조사가 이끄는 곳이면 어디든 따라갈 수 있습니다.

Graphistry는 보안, 사기, IT 조사부터 고객과 공급망에 대한 3600 뷰에 이르기까지 모든 것에 이상적이며, 데이터의 잠재력을 사람의 인사이트와 가치로 바꾸어 줍니다.

#### Graphistry 자료 {#_graphistry_resources}

- 소스 코드: [Github의 Graphistry](https://github.com/graphistry)
- 제품 정보: [Graphistry 그래프 시각화](https://www.graphistry.com/)

### **Graphlytic** {#_graphlytic}

Graphlytic은 그래프 시각화와 분석을 위한, 세밀하게 사용자 지정할 수 있는 웹 애플리케이션입니다. 사용자는 대화형으로 그래프를 탐색하고, Cypher 언어로 패턴을 찾고, 필터를 사용하여 그래프에 대한 모든 질문의 답을 찾을 수 있습니다. 그래프 렌더링은 Cytoscape.js 라이브러리로 수행되므로 Graphlytic은 수만 개의 노드와 수십만 개의 관계를 렌더링할 수 있습니다.

이 애플리케이션은 Desktop, Cloud, Server의 세 가지 방식으로 제공됩니다. Graphlytic Desktop은 몇 번의 클릭만으로 설치되는 무료 Neo4j Desktop 애플리케이션입니다. Cloud 인스턴스는 아주 짧은 시간 안에 사용을 시작해야 하는 소규모 팀에 이상적입니다. Graphlytic Server는 매우 민감한 데이터를 보통 폐쇄된 네트워크에서 다루는 기업과 기관이 사용합니다.

#### Graphlytic 자료 {#_graphlytic_resources}

- 제품 웹페이지: <https://graphlytic.biz>
- 온라인 데모: [Graphlytic 데모](https://graphlytic.biz/demo)
- 무료 Desktop 설치: [How To Install And Use Graphlytic In Neo4j Desktop](https://graphlytic.biz/blog/how-to-install-graphlytic-in-neo4j-desktop)
- 기능: [Graphlytic 기능 클립](https://graphlytic.biz/features)
- 블로그 게시물: [Parallel Relationship Models with Graphlytic](https://graphlytic.biz/blog/parallel-relationships-models)

### **Perspectives** {#_perspectives}

Tom Sawyer Perspectives는 엔터프라이즈급 그래프 및 데이터 시각화와 분석 애플리케이션을 구축하기 위한 견고한 플랫폼입니다. 그래픽 기반 설계 및 미리 보기 환경을 갖춘 완전한 그래프 시각화 소프트웨어 개발 키트(SDK)입니다. 이 플랫폼은 엔터프라이즈 데이터 소스를 강력한 그래프 시각화, 레이아웃, 분석 기술과 통합하여 빅 데이터 문제를 해결합니다. 기업, 시스템 통합업체, 기술 회사, 정부 기관이 Tom Sawyer Perspectives를 사용하여 다양한 애플리케이션을 구축합니다.

#### Perspectives 자료 {#_perspectives_resources}

- 제품 정보: [Perspectives 그래프 시각화](https://www.tomsawyer.com/perspectives/)

### **Keylines** {#_keylines}

KeyLines를 사용하면 고성능 네트워크 시각화 도구를 빠르고 쉽게 구축하고 배포할 수 있습니다. 애플리케이션의 모든 측면을 사용자, 데이터, 답해야 할 질문에 맞게 조정할 수 있습니다. KeyLines 애플리케이션은 모든 기기와 모든 일반적인 브라우저에서 작동하므로 필요한 모든 사람이 사용할 수 있습니다. 또한 모든 IT 환경과 호환되므로 네트워크 시각화 애플리케이션을 다양한 사용자에게 수의 제한 없이 배포할 수 있습니다. 확장 가능하고 사용하기 쉬운 사용자 지정 애플리케이션을 구축할 수 있습니다.

#### Keylines 자료 {#_keylines_resources}

- 제품 정보: [Keylines 그래프 시각화](https://cambridge-intelligence.com/keylines/)

### **Semspect** {#_semspect}

SemSpect는 시각적 집계를 사용하여 표준 그래프 시각화 접근 방식이 겪는 헤어볼(hairball) 문제를 해결하는, 확장성이 뛰어난 지식 그래프 탐색 도구입니다. 데이터가 안내하는 방식으로 탐색 트리를 구성하므로 사용자는 쿼리 구문 없이도 복잡한 요청을 직관적으로 만들 수 있습니다. 메타 수준의 접근 방식은 그래프 데이터의 전체 구조를 파악하는 데 매우 효과적이며, 노드와 관계의 세부 정보에 유연하게 접근할 수 있어 쉽게 검사하고 필터링할 수 있습니다. 또한 SemSpect를 사용하면 탐색하는 동안 쿼리 기반 노드 레이블을 정의하여 그래프 데이터 스키마를 다듬을 수 있습니다.

SemSpect는 다음과 같이 제공됩니다.

- Neo4j Desktop용 그래프 앱으로서의 SemSpect(로컬 데이터베이스 인스턴스의 경우 무료)
- Neo4j 데이터베이스 서버용 웹 앱으로서의 SemSpect

#### Semspect 자료 {#_semspect_resources}

- 제품 정보: [Neo4j용 SemSpect](https://doc.semspect.de/docs/neo4j-graph-app)
- 블로그 게시물: [A Different Approach to Graph Visualization](https://neo4j.com/blog/semspect-different-approach-graph-visualization/)

## 시각화 자료 {#_visualization_resources}

- 블로그 시리즈: [Neo4j Visualization](https://medium.com/neo4j/tagged/data-visualization)
- 블로그: [Max de Marzi on Visualization with Neo4j](https://maxdemarzi.com/?s=visualization)
- Neo4j 시각화: [YouTube 동영상](https://www.youtube.com/channel/UCvze3hU6OZBkB1vkhH2lH9Q/search?query=visualization)

## 2. Neo4j 연결이 내장된 포함 가능한 도구 {#embed-graph-vis}

이러한 종류의 도구는 애플리케이션 안에 종속성으로 포함할 수 있으며, 애플리케이션과 Neo4j에 맞게 쉽게 구성하고 스타일을 지정할 수 있습니다. 각 도구는 구성 프로퍼티를 사용하여 그래프 데이터베이스 인스턴스에 쉽게 연결되며, 노드, 관계, 특정 프로퍼티를 기준으로 시각화의 스타일을 지정할 수 있습니다.

시각화를 애플리케이션 안에 포함하면 개발자는 사용자 인터페이스의 일부로 시각화가 들어 있는 애플리케이션을 만들 수 있습니다. 이는 또한 개발자가 다른 구성 요소를 작성하고, 애플리케이션 경험과 애플리케이션에 관련된 다른 구성 요소를 정확한 비즈니스 요구 사항에 맞게 사용자 지정할 수 있다는 뜻입니다.

단점은 이러한 라이브러리가 매우 복잡하거나 무거운 워크로드를 지원하지 않는 경우가 많고, 기능 요청에 대한 공급업체 지원이나 SLA가 없다는 것입니다. 커뮤니티가 관리하는 도구이므로 지원과 기능 개선을 커뮤니티에 의존합니다. 또한 이는 일반적으로 클라이언트 애플리케이션이 데이터베이스에 직접 연결한다는 뜻이며, 항상 바람직한 아키텍처는 아닐 수 있습니다.

이 범주에 속하는 도구 몇 가지를 살펴보겠습니다.

### **Neovis.js** {#_neovis_js}

이 라이브러리는 JavaScript 시각화와 Neo4j를 매끄럽게 통합하여 결합하도록 설계되었습니다. Neo4j에 대한 연결은 간단하고 명확하며, Neo4j의 프로퍼티 그래프 모델을 염두에 두고 만들어졌으므로 Neovis가 예상하는 데이터 형식은 데이터베이스와 일치합니다. 레이블, 프로퍼티, 노드, 관계를 기준으로 하는 스타일 사용자 지정과 색 지정은 하나의 구성 객체에서 정의합니다. Neovis.js는 Cypher를 작성하지 않고 최소한의 JavaScript만으로 프로젝트에 통합하여 사용할 수 있습니다.

!!! tip "Tip"

    Neovis 라이브러리는 Neo4j Labs 프로젝트 중 하나입니다. Neo4j Labs에 대한 자세한 내용은 [Labs 페이지](https://neo4j.com/labs/)를 방문하세요.

시각화를 통해 기능과 데이터 분석 능력을 극대화하기 위해, 이 라이브러리를 Neo4j의 그래프 알고리즘 라이브러리와 결합하여 페이지 랭크, 중심성, 커뮤니티 등의 알고리즘 결과에 맞게 시각화의 스타일을 지정할 수도 있습니다. 아래는 neovis.js로 렌더링한 Game Of Thrones 등장인물 상호 작용의 그래프 시각화이며, 시각화의 스타일 지정에 [pagerank](https://neo4j.com/docs/graph-algorithms/current/algorithms/page-rank/) 알고리즘과 [커뮤니티 탐지](https://neo4j.com/docs/graph-algorithms/current/algorithms/community/) 알고리즘을 적용하여 Neo4j 그래프 알고리즘으로 향상한 것입니다.

이러한 알고리즘으로 그래프 시각화를 향상하면 알고리즘의 결과를 시각적으로 해석할 수 있다는 장점이 있습니다.

#### Neovis.js 자료 {#_neovis_js_resources}

- 블로그 게시물: [Neovis.js](https://medium.com/neo4j/graph-visualization-with-neo4j-using-neovis-js-a2ecaaa7c379)
- neovis.js 내려받기: [npm 패키지](https://www.npmjs.com/package/neovis.js)

### Popoto.js {#_popoto_js}

Popoto.js는 D3.js를 기반으로 만든 JavaScript 라이브러리입니다. Popoto.js를 사용하면 Neo4j에 대해 실행할 쿼리를 시각적인 방법으로 만들 수 있습니다. 결과와 시각적 표시를 사용자 지정할 수도 있습니다. 시각화와 함께 가능한 쿼리에 대한 자동 완성 검색을 포함하고, 시각화에서 생성된 Cypher 변환을 확인하고, 쿼리의 텍스트 결과를 검토하는 등의 작업을 할 수 있습니다.

애플리케이션에서 Popoto.js를 사용하려면 HTML 페이지의 컨테이너 id에 바인딩된 각 구성 요소를 독립적으로 포함하기만 하면 됩니다. 나머지 콘텐츠는 거기에서 생성됩니다.

#### Popoto.js 자료 {#_popoto_js_resources}

- 문서: [Popoto.js](https://github.com/Nhogs/popoto/wiki)
- 웹사이트: [popoto.js](http://www.popotojs.com/)

## 3. Neo4j에 직접 연결하지 않는 포함 가능한 라이브러리 {#embed-lib-vis}

이러한 라이브러리는 애플리케이션에 그래프 시각화를 포함하는 기능을 제공하지만 Neo4j에 직접 연결하지는 않습니다. 이 방식의 장점은 데이터베이스에 연결하는 API 애플리케이션에서 보낸 데이터로 시각화를 채울 수 있어, 클라이언트 애플리케이션이 데이터베이스를 직접 쿼리하지 않도록 할 수 있다는 것입니다. 그러나 단점은 Neo4j에서 내보낸 결과를 이러한 라이브러리가 예상하는 형식으로 변환해야 하는 경우가 많다는 것입니다.

다음 단락에서 이러한 도구를 더 자세히 살펴봅니다.

### Neo4j Visualization Library(NVL) {#_neo4j_visualization_library_nvl}

NVL은 Aura 콘솔의 Neo4j Bloom과 Explore에서 사용하는 것과 같은 사용자 지정 그래프 시각화를 구축하는 데 사용할 수 있는 라이브러리 모음입니다. NVL은 TypeScript로 작성되었으며 모든 JavaScript 프로젝트에서 사용할 수 있습니다. React 애플리케이션에서 사용할 수 있는 React 컴포넌트로도 제공됩니다.

#### NVL 자료 {#_nvl_resources}

- 문서: [Neo4j Visualization Library](https://neo4j.com/docs/nvl/current/)
- NVL API 문서: [NVL API](https://neo4j.com/docs/api/nvl/current/)
- NVL 코드 예제: [NVL 코드 예제](https://neo4j.com/docs/api/nvl/current/examples.html)

### D3.js {#_d3_js}

D3 웹사이트의 첫 줄에는 "D3.js는 데이터를 기반으로 문서를 조작하기 위한 JavaScript 라이브러리입니다."라고 쓰여 있습니다. 다양한 종류의 데이터를 DOM에 바인딩한 다음 여기에 다양한 종류의 함수를 실행할 수 있습니다. 이러한 함수 중 하나는 DOM의 데이터에서 SVG, 캔버스, HTML 시각화를 생성하는 것입니다.

Neo4j의 영화 예제 애플리케이션은 d3.js를 사용하며, Neo4j와 d3를 사용하는 다양한 다른 프로젝트도 찾을 수 있습니다. D3(또는 Neo4j에 직접 연결하지 않는 모든 포함 가능한 라이브러리)의 복잡한 부분은 내보내기를 위해 그래프 데이터를 예상되는 맵 형식으로 변환하는 것입니다. D3는 그래프 데이터의 서로 다른 두 컬렉션, 즉 노드를 위한 nodes[]와 링크(관계)를 위한 links[]를 예상합니다. 이러한 각 맵에는 각 노드와 관계의 프로퍼티 배열이 포함되며, d3는 이를 원과 선으로 변환합니다. d3.js 버전 4와 5는 시각화가 사용자의 보기 창에 맞게 조정되는 힘 기반(force-directed) 그래프도 지원합니다.

#### D3.js 자료 {#_d3_js_resources}

- 웹사이트: [D3.js](https://d3js.org/)
- D3와 그래프 예제: [D3 예제](http://thinkingonthinking.com/Getting-Started-With-D3/)
- d3를 사용한 Neo4j Github 예제: [Neo4j 예제](https://github.com/neo4j-examples?utf8=%E2%9C%93&q=movie&type=&language=)

### **Vis.js** {#_vis_js}

이 라이브러리는 크고 동적인 데이터 집합을 처리하도록 설계된 다양한 시각화를 제공합니다. timeline, dataset, graph2d, graph3d, network를 비롯한 다양한 형식으로 데이터의 스타일을 지정할 수 있습니다. Neo4j와 함께 가장 흔히 볼 수 있는 형식은 network 시각화입니다.

network 형식만으로도 노드, 레이블, 애니메이션, 색 지정, 그룹화 등의 스타일을 지정하는 수많은 사용자 지정을 사용할 수 있습니다. 추가 정보와 사용할 수 있는 모든 것을 확인하려면 아래 자료에 링크된 문서와 예제를 살펴보세요.

#### Vis.js 자료 {#_vis_js_resources}

- Vis.js 웹사이트: [Vis.js](http://visjs.org/)
- network 형식 예제: [형식 예제](http://visjs.org/network_examples.html)
- 소스 코드 프로젝트: [Vis.js Github](https://github.com/almende/vis)

### Sigma.js {#_sigma_js}

일부 라이브러리는 모든 기능을 하나의 번들에 포함하도록 만들어졌지만, Sigma.js는 사용자가 확장 라이브러리나 플러그인을 추가하여 기능을 더할 수 있는 확장성 높은 환경을 내세웁니다. 이 라이브러리는 [JSON](https://github.com/jacomyal/sigma.js/tree/master/plugins/sigma.parsers.json) 형식이나 [GEXF](https://github.com/jacomyal/sigma.js/tree/master/plugins/sigma.parsers.gexf) 형식으로 내보낸 데이터를 받습니다.

사용자는 바로 사용할 수 있는 아주 기본적인 시각화에서 시작한 다음, 스타일 선호에 맞게 사용자 지정 함수와 렌더링을 추가할 수 있습니다. 요구 사항이 거기서 가능한 수준을 넘어서면 특정 기능을 위한 자체 사용자 지정 플러그인을 작성하여 사용할 수 있습니다. 다만 기존 확장이 있는지 리포지토리를 꼭 확인해 보세요!

#### Sigma.js 자료 {#_sigma_js_resources}

- 웹사이트: [Sigma.js](http://sigmajs.org/)
- 소스 코드: [Sigma.js Github](https://github.com/jacomyal/sigma.js/)
- 블로그 게시물: [Sigma.js+Neo4j](https://medium.com/neo4j/how-to-use-sigmajs-to-display-your-graph-3eedd75275bb)

### Vivagraph.js {#_vivagraph_js}

Vivagraph.js는 노드와 에지를 배치하는 다양한 유형의 레이아웃 알고리즘을 처리하도록 만들어졌습니다. 아주 작은 데이터 집합부터 아주 큰 데이터 집합까지 관리하며, WebGL, SVG, CSS 기반 형식으로 렌더링합니다. CSS 수정과 확장 라이브러리를 통해 사용자 지정과 스타일 지정을 할 수 있습니다. 또한 그래프의 변경 사항을 추적하여 시각화를 그에 맞게 업데이트할 수 있습니다.

#### Vivagraph.js 자료 {#_vivagraph_js_resources}

- 소스 코드: [Vivagraph.js Github](https://github.com/anvaka/VivaGraphJS)
- 블로그 게시물: [Viavgraph.js+Neo4j](https://maxdemarzi.com/2013/05/29/visualizing-the-news-with-vivagraph-js/)

### Cytoscape.js {#_cytoscape_js}

이 라이브러리도 네트워크 노드 그래프를 시각화하고 렌더링하기 위한 것이며, 추가 기능을 위한 사용자 지정과 확장성을 제공합니다. Cytoscape.js는 사용자 상호 작용에 반응하고 터치스크린 인터페이스에서 작동하므로, 사용자는 자신에게 맞는 방법으로 확대/축소하고, 탭하고, 탐색할 수 있습니다. 다양한 스타일 구성 요소로 스타일 지정과 웹페이지 보기를 사용자 지정할 수 있습니다.

#### Cytoscape.js 자료 {#_cytoscape_js_resources}

- 웹사이트: [Cytoscape.js](http://js.cytoscape.org/)
- 소스 코드: [Cytoscape.js Github](https://github.com/cytoscape/cytoscape.js)
