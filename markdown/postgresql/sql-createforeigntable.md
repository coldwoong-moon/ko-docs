<!-- 원문: https://www.postgresql.org/docs/19/sql-createforeigntable.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# CREATE FOREIGN TABLE {#SQL-CREATEFOREIGNTABLE}

CREATE FOREIGN TABLE: 새 외부 테이블을 정의합니다

## 개요

```text
CREATE FOREIGN TABLE [ IF NOT EXISTS ] table_name ( [
  { column_name data_type [ OPTIONS ( option 'value' [, ... ] ) ] [ COLLATE collation ] [ column_constraint [ ... ] ]
    | table_constraint
    | LIKE source_table [ like_option ... ] }
    [, ... ]
] )
[ INHERITS ( parent_table [, ... ] ) ]
  SERVER server_name
[ OPTIONS ( option 'value' [, ... ] ) ]

CREATE FOREIGN TABLE [ IF NOT EXISTS ] table_name
  PARTITION OF parent_table [ (
  { column_name [ WITH OPTIONS ] [ column_constraint [ ... ] ]
    | table_constraint }
    [, ... ]
) ]
{ FOR VALUES partition_bound_spec | DEFAULT }
  SERVER server_name
[ OPTIONS ( option 'value' [, ... ] ) ]

where column_constraint is:

[ CONSTRAINT constraint_name ]
{ NOT NULL [ NO INHERIT ] |
  NULL |
  CHECK ( expression ) [ NO INHERIT ] |
  DEFAULT default_expr |
  GENERATED ALWAYS AS ( generation_expr ) [ STORED | VIRTUAL ] }
[ ENFORCED | NOT ENFORCED ]

and table_constraint is:

[ CONSTRAINT constraint_name ]
{  NOT NULL column_name [ NO INHERIT ] |
   CHECK ( expression ) [ NO INHERIT ] }
[ ENFORCED | NOT ENFORCED ]

and like_option is:

{ INCLUDING | EXCLUDING } { COMMENTS | CONSTRAINTS | DEFAULTS | GENERATED | STATISTICS | ALL }

and partition_bound_spec is:

IN ( partition_bound_expr [, ...] ) |
FROM ( { partition_bound_expr | MINVALUE | MAXVALUE } [, ...] )
  TO ( { partition_bound_expr | MINVALUE | MAXVALUE } [, ...] ) |
WITH ( MODULUS numeric_literal, REMAINDER numeric_literal )
```

## 설명 {#SQL-CREATEFOREIGNTABLE-DESCRIPTION}

`CREATE FOREIGN TABLE`은 현재 데이터베이스에 새 외부 테이블을 만듭니다. 테이블은 명령을 실행한 사용자가 소유합니다.

스키마 이름을 지정하면(예: `CREATE FOREIGN TABLE myschema.mytable ...`) 테이블이 지정한 스키마에 만들어집니다. 그렇지 않으면 현재 스키마에 만들어집니다. 외부 테이블의 이름은 같은 스키마에 있는 다른 모든 릴레이션(테이블, 시퀀스, 인덱스, 뷰, 구체화된 뷰, 외부 테이블)의 이름과 달라야 합니다.

`CREATE FOREIGN TABLE`은 외부 테이블의 한 행에 대응하는 복합 타입을 나타내는 데이터 타입도 자동으로 만듭니다. 따라서 외부 테이블은 같은 스키마에 있는 기존 데이터 타입과 같은 이름을 가질 수 없습니다.

`PARTITION OF` 절을 지정하면 테이블이 지정한 경계를 가진 `parent_table`의 파티션으로 만들어집니다.

외부 테이블을 만들 수 있으려면 외부 서버에 대한 `USAGE` 권한과 테이블에 사용되는 모든 열 타입에 대한 `USAGE` 권한이 있어야 합니다.

## 매개변수 {#SQL-CREATEFOREIGNTABLE-PARAMETERS}

