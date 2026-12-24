<!-- 원문: https://neo4j.com/docs/getting-started/data-import/csv-files/ | Neo4j Cypher 25, 드라이버 6.0 | 라이선스: 문서별: Apache-2.0, CC BY-NC-SA 4.0, CC BY-SA 4.0 | 번역 상태: 완료 -->

# CSV 파일 다루기

이 페이지에서는 CSV 파일을 Neo4j로 가져오기 전에 최적화하기 위해 고려할 몇 가지 사항을 소개합니다.

## CSV 파일의 구조 {#_structure_of_a_csv_file}

CSV 파일에는 가져오려는 데이터를 이해하고 나중에 [모델링](../data-modeling/index.md)하는 데 도움이 되는 여러 요소가 있습니다.

### 데이터 형식 {#_data_format}

Neo4j는 CSV 파일의 모든 데이터를 `string`으로 읽습니다. 다른 데이터 타입의 경우 `toInteger()`, `toFloat()`, `toBoolean()` 또는 비슷한 함수를 사용하여 데이터를 적절한 타입으로 변환해야 합니다. 또한 레이블, 프로퍼티 이름, 관계 타입, 변수는 **대소문자를 구분**한다는 점을 기억하세요.

### 필드 종결자 {#_field_terminator}

구분 기호라고도 하는 필드 종결자는 CSV 파일에서 각 필드를 구분하는 데 사용하는 문자입니다. 이 예제에서는 쉼표(`,`)를 사용하지만, 탭(`\t`)이나 파이프(`|`)와 같은 다른 문자도 사용할 수 있으며 이들을 섞어 쓸 수도 있습니다.

```csv
personId,name,birthYear
23945,"Gerard Pires"|1942
553509,"Helen Reddy"|1941
113934,"Susan Flannery"|1939
```

!!! tip "Tip"

    이 예제를 복사하여 텍스트 편집기(예: Notepad, TextEdit)나 스프레드시트 애플리케이션(예: Excel, Google Sheets)에 붙여 넣은 다음 CSV 파일로 저장할 수 있습니다.

### 헤더 {#_header}

