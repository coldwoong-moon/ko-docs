<!-- 원문: https://neo4j.com/docs/getting-started/data-import/relational-to-graph-import/ | Neo4j Cypher 25, 드라이버 6.0 | 라이선스: 문서별: Apache-2.0, CC BY-NC-SA 4.0, CC BY-SA 4.0 | 번역 상태: 완료 -->

# 관계형 데이터베이스에서 Neo4j로 가져오기 {#relational-to-graph-import}

!!! tip "Tip"

    기존 관계형 구조에서 그래프로 데이터를 옮기기 전에 [그래프 데이터 모델](../data-modeling/index.md)을 명확하게 이해해야 합니다.

작업 환경, 내보낸 데이터셋의 형식, 선택한 [Neo4j 배포 방법](https://neo4j.com/docs/deployment-options/)에 따라 관계형 데이터베이스에서 그래프로 데이터를 가져오는 방법은 여러 가지입니다.

이 페이지에서는 권장되는 방법 중 일부를 나열합니다. 전체 목록은 [Neo4j로 데이터 가져오기](index.md)를 참고하세요.

## Import 도구 {#_import_tool}

[Import](https://neo4j.com/docs/aura/import/introduction/)는 Aura 인스턴스로 데이터를 가져오는 도구입니다. 테스트와 프로토타이핑을 빠르게 시작하는 데 이상적이며, 독립 실행형 도구인 [Data Importer](https://neo4j.com/docs/data-importer/current/)로도 제공됩니다.

### 데이터 소스 {#_data_sources}

![Aura Import의 데이터 소스 기능 스크린샷](../../../../neo4j/getting-started/_images/data-sources.svg)

[Data sources](https://neo4j.com/docs/aura/import/data-sources/) 탭을 통해 다음 소스에 저장된 데이터에 대한 원격 접근을 제공할 수 있습니다.

- PostgreSQL
- MySQL
- SQL Server
- Oracle
- BigQuery
- Databricks
- Redshift
- Snowflake
- Azure Synapse
- AWS S3
- Azure Blobs & Data Lake Storage
- Google Cloud Storage

또한 Import 도구를 사용하면 로컬 *CSV* 파일을 스트리밍할 수도 있습니다. 전체 가이드는 [Aura → Import](https://neo4j.com/docs/aura/import/introduction/)를 참고하세요.

## `LOAD CSV` {#_load_csv}

많은 시스템이 처리할 수 있는 일반적인 형식은 쉼표로 구분된 값(CSV)의 플랫 파일입니다. 관계형 데이터를 CSV 파일로 내보낸 후 Cypher 명령 `LOAD CSV`를 사용하여 Neo4j 인스턴스에 로드할 수 있습니다.

이 내장 Cypher 함수를 사용하면 기존 CSV 파일이나 내보낸 CSV 파일을 가져와, 데이터를 읽고 변환하여 그래프 데이터베이스로 가져오는 Cypher 문으로 Neo4j에 로드할 수 있습니다. 문을 개별적으로 실행하거나 Cypher 스크립트에서 배치로 실행할 수 있습니다.

`LOAD CSV`를 사용하는 방법에 대한 튜토리얼은 [`LOAD CSV`로 CSV 데이터 가져오기](csv-import.md)를 참고하세요. 데이터를 관계형에서 그래프로 모델링하는 방법에 대한 구체적인 안내는 [모델링: 관계형에서 그래프로](../data-modeling/relational-to-graph-modeling.md)를 참고하세요.

더 큰 데이터 집합(&gt;1,000만 행)을 다루고 있고 가동 중지 시간을 감당할 수 있다면, 대신 `neo4j-admin database import` 명령을 사용할 수 있습니다. 자세한 내용은 [운영 → 가져오기](https://neo4j.com/docs/operations-manual/current/import/)를 참고하세요.

## APOC {#_apoc}

[APOC](https://neo4j.com/docs/apoc/current/import/)는 데이터 가져오기와 데이터 변환 및 조작을 처리하는 Neo4j의 유틸리티 라이브러리입니다. 값 변환부터 데이터 모델 변경까지, 이 라이브러리를 사용하면 프로시저를 결합하고 연결하여 원하는 결과를 얻을 수 있습니다.

APOC를 사용하면 URL에서 CSV, JSON, XML, XLS 형식의 파일이나 데이터를 가져올 수 있고, (JDBC를 사용하여) 데이터베이스에서 바로 데이터를 로드할 수도 있습니다. APOC는 [웹 API](https://neo4j.com/docs/apoc/current/import/web-apis/)와 [GraphML](https://neo4j.com/docs/apoc/current/import/import-graphml/)에서 데이터를 로드하는 것도 지원합니다.

이러한 프로시저를 호출할 때 데이터 소스를 전달하고, 다른 프로시저를 사용하여 데이터를 조작하거나 일반 Cypher를 사용하여 데이터베이스에 삽입하거나 업데이트할 수 있습니다. 데이터를 배치로 처리하고, 대기/절전 명령을 추가하고, 대규모 데이터 집합이나 불안정한 데이터 소스를 처리하기 위한 프로시저도 있습니다.

APOC의 변환 프로시저를 사용하면 동적 레이블이나 관계를 처리하고, null이나 빈 값을 수정하거나 건너뛰고, 날짜나 그 밖의 값의 형식을 지정하고, 해시를 생성하고, 그 밖의 까다로운 데이터 시나리오를 처리할 수 있습니다.

APOC는 유연하고 사용자 지정이 가능한 데이터 처리 라이브러리이지만, 여러 데이터 변환을 처리하느라 코드 줄 수가 지나치게 많아질 수 있는 더 복잡한 시나리오에서는 항상 권장되는 방법은 아닙니다.

## Apache Hop {#_apache_hop}

Apache Hop의 [Neo4j 플러그인](https://hop.apache.org/manual/latest/technology/neo4j/index.html)을 사용하면 대규모 데이터셋을 Neo4j에 로드하고, 그래프를 업데이트하고, 로깅 정보를 얻을 수 있습니다.

## 드라이버 {#_drivers}

원하는 언어용 [Neo4j 드라이버](../languages-guides/index.md)를 사용하여 데이터베이스에 직접 Cypher 문을 실행함으로써 프로그래밍 방식으로 데이터를 가져올 수도 있습니다. 이 접근 방식은 데이터가 외부 API, 운영 중인 애플리케이션, 플랫 파일로 제공되지 않는 소스에서 올 때 특히 유용합니다.

Neo4j에 대한 드라이버 연결을 설정한 다음, 대량의 삽입과 업데이트를 비롯한 다양한 작업을 위해 애플리케이션 수준에서 드라이버를 거쳐 데이터베이스로 전달되는 Cypher 문을 실행할 수 있습니다.

시작하는 방법에 대한 자세한 내용은 블로그 게시물 [Tips and Tricks for Fast-Batched Import with Neo4j](https://medium.com/neo4j/5-tips-tricks-for-fast-batched-updates-of-graph-structures-with-neo4j-and-cypher-73c7f693c8cc)를 읽어 보세요.

[Neo4j 드라이버](../languages-guides/index.md)를 사용하여 관계형 데이터베이스(또는 다른 표 형식 구조)에서 Neo4j로 데이터를 마이그레이션할 때 드라이버는 [Bolt 프로토콜](https://neo4j.com/docs/bolt/current/)을 통해 데이터베이스와 통신합니다.