<a id="SQL-CREATEFOREIGNTABLE-PARMS-IF-NOT-EXISTS"></a>`IF NOT EXISTS`
:   같은 이름의 릴레이션이 이미 존재해도 오류를 발생시키지 않습니다. 이 경우 알림이 발생합니다. 기존 릴레이션이 만들어졌을 릴레이션과 비슷하다는 보장은 없다는 점에 유의하세요.

<a id="SQL-CREATEFOREIGNTABLE-PARMS-TABLE-NAME"></a>`table_name`
:   만들 테이블의 이름(선택적으로 스키마로 한정)입니다.

<a id="SQL-CREATEFOREIGNTABLE-PARMS-COLUMN-NAME"></a>`column_name`
:   새 테이블에 만들 열의 이름입니다.

<a id="SQL-CREATEFOREIGNTABLE-PARMS-DATA-TYPE"></a>`data_type`
:   열의 데이터 타입입니다. 여기에는 배열 지정자가 포함될 수 있습니다. PostgreSQL이 지원하는 데이터 타입에 관한 자세한 정보는 [8장](datatype.md)을 참고하세요.

<a id="SQL-CREATEFOREIGNTABLE-PARMS-COLLATE"></a>`COLLATE collation`
:   `COLLATE` 절은 열(콜레이션을 지원하는 데이터 타입이어야 함)에 콜레이션을 할당합니다. 지정하지 않으면 열 데이터 타입의 기본 콜레이션을 사용합니다.

<a id="SQL-CREATEFOREIGNTABLE-PARMS-INHERIT"></a>`INHERITS ( parent_table [, ... ] )`
:   선택적 `INHERITS` 절은 새 외부 테이블이 모든 열을 자동으로 상속하는 테이블의 목록을 지정합니다. 부모 테이블은 일반 테이블이거나 외부 테이블일 수 있습니다. 자세한 내용은 [`CREATE TABLE`](sql-createtable.md)의 비슷한 형식을 참고하세요.

<a id="SQL-CREATEFOREIGNTABLE-PARTITION"></a>`PARTITION OF parent_table { FOR VALUES partition_bound_spec | DEFAULT }`
:   이 형식을 사용하면 지정한 파티션 경계 값으로 주어진 부모 테이블의 파티션인 외부 테이블을 만들 수 있습니다. 자세한 내용은 [`CREATE TABLE`](sql-createtable.md)의 비슷한 형식을 참고하세요. 현재는 부모 테이블에 `UNIQUE` 인덱스가 있으면 외부 테이블을 부모 테이블의 파티션으로 만드는 것이 허용되지 않는다는 점에 유의하세요. ([`ALTER TABLE ATTACH PARTITION`](sql-altertable.md)도 참고하세요.)

