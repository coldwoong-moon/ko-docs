<!-- 원문: https://neo4j.com/docs/getting-started/data-import/ | Neo4j Cypher 25, 드라이버 6.0 | 라이선스: 문서별: Apache-2.0, CC BY-NC-SA 4.0, CC BY-SA 4.0 | 번역 상태: 완료 -->

# Neo4j로 데이터 가져오기 {#data-import}

Neo4j는 .csv, .tsv, .json 등 다양한 형식으로 저장된 데이터를 [가져오는](https://www.neo4j.com/docs/import) 여러 도구를 제공합니다. 다루는 데이터의 종류에 따라 다이어그램에 표시된 것처럼 여러 선택지 중에서 고를 수 있습니다.

![Neo4j로 데이터를 가져오는 선택지가 있는 의사 결정 차트](../../../../neo4j/getting-started/_images/import-data-chart.svg)

!!! tip "Tip"

    더 실습 위주의 안내는 데이터 가져오기에 대한 [GraphAcademy 과정](https://graphacademy.neo4j.com/categories/?search=import)을 참고하세요.

## 방법 비교 {#_methods_comparison}

다음 표는 Neo4j로 데이터를 가져오는 데 지원되는 모든 방법을 보여 줍니다.

| 방법 | 설명 | Aura에서 사용 가능 | 자체 관리형에서 사용 가능 | 지원되는 파일 형식 및 데이터 소스 |
| --- | --- | --- | --- | --- |
| [Import](https://neo4j.com/docs/aura/import/introduction/) | Aura 인스턴스로 데이터를 가져오는 서비스. | ✓ | ✗ | CSV, PostgreSQL, MySQL, SQL Server, Oracle, Snowflake |
| [Data Importer](https://neo4j.com/docs/data-importer/current) | 플랫 파일을 Neo4j로 가져오는 UI 기반 도구. | ✓ | ✓ | CSV, TSV |
| [Neo4j Desktop](https://neo4j.com/docs/desktop/current/visual-tour/#import) | 로컬 파일용 가져오기 서비스. | ✗ | ✓ | CSV |
| [`LOAD CSV`](https://neo4j.com/docs/cypher-manual/current/clauses/load-csv/) | 클라우드 URI를 포함한 로컬 및 원격 파일에서 중소 규모 데이터셋(최대 1,000만 레코드)을 가져오는 Cypher 명령. | ✓ | ✓ | CSV |
| [APOC 가져오기](https://neo4j.com/docs/apoc/current/import/) | Cypher의 활용을 확장하는 사용자 정의 프로시저와 함수의 라이브러리. | ✓ | ✓ | CSV, JSON, XML, XLS |
| [언어 라이브러리](https://neo4j.com/docs/create-applications) | Python, Java, JavaScript, Go, .NET, JCBD를 사용하여 파일을 가져옵니다. | ✓ | ✓ | 플랫 데이터와 중첩 데이터를 위한, 언어에 독립적인 열 기반 메모리 형식. |
| [`neo4j-admin database import full`](https://www.neo4j.com/docs/operations-manual/current/import/#import-tool-full) | 존재하지 않는 빈 데이터베이스로의 초기 가져오기. | ✗ | ✓ | CSV, Parquet |
| [`neo4j-admin database import incremental`](https://www.neo4j.com/docs/operations-manual/current/import/#import-tool-incremental) | 가져오기를 하나의 전체 프로세스로 완료할 수 없을 때 사용합니다. 가져오기를 일련의 작은 배치로 수행할 수 있습니다. | ✗ | ✓ [^1] | CSV, Parquet |
| [Apache Arrow](https://neo4j.com/docs/graph-data-science/current/management-ops/graph-creation/graph-project-apache-arrow/) | Apache Arrow를 통해 그래프를 프로젝션하면 Neo4j 외부에 저장된 그래프 데이터를 가져올 수 있습니다. Apache Arrow는 언어에 구애받지 않는 인메모리 열 기반 데이터 구조 명세입니다. | ✓ | ✓ [^1] | 플랫 데이터와 중첩 데이터를 위한, 언어에 독립적인 열 기반 메모리 형식. |
| [Neo4j Connector for Kafka](https://neo4j.com/docs/kafka/current/) | Kafka Connect 프레임워크를 사용하여 Neo4j와 Apache Kafka 기반 플랫폼 사이에서 데이터를 스트리밍합니다. | ✓ | ✓ | 플랫 데이터와 중첩 데이터를 위한, 언어에 독립적인 열 기반 메모리 형식. |
| [Neo4j Connector for Apache Spark](https://neo4j.com/docs/spark/current/) | Neo4j와 Databricks 및 여러 데이터 웨어하우스 같은 다른 플랫폼 사이에서 데이터를 처리하고 전송합니다. | ✓ | ✓ | 플랫 데이터와 중첩 데이터를 위한, 언어에 독립적인 열 기반 메모리 형식. |
| [Apache Hop](https://hop.apache.org/manual/latest/technology/neo4j/index.html) | 엔터프라이즈 규모의 데이터 내보내기와 가져오기를 위한 오픈 소스 도구. 다양한 데이터 소스와 대규모 데이터셋을 쉽게 처리하고 데이터 흐름 프로세스를 정리합니다. | ✓ | ✓ | hwf, hpl, JSON, CSV, TXT, XML, Markdown, SVG, Log, SAS 7 BDAT 파일 |
| [Neo4j ETL Tool](https://neo4j.com/labs/etl-tool/) | 관계형 데이터베이스 관리 시스템에서 Neo4j로 데이터를 초기에 가져오기 위한 Neo4j Labs의 대화형 도구. | ✗ | ✓ | CSV |
| [Neosemantics](https://neo4j.com/labs/neosemantics/) | RDF와 관련 어휘를 사용할 수 있게 하는 Neo4j Labs의 플러그인. | ✗ | ✓ [^1] | RDF, OWL, RDFS, SKOS |
| [Neo4j Migrations](https://neo4j.com/labs/neo4j-migrations/) | 애플리케이션, 명령줄, 빌드 도구가 모두 동일한 방식으로 데이터베이스의 변경 사항을 추적, 관리, 적용할 수 있게 하는 Neo4j Labs의 도구 모음. | ✓ | ✓ | [호환성 및 기능 참고](https://neo4j.com/labs/neo4j-migrations/#_features). |

[^1]: Enterprise 전용
