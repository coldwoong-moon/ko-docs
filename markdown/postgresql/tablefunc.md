<!-- 원문: https://www.postgresql.org/docs/19/tablefunc.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# F.45. tablefunc: 테이블을 반환하는 함수(`crosstab` 등) {#TABLEFUNC}

`tablefunc` 모듈에는 테이블(즉 여러 행)을 반환하는 다양한 함수가 포함되어 있습니다. 이 함수들은 그 자체로도 유용하고, 여러 행을 반환하는 C 함수를 작성하는 방법의 예로도 유용합니다.

이 모듈은 "신뢰할 수 있는" 것으로 간주됩니다. 즉 현재 데이터베이스에 대한 `CREATE` 권한이 있는 슈퍼유저가 아닌 사용자도 설치할 수 있습니다.

## F.45.1. 제공되는 함수 {#TABLEFUNC-FUNCTIONS-SECT}

[표 F.34](#TABLEFUNC-FUNCTIONS)는 `tablefunc` 모듈이 제공하는 함수를 요약합니다.

<a id="TABLEFUNC-FUNCTIONS"></a>**표 F.34. `tablefunc` 함수**

| 함수<br>설명 |
| --- |
| `normal_rand ( numvals integer, mean float8, stddev float8 )` → `setof float8`<br>정규 분포를 따르는 임의의 값 집합을 생성합니다. |
| `crosstab ( sql text )` → `setof record`<br>행 이름과 `N`개의 값 열이 들어 있는 "피벗 테이블"을 생성합니다. 여기에서 `N`은 호출하는 쿼리에서 지정한 행 타입에 의해 결정됩니다. |
| `crosstabN ( sql text )` → `setof table_crosstab_N`<br>행 이름과 `N`개의 값 열이 들어 있는 "피벗 테이블"을 생성합니다. `crosstab2`, `crosstab3`, `crosstab4`는 미리 정의되어 있지만, 아래에서 설명하는 것처럼 추가 `crosstabN` 함수를 생성할 수 있습니다. |
| `crosstab ( source_sql text, category_sql text )` → `setof record`<br>두 번째 쿼리로 값 열을 지정하는 "피벗 테이블"을 생성합니다. |
| `crosstab ( sql text, N integer )` → `setof record`<br>`crosstab(text)`의 구식 버전입니다. 값 열의 수는 항상 호출하는 쿼리에 의해 결정되므로 매개변수 `N`은 이제 무시됩니다. |
| `connectby ( relname text, keyid_fld text, parent_keyid_fld text [, orderby_fld text ], start_with text, max_depth integer [, branch_delim text ] )` → `setof record`<br>계층적 트리 구조의 표현을 생성합니다. |

### F.45.1.1. `normal_rand` {#TABLEFUNC-FUNCTIONS-NORMAL-RAND}

```text
normal_rand(int numvals, float8 mean, float8 stddev) returns setof float8
```

`normal_rand`는 정규 분포(가우스 분포)를 따르는 임의의 값 집합을 생성합니다.

`numvals`는 함수가 반환할 값의 수입니다. `mean`은 값의 정규 분포의 평균이고, `stddev`는 값의 정규 분포의 표준 편차입니다.

예를 들어 다음 호출은 평균이 5이고 표준 편차가 3인 값 1000개를 요청합니다.

```text
test=# SELECT * FROM normal_rand(1000, 5, 3);
     normal_rand
----------------------
     1.56556322244898
     9.10040991424657
     5.36957140345079
   -0.369151492880995
    0.283600703686639
       .
       .
       .
     4.82992125404908
     9.71308014517282
     2.49639286969028
(1000 rows)
```

### F.45.1.2. `crosstab(text)` {#TABLEFUNC-FUNCTIONS-CROSSTAB-TEXT}

```text
crosstab(text sql)
crosstab(text sql, int N)
```

`crosstab` 함수는 데이터를 아래로가 아니라 페이지를 가로질러 나열하는 "피벗" 표시를 생성하는 데 사용됩니다. 예를 들어 다음과 같은 데이터가 있을 수 있습니다.

```text
row1    val11
row1    val12
row1    val13
...
row2    val21
row2    val22
row2    val23
...
```

이를 다음과 같이 표시하고 싶습니다.

```text
row1    val11   val12   val13   ...
row2    val21   val22   val23   ...
...
```

`crosstab` 함수는 첫 번째 방식으로 형식이 지정된 원시 데이터를 생성하는 SQL 쿼리인 텍스트 매개변수를 받아, 두 번째 방식으로 형식이 지정된 테이블을 생성합니다.

`sql` 매개변수는 원본 데이터 집합을 생성하는 SQL 문입니다. 이 문은 `row_name` 열 하나, `category` 열 하나, `value` 열 하나를 반환해야 합니다. `N`은 구식 매개변수이며 제공해도 무시됩니다(예전에는 출력 값 열의 수와 일치해야 했지만, 이제는 호출하는 쿼리에 의해 결정됩니다).

예를 들어 제공한 쿼리는 다음과 같은 집합을 생성할 수 있습니다.

```text
 row_name    cat    value
----------+-------+-------
  row1      cat1    val1
  row1      cat2    val2
  row1      cat3    val3
  row1      cat4    val4
  row2      cat1    val5
  row2      cat2    val6
  row2      cat3    val7
  row2      cat4    val8
```

`crosstab` 함수는 `setof record`를 반환하도록 선언되어 있으므로, 출력 열의 실제 이름과 타입은 호출하는 `SELECT` 문의 `FROM` 절에서 정의해야 합니다. 예를 들면 다음과 같습니다.

```sql
SELECT * FROM crosstab('...') AS ct(row_name text, category_1 text, category_2 text);
```

이 예는 다음과 같은 집합을 생성합니다.

```text
           <== value  columns  ==>
 row_name   category_1   category_2
----------+------------+------------
  row1        val1         val2
  row2        val5         val6
```

`FROM` 절은 출력을 `row_name` 열 하나(SQL 쿼리의 첫 번째 결과 열과 같은 데이터 타입)와 그 뒤에 오는 N개의 `value` 열(모두 SQL 쿼리의 세 번째 결과 열과 같은 데이터 타입)로 정의해야 합니다. 출력 값 열은 원하는 만큼 설정할 수 있습니다. 출력 열의 이름은 마음대로 정할 수 있습니다.

`crosstab` 함수는 `row_name` 값이 같은 연속된 입력 행 그룹마다 출력 행 하나를 생성합니다. 출력 `value` 열을 왼쪽에서 오른쪽으로 이 행들의 `value` 필드로 채웁니다. 그룹의 행이 출력 `value` 열보다 적으면 남는 출력 열은 null로 채워지고, 행이 더 많으면 남는 입력 행은 건너뜁니다.

실제로 SQL 쿼리는 입력 행이 올바르게 정렬되도록, 즉 `row_name`이 같은 값이 함께 모이고 행 안에서 올바르게 정렬되도록 항상 `ORDER BY 1,2`를 지정해야 합니다. `crosstab` 자체는 쿼리 결과의 두 번째 열에 전혀 주의를 기울이지 않는다는 점에 유의하세요. 그 열은 세 번째 열의 값이 페이지를 가로질러 나타나는 순서를 제어하기 위해 정렬 기준으로 쓰려고 있을 뿐입니다.

다음은 완전한 예입니다.

```text
CREATE TABLE ct(id SERIAL, rowid TEXT, attribute TEXT, value TEXT);
INSERT INTO ct(rowid, attribute, value) VALUES('test1','att1','val1');
INSERT INTO ct(rowid, attribute, value) VALUES('test1','att2','val2');
INSERT INTO ct(rowid, attribute, value) VALUES('test1','att3','val3');
INSERT INTO ct(rowid, attribute, value) VALUES('test1','att4','val4');
INSERT INTO ct(rowid, attribute, value) VALUES('test2','att1','val5');
INSERT INTO ct(rowid, attribute, value) VALUES('test2','att2','val6');
INSERT INTO ct(rowid, attribute, value) VALUES('test2','att3','val7');
INSERT INTO ct(rowid, attribute, value) VALUES('test2','att4','val8');

SELECT *
FROM crosstab(
  'SELECT rowid, attribute, value
   FROM ct
   WHERE attribute = ''att2'' OR attribute = ''att3''
   ORDER BY 1, 2')
AS ct(row_name text, category_1 text, category_2 text, category_3 text);

 row_name | category_1 | category_2 | category_3
----------+------------+------------+------------
 test1    | val2       | val3       |
 test2    | val6       | val7       |
(2 rows)
```

원하는 출력 행 타입이 정의에 고정되어 있는 사용자 정의 crosstab 함수를 설정하면, 출력 열을 정의하기 위해 항상 `FROM` 절을 작성해야 하는 것을 피할 수 있습니다. 이는 다음 절에서 설명합니다. 또 다른 가능성은 필요한 `FROM` 절을 뷰 정의에 포함하는 것입니다.

!!! note "Note"

    `crosstab()`과 비슷한 기능을 제공하는 psql의 [`\crosstabview`](app-psql.md#APP-PSQL-META-COMMANDS-CROSSTABVIEW) 명령도 참고하세요.

### F.45.1.3. `crosstabN(text)` {#TABLEFUNC-FUNCTIONS-CROSSTAB-N-TEXT}

```text
crosstabN(text sql)
```

`crosstabN` 함수들은 호출하는 `SELECT` 쿼리에서 열 이름과 타입을 작성할 필요가 없도록 일반 `crosstab` 함수의 사용자 정의 래퍼를 설정하는 방법의 예입니다. `tablefunc` 모듈에는 `crosstab2`, `crosstab3`, `crosstab4`가 포함되어 있으며, 그 출력 행 타입은 다음과 같이 정의되어 있습니다.

```sql
CREATE TYPE tablefunc_crosstab_N AS (
    row_name TEXT,
    category_1 TEXT,
    category_2 TEXT,
        .
        .
        .
    category_N TEXT
);
```

따라서 입력 쿼리가 `text` 타입의 `row_name`과 `value` 열을 생성하고 2개, 3개, 4개의 출력 값 열을 원할 때 이 함수들을 직접 사용할 수 있습니다. 그 밖의 모든 면에서는 위에서 설명한 일반 `crosstab` 함수와 똑같이 동작합니다.

예를 들어 이전 절에서 제시한 예는 다음과 같이 해도 동작합니다.

```sql
SELECT *
FROM crosstab3(
  'SELECT rowid, attribute, value
   FROM ct
   WHERE attribute = ''att2'' OR attribute = ''att3''
   ORDER BY 1, 2');
```

이 함수들은 주로 예시 목적으로 제공됩니다. 기반이 되는 `crosstab()` 함수를 바탕으로 자신만의 반환 타입과 함수를 만들 수 있습니다. 그렇게 하는 방법은 두 가지입니다.

-   `contrib/tablefunc/tablefunc--1.0.sql`의 예와 비슷하게 원하는 출력 열을 설명하는 복합 타입을 생성합니다. 그런 다음 `text` 매개변수 하나를 받고 `setof your_type_name`을 반환하되, 기반이 되는 같은 `crosstab` C 함수에 연결되는 고유한 함수 이름을 정의합니다. 예를 들어 원본 데이터가 `text`인 행 이름과 `float8`인 값을 생성하고 값 열 5개를 원한다면 다음과 같이 합니다.

    ```sql
    CREATE TYPE my_crosstab_float8_5_cols AS (
        my_row_name text,
        my_category_1 float8,
        my_category_2 float8,
        my_category_3 float8,
        my_category_4 float8,
        my_category_5 float8
    );

    CREATE OR REPLACE FUNCTION crosstab_float8_5_cols(text)
        RETURNS SETOF my_crosstab_float8_5_cols
        AS '$libdir/tablefunc','crosstab' LANGUAGE C STABLE STRICT;
    ```

-   `OUT` 매개변수를 사용하여 반환 타입을 암시적으로 정의합니다. 같은 예를 다음과 같이 할 수도 있습니다.

    ```sql
    CREATE OR REPLACE FUNCTION crosstab_float8_5_cols(
        IN text,
        OUT my_row_name text,
        OUT my_category_1 float8,
        OUT my_category_2 float8,
        OUT my_category_3 float8,
        OUT my_category_4 float8,
        OUT my_category_5 float8)
      RETURNS SETOF record
      AS '$libdir/tablefunc','crosstab' LANGUAGE C STABLE STRICT;
    ```

### F.45.1.4. `crosstab(text, text)` {#TABLEFUNC-FUNCTIONS-CROSSTAB-TEXT-2}

```text
crosstab(text source_sql, text category_sql)
```

단일 매개변수 형식의 `crosstab`의 주된 제한은 그룹의 모든 값을 똑같이 취급하여 각 값을 사용할 수 있는 첫 번째 열에 삽입한다는 것입니다. 값 열이 데이터의 특정 범주에 대응하기를 원하고, 일부 그룹에 일부 범주의 데이터가 없을 수 있다면 이는 잘 동작하지 않습니다. 두 매개변수 형식의 `crosstab`은 출력 열에 대응하는 범주의 명시적 목록을 제공하여 이 경우를 처리합니다.

`source_sql`은 원본 데이터 집합을 생성하는 SQL 문입니다. 이 문은 `row_name` 열 하나, `category` 열 하나, `value` 열 하나를 반환해야 합니다. 하나 이상의 "추가" 열이 있을 수도 있습니다. `row_name` 열은 맨 앞에 있어야 합니다. `category`와 `value` 열은 이 순서대로 마지막 두 열이어야 합니다. `row_name`과 `category` 사이의 열은 모두 "추가" 열로 취급됩니다. "추가" 열은 `row_name` 값이 같은 모든 행에서 같을 것으로 예상됩니다.

예를 들어 `source_sql`은 다음과 같은 집합을 생성할 수 있습니다.

```text
SELECT row_name, extra_col, cat, value FROM foo ORDER BY 1;

 row_name    extra_col   cat    value
----------+------------+-----+---------
  row1         extra1    cat1    val1
  row1         extra1    cat2    val2
  row1         extra1    cat4    val4
  row2         extra2    cat1    val5
  row2         extra2    cat2    val6
  row2         extra2    cat3    val7
  row2         extra2    cat4    val8
```

`category_sql`은 범주 집합을 생성하는 SQL 문입니다. 이 문은 열을 하나만 반환해야 합니다. 적어도 한 행을 생성해야 하며, 그렇지 않으면 오류가 발생합니다. 또한 중복 값을 생성해서는 안 되며, 그렇게 하면 오류가 발생합니다. `category_sql`은 다음과 같을 수 있습니다.

```text
SELECT DISTINCT cat FROM foo ORDER BY 1;
    cat
  -------
    cat1
    cat2
    cat3
    cat4
```

`crosstab` 함수는 `setof record`를 반환하도록 선언되어 있으므로, 출력 열의 실제 이름과 타입은 호출하는 `SELECT` 문의 `FROM` 절에서 정의해야 합니다. 예를 들면 다음과 같습니다.

```sql
SELECT * FROM crosstab('...', '...')
    AS ct(row_name text, extra text, cat1 text, cat2 text, cat3 text, cat4 text);
```

이는 다음과 같은 결과를 생성합니다.

```text
                  <==  value  columns   ==>
row_name   extra   cat1   cat2   cat3   cat4
---------+-------+------+------+------+------
  row1     extra1  val1   val2          val4
  row2     extra2  val5   val6   val7   val8
```

`FROM` 절은 올바른 데이터 타입의 올바른 개수의 출력 열을 정의해야 합니다. `source_sql` 쿼리의 결과에 열이 `N`개 있으면, 그중 처음 `N`-2개는 처음 `N`-2개의 출력 열과 일치해야 합니다. 나머지 출력 열은 `source_sql` 쿼리 결과의 마지막 열의 타입이어야 하며, 그 개수는 `category_sql` 쿼리 결과의 행 수와 정확히 같아야 합니다.

`crosstab` 함수는 `row_name` 값이 같은 연속된 입력 행 그룹마다 출력 행 하나를 생성합니다. 출력 `row_name` 열과 "추가" 열은 그룹의 첫 번째 행에서 복사됩니다. 출력 `value` 열은 일치하는 `category` 값을 가진 행의 `value` 필드로 채워집니다. 행의 `category`가 `category_sql` 쿼리의 어떤 출력과도 일치하지 않으면 그 `value`는 무시됩니다. 일치하는 범주가 그룹의 어떤 입력 행에도 없는 출력 열은 null로 채워집니다.

실제로 `source_sql` 쿼리는 `row_name`이 같은 값이 함께 모이도록 항상 `ORDER BY 1`을 지정해야 합니다. 하지만 그룹 안에서 범주의 순서는 중요하지 않습니다. 또한 `category_sql` 쿼리 출력의 순서가 지정한 출력 열의 순서와 일치하도록 하는 것이 필수적입니다.

다음은 두 가지 완전한 예입니다.

```text
CREATE TABLE sales (year int, month int, qty int);
INSERT INTO sales VALUES (2007,  1, 1000);
INSERT INTO sales VALUES (2007,  2, 1500);
INSERT INTO sales VALUES (2007,  7,  500);
INSERT INTO sales VALUES (2007, 11, 1500);
INSERT INTO sales VALUES (2007, 12, 2000);
INSERT INTO sales VALUES (2008,  1, 1000);

SELECT * FROM crosstab(
  'SELECT year, month, qty FROM sales ORDER BY 1',
  'SELECT m FROM generate_series(1, 12) m'
) AS (
  year int,
  "Jan" int,
  "Feb" int,
  "Mar" int,
  "Apr" int,
  "May" int,
  "Jun" int,
  "Jul" int,
  "Aug" int,
  "Sep" int,
  "Oct" int,
  "Nov" int,
  "Dec" int
);
 year | Jan  | Feb  | Mar | Apr | May | Jun | Jul | Aug | Sep | Oct | Nov  | Dec
------+------+------+-----+-----+-----+-----+-----+-----+-----+-----+------+------
 2007 | 1000 | 1500 |     |     |     |     | 500 |     |     |     | 1500 | 2000
 2008 | 1000 |      |     |     |     |     |     |     |     |     |      |
(2 rows)
```

```text
CREATE TABLE cth(rowid text, rowdt timestamp, attribute text, val text);
INSERT INTO cth VALUES('test1','01 March 2003','temperature','42');
INSERT INTO cth VALUES('test1','01 March 2003','test_result','PASS');
INSERT INTO cth VALUES('test1','01 March 2003','volts','2.6987');
INSERT INTO cth VALUES('test2','02 March 2003','temperature','53');
INSERT INTO cth VALUES('test2','02 March 2003','test_result','FAIL');
INSERT INTO cth VALUES('test2','02 March 2003','test_startdate','01 March 2003');
INSERT INTO cth VALUES('test2','02 March 2003','volts','3.1234');

SELECT * FROM crosstab
(
  'SELECT rowid, rowdt, attribute, val FROM cth ORDER BY 1',
  'SELECT DISTINCT attribute FROM cth ORDER BY 1'
)
AS
(
       rowid text,
       rowdt timestamp,
       temperature int4,
       test_result text,
       test_startdate timestamp,
       volts float8
);
 rowid |          rowdt           | temperature | test_result |      test_startdate      | volts
-------+--------------------------+-------------+-------------+--------------------------+--------
 test1 | Sat Mar 01 00:00:00 2003 |          42 | PASS        |                          | 2.6987
 test2 | Sun Mar 02 00:00:00 2003 |          53 | FAIL        | Sat Mar 01 00:00:00 2003 | 3.1234
(2 rows)
```

각 쿼리에서 결과 열 이름과 타입을 작성하지 않아도 되도록 미리 정의된 함수를 만들 수 있습니다. 이전 절의 예를 참고하세요. 이 형식의 `crosstab`의 기반이 되는 C 함수의 이름은 `crosstab_hash`입니다.

### F.45.1.5. `connectby` {#TABLEFUNC-FUNCTIONS-CONNECTBY}

```text
connectby(text relname, text keyid_fld, text parent_keyid_fld
          [, text orderby_fld ], text start_with, int max_depth
          [, text branch_delim ])
```

`connectby` 함수는 테이블에 저장된 계층적 데이터의 표시를 생성합니다. 테이블에는 행을 고유하게 식별하는 키 필드와, 각 행의 부모(있는 경우)를 참조하는 부모 키 필드가 있어야 합니다. `connectby`는 임의의 행에서 내려가는 하위 트리를 표시할 수 있습니다.

[표 F.35](#TABLEFUNC-CONNECTBY-PARAMETERS)는 매개변수를 설명합니다.

<a id="TABLEFUNC-CONNECTBY-PARAMETERS"></a>**표 F.35. `connectby` 매개변수**

| 매개변수 | 설명 |
| --- | --- |
| `relname` | 원본 릴레이션의 이름 |
| `keyid_fld` | 키 필드의 이름 |
| `parent_keyid_fld` | 부모 키 필드의 이름 |
| `orderby_fld` | 형제를 정렬하는 기준 필드의 이름(선택 사항) |
| `start_with` | 시작할 행의 키 값 |
| `max_depth` | 내려갈 최대 깊이. 깊이에 제한이 없으면 0 |
| `branch_delim` | 가지(branch) 출력에서 키를 구분할 문자열(선택 사항) |

키 필드와 부모 키 필드는 어떤 데이터 타입이든 될 수 있지만 같은 타입이어야 합니다. `start_with` 값은 키 필드의 타입과 관계없이 텍스트 문자열로 입력해야 한다는 점에 유의하세요.

`connectby` 함수는 `setof record`를 반환하도록 선언되어 있으므로, 출력 열의 실제 이름과 타입은 호출하는 `SELECT` 문의 `FROM` 절에서 정의해야 합니다. 예를 들면 다음과 같습니다.

```sql
SELECT * FROM connectby('connectby_tree', 'keyid', 'parent_keyid', 'pos', 'row2', 0, '~')
    AS t(keyid text, parent_keyid text, level int, branch text, pos int);
```

처음 두 출력 열은 현재 행의 키와 그 부모 행의 키에 사용되며, 테이블의 키 필드의 타입과 일치해야 합니다. 세 번째 출력 열은 트리에서의 깊이이며 `integer` 타입이어야 합니다. `branch_delim` 매개변수를 지정했으면 다음 출력 열은 가지 표시이며 `text` 타입이어야 합니다. 마지막으로 `orderby_fld` 매개변수를 지정했으면 마지막 출력 열은 일련번호이며 `integer` 타입이어야 합니다.

"가지" 출력 열은 현재 행에 도달하기까지 거친 키의 경로를 보여 줍니다. 키는 지정한 `branch_delim` 문자열로 구분됩니다. 가지 표시를 원하지 않으면 `branch_delim` 매개변수와 출력 열 목록의 가지 열을 모두 생략하세요.

같은 부모를 가진 형제의 순서가 중요하면, 형제를 정렬할 기준 필드를 지정하는 `orderby_fld` 매개변수를 포함하세요. 이 필드는 정렬할 수 있는 어떤 데이터 타입이든 될 수 있습니다. `orderby_fld`를 지정한 경우에만 출력 열 목록의 마지막에 정수 일련번호 열을 반드시 포함해야 합니다.

테이블과 필드 이름을 나타내는 매개변수는 `connectby`가 내부적으로 생성하는 SQL 쿼리에 그대로 복사됩니다. 따라서 이름에 대소문자가 섞여 있거나 특수 문자가 들어 있으면 큰따옴표를 포함하세요. 테이블 이름을 스키마로 한정해야 할 수도 있습니다.

큰 테이블에서는 부모 키 필드에 인덱스가 없으면 성능이 나쁩니다.

`branch_delim` 문자열이 어떤 키 값에도 나타나지 않는 것이 중요합니다. 그렇지 않으면 `connectby`가 무한 재귀 오류를 잘못 보고할 수 있습니다. `branch_delim`을 제공하지 않으면 재귀 감지 목적으로 기본값 `~`가 사용된다는 점에 유의하세요.

다음은 예제입니다.

```text
CREATE TABLE connectby_tree(keyid text, parent_keyid text, pos int);

INSERT INTO connectby_tree VALUES('row1',NULL, 0);
INSERT INTO connectby_tree VALUES('row2','row1', 0);
INSERT INTO connectby_tree VALUES('row3','row1', 0);
INSERT INTO connectby_tree VALUES('row4','row2', 1);
INSERT INTO connectby_tree VALUES('row5','row2', 0);
INSERT INTO connectby_tree VALUES('row6','row4', 0);
INSERT INTO connectby_tree VALUES('row7','row3', 0);
INSERT INTO connectby_tree VALUES('row8','row6', 0);
INSERT INTO connectby_tree VALUES('row9','row5', 0);

-- with branch, without orderby_fld (order of results is not guaranteed)
SELECT * FROM connectby('connectby_tree', 'keyid', 'parent_keyid', 'row2', 0, '~')
 AS t(keyid text, parent_keyid text, level int, branch text);
 keyid | parent_keyid | level |       branch
-------+--------------+-------+---------------------
 row2  |              |     0 | row2
 row4  | row2         |     1 | row2~row4
 row6  | row4         |     2 | row2~row4~row6
 row8  | row6         |     3 | row2~row4~row6~row8
 row5  | row2         |     1 | row2~row5
 row9  | row5         |     2 | row2~row5~row9
(6 rows)

-- without branch, without orderby_fld (order of results is not guaranteed)
SELECT * FROM connectby('connectby_tree', 'keyid', 'parent_keyid', 'row2', 0)
 AS t(keyid text, parent_keyid text, level int);
 keyid | parent_keyid | level
-------+--------------+-------
 row2  |              |     0
 row4  | row2         |     1
 row6  | row4         |     2
 row8  | row6         |     3
 row5  | row2         |     1
 row9  | row5         |     2
(6 rows)

-- with branch, with orderby_fld (notice that row5 comes before row4)
SELECT * FROM connectby('connectby_tree', 'keyid', 'parent_keyid', 'pos', 'row2', 0, '~')
 AS t(keyid text, parent_keyid text, level int, branch text, pos int);
 keyid | parent_keyid | level |       branch        | pos
-------+--------------+-------+---------------------+-----
 row2  |              |     0 | row2                |   1
 row5  | row2         |     1 | row2~row5           |   2
 row9  | row5         |     2 | row2~row5~row9      |   3
 row4  | row2         |     1 | row2~row4           |   4
 row6  | row4         |     2 | row2~row4~row6      |   5
 row8  | row6         |     3 | row2~row4~row6~row8 |   6
(6 rows)

-- without branch, with orderby_fld (notice that row5 comes before row4)
SELECT * FROM connectby('connectby_tree', 'keyid', 'parent_keyid', 'pos', 'row2', 0)
 AS t(keyid text, parent_keyid text, level int, pos int);
 keyid | parent_keyid | level | pos
-------+--------------+-------+-----
 row2  |              |     0 |   1
 row5  | row2         |     1 |   2
 row9  | row5         |     2 |   3
 row4  | row2         |     1 |   4
 row6  | row4         |     2 |   5
 row8  | row6         |     3 |   6
(6 rows)
```

## F.45.2. 저자 {#TABLEFUNC-AUTHOR}

Joe Conway
