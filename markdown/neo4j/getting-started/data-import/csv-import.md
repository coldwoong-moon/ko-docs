<!-- 원문: https://neo4j.com/docs/getting-started/data-import/csv-import/ | Neo4j Cypher 25, 드라이버 6.0 | 라이선스: 문서별: Apache-2.0, CC BY-NC-SA 4.0, CC BY-SA 4.0 | 번역 상태: 완료 -->

# `LOAD CSV`로 CSV 데이터 가져오기 {#csv-import}

Neo4j는 데이터를 가져오는 [여러 방법](index.md#_methods_comparison)을 지원합니다. 어떤 방법을 사용할지는 데이터셋의 크기, [배포 방법](https://neo4j.com/docs/deployment-method), Cypher에 대한 숙련도와 같은 요소에 따라 달라집니다. 이 가이드에서는 [`LOAD CSV`](https://neo4j.com/docs/cypher-manual/current/clauses/load-csv/) 명령을 사용하여 CSV 데이터를 Neo4j로 가져오는 방법을 보여 줍니다.

!!! tip "Tip"

    더 실습 위주로 배우려면 GraphAcademy 과정 [Importing CSV data into Neo4j](https://graphacademy.neo4j.com/courses/importing-cypher/)에 등록하세요. 더 큰 CSV 파일을 Neo4j로 가져오려면 [Neo4j-admin import](https://neo4j.com/docs/operations-manual/current/tutorial/neo4j-admin-import/) 튜토리얼을 참고하세요.

## 파일 로드하기 {#_loading_the_file}

`LOAD CSV` 명령은 [Aura 인스턴스](https://neo4j.com/product/auradb/)든 로컬 설치든 관계없이 Neo4j의 모든 배포에 데이터를 로드하는 데 사용할 수 있습니다. 자세한 내용은 [배포 옵션](https://neo4j.com/docs/deployment-options)을 참고하세요. 명령의 형태는 다음과 같습니다.

```cypher
LOAD CSV [WITH HEADERS] FROM url [AS alias] [FIELDTERMINATOR char]
```

이 명령이 하는 일은 다음과 같습니다.

- **`WITH HEADERS`(선택 사항)** → CSV 파일의 첫 번째 줄을 헤더로 처리하고, 각 행을 값의 리스트가 아닌 키-값 쌍의 맵으로 처리합니다.
- **`FROM`(필수)** → 위치가 로컬이든 인터넷이든 그 위치를 지정합니다.
- **`AS alias`(선택 사항)** → 참조할 수 있도록 각 행에 이름을 지정합니다.
- **`FIELDTERMINATOR`(선택 사항)** → CSV 파일의 기본 필드 종결자는 쉼표이지만 다른 종결자도 지원되며 여기서 지정할 수 있습니다.

[로컬 파일](https://neo4j.com/docs/cypher-manual/current/clauses/load-csv/#_import_local_files)을 가져올 수 있습니다. 그러나 이 가이드에서는 링크를 사용하여 CSV 파일을 로드합니다.

```cypher
LOAD CSV WITH HEADERS
FROM 'https://data.neo4j.com/importing-cypher/people.csv' AS row
RETURN row
```

결과는 다음과 같습니다.

| row |
| --- |
| { <br><br><br>"birthYear": "1942",<br><br><br>"name": "Gerard Pires",<br><br><br>"personId": "23945"<br><br><br>} |
| { <br><br><br>"birthYear": "1941",<br><br><br>"name": "Helen Reddy",<br><br><br>"personId": "553509"<br><br><br>} |
| { <br><br><br>"birthYear": "1939",<br><br><br>"name": "Susan Flannery",<br><br><br>"personId": "113934"<br><br><br>} |

## 로드한 데이터 필터링하기 {#_filtering_loaded_data}

또는 `LOAD CSV`를 사용하여 CSV 파일에 있는 데이터의 일부만 로드할 수도 있습니다. 예를 들어 1942년에 태어난 사람에 대한 정보만 가져올 수 있습니다.

```cypher
LOAD CSV WITH HEADERS
FROM 'https://data.neo4j.com/importing-cypher/people.csv'
AS row
WITH row WHERE row.birthYear = '1942'
RETURN row
```

결과는 다음과 같습니다.

| row |
| --- |
| { <br><br><br>"birthYear": "1942", <br><br><br>"name": "Gerard Pires", <br><br><br>"personId": "23945" <br><br><br>} |

쿼리에서 1942년을 (작은따옴표 `'`로 묶은) `string` 데이터 타입으로 참조해야 한다는 점에 유의하세요. 이는 [`LOAD CSV`가 모든 값을 `string`으로 읽기](csv-files.md#_data_types) 때문입니다. 다음 단계에서는 값을 해당 타입으로 변환하는 방법을 알아봅니다.

## 데이터 타입 변환하기 {#_convert_data_types}

**people.csv** 파일에는 각 사람의 출생 연도와 ID 번호와 같은 데이터가 있습니다. `LOAD CSV`는 **모든** 값을 `string`으로만 읽습니다. 데이터를 더 잘 처리하기 위해 이러한 값을 시간 타입과 숫자 타입으로 변환할 수 있습니다.

`personId`는 `toInteger()` 함수를 사용하여 정수로 바꿀 수 있고, `birthYear`는 `date()` 함수를 사용하여 날짜 형식으로 바꿀 수 있습니다.

```cypher
LOAD CSV WITH HEADERS
FROM 'https://data.neo4j.com/importing-cypher/people.csv'
AS row
WITH toInteger(row.personId) AS personId, date(row.birthYear) AS birthYear
RETURN personId, birthYear
```

**결과**

| personId | birthYear |
| --- | --- |
| 23945 | "1942-01-01" |
| 553509 | "1941-01-01" |
| 113934 | "1939-01-01" |

`birthYear`의 프로퍼티 값에는 연도만 들어 있지만, `date` 타입으로 변환하면 Cypher가 지정된 연도의 날짜로 1월 1일을 자동으로 추가한다는 점에 유의하세요. 이는 `date` 데이터 타입의 형식인 `YYYY-MM-DD`를 준수하기 위한 것입니다.

## 가져온 데이터 확인하기 {#_check_the_imported_data}

데이터를 올바르게 가져왔는지 확인하고 싶을 수 있습니다. 가져온 데이터가 정확한지 확인하기 위해 할 수 있는 일은 다음과 같습니다.

1. 새 쿼리에서 [`COUNT`](https://neo4j.com/docs/cypher-manual/current/subqueries/count/) 함수를 사용하여 CSV 파일의 행 수를 세고, `LOAD CSV` 절이 반환한 행 수와 비교합니다.

    ```cypher
    LOAD CSV WITH HEADERS
    FROM 'https://data.neo4j.com/importing-cypher/people.csv'
    AS row
    RETURN count(row)
    ```

2. 헤더 이름이 CSV 파일의 헤더 이름과 일치하는지 확인합니다.

## 계속 학습하기 {#_keep_learning}

데이터의 출처가 어디든, 가져올 준비가 되기 전에 어느 정도 준비 작업이 필요할 가능성이 높습니다. 데이터의 구조와 데이터를 정리하고 최적화하는 방법에 대한 자세한 내용은 [CSV 파일 다루기](csv-files.md)를 참고하세요.

또는 [튜토리얼: 그래프 데이터 모델 만들기](../data-modeling/tutorial-data-modeling.md)를 따라 하면서 데이터를 Neo4j로 가져온 후 다음에 할 일을 배울 수 있습니다.