<a id="SQL-CREATEFOREIGNTABLE-PARMS-LIKE"></a>`LIKE source_table [ like_option ... ]`
:   `LIKE` 절은 새 테이블이 모든 열 이름, 데이터 타입, not-null 제약 조건을 자동으로 복사할 테이블을 지정합니다.

    `INHERITS`와 달리, 만들기가 완료되면 새 테이블과 원래 테이블은 완전히 분리됩니다. 원래 테이블의 변경은 새 테이블에 적용되지 않으며, 원래 테이블의 스캔에 새 테이블의 데이터를 포함할 수 없습니다.

    또한 `INHERITS`와 달리, `LIKE`로 복사한 열과 제약 조건은 이름이 비슷한 열과 제약 조건에 병합되지 않습니다. 같은 이름을 명시적으로 또는 다른 `LIKE` 절에서 지정하면 오류가 발생합니다.

    선택적 `like_option` 절은 원래 테이블의 추가 속성 가운데 무엇을 복사할지 지정합니다. `INCLUDING`을 지정하면 속성을 복사하고, `EXCLUDING`을 지정하면 속성을 생략합니다. `EXCLUDING`이 기본값입니다. 같은 종류의 객체에 대해 여러 번 지정하면 마지막 것을 사용합니다. 사용할 수 있는 옵션은 다음과 같습니다.

    <a id="SQL-CREATEFOREIGNTABLE-PARMS-LIKE-OPT-COMMENTS"></a>`INCLUDING COMMENTS`
    :   복사된 열, 제약 조건, 확장 통계의 주석이 복사됩니다. 기본 동작은 주석을 제외하는 것이며, 그 결과 새 테이블의 해당 객체에는 주석이 없게 됩니다.

    <a id="SQL-CREATEFOREIGNTABLE-PARMS-LIKE-OPT-CONSTRAINTS"></a>`INCLUDING CONSTRAINTS`
    :   `CHECK` 제약 조건을 복사합니다. 열 제약 조건과 테이블 제약 조건은 구분하지 않습니다. not-null 제약 조건은 항상 새 테이블에 복사됩니다.

    <a id="SQL-CREATEFOREIGNTABLE-PARMS-LIKE-OPT-DEFAULT"></a>`INCLUDING DEFAULTS`
    :   복사된 열 정의의 기본 표현식을 복사합니다. 그러지 않으면 기본 표현식이 복사되지 않으며, 그 결과 새 테이블의 복사된 열은 null 기본값을 갖습니다. `nextval`과 같은 데이터베이스 수정 함수를 호출하는 기본값을 복사하면 원래 테이블과 새 테이블 사이에 기능적 연결이 생길 수 있다는 점에 유의하세요.

    <a id="SQL-CREATEFOREIGNTABLE-PARMS-LIKE-OPT-GENERATED"></a>`INCLUDING GENERATED`
    :   복사된 열 정의의 모든 생성 표현식이 복사됩니다. 기본적으로 새 열은 일반 기본 열이 됩니다.

    <a id="SQL-CREATEFOREIGNTABLE-PARMS-LIKE-OPT-STATISTICS"></a>`INCLUDING STATISTICS`
    :   확장 통계가 새 테이블에 복사됩니다.

    <a id="SQL-CREATEFOREIGNTABLE-PARMS-LIKE-OPT-ALL"></a>`INCLUDING ALL`
    :   `INCLUDING ALL`은 사용할 수 있는 모든 개별 옵션을 선택하는 축약 형식입니다. (`INCLUDING ALL` 뒤에 개별 `EXCLUDING` 절을 써서 일부 특정 옵션을 제외한 모든 것을 선택하면 유용할 수 있습니다.)

<a id="SQL-CREATEFOREIGNTABLE-PARMS-CONSTRAINT"></a>`CONSTRAINT constraint_name`
:   열 제약 조건이나 테이블 제약 조건의 선택적 이름입니다. 제약 조건을 위반하면 제약 조건 이름이 오류 메시지에 표시되므로, `col must be positive`와 같은 제약 조건 이름을 사용하여 클라이언트 애플리케이션에 유용한 제약 조건 정보를 전달할 수 있습니다. (공백이 들어 있는 제약 조건 이름을 지정하려면 큰따옴표가 필요합니다.) 제약 조건 이름을 지정하지 않으면 시스템이 이름을 생성합니다.

<a id="SQL-CREATEFOREIGNTABLE-PARMS-NOT-NULL"></a>`NOT NULL` [ NO INHERIT ]
:   열에 null 값이 들어갈 수 없습니다.

    `NO INHERIT`로 표시된 제약 조건은 자식 테이블로 전파되지 않습니다.

<a id="SQL-CREATEFOREIGNTABLE-PARMS-NULL"></a>`NULL`
:   열에 null 값이 들어갈 수 있습니다. 이것이 기본값입니다.

    이 절은 비표준 SQL 데이터베이스와의 호환성을 위해서만 제공됩니다. 새 애플리케이션에서는 사용하지 않는 것이 좋습니다.

<a id="SQL-CREATEFOREIGNTABLE-PARMS-CHECK"></a>`CHECK ( expression ) [ NO INHERIT ]`
:   `CHECK` 절은 외부 테이블의 각 행이 충족할 것으로 기대되는, 불리언 결과를 만드는 표현식을 지정합니다. 즉 표현식은 외부 테이블의 모든 행에 대해 TRUE나 UNKNOWN을 만들어야 하며 결코 FALSE를 만들지 않아야 합니다. 열 제약 조건으로 지정한 검사 제약 조건은 그 열의 값만 참조해야 하지만, 테이블 제약 조건에 나타나는 표현식은 여러 열을 참조할 수 있습니다.

    현재 `CHECK` 표현식에는 서브쿼리가 들어갈 수 없으며, 현재 행의 열이 아닌 변수를 참조할 수도 없습니다. 시스템 열 `tableoid`는 참조할 수 있지만 다른 시스템 열은 참조할 수 없습니다.

    `NO INHERIT`로 표시된 제약 조건은 자식 테이블로 전파되지 않습니다.

