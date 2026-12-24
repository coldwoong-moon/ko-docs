<!-- 원문: https://neo4j.com/docs/getting-started/data-modeling/data-modeling-tools/ | Neo4j Cypher 25, 드라이버 6.0 | 라이선스: 문서별: Apache-2.0, CC BY-NC-SA 4.0, CC BY-SA 4.0 | 번역 상태: 완료 -->

# 데이터 모델링 도구 {#data-modeling-tools}

데이터 모델링을 시작하는 데 사용할 수 있는 다양한 노코드 도구가 있습니다. 사용 가능한 도구 몇 가지를 여기에 나열합니다.

## Neo4j Data Importer {#_neo4j_data_importer}

![600](../../../../neo4j/getting-started/_images/data-importer-1.png.webp)

Neo4j Data Importer는 데이터 모델링을 [가져오기 과정](../data-import/index.md)에 통합하여, 그래프 모델을 스케치하고 데이터를 모델에 매핑할 수 있게 합니다. 다음 방법으로 접근할 수 있습니다.

- [Neo4j Aura](https://neo4j.com/product/auradb/?ref=docs-nav-get-started)의 **Import**를 통해
- [보안 연결만 지원하는](https://data-importer.neo4j.io/) 독립 실행형 버전 또는 [보안 연결과 비보안 연결을 모두 지원하는](https://data-importer.graphapp.io/) 독립 실행형 버전으로

자세한 내용은 [Neo4j Data Importer 문서](https://neo4j.com/docs/data-importer/)를 참고하세요.

## Arrows.app {#_arrows_app}

![600](../../../../neo4j/getting-started/_images/northwind-graph-model.png.webp)

[Arrows.app](https://arrows.app)은 화이트보드에 그리듯 아이디어를 그래프 모델로 만들 수 있는 노코드 시각화 플랫폼입니다. 데이터의 도메인 모델을 설계하는 데 이상적입니다.

이 플랫폼을 사용하면 다음을 할 수 있습니다.

- 처음부터 직접 화이트보드 초안을 작성하거나 JSON 파일과 일반 텍스트에서 데이터를 가져옵니다.
- 코드를 작성하지 않고 레이블과 프로퍼티가 있는 노드와 관계를 만들고, 수정하고, 삭제합니다.
- 시각화를 Cypher 문으로 내보내 Neo4j 데이터베이스에 로드합니다.

## Cypher Workbench {#_cypher_workbench}

*labs-label*

![600](../../../../neo4j/getting-started/_images/cypher-workbench.png.webp)

[Cypher Workbench](https://help.neo4j.solutions/neo4j-solutions/cypher-workbench/)는 Neo4j 개발자가 Neo4j 기반 솔루션을 만들고 유지 관리하도록 돕는 클라우드 기반 도구입니다. [Arrows.app](https://arrows.app)에서 사용할 수 있는 것과 같은 노코드 시각적 솔루션을 결합하면서 [Neo4j Data Importer](https://neo4j.com/docs/data-importer)와 비슷한 가져오기 옵션도 제공합니다.

이 플랫폼을 사용하면 다음을 할 수 있습니다.

- 처음부터 데이터 모델을 만들거나 JSON 파일에서 데이터를 가져옵니다.
- 기존 Neo4j 데이터베이스에서 데이터 모델을 리버스 엔지니어링합니다.
- Cypher 문을 사용하여 노드 레이블, 관계 타입, 프로퍼티를 비롯한 현재 데이터 모델을 보강합니다.
- 모델을 검증합니다(명명 규칙, 제약, 데이터, 흔한 실수 등).
- 비즈니스 시나리오 도구를 사용하여 사용 사례의 질문과 시나리오를 수집합니다.
- Excel, Google Sheets, 일반 텍스트에서 데이터를 가져옵니다.

설치 방법에 대한 지침은 [Cypher Workbench 문서](https://help.neo4j.solutions/neo4j-solutions/cypher-workbench/installation/)를 참고하세요.

## 기타 도구 {#_other_tools}

데이터 모델링에 사용할 수 있는, Neo4j에서 만들지 않은 다른 도구도 있습니다.

- [Mermaid](https://mermaid.live/): Markdown 기반의 일반 데이터 모델링 도구입니다(그래프 데이터베이스 전용은 아님). 모델링 전략을 문서화하는 데 이상적입니다.
- [PlantUML](https://plantuml.com/): 일반 텍스트로 다이어그램을 만드는 애플리케이션입니다. 모델 설계보다는 버전 관리에 더 적합합니다.
- [Hackolade](https://hackolade.com/): 데이터 모델과 스키마를 설계하고, 문서화하고, 공유하는 도구입니다. 노드 레이블과 관계 타입을 사용하는 Neo4j 고유의 데이터 모델링을 지원하도록 만들어졌습니다.

## 도구 비교 {#_tools_comparison}

| 도구 | 무료 | 가져오기 | 내보내기 |
| --- | --- | --- | --- |
| Data Importer | ✓ | .csv, .tsv | - |
| Arrows | ✓ | JSON | 이미지, Cypher, JSON, URL, GraphQL |
| Cypher Workbench | ✗ | Cypher Workbench JSON, Apoc.meta.schema, Arrows JSON | JSON |
| PlantUML | ✓ | PUML, JSON | PNG, SVG, LaTeX 형식 및 ASCII 아트 다이어그램 |
| Mermaid | ✗ | MarkDown | MarkDown |
| Hackolade | ✗ | Hackolade JSON, YAML, DDL, XSD, Excel 템플릿, 클라우드 스토리지, Collibra Data Dictionary | Cypher, HTML |
