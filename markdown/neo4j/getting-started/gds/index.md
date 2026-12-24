<!-- 원문: https://neo4j.com/docs/getting-started/gds/ | Neo4j Cypher 25, 드라이버 6.0 | 라이선스: 문서별: Apache-2.0, CC BY-NC-SA 4.0, CC BY-SA 4.0 | 번역 상태: 완료 -->

# Neo4j로 데이터 과학 수행하기 {#gds-neo4j}

## 소개 {#gds-intro}

네이티브 그래프 데이터베이스를 핵심으로 하는 Neo4j는 분석가와 데이터 과학자를 위한 그래프 알고리즘 라이브러리인 [**Neo4j Graph Data Science**](https://neo4j.com/product/graph-data-science/)를 제공합니다.

이 라이브러리에는 커뮤니티 탐지, 중심성, 노드 유사도, 경로 찾기, 링크 예측을 위한 알고리즘이 포함되어 있습니다. Graph Data Science(GDS)는 그래프에 대한 데이터 과학 워크플로와 머신러닝 작업을 지원하도록 설계되었습니다.

그래프 알고리즘은 [Cypher](../cypher/index.md) 프로시저를 통해 제공됩니다. Cypher는 Neo4j가 만든 선언적 그래프 쿼리 언어입니다. Cypher에 대한 자세한 내용은 [Cypher 매뉴얼](https://neo4j.com/docs/cypher-manual/current/introduction/)을 참고하세요.

Neo4j GDS의 일반적인 워크플로는 다음과 같습니다.

- Neo4j 데이터베이스에서 그래프 데이터를 읽습니다.
- 그래프 프로젝션을 만듭니다. 즉, 데이터를 인메모리 그래프에 로드합니다.
- 프로젝션에서 그래프 알고리즘을 실행합니다.
- 결과를 프로젝션된 그래프나 Neo4j 데이터베이스, 또는 둘 다에 다시 씁니다.

GDS 라이브러리의 기능에 대해 더 알아보려면 [공식 문서](https://neo4j.com/docs/graph-data-science/current/)를 참고하세요.

## 환경 설정하기 {#gds-get-started}

Neo4j에서 GDS를 시작하는 방법은 여러 가지입니다. 자체 호스팅 에디션이나 완전 관리형 클라우드 에디션을 선택할 수 있습니다.

- [Neo4j AuraDS](https://neo4j.com/cloud/platform/aura-graph-data-science/)는 ML 영역과 그래프 데이터베이스를 하나의 워크스페이스로 통합하는 완전 관리형 **클라우드** 서비스 형태의 데이터 과학 솔루션입니다. [AuraDS 문서](https://neo4j.com/docs/aura/aurads/)에서 기능에 대해 더 자세히 설명하고 **사용 예제**를 제공합니다.

- 온프레미스 솔루션을 선호한다면 다음을 수행할 수 있습니다.

    - Neo4j를 다루는 클라이언트 측 애플리케이션인 [Neo4j Desktop](https://neo4j.com/docs/desktop-manual/current/operations/install-plugin/)에 GDS를 플러그인으로 설치합니다.

    - [Neo4j Download Center](https://neo4j.com/download-center/#ngds)에서 `neo4j-graph-data-science-[version].zip`을 내려받고 [Neo4j GDS 라이브러리 매뉴얼 → Neo4j Server](https://neo4j.com/docs/graph-data-science/current/installation/neo4j-server/)에 설명된 지침을 따릅니다.

    - [Docker 컨테이너에서 Neo4j](https://neo4j.com/docs/graph-data-science/current/installation/installation-docker/)를 실행하는 경우 GDS 라이브러리를 Neo4j Docker 플러그인으로 구성합니다.

        GDS 에디션은 Community와 Enterprise 두 가지입니다. 기능을 비교하려면 [Neo4j 가격](https://neo4j.com/pricing/#graph-data-science) 페이지를 방문하세요.

        !!! important "Important"

            GDS 라이브러리는 Neo4j와 호환되어야 한다는 점에 유의하세요. GDS 라이브러리를 설치하기 전에 [Neo4j GDS 매뉴얼 → 지원되는 Neo4j 버전](https://neo4j.com/docs/graph-data-science/current/installation/supported-neo4j-versions/)의 호환성 표를 확인하세요.

            클러스터에서 Neo4j를 실행하는 경우 [몇 가지 추가 고려 사항](https://neo4j.com/docs/graph-data-science/current/production-deployment/neo4j-cluster/)과 함께 Neo4j Server에 대한 지침을 그대로 따를 수 있습니다.

- 그래프 기술과 Neo4j를 처음 접한다면 [GraphAcademy 과정](https://graphacademy.neo4j.com/categories/?ref=docs)이 훌륭한 출발점이 될 수 있습니다. 무료이고, 대화형이며, 실습 위주입니다. 데이터 과학자를 위해 특별히 설계된 학습 경로를 선택할 수 있습니다.

    또한 [Neo4j Sandbox](https://neo4j.com/sandbox/?ref=developer-graph-algo)를 사용하여 그래프 개념과 Cypher를 배울 수 있습니다.

### Neo4j GDS를 데이터 생태계와 통합하기 {#gds-connectors}

데이터 이동에 따르는 마찰을 최소화하면 어떤 제품이든 훨씬 쉽게 도입할 수 있습니다. 이를 염두에 두고 Neo4j는 데이터를 쉽게 통합할 수 있는 여러 [커넥터, 드라이버, 라이브러리](https://neo4j.com/docs/drivers-apis/)를 제공합니다.

- [GDS Python 클라이언트](#gds-python-client): Python에서 바로 모든 Neo4j GDS 프로시저를 호출합니다.
- [Data Warehouse Connector](https://neo4j.com/docs/spark/current/dwh/): Snowflake, Google BigQuery, Amazon Redshift, Microsoft Azure Synapse Analytics와 데이터를 주고받습니다.
- BI Connector: Microsoft Power BI, Tableau, Looker, TIBCO Spotfire, Microstrategy와 같은 BI 도구에 직접 접근합니다.

### GDS Python 클라이언트 {#gds-python-client}

Python을 주로 사용한다면 `graphdatascience`라는 [GDS Python 클라이언트](https://neo4j.com/docs/graph-data-science-client/current/getting-started) 패키지를 사용할 수 있습니다. 이 패키지를 사용하면 순수 Python 코드를 작성하여 그래프를 프로젝션하고, 알고리즘을 실행하고, ML 파이프라인을 사용하고, GDS로 ML 모델을 학습시킬 수 있습니다. 서버 측 GDS 라이브러리와 이름이 혼동되지 않도록 Neo4j GDS 클라이언트를 *GDS Python 클라이언트*라고 부릅니다.

1. GDS Python 클라이언트를 가져오고 설정하려면 [GDS 클라이언트 매뉴얼 → 시작하기](https://neo4j.com/docs/graph-data-science-client/current/getting-started/#_import_and_setup/)의 지침을 따르세요.

2. GDS Python 클라이언트를 설치하려면 다음을 실행하세요.

    ```bash
    pip install graphdatascience
    ```

3. GDS Python 클라이언트, Neo4j Python 드라이버, GDS 라이브러리의 서버 측 설치 간의 호환성 요구 사항을 염두에 두세요. 요구 사항은 [GDS 클라이언트 매뉴얼](https://neo4j.com/docs/graph-data-science-client/current/installation/#python-client-system-requirements)에서 확인하세요.

4. AuraDS에서 GDS Python 클라이언트를 사용하는 경우 다음을 실행하세요.

    ```python
    # Replace with the actual URI, username, and password
    AURA_CONNECTION_URI = "neo4j+s://xxxxxxxx.databases.neo4j.io"
    AURA_USERNAME = "neo4j"
    AURA_PASSWORD = "..."

    # Client instantiation
    gds = GraphDataScience(
        AURA_CONNECTION_URI,
        auth=(AURA_USERNAME, AURA_PASSWORD),
        aura_ds=True
    )
    ```

GDS Python 클라이언트의 소스 코드는 [GitHub](https://github.com/neo4j/graph-data-science-client)에서 볼 수 있습니다.

## Neo4j Bloom을 사용한 데이터 시각화 {#gds-and-bloom}

데이터 시각화는 데이터 과학 워크플로의 필수적인 부분입니다. 데이터 전문가는 이를 통해 엄청난 양의 정보를 분석할 뿐만 아니라 효율적으로 표현할 수 있습니다. 데이터 시각화 도구와 기술은 데이터 기반 의사 결정에 영향을 줄 수 있습니다.

Neo4j는 큰 그래프를 탐색하고 동적으로 시각화하도록 설계된 로우코드 시각화 도구 [Neo4j Bloom](https://neo4j.com/docs/bloom-user-guide/current/)을 제공합니다.

GDS 라이브러리와 함께 Bloom을 사용하는 방법에 대한 지침은 [Neo4j Bloom 매뉴얼 → Graph Data Science 통합](https://neo4j.com/docs/bloom-user-guide/current/bloom-tutorial/gds-integration/)을 참고하세요.

## Graph Data Science 사용 사례 {#gds-use-cases}

그래프 데이터 과학은 모든 산업에서 추천을 제공하고, 이상 징후를 식별하여 사기범을 찾고, 고객에 대한 이해를 높이고, 공급망을 최적화하는 데 적용할 수 있습니다.

문서에서는 GDS의 그래프 알고리즘을 실제 사용 사례에 적용하는 방법에 대한 지침을 제공합니다.

- [GDS 클라이언트 매뉴얼 → 튜토리얼](https://neo4j.com/docs/graph-data-science-client/current/tutorials/)에서는 바로 실행할 수 있는 Jupyter 노트북이 GDS Python 클라이언트의 기능을 보여 줍니다.
- [AuraDS 문서](https://neo4j.com/docs/aura/aurads/)의 사용 예제는 GDS 워크플로 구성 요소를 보여 주고, 메모리 사용량을 추정하는 방법, 실행 중인 알고리즘의 진행 상황을 모니터링하는 방법, ML 모델을 공유하는 방법과 같은 자주 묻는 질문에 답합니다.

매뉴얼 외에 [Neo4j YouTube 채널](https://www.youtube.com/@neo4j)에서도 정보를 찾을 수 있습니다.

[Ask a Data Scientist about Graph](https://www.youtube.com/@neo4j/playlists) 시리즈는 많은 질문에 답하고 중요한 인사이트를 제공합니다.

## 자료 {#gds-resources}

- [공식 문서: Neo4j Graph Data Science 라이브러리 매뉴얼](https://neo4j.com/docs/graph-data-science/current/)
- [Neo4j Graph Data Science 클라이언트 매뉴얼](https://neo4j.com/docs/graph-data-science-client/current/)
- [Neo4j AuraDS 문서](https://neo4j.com/docs/aura/aurads/)
- [GraphAcademy: 무료 온라인 과정](https://graphacademy.neo4j.com/categories/data-scientist/?ref=docs)
- [사용 사례 및 특정 알고리즘을 선택하는 방법에 대한 권장 사항](https://neo4j.com/graphgists/)
- [YouTube 동영상 시리즈: Ask a Data Scientist about Graph](https://www.youtube.com/playlist?list=PL9Hl4pk2FsvXWjBGXVSECdZn_mC8uZuKW)