<a id="SQL-CREATEFOREIGNTABLE-PARMS-DEFAULT"></a>`DEFAULT default_expr`
:   `DEFAULT` 절은 이 절이 나타나는 열 정의의 열에 기본 데이터 값을 할당합니다. 값은 변수가 없는 임의의 표현식입니다(서브쿼리와 현재 테이블의 다른 열에 대한 상호 참조는 허용되지 않습니다). 기본 표현식의 데이터 타입은 열의 데이터 타입과 일치해야 합니다.

    기본 표현식은 열의 값을 지정하지 않는 모든 삽입 작업에 사용됩니다. 열에 기본값이 없으면 기본값은 null입니다.

<a id="SQL-CREATEFOREIGNTABLE-PARMS-GENERATED-STORED"></a>`GENERATED ALWAYS AS ( generation_expr ) [ STORED | VIRTUAL ]`
:   이 절은 열을 *생성된 열*로 만듭니다. 이 열에는 쓸 수 없으며, 읽으면 지정한 표현식의 결과가 반환됩니다.

    `VIRTUAL`을 지정하면 열을 읽을 때 계산합니다. (외부 데이터 래퍼는 새 행에서 이를 null 값으로 보게 되며, null 값으로 저장하거나 완전히 무시하기로 선택할 수 있습니다.) `STORED`를 지정하면 열을 쓸 때 계산합니다. (계산된 값은 저장을 위해 외부 데이터 래퍼에 제공되며, 읽을 때 반환되어야 합니다.) `VIRTUAL`이 기본값입니다.

    생성 표현식은 테이블의 다른 열을 참조할 수 있지만 다른 생성된 열은 참조할 수 없습니다. 사용하는 모든 함수와 연산자는 불변이어야 합니다. 다른 테이블에 대한 참조는 허용되지 않습니다.

<a id="SQL-CREATEFOREIGNTABLE-PARMS-SERVER"></a>`server_name`
:   외부 테이블에 사용할 기존 외부 서버의 이름입니다. 서버를 정의하는 방법에 관한 자세한 내용은 [CREATE SERVER](sql-createserver.md)를 참고하세요.

<a id="SQL-CREATEFOREIGNTABLE-PARMS-OPTION"></a>`OPTIONS ( option 'value' [, ...] )`
:   새 외부 테이블이나 그 열 가운데 하나와 연관시킬 옵션입니다. 허용되는 옵션 이름과 값은 외부 데이터 래퍼마다 다르며 외부 데이터 래퍼의 검증기 함수를 사용하여 검증합니다. 중복된 옵션 이름은 허용되지 않습니다(하지만 테이블 옵션과 열 옵션의 이름이 같은 것은 괜찮습니다).

## 참고 {#SQL-CREATEFOREIGNTABLE-NOTES}

외부 테이블에 대한 제약 조건(예: `CHECK`나 `NOT NULL` 절)은 코어 PostgreSQL 시스템이 강제하지 않으며, 대부분의 외부 데이터 래퍼도 강제하려고 하지 않습니다. 즉 제약 조건은 단순히 참이라고 가정됩니다. 그러한 강제는 외부 테이블을 통해 삽입되거나 갱신된 행에만 적용되고, 원격 서버에서 직접 수정하는 것과 같은 다른 방법으로 수정된 행에는 적용되지 않으므로 거의 의미가 없을 것입니다. 대신 외부 테이블에 연결된 제약 조건은 원격 서버가 강제하고 있는 제약 조건을 나타내야 합니다.

