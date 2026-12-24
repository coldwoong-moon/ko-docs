<!-- 원문: https://www.postgresql.org/docs/19/indexes-types.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 11.2. 인덱스 타입 {#INDEXES-TYPES}

PostgreSQL은 B-tree, Hash, GiST, SP-GiST, GIN, BRIN과 확장 [bloom](bloom.md)의 여러 인덱스 유형을 제공합니다. 각 인덱스 유형은 서로 다른 유형의 인덱스 사용 가능 절에 가장 적합한 서로 다른 알고리즘을 사용합니다. 기본적으로 [`CREATE INDEX`](sql-createindex.md) 명령은 가장 일반적인 상황에 맞는 B-tree 인덱스를 만듭니다. 다른 인덱스 유형은 키워드 `USING` 뒤에 인덱스 유형 이름을 써서 선택합니다. 예를 들어 Hash 인덱스를 만들려면 다음과 같이 합니다.

```sql
CREATE INDEX name ON table USING HASH (column);
```

## 11.2.1. B-Tree {#INDEXES-TYPES-BTREE}

B-tree는 어떤 순서로 정렬할 수 있는 데이터에 대한 같음 쿼리와 범위 쿼리를 처리할 수 있습니다. 특히 PostgreSQL 쿼리 플래너는 인덱스가 있는 열이 다음 연산자 가운데 하나를 사용한 비교에 관련될 때마다 B-tree 인덱스의 사용을 고려합니다.

```text
<   <=   =   >=   >
```

`BETWEEN`과 `IN`처럼 이 연산자들의 조합과 동등한 구성도 B-tree 인덱스 검색으로 구현할 수 있습니다. 또한 인덱스 열에 대한 `IS NULL`이나 `IS NOT NULL` 조건도 B-tree 인덱스와 함께 사용할 수 있습니다.

패턴이 상수이고 문자열의 시작에 고정되어 *있으면* 최적화기는 패턴 매칭 연산자 `LIKE`와 `~`가 관련된 쿼리에도 B-tree 인덱스를 사용할 수 있습니다. 예를 들어 `col LIKE 'foo%'`나 `col ~ '^foo'`는 가능하지만 `col LIKE '%bar'`는 불가능합니다. 하지만 데이터베이스가 C 로캘을 사용하지 않는다면 패턴 매칭 쿼리의 인덱싱을 지원하는 특수한 연산자 클래스로 인덱스를 만들어야 합니다. 아래의 [11.10절](indexes-opclass.md)을 참고하세요. `ILIKE`와 `~*`에도 B-tree 인덱스를 사용할 수 있지만, 패턴이 알파벳이 아닌 문자, 즉 대소문자 변환의 영향을 받지 않는 문자로 시작하는 경우에만 가능합니다.

B-tree 인덱스는 정렬된 순서로 데이터를 가져오는 데에도 사용할 수 있습니다. 이 방법이 단순히 스캔하고 정렬하는 것보다 항상 빠르지는 않지만 도움이 되는 경우가 많습니다.

## 11.2.2. Hash {#INDEXES-TYPES-HASH}

Hash 인덱스는 인덱스가 있는 열의 값에서 도출한 32비트 해시 코드를 저장합니다. 따라서 이런 인덱스는 단순한 같음 비교만 처리할 수 있습니다. 쿼리 플래너는 인덱스가 있는 열이 같음 연산자를 사용한 비교에 관련될 때마다 해시 인덱스의 사용을 고려합니다.

```text
=
```

## 11.2.3. GiST {#INDEXES-TYPE-GIST}

GiST 인덱스는 단일 종류의 인덱스가 아니라, 그 안에서 여러 가지 인덱싱 전략을 구현할 수 있는 인프라입니다. 따라서 GiST 인덱스와 함께 사용할 수 있는 특정 연산자는 인덱싱 전략(*연산자 클래스*)에 따라 달라집니다. 예를 들어 PostgreSQL 표준 배포판에는 여러 2차원 기하 데이터 타입에 대한 GiST 연산자 클래스가 포함되어 있으며, 다음 연산자를 사용하여 인덱스를 이용하는 쿼리를 지원합니다.

```text
<<   &<   &>   >>   <<|   &<|   |&>   |>>   @>   <@   ~=   &&
```