헤더는 일반적으로 CSV 파일의 첫 번째 줄입니다. 필수는 아니지만 추가하는 것이 좋은 관행입니다. [이전 예제](#_field_terminator)에서 헤더는 다음과 같습니다.

```csv
personId,name,birthYear
```

CSV 파일에 헤더 행이 없으면 열의 순서를 알고 있어야 하며, 대신 [인덱스](https://neo4j.com/docs/cypher-manual/current/indexes/)를 사용하여 열을 참조해야 합니다. 이렇게 하면 데이터를 다루는 일이 필요 이상으로 복잡해질 수 있습니다.

### 따옴표 {#_quotes}

따옴표(`"`)는 하나의 값으로 저장할 텍스트를 정의합니다. 예를 들면 다음과 같습니다.

```csv
personId,name,birthYear
23945,"Pires, Gerard",1942
553509,"Reddy, Helen",1941
113934,"Flannery, Susan",1939
```

이 CSV 파일은 쉼표를 [필드 종결자 문자](#_field_terminator)로 사용하며, 두 번째 행 `names`에서 `Pires, Gerard`와 같은 항목에도 쉼표가 들어 있습니다. `Pires, Gerard` 항목을 따옴표로 묶지 않으면 서로 다른 두 항목(즉, `Pires`와 `Gerard` 각각)으로 간주됩니다.

### 정규화된 데이터 {#_normalized_data}

원본 데이터가 정규화되어 있으면(예: 관계형 데이터 모델에서 내보낸 경우) 일반적으로 CSV 파일이 여러 개 있습니다. 각 CSV 파일은 관계형 데이터 모델의 테이블을 나타내며, 파일은 고유 ID로 서로 연결됩니다.

이 정규화된 데이터 예제에는 사람, 영화, 배역에 대한 파일이 세 개 있습니다.

**`person.csv`**

```csv
personId,name,birthYear
23945,Gerard Pires,1942
553509,Helen Reddy,1941
113934,Susan Flannery,1939
```

**`movies.csv`**

```csv
movieId,title,avgVote,releaseYear,genres
189,Sin City,8.000000,2005,Crime|Thriller
2300,The Fifth Element,7.700000,1997,Action|Adventure|Sci-Fi
11969,Tombstone,7.800000,1993,Action|Romance|Western
```

**`roles.csv`**

```csv
personId,movieId,character
2295,189,Marv
56731,189,Nancy
16851,189,Dwight
```

`person.csv` 파일에는 모든 사람의 고유 ID가 있고, `movies.csv` 파일에는 모든 영화의 고유 ID가 있다는 점에 유의하세요. `roles.csv` 파일은 사람을 영화와 연결하고 등장인물을 제공합니다. 이 파일은 노드를 함께 묶는 데 필요한 연결을 담고 있으므로 그래프의 관계에 해당합니다.

### 비정규화된 데이터 {#_de_normalized_data}

비정규화된 데이터는 일반적으로 여러 테이블의 데이터를 나타냅니다. 원본 데이터가 비정규화되어 있으면 일반적으로 모든 데이터가 들어 있는 CSV 파일이 하나 있으며, 엔티티 간에 관계가 있는 곳에서는 데이터가 중복되는 경우가 많습니다. 예를 들면 다음과 같습니다.

**`movies-n.csv`**

```csv
movieId,title,avgVote,releaseYear,genres,personType,name,birthYear,character
2300,The Fifth Element,7.700000,1997,Action|Adventure|Sci-Fi,ACTOR,Bruce Willis,1955,Korben Dallas
2300,The Fifth Element,7.700000,1997,Action|Adventure|Sci-Fi,ACTOR,Gary Oldman,1958,Jean-Baptiste Emanuel Zorg
2300,The Fifth Element,7.700000,1997,Action|Adventure|Sci-Fi,ACTOR,Ian Holm,1931,Father Vito Cornelius
11969,Tombstone,7.800000,1993,Action|Romance|Western,ACTOR,Kurt Russell,1951,Wyatt Earp
11969,Tombstone,7.800000,1993,Action|Romance|Western,ACTOR,Val Kilmer,1959,Doc Holliday
11969,Tombstone,7.800000,1993,Action|Romance|Western,ACTOR,Sam Elliott,1944,Virgil Earp
```

여기서는 특정 배우의 배역에 대한 새 정보가 나올 때마다 (ID를 포함한) 영화와 사람 데이터가 여러 행에 반복됩니다. 이러한 종류의 중복은 그래프 데이터 구조를 손상합니다. 이 경우 가져오기 전에 [파일을 준비](#_file_preparation)하는 것이 좋습니다.

## 파일 위치 {#_file_location}

`LOAD CSV` 명령을 사용하여 CSV 데이터를 로드할 때 CSV 파일은 URL을 통해 접근하며, 다음과 같이 인터넷을 통해 접근할 수 있습니다.

```cypher
LOAD CSV WITH HEADERS
FROM 'https://data.neo4j.com/importing-cypher/people.csv' AS row
RETURN row
```

또는 온프레미스 배포를 사용하는 경우 로컬 폴더에서 접근할 수 있습니다. 이 경우 파일 이름 앞에 `file:///` 접두사를 추가해야 합니다.

```cypher
LOAD CSV WITH HEADERS
FROM 'file:///people.csv' AS row
RETURN row
```

보안상의 이유로 로컬 파일은 기본적으로 Neo4j 가져오기 디렉터리에서만 읽을 수 있으며, 이 디렉터리의 위치는 운영 체제에 따라 다릅니다. 자세한 내용은 [운영 → 파일 위치](https://neo4j.com/docs/operations-manual/current/configuration/file-locations)를 참고하세요.

다른 위치에서 CSV 파일을 열려면 [`server.directories.import`](https://neo4j.com/docs/operations-manual/2025.03/configuration/configuration-settings/#config_server.directories.import) 설정을 변경해야 합니다.

### 보안 {#_security}

HTTP와 같은 안전하지 않은 프로토콜 대신 HTTPS와 같은 안전한 프로토콜을 통해서만 리소스를 로드하도록 허용하는 것을 **강력히 권장**합니다. 이는 안전한 프로토콜을 사용하는 신뢰할 수 있는 소스로만 [로드 권한](https://neo4j.com/docs/operations-manual/current/authentication-authorization/load-privileges/#access-control-load-cidr/)을 제한하여 수행할 수 있습니다.

안전하지 않은 프로토콜을 허용하는 것이 불가피한 경우, Neo4j에 내장된 보안 검사에 의해 자동으로 차단되지 않도록 구성 설정 [`server.jvm.additional`](https://neo4j.com/docs/operations-manual/current/configuration/configuration-settings/#config_server.jvm.additional)에 JVM 인수 `-Dsun.net.http.allowRestrictedHeaders=true`를 추가해야 합니다.

## 파일 준비 {#_file_preparation}

CSV 데이터를 가져오기 전에 데이터의 **출처**를 고려해야 합니다. 데이터의 출처는 다음과 같을 수 있습니다.

- 관계형 데이터베이스
- 웹 API
- 공개 데이터 디렉터리
- BI 도구
- 스프레드시트(예: Excel, Google Sheets)

CSV는 데이터 교환에 흔히 쓰이는 형식이므로 대부분의 데이터 시스템에는 데이터를 CSV 파일로 내보내는 옵션이 있습니다. 그러나 실제 데이터는 지저분한 경우가 많으며, 이는 다른 시스템으로 가져오기 전에 일부 값을 정리하거나 변환해야 한다는 뜻입니다.

흔히 겪을 수 있는 문제는 다음과 같습니다.

1. **원본 파일에 필요한 것보다 많은 데이터가 들어 있음**

    예를 들어 한 명의 감독과 그 감독이 참여한 영화에만 관심이 있다면, [영화 데이터셋](../appendix/example-data.md)에는 관련 없는 데이터가 많이 들어 있습니다. 가져오기 과정을 더 효율적으로 만들려면 CSV 파일을 가져오기 *전에* 불필요한 데이터를 제거해야 합니다.

2. **헤더와 데이터 간의 불일치**

    헤더가 데이터와 일치하지 않을 수 있습니다. 헤더가 없거나, 열이 너무 많아 헤더를 찾기 어려울 수 있습니다.

    이 문제를 피하려면 다음을 수행하세요.

    - 헤더가 파일의 데이터와 일치하는지 확인합니다.
    - 원활하게 진행되도록 가져오기 *전에* 서식, 열 등을 조정합니다.

3. **추가되거나 누락된 따옴표**

    따옴표로 묶이지 않은 텍스트 중간에 홀로 있는 큰따옴표(`"`)나 작은따옴표(`'`), 또는 따옴표로 묶인 텍스트 안의 이스케이프되지 않은 따옴표는 로드하기 위해 파일을 읽을 때 문제를 일으킬 수 있습니다. 불필요한 따옴표는 이스케이프**하거나** 제거하는 것이 가장 좋습니다. 올바른 이스케이프에 대한 문서는 [Cypher 스타일 가이드](https://neo4j.com/docs/cypher-manual/current/styleguide/#cypher-styleguide-meta-characters)에서 찾을 수 있습니다.

4. **특수 문자 또는 줄 바꿈 문자**

    파일에서 특수 문자를 다룰 때는 따옴표로 묶었는지 확인하거나 제거하세요. 따옴표로 묶인 필드나 묶이지 않은 필드에 있는 줄 바꿈 문자의 경우 따옴표를 추가하거나 제거하세요.

5. **일관되지 않은 줄 바꿈**

    줄 바꿈이 파일 전체에서 일관되도록 하세요. Linux 사용자에게는 호환성을 위해 Unix 스타일을 사용할 것을 권장합니다.

6. **이진 0, BOM 바이트 순서 표시(2 UTF-8 bytes) 또는 그 밖의 텍스트가 아닌 문자**

    특이한 문자나 도구별 서식은 응용 프로그램 도구에서 숨겨져 있기도 합니다. 기본 편집기를 사용하여 파일에서 이러한 종류의 문자를 감지하고 제거하거나, [백틱을 사용하여 이스케이프](https://neo4j.com/docs/cypher-manual/current/syntax/naming/#symbolic-names-escaping-rules)할 수 있습니다.

### 데이터 타입 {#_data_types}

Neo4j는 가져온 모든 값을 `string`으로 읽으므로 `string`이 아닌 값은 변환해야 합니다. Cypher의 함수를 사용하여 변환할 수 있습니다.

- `**toInteger()**`: 값을 `integer`로 변환합니다.
- `**toFloat()**`: 값을 `float`로 변환합니다(예: 금액).
- `**datetime()**`: 값을 `DateTime`으로 변환합니다.

CSV 파일에 어떤 종류의 데이터가 있는지에 따라 타입에 맞게 값을 변환해야 합니다. Cypher에서 사용할 수 있는 값과 타입에 대한 자세한 내용은 [Cypher → 값과 타입](https://neo4j.com/docs/cypher-manual/current/values-and-types/)을 참고하세요.

## 정리하기 {#_cleaning_up}

CSV 파일의 일부 문제는 로드하기 **전에** 해결해야 하지만, 다른 문제는 `LOAD CSV` 명령에 절을 추가하여 로드하는 **동안** 해결할 수 있습니다.

### null 값 {#_null_values}

Neo4j는 null 값을 저장하지 않지만, `LOAD CSV` 명령에 절이나 함수를 추가하여 null 값을 건너뛰거나 기본값으로 대체할 수 있습니다. 다음과 같은 CSV 파일이 있다고 가정합니다.

**companies.csv**

```
Id,Name,Location,Email,BusinessType
1,Neo4j,San Mateo,contact@neo4j.com,P
2,AAA,,info@aaa.com,
3,BBB,Chicago,,G
```

세 번째 줄과 네 번째 줄에는 일부 헤더에 대한 항목이 없습니다. 즉, 건너뛰어야 할 null 값이 있습니다. [`WHERE`](https://neo4j.com/docs/cypher-manual/current/clauses/where/) 절을 사용하여 이를 지정할 수 있습니다.

```cypher
LOAD CSV WITH HEADERS FROM 'file:///companies.csv' AS row
WITH row WHERE row.Id IS NOT NULL
MERGE (c:Company {companyId: row.Id});
```

또는 [`coalesce`](https://neo4j.com/docs/cypher-manual/current/functions/scalar/#functions-coalesce) 함수를 사용하여 기본값(예: "Unknown")을 설정할 수 있습니다.

```cypher
LOAD CSV WITH HEADERS FROM 'file:///companies.csv' AS row
MERGE (c:Company {companyId: row.Id, hqLocation: coalesce(row.Location, "Unknown")})
```

[`SET`](https://neo4j.com/docs/cypher-manual/current/clauses/set/) 절을 사용하여 빈 `strings`를 저장되지 않는 null 값으로 변경할 수도 있습니다.

```cypher
LOAD CSV WITH HEADERS FROM 'file:///companies.csv' AS row
MERGE (c:Company {companyId: row.Id})
SET c.emailAddress = CASE trim(row.Email) WHEN "" THEN null ELSE row.Email END
```

### 조건부 변환 {#_conditional_conversions}

조건부 변환은 `CASE`로 수행할 수 있습니다. 이전 예제에서는 null 값이나 빈 `strings`를 확인했지만, 이 정리 단계에서 CSV 파일의 값을 기반으로 프로퍼티를 설정할 수도 있습니다.

예를 들어 CSV 파일의 약어 값을 기반으로 `businessType` 프로퍼티를 설정할 수 있습니다.

```cypher
LOAD CSV WITH HEADERS FROM 'file:///companies.csv' AS row
WITH row WHERE row.Id IS NOT NULL
WITH row,
(CASE row.BusinessType
 WHEN 'P' THEN 'Public'
 WHEN 'R' THEN 'Private'
 WHEN 'G' THEN 'Government'
 ELSE 'Other' END) AS type
MERGE (c:Company {companyId: row.Id, hqLocation: coalesce(row.Location, "Unknown")})
SET c.emailAddress = CASE trim(row.Email) WHEN "" THEN null ELSE row.Email END
SET c.businessType = type
RETURN *
```

### 항목으로서의 리스트 {#_lists_as_entries}

CSV 파일에 항목 목록으로 된 필드가 있고 이를 별도의 행으로 분할하려면, Cypher `split()` 함수를 사용하여 셀의 배열을 분리할 수 있습니다. 예를 들면 다음과 같습니다.

**employees.csv**

```cypher
Id,Name,Skills,Email
1,Joe Smith,Cypher:Java:JavaScript,joe@neo4j.com
2,Mary Jones,Java,mary@neo4j.com
3,Trevor Scott,Java:JavaScript,trevor@neo4j.com
```

이 파일에는 Joe와 Trevor 모두 여러 기술이 나열되어 있습니다. `UNWIND` 절과 함께 `split()` 함수를 사용하여 다음과 같이 분할할 수 있습니다.

```cypher
LOAD CSV WITH HEADERS FROM 'file:///employees.csv' AS row
MERGE (e:Employee {employeeId: row.Id, email: row.Email})
WITH e, row
UNWIND split(row.Skills, ':') AS skill
MERGE (s:Skill {name: skill})
MERGE (e)-[r:HAS_EXPERIENCE]->(s)
```

### 정리 도구 {#_clean_up_tools}

다음 서드파티 도구를 사용하면 CSV 파일이 데이터를 효율적으로 가져올 수 있는 좋은 상태인지 확인할 수 있습니다.

- [CSVKit](https://csvkit.readthedocs.io/en/latest/): 통계(csvstat), 검색(csvgrep) 등을 제공하는 Python 도구 모음입니다.
- [CSVLint](http://csvlint.io/): CSV 파일을 검증하는 온라인 서비스입니다. 파일을 업로드하거나 파일을 로드할 URL을 제공할 수 있습니다.
- [Papa Parse](https://www.papaparse.com/): CSV 데이터를 스트리밍할 수 있고 문제에 대해 사람이 읽기 좋은 오류 보고를 제공하는 포괄적인 CSV 파싱용 Javascript 라이브러리입니다.

## 파일 크기 {#_file_size}

대부분의 Neo4j [가져오기 방법](index.md#_methods_comparison)을 중소 규모 데이터셋(최대 1,000만 레코드)을 가져오는 데 사용할 수 있습니다. 더 큰 데이터셋을 가져오려면 [`neo4j-admin database import`](https://neo4j.com/docs/operations-manual/current/import/)를 사용하는 것을 권장합니다. 자세한 내용은 [Neo4j-admin import](https://neo4j.com/docs/operations-manual/current/tutorial/neo4j-admin-import/) 튜토리얼을 참고하세요.

## 최적화 {#_optimization}

대량의 데이터나 복잡한 로드 작업을 다룰 때는 성능이 문제가 될 수 있습니다. 그러나 몇 가지 전략을 사용하면 대량의 정보 처리를 개선할 수 있습니다.

예를 들어 [앞의 **companies.csv** 파일](#_null_values)과 다음 파일을 사용하여 그래프를 만들려고 한다고 가정합니다.

**people.csv**

```
employeeId,Name,companyId
1,Bob Smith,1
2,Joe Jones,3
3,Susan Scott,2
4,Karen White,1
```

이 경우 처리의 별도 부분에서 노드 생성과 관계 생성을 분리해야 합니다. 예를 들어 다음과 같이 하는 대신:

```cypher
LOAD CSV WITH HEADERS FROM 'file:///people.csv' AS row
MERGE (e:Employee {employeeId: row.employeeId})
MERGE (c:Company {companyId: row.companyId})
MERGE (e)-[r:WORKS_FOR]->(c)
```

다음과 같이 작성할 수 있습니다.

**`Employee` 노드 로드하기**

```cypher
LOAD CSV WITH HEADERS FROM 'file:///people.csv' AS row
MERGE (e:Employee {employeeId: row.employeeId, name: row.Name})
RETURN count(e);
```

**`Company` 노드 로드하기**

```cypher
LOAD CSV WITH HEADERS FROM 'file:///people.csv' AS row
MERGE (c:Company {companyId: row.companyId})
RETURN count(c);
```

**관계 만들기**

```cypher
LOAD CSV WITH HEADERS FROM 'file:///people.csv' AS row
MATCH (e:Employee {employeeId: row.employeeId, name: row.Name})
MATCH (c:Company {companyId: row.companyId})
MERGE (e)-[:WORKS_FOR]->(c)
RETURN *
```

이렇게 하면 로드 작업이 한 번에 가져오기의 한 부분만 수행하므로, 대량의 데이터를 빠르고 효율적으로 처리하면서 무거운 처리를 줄일 수 있습니다.

결과는 다음 그래프입니다.

![사람을 그들이 일하는 회사와 연결하는 그래프](../../../../neo4j/getting-started/_images/peoplecsv.svg)
