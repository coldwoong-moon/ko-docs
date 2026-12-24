<!-- 원문: https://neo4j.com/docs/getting-started/whats-neo4j/ | Neo4j Cypher 25, 드라이버 6.0 | 라이선스: 문서별: Apache-2.0, CC BY-NC-SA 4.0, CC BY-SA 4.0 | 번역 상태: 완료 -->

# Neo4j란 무엇인가?

![Neo4j 아키텍처 다이어그램](../../../neo4j/getting-started/_images/neo4j-architecture-diagram.svg)

Neo4j는 *네이티브 그래프 데이터베이스*입니다. 즉, 저장소 수준까지 진정한 [그래프](#graph) 모델을 구현합니다. 다른 기술 위에 "그래프 추상화"를 얹는 대신, 화이트보드에 아이디어를 그리는 것과 같은 방식으로 데이터를 Neo4j에 저장합니다.

Neo4j는 2007년부터 도구, 애플리케이션, 라이브러리의 풍부한 생태계로 발전해 왔습니다. 이 생태계를 활용하면 여기에서 설명하는 여러 가지 방법으로 그래프 기술을 작업 환경에 통합할 수 있습니다.

핵심 그래프 외에도 Neo4j는 ACID 트랜잭션, [클러스터](#cluster) 지원, 런타임 장애 조치를 제공합니다.

!!! note "Note"

    Neo4j는 Java와 Scala로 작성되었습니다. 소스 코드는 [GitHub](https://github.com/neo4j/neo4j)에서 확인할 수 있습니다.

## Neo4j와 상호 작용하는 방법 {#_how_to_interact_with_neo4j}

Neo4j는 SQL과 비슷하지만 그래프에 최적화된 선언형 쿼리 언어인 [Cypher](cypher/index.md)를 사용합니다. 같은 언어를 SAP HANA Graph와 같은 다른 데이터베이스에서도 [openCypher 프로젝트](http://www.opencypher.org/)를 통해 사용합니다.

또 다른 선택지는 [라이브러리](https://neo4j.com/docs/create-applications)를 사용하는 것입니다. Neo4j는 현재 Java, JavaScript, .NET, Python, Go, GraphQL, Spring 등을 지원합니다.

## Neo4j 인스턴스 만들기 {#_create_a_neo4j_instance}

Neo4j를 살펴보는 첫 단계는 데이터베이스를 배포하는 것입니다. 다음 선택지 중에서 프로젝트에 맞는 [배포 방법을 선택](https://neo4j.com/docs/deployment-options)하세요.

### 완전관리형 클라우드 서비스 {#_fully_managed_cloud_service}

[Neo4j AuraDB](https://neo4j.com/cloud/platform/aura-graph-database/)는 브라우저에서 바로 Neo4j를 살펴볼 수 있는 완전관리형 클라우드 서비스입니다.

데이터 과학자라면 [Neo4j AuraDS](https://neo4j.com/docs/aura/aurads/)를 확인하여 미리 튜닝된 65개 이상의 [그래프 알고리즘](https://neo4j.com/docs/graph-data-science/current/algorithms/)을 사용해 볼 수도 있습니다.

Neo4j Aura에는 무료 에디션과 구독 기반 에디션이 모두 있습니다. [전체 비교를 확인하세요](https://neo4j.com/pricing/).

### 자체 관리형 클라우드 서비스 {#_self_managed_cloud_services}

원하는 [클라우드 플랫폼](https://neo4j.com/docs/operations-manual/current/cloud-deployments)에 그래프 데이터베이스를 배포할 수도 있습니다. Neo4j는 Amazon Web Services(AWS), Google Cloud(GCP), Microsoft Azure에서 작동합니다.

자체 관리형 클라우드 서비스의 경우 로컬에 [Neo4j를 설치](https://neo4j.com/docs/operations-manual/current/installation/)해야 하며, 프로젝트가 프로덕션 환경이 아니라면 [Neo4j Desktop](https://neo4j.com/docs/desktop-manual)을 사용할 수 있습니다.

Neo4j는 [Linux](https://neo4j.com/docs/operations-manual/current/installation/linux/), [macOS](https://neo4j.com/docs/operations-manual/current/installation/osx/), [Windows](https://neo4j.com/docs/operations-manual/current/installation/windows/)에 설치할 수 있습니다.

### 자체 관리형 로컬 배포 {#_self_managed_local_deployment}

로컬 배포로 작업하는 것을 선호한다면, 프로덕션 환경이 아닌 경우에는 [Neo4j Desktop](https://neo4j.com/docs/desktop-manual)을 설치하고, 그 외에는 로컬에 [Neo4j를 설치](https://neo4j.com/docs/operations-manual/current/installation/)하세요.

#### Docker에서 Neo4j 실행하기 {#_neo4j_on_docker}

Neo4j는 Docker 컨테이너에서 실행할 수 있습니다. 여러 버전의 Neo4j Community Edition과 Enterprise Edition을 바로 실행할 수 있는 표준 패키지로 제공하는 공식 Neo4j 이미지를 [DockerHub](https://www.docker.com/get-started)에서 내려받을 수 있습니다. macOS, Windows, Linux에서 사용할 수 있습니다.

#### Kubernetes에서 Neo4j 실행하기 {#_neo4j_on_kubernetes}

Neo4j Helm 차트를 사용하면 [Kubernetes에 Neo4j](https://neo4j.com/docs/operations-manual/current/kubernetes)를 독립 실행형과 클러스터형으로 모두 배포할 수 있고, 가장 일반적인 시나리오에 적합한 구성 옵션을 사용할 수 있습니다.

!!! note "Note"

    Neo4j에는 무료 라이선스 옵션과 구독 기반 라이선스 옵션이 있습니다. [사용할 수 있는 에디션](https://neo4j.com/licensing/)에 대해 자세히 알아보세요.

## 데이터 다루기 {#_work_with_data}

데이터베이스를 만든 뒤에는 자신의 데이터로 작업할지, Neo4j의 예제 데이터세트를 사용할지에 따라 학습 경로가 달라질 수 있습니다.

- **자신의 데이터**: Neo4j로 데이터를 [가져오고](https://neo4j.com/docs/import) 더 나은 사용 경험을 위해 [모델링](data-modeling/index.md)하는 여러 가지 방법이 있습니다.
- **예제 데이터세트**: [Aura](https://neo4j.com/docs/aura)와 [Neo4j Browser](https://neo4j.com/docs/browser-manual/) 모두 예제 데이터세트를 만들고 쿼리를 시작할 수 있는 내장 가이드를 제공합니다. 가이드를 열려면 Aura의 오른쪽 위에 있는 학사모 아이콘을 사용하거나 Neo4j Browser에서 `:guide`를 입력하세요.<br> 예제 데이터세트를 [내려받은](appendix/example-data.md) 다음 인스턴스로 가져올 수도 있습니다.

### Neo4j 도구 {#_neo4j_tools}

Neo4j에는 데이터베이스 관리, 데이터 시각화 등 다양한 용도로 사용할 수 있는 도구 카탈로그가 있습니다. 모든 제품은 [도구](https://neo4j.com/docs/tools) 허브에서 확인할 수 있습니다.

### 지원되는 라이브러리 {#_supported_libraries}

Neo4j는 가장 널리 쓰이는 여러 [쿼리 언어](https://neo4j.com/docs/create-applications)를 지원하며, 맞춤형 경험을 위한 자체 라이브러리도 제공합니다.

- [Neo4j Graph Data Science(GDS)](https://neo4j.com/docs/gds/) 라이브러리는 일반적인 그래프 알고리즘과, 예측용 지도 학습 모델을 훈련하기 위한 머신러닝 파이프라인의 구현을 제공합니다. 예를 들어 누락된 관계를 예측하는 것과 같은 그래프 문제를 해결하는 데 사용할 수 있습니다.
- [Object Graph Mapping(OGM)](https://neo4j.com/docs/ogm-manual) 라이브러리는 그래프의 노드와 관계를 도메인 모델의 객체와 참조에 매핑합니다. 이 리소스를 사용하면 변경 사항을 추적하기 시작하고, 필요한 업데이트와 전이적 영속성(객체의 이웃을 읽고 업데이트하는 것)을 최소화할 수 있습니다.

### API {#_apis}

Neo4j는 현재 세 가지 자체 [API](https://neo4j.com/docs/create-applications/#_apis)를 제공합니다.

- [Neo4j HTTP API](https://neo4j.com/docs/http-api)를 사용하면 HTTP 요청을 통해 Neo4j 인스턴스에 일련의 Cypher 문을 실행할 수 있습니다.
- [Change Data Capture(CDC) API](https://neo4j.com/docs/cdc)를 사용하면 데이터베이스의 변경 사항을 실시간으로 캡처하고 추적하며 데이터 소스를 최신 상태로 유지할 수 있습니다.
- [Neo4j Query API](https://neo4j.com/docs/query-apip)를 사용하면 Neo4j가 현재 지원하지 않는 언어로 클라이언트 애플리케이션을 개발할 수 있습니다.

!!! note "Note"

    [Neo4j Labs](https://neo4j.com/labs/)에서는 API, 라이브러리, 시각화 도구를 포함한 실험적 프로젝트를 찾아볼 수 있습니다.

## 계속 학습하기 {#_keep_learning}

[그래프 데이터베이스가 무엇인지](graph-database.md)와 이 기술의 바탕이 되는 [개념](appendix/graphdb-concepts/index.md)을 더 알아보려면 문서를 계속 읽거나 [엄선된 다른 자료](appendix/getting-started-resources.md)를 살펴보세요.

[Neo4j Community Site](https://community.neo4j.com/c/neo4j-graph-platform/cypher/12?ref=guides)에서 Neo4j 커뮤니티의 다른 구성원에게 문의할 수도 있습니다.

## 용어집 {#_glossary}

<a id="label"></a>레이블(label)
:   노드를 이름이 있고 인덱싱된 부분집합의 구성원으로 표시합니다. 노드에는 레이블을 0개 이상 할당할 수 있습니다.

<a id="labels"></a>레이블(labels)
:   레이블은 노드를 이름이 있고 인덱싱된 부분집합의 구성원으로 표시합니다. 노드에는 레이블을 0개 이상 할당할 수 있습니다.

<a id="node"></a>노드(node)
:   노드는 그래프 데이터 모델에서 엔터티 또는 개별 객체를 나타냅니다. 노드는 관계로 연결될 수 있고, 프로퍼티에 데이터를 담으며, 레이블로 분류됩니다.

<a id="nodes"></a>노드(nodes)
:   노드는 그래프 데이터 모델에서 엔터티 또는 개별 객체를 나타냅니다. 노드는 관계로 연결될 수 있고, 프로퍼티에 데이터를 담으며, 레이블로 분류됩니다.

<a id="relationship"></a>관계(relationship)
:   관계는 그래프 데이터 모델에서 노드 간의 연결을 나타냅니다. 관계는 소스 노드를 대상 노드에 연결하고, 프로퍼티에 데이터를 담으며, 타입으로 분류됩니다.

<a id="relationships"></a>관계(relationships)
:   관계는 그래프 데이터 모델에서 노드 간의 연결을 나타냅니다. 관계는 소스 노드를 대상 노드에 연결하고, 프로퍼티에 데이터를 담으며, 타입으로 분류됩니다.

<a id="property"></a>프로퍼티(property)
:   프로퍼티는 노드와 관계에 데이터를 저장하는 데 사용되는 키-값 쌍입니다.

<a id="properties"></a>프로퍼티(properties)
:   프로퍼티는 노드와 관계에 데이터를 저장하는 데 사용되는 키-값 쌍입니다.

<a id="cluster"></a>클러스터(cluster)
:   내결함성이나 읽기 확장성을 높이기 위해 함께 작동하는 여러 서버에 걸쳐 있는 Neo4j DBMS입니다. 클러스터의 데이터베이스는 클러스터의 서버 간에 복제되도록 구성할 수 있으며, 이를 통해 읽기 확장성이나 고가용성을 달성합니다.

<a id="clusters"></a>클러스터(clusters)
:   내결함성이나 읽기 확장성을 높이기 위해 함께 작동하는 여러 서버에 걸쳐 있는 Neo4j DBMS입니다. 클러스터의 데이터베이스는 클러스터의 서버 간에 복제되도록 구성할 수 있으며, 이를 통해 읽기 확장성이나 고가용성을 달성합니다.

<a id="graph"></a>그래프(graph)
:   일부 쌍이 관계로 연결된 노드 집합을 논리적으로 표현한 것입니다.

<a id="graphs"></a>그래프(graphs)
:   일부 쌍이 관계로 연결된 노드 집합을 논리적으로 표현한 것입니다.

<a id="schema"></a>스키마(schema)
:   노드와 관계에 대해 규정된 프로퍼티 존재 여부와 데이터 타입입니다.

<a id="schemas"></a>스키마(schemas)
:   노드와 관계에 대해 규정된 프로퍼티 존재 여부와 데이터 타입입니다.

<a id="database-schema"></a>데이터베이스 스키마(database schema)
:   노드와 관계에 대해 규정된 프로퍼티 존재 여부와 데이터 타입입니다.

<a id="indexes"></a>인덱스(indexes)
:   데이터베이스의 읽기 성능을 높이는 데이터 구조입니다. [지원되는 인덱스 범주에 대해 자세히 알아보세요](https://neo4j.com/docs/cypher-manual/current/indexes/).

<a id="indexed"></a>인덱싱됨(indexed)
:   데이터베이스의 읽기 성능을 높이는 데이터 구조입니다. [지원되는 인덱스 범주에 대해 자세히 알아보세요](https://neo4j.com/docs/cypher-manual/current/indexes/).

<a id="constraints"></a>제약(constraints)
:   제약은 데이터의 일관성과 신뢰성을 보장하는 데이터 모델링 규칙의 집합입니다. [Cypher에서 사용할 수 있는 제약을 확인하세요](https://neo4j.com/docs/cypher-manual/current/constraints/).

<a id="data-model"></a>데이터 모델(data model)
:   데이터 모델은 데이터베이스에서 정보를 구성하는 방식을 정의합니다. 좋은 데이터 모델은 데이터를 쿼리하고 이해하기 쉽게 해 줍니다. Neo4j에서 데이터 모델은 그래프 구조를 가집니다.

<a id="data-models"></a>데이터 모델(data models)
:   데이터 모델은 데이터베이스에서 정보를 구성하는 방식을 정의합니다. 좋은 데이터 모델은 데이터를 쿼리하고 이해하기 쉽게 해 줍니다. Neo4j에서 데이터 모델은 그래프 구조를 가집니다.