(이 연산자들의 의미는 [9.11절](functions-geometry.md)을 참고하세요.) 표준 배포판에 포함된 GiST 연산자 클래스는 [표 65.1](https://www.postgresql.org/docs/19/gist.html#GIST-BUILTIN-OPCLASSES-TABLE)에 설명되어 있습니다. `contrib` 모음이나 별도의 프로젝트에서 다른 많은 GiST 연산자 클래스를 사용할 수 있습니다. 자세한 정보는 [65.2절](https://www.postgresql.org/docs/19/gist.html)을 참고하세요.

GiST 인덱스는 다음과 같은 "최근접 이웃" 검색도 최적화할 수 있습니다.

```sql
SELECT * FROM places ORDER BY location <-> point '(101,456)' LIMIT 10;
```

이 쿼리는 주어진 대상 지점에서 가장 가까운 장소 열 곳을 찾습니다. 이렇게 할 수 있는지는 역시 사용하는 특정 연산자 클래스에 달려 있습니다. [표 65.1](https://www.postgresql.org/docs/19/gist.html#GIST-BUILTIN-OPCLASSES-TABLE)에서 이런 식으로 사용할 수 있는 연산자는 "순서 연산자" 열에 나열되어 있습니다.

## 11.2.4. SP-GiST {#INDEXES-TYPE-SPGIST}

SP-GiST 인덱스는 GiST 인덱스처럼 다양한 종류의 검색을 지원하는 인프라를 제공합니다. SP-GiST를 사용하면 쿼드트리, k-d 트리, 기수 트리(트라이) 같은 다양한 불균형 디스크 기반 데이터 구조를 구현할 수 있습니다. 예를 들어 PostgreSQL 표준 배포판에는 2차원 점에 대한 SP-GiST 연산자 클래스가 포함되어 있으며, 다음 연산자를 사용하여 인덱스를 이용하는 쿼리를 지원합니다.

```text
<<   >>   ~=   <@   <<|   |>>
```

(이 연산자들의 의미는 [9.11절](functions-geometry.md)을 참고하세요.) 표준 배포판에 포함된 SP-GiST 연산자 클래스는 [표 65.2](https://www.postgresql.org/docs/19/spgist.html#SPGIST-BUILTIN-OPCLASSES-TABLE)에 설명되어 있습니다. 자세한 정보는 [65.3절](https://www.postgresql.org/docs/19/spgist.html)을 참고하세요.

GiST처럼 SP-GiST도 "최근접 이웃" 검색을 지원합니다. 거리 순서를 지원하는 SP-GiST 연산자 클래스의 경우, 대응하는 연산자가 [표 65.2](https://www.postgresql.org/docs/19/spgist.html#SPGIST-BUILTIN-OPCLASSES-TABLE)의 "순서 연산자" 열에 나열되어 있습니다.

## 11.2.5. GIN {#INDEXES-TYPES-GIN}

GIN 인덱스는 배열처럼 여러 구성 요소 값이 들어 있는 데이터 값에 적합한 "역인덱스"입니다. 역인덱스에는 각 구성 요소 값마다 별도의 항목이 들어 있으며, 특정 구성 요소 값이 있는지 검사하는 쿼리를 효율적으로 처리할 수 있습니다.

GiST와 SP-GiST처럼 GIN은 여러 가지 사용자 정의 인덱싱 전략을 지원할 수 있으며, GIN 인덱스와 함께 사용할 수 있는 특정 연산자는 인덱싱 전략에 따라 달라집니다. 예를 들어 PostgreSQL 표준 배포판에는 배열에 대한 GIN 연산자 클래스가 포함되어 있으며, 다음 연산자를 사용하여 인덱스를 이용하는 쿼리를 지원합니다.

```text
<@   @>   =   &&
```

(이 연산자들의 의미는 [9.20절](functions-array.md)을 참고하세요.) 표준 배포판에 포함된 GIN 연산자 클래스는 [표 65.3](https://www.postgresql.org/docs/19/gin.html#GIN-BUILTIN-OPCLASSES-TABLE)에 설명되어 있습니다. `contrib` 모음이나 별도의 프로젝트에서 다른 많은 GIN 연산자 클래스를 사용할 수 있습니다. 자세한 정보는 [65.4절](https://www.postgresql.org/docs/19/gin.html)을 참고하세요.

## 11.2.6. BRIN {#INDEXES-TYPES-BRIN}

BRIN 인덱스(Block Range INdexes의 줄임말)는 테이블의 연속된 물리적 블록 범위에 저장된 값에 관한 요약을 저장합니다. 따라서 값이 테이블 행의 물리적 순서와 상관관계가 높은 열에 가장 효과적입니다. GiST, SP-GiST, GIN처럼 BRIN은 여러 가지 인덱싱 전략을 지원할 수 있으며, BRIN 인덱스와 함께 사용할 수 있는 특정 연산자는 인덱싱 전략에 따라 달라집니다. 선형 정렬 순서가 있는 데이터 타입의 경우, 인덱싱된 데이터는 각 블록 범위에서 열에 있는 값의 최솟값과 최댓값에 해당합니다. 이는 다음 연산자를 사용하여 인덱스를 이용하는 쿼리를 지원합니다.

```text
<   <=   =   >=   >
```

표준 배포판에 포함된 BRIN 연산자 클래스는 [표 65.4](https://www.postgresql.org/docs/19/brin.html#BRIN-BUILTIN-OPCLASSES-TABLE)에 설명되어 있습니다. 자세한 정보는 [65.5절](https://www.postgresql.org/docs/19/brin.html)을 참고하세요.