일부 특수 목적의 외부 데이터 래퍼는 자신이 접근하는 데이터에 대한 유일한 접근 메커니즘일 수 있으며, 그 경우 외부 데이터 래퍼 자체가 제약 조건을 강제하는 것이 적절할 수 있습니다. 하지만 래퍼의 문서에 그렇게 나와 있지 않으면 래퍼가 그렇게 한다고 가정해서는 안 됩니다.

PostgreSQL은 외부 테이블에 대한 제약 조건을 강제하려고 하지 않지만, 쿼리 최적화를 위해 제약 조건이 올바르다고 가정합니다. 외부 테이블에 선언된 제약 조건을 충족하지 않는 행이 보이면, 테이블에 대한 쿼리가 오류를 내거나 잘못된 답을 낼 수 있습니다. 제약 조건 정의가 실제와 일치하도록 하는 것은 사용자의 책임입니다.

!!! caution "Caution"

    외부 테이블을 파티션된 테이블의 파티션으로 사용할 때는 그 내용이 파티셔닝 규칙을 충족해야 한다는 암시적 제약 조건이 있습니다. 역시 이것이 참이도록 하는 것은 사용자의 책임이며, 원격 서버에 일치하는 제약 조건을 설치하는 것이 가장 좋은 방법입니다.

외부 테이블 파티션이 들어 있는 파티션된 테이블에서, 외부 데이터 래퍼가 튜플 라우팅을 지원하면 파티션 키 값을 변경하는 `UPDATE`로 행이 로컬 파티션에서 외부 테이블 파티션으로 이동할 수 있습니다. 하지만 현재 행을 외부 테이블 파티션에서 다른 파티션으로 이동하는 것은 가능하지 않습니다. 그렇게 해야 하는 `UPDATE`는 원격 서버가 파티셔닝 제약 조건을 제대로 강제한다고 가정하면 그 제약 조건 때문에 실패합니다.

생성된 열에도 비슷한 고려 사항이 적용됩니다. 저장되는 생성된 열은 로컬 PostgreSQL 서버에서 삽입이나 갱신 시 계산되어 외부 데이터 저장소에 쓰도록 외부 데이터 래퍼에 전달되지만, 외부 테이블에 대한 쿼리가 저장되는 생성된 열에 대해 생성 표현식과 일관된 값을 반환하도록 강제하지는 않습니다. 이 경우에도 쿼리 결과가 잘못될 수 있습니다.

## 예제 {#SQL-CREATEFOREIGNTABLE-EXAMPLES}

서버 `film_server`를 통해 접근할 외부 테이블 `films`를 만듭니다.

```sql
CREATE FOREIGN TABLE films (
    code        char(5) NOT NULL,
    title       varchar(40) NOT NULL,
    did         integer NOT NULL,
    date_prod   date,
    kind        varchar(10),
    len         interval hour to minute
)
SERVER film_server;
```

서버 `server_07`을 통해 접근할 외부 테이블 `measurement_y2016m07`을 범위로 파티션된 테이블 `measurement`의 파티션으로 만듭니다.

```sql
CREATE FOREIGN TABLE measurement_y2016m07
    PARTITION OF measurement FOR VALUES FROM ('2016-07-01') TO ('2016-08-01')
    SERVER server_07;
```

## 호환성 {#SQL-CREATEFOREIGNTABLE-COMPATIBILITY}

`CREATE FOREIGN TABLE` 명령은 대체로 SQL 표준을 따릅니다. 하지만 [`CREATE TABLE`](sql-createtable.md)과 마찬가지로 `NULL` 제약 조건과 열이 0개인 외부 테이블이 허용됩니다. 열 기본값을 지정하는 기능도 PostgreSQL 확장입니다. PostgreSQL이 정의한 형태의 테이블 상속은 표준이 아닙니다. 이 명령에서 지원하는 `LIKE` 절은 표준이 아닙니다.

## 함께 보기

-   [ALTER FOREIGN TABLE](sql-alterforeigntable.md)
-   [DROP FOREIGN TABLE](sql-dropforeigntable.md)
-   [CREATE TABLE](sql-createtable.md)
-   [CREATE SERVER](sql-createserver.md)
-   [IMPORT FOREIGN SCHEMA](sql-importforeignschema.md)
