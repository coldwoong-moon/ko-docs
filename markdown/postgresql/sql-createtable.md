<!-- 원문: https://www.postgresql.org/docs/19/sql-createtable.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# CREATE TABLE {#SQL-CREATETABLE}

CREATE TABLE: 새 테이블을 정의합니다

## 개요

```text
CREATE [ persistence_mode ] TABLE [ IF NOT EXISTS ] table_name ( [
  { column_name data_type [ column_storage ] [ column_compression ] [ COLLATE collation ] [ column_constraint [ ... ] ]
    | table_constraint
    | LIKE source_table [ like_option ... ] }
    [, ... ]
] )
[ INHERITS ( parent_table [, ... ] ) ]
[ PARTITION BY { RANGE | LIST | HASH } ( { column_name | ( expression ) } [ COLLATE collation ] [ opclass ] [, ... ] ) ]
[ USING method ]
[ WITH ( storage_parameter [= value] [, ... ] ) | WITHOUT OIDS ]
[ ON COMMIT { PRESERVE ROWS | DELETE ROWS | DROP } ]
[ TABLESPACE tablespace_name ]

CREATE [ persistence_mode ] TABLE [ IF NOT EXISTS ] table_name
    OF type_name [ (
  { column_name [ WITH OPTIONS ] [ column_constraint [ ... ] ]
    | table_constraint }
    [, ... ]
) ]
[ PARTITION BY { RANGE | LIST | HASH } ( { column_name | ( expression ) } [ COLLATE collation ] [ opclass ] [, ... ] ) ]
[ USING method ]
[ WITH ( storage_parameter [= value] [, ... ] ) | WITHOUT OIDS ]
[ ON COMMIT { PRESERVE ROWS | DELETE ROWS | DROP } ]
[ TABLESPACE tablespace_name ]

CREATE [ persistence_mode ] TABLE [ IF NOT EXISTS ] table_name
    PARTITION OF parent_table [ (
  { column_name [ WITH OPTIONS ] [ column_constraint [ ... ] ]
    | table_constraint }
    [, ... ]
) ] { FOR VALUES partition_bound_spec | DEFAULT }
[ PARTITION BY { RANGE | LIST | HASH } ( { column_name | ( expression ) } [ COLLATE collation ] [ opclass ] [, ... ] ) ]
[ USING method ]
[ WITH ( storage_parameter [= value] [, ... ] ) | WITHOUT OIDS ]
[ ON COMMIT { PRESERVE ROWS | DELETE ROWS | DROP } ]
[ TABLESPACE tablespace_name ]

where persistence_mode is:

{ [ GLOBAL | LOCAL ] { TEMPORARY | TEMP } } | UNLOGGED

and column_storage is:

STORAGE { PLAIN | EXTERNAL | EXTENDED | MAIN | DEFAULT }

and column_compression is:

COMPRESSION compression_method

and column_constraint is:

[ CONSTRAINT constraint_name ]
{ NOT NULL [ NO INHERIT ]  |
  NULL |
  CHECK ( expression ) [ NO INHERIT ] |
  DEFAULT default_expr |
  GENERATED ALWAYS AS ( generation_expr ) [ STORED | VIRTUAL ] |
  GENERATED { ALWAYS | BY DEFAULT } AS IDENTITY [ ( sequence_options ) ] |
  UNIQUE [ NULLS [ NOT ] DISTINCT ] index_parameters |
  PRIMARY KEY index_parameters |
  REFERENCES reftable [ ( refcolumn ) ] [ MATCH FULL | MATCH PARTIAL | MATCH SIMPLE ]
    [ ON DELETE referential_action ] [ ON UPDATE referential_action ] }
[ DEFERRABLE | NOT DEFERRABLE ] [ INITIALLY DEFERRED | INITIALLY IMMEDIATE ] [ ENFORCED | NOT ENFORCED ]

and table_constraint is:

[ CONSTRAINT constraint_name ]
{ CHECK ( expression ) [ NO INHERIT ] |
  NOT NULL column_name [ NO INHERIT ] |
  UNIQUE [ NULLS [ NOT ] DISTINCT ] ( column_name [, ... ] [, column_name WITHOUT OVERLAPS ] ) index_parameters |
  PRIMARY KEY ( column_name [, ... ] [, column_name WITHOUT OVERLAPS ] ) index_parameters |
  EXCLUDE [ USING index_method ] ( exclude_element WITH operator [, ... ] ) index_parameters [ WHERE ( predicate ) ] |
  FOREIGN KEY ( column_name [, ... ] [, PERIOD column_name ] ) REFERENCES reftable [ ( refcolumn [, ... ] [, PERIOD refcolumn ] ) ]
    [ MATCH FULL | MATCH PARTIAL | MATCH SIMPLE ] [ ON DELETE referential_action ] [ ON UPDATE referential_action ] }
[ DEFERRABLE | NOT DEFERRABLE ] [ INITIALLY DEFERRED | INITIALLY IMMEDIATE ] [ ENFORCED | NOT ENFORCED ]

and like_option is:

{ INCLUDING | EXCLUDING } { COMMENTS | COMPRESSION | CONSTRAINTS | DEFAULTS | GENERATED | IDENTITY | INDEXES | STATISTICS | STORAGE | ALL }

and partition_bound_spec is:

IN ( partition_bound_expr [, ...] ) |
FROM ( { partition_bound_expr | MINVALUE | MAXVALUE } [, ...] )
  TO ( { partition_bound_expr | MINVALUE | MAXVALUE } [, ...] ) |
WITH ( MODULUS numeric_literal, REMAINDER numeric_literal )

and index_parameters in UNIQUE, PRIMARY KEY, and EXCLUDE constraints are:

[ INCLUDE ( column_name [, ... ] ) ]
[ WITH ( storage_parameter [= value] [, ... ] ) ]
[ USING INDEX TABLESPACE tablespace_name ]

and exclude_element in an EXCLUDE constraint is:

{ column_name | ( expression ) } [ COLLATE collation ] [ opclass [ ( opclass_parameter = value [, ... ] ) ] ] [ ASC | DESC ] [ NULLS { FIRST | LAST } ]

and referential_action in a FOREIGN KEY/REFERENCES constraint is:

{ NO ACTION | RESTRICT | CASCADE | SET NULL [ ( column_name [, ... ] ) ] | SET DEFAULT [ ( column_name [, ... ] ) ] }
```

## 설명 {#SQL-CREATETABLE-DESCRIPTION}

`CREATE TABLE`은 현재 데이터베이스에 처음에는 비어 있는 새 테이블을 만듭니다. 테이블은 명령을 실행한 사용자가 소유합니다.

테이블의 지속성 특성은 지속성 모드에 따라 결정됩니다. 기본적으로 데이터는 영구적이며 충돌에 안전합니다. 요구 사항이 덜 엄격하고 더 나은 성능이 필요하면 테이블을 [임시](#SQL-CREATETABLE-TEMPORARY) 테이블이나 [로그를 남기지 않는](#SQL-CREATETABLE-UNLOGGED) 테이블로 지정할 수 있습니다.

스키마 이름이 주어지면(예: `CREATE TABLE myschema.mytable ...`) 테이블은 지정한 스키마에 만들어집니다. 그러지 않으면 현재 스키마에 만들어집니다. 임시 테이블은 특수한 스키마에 존재하므로, 임시 테이블을 만들 때는 스키마 이름을 지정할 수 없습니다. 테이블의 이름은 같은 스키마에 있는 다른 모든 릴레이션(테이블, 시퀀스, 인덱스, 뷰, 구체화된 뷰, 외부 테이블)의 이름과 달라야 합니다.

`CREATE TABLE`은 테이블의 한 행에 대응하는 복합 타입을 나타내는 데이터 타입도 자동으로 만듭니다. 따라서 테이블은 같은 스키마에 있는 기존 데이터 타입과 같은 이름을 가질 수 없습니다.

선택적 제약 조건 절은 삽입이나 갱신 작업이 성공하기 위해 새 행이나 갱신된 행이 만족해야 하는 제약 조건(검사)을 지정합니다. 제약 조건은 테이블의 유효한 값 집합을 다양한 방식으로 정의하는 데 도움을 주는 SQL 객체입니다.

제약 조건을 정의하는 방법에는 테이블 제약 조건과 열 제약 조건의 두 가지가 있습니다. 열 제약 조건은 열 정의의 일부로 정의됩니다. 테이블 제약 조건 정의는 특정 열에 묶이지 않으며 둘 이상의 열을 포함할 수 있습니다. 모든 열 제약 조건은 테이블 제약 조건으로도 쓸 수 있습니다. 열 제약 조건은 제약 조건이 한 열에만 영향을 줄 때 사용하는 표기상의 편의일 뿐입니다.

테이블을 만들 수 있으려면 모든 열 타입이나 `OF` 절의 타입에 대한 `USAGE` 권한이 각각 있어야 합니다.

## 매개변수

<a id="SQL-CREATETABLE-TEMPORARY"></a>`TEMPORARY` 또는 `TEMP`
:   지정하면 테이블이 임시 테이블로 만들어집니다. 임시 테이블은 세션이 끝날 때, 또는 선택적으로 현재 트랜잭션이 끝날 때(아래의 `ON COMMIT` 참고) 자동으로 삭제됩니다. 기본 search_path에는 임시 스키마가 먼저 포함되므로, 임시 테이블이 존재하는 동안 같은 이름의 기존 영구 테이블은 스키마로 한정한 이름으로 참조하지 않는 한 새 플랜에 선택되지 않습니다. 임시 테이블에 만든 인덱스도 자동으로 임시 인덱스가 됩니다.

    [autovacuum 데몬](routine-vacuuming.md#AUTOVACUUM)은 임시 테이블에 접근할 수 없으므로 임시 테이블을 vacuum하거나 분석할 수 없습니다. 따라서 적절한 vacuum과 분석 작업은 세션 SQL 명령으로 수행해야 합니다. 예를 들어 임시 테이블을 복잡한 쿼리에 사용할 예정이면, 테이블을 채운 후 임시 테이블에 `ANALYZE`를 실행하는 것이 좋습니다.

    선택적으로 `TEMPORARY`나 `TEMP` 앞에 `GLOBAL`이나 `LOCAL`을 쓸 수 있습니다. 이는 현재 PostgreSQL에서 아무런 차이가 없으며 더 이상 권장되지 않습니다. 아래의 [호환성](#SQL-CREATETABLE-COMPATIBILITY)을 참고하세요.

<a id="SQL-CREATETABLE-UNLOGGED"></a>`UNLOGGED`
:   지정하면 테이블이 로그를 남기지 않는 테이블로 만들어집니다. 로그를 남기지 않는 테이블에 쓴 데이터는 미리 쓰기 로그([28장](wal.md) 참고)에 기록되지 않으므로 일반 테이블보다 상당히 빠릅니다. 하지만 충돌에 안전하지 않습니다. 로그를 남기지 않는 테이블은 충돌이나 비정상 종료 후 자동으로 비워집니다. 로그를 남기지 않는 테이블의 내용은 대기 서버로 복제되지도 않습니다. 로그를 남기지 않는 테이블에 만든 인덱스도 자동으로 로그를 남기지 않습니다.

    이를 지정하면 로그를 남기지 않는 테이블과 함께 만들어지는 모든 시퀀스(식별 열이나 serial 열용)도 로그를 남기지 않는 시퀀스로 만들어집니다.

    이 형식은 파티션된 테이블에서 지원되지 않습니다.

<a id="SQL-CREATETABLE-PARMS-IF-NOT-EXISTS"></a>`IF NOT EXISTS`
:   같은 이름의 릴레이션이 이미 존재해도 오류를 발생시키지 않습니다. 이 경우 알림이 발생합니다. 기존 릴레이션이 만들어졌을 릴레이션과 비슷하다는 보장은 없다는 점에 유의하세요.

<a id="SQL-CREATETABLE-PARMS-TABLE-NAME"></a>`table_name`
:   만들 테이블의 이름(선택적으로 스키마로 한정)입니다.

<a id="SQL-CREATETABLE-PARMS-TYPE-NAME"></a>`OF type_name`
:   지정한 독립형 복합 타입(즉, [CREATE TYPE](sql-createtype.md)을 사용하여 만든 타입)에서 구조를 가져오는 *타입 있는 테이블*을 만듭니다. 하지만 새 복합 타입도 여전히 생성합니다. 테이블은 참조된 타입에 대한 의존성을 가지므로, 그 타입에 대한 연쇄적인 변경 및 삭제 동작이 테이블로 전파됩니다.

    타입 있는 테이블은 항상 파생된 타입과 같은 열 이름과 데이터 타입을 가지므로 추가 열을 지정할 수 없습니다. 하지만 `CREATE TABLE` 명령으로 테이블에 기본값과 제약 조건을 추가하고 저장소 매개변수를 지정할 수 있습니다.

<a id="SQL-CREATETABLE-PARMS-COLUMN-NAME"></a>`column_name`
:   새 테이블에 만들 열의 이름입니다.

<a id="SQL-CREATETABLE-PARMS-DATA-TYPE"></a>`data_type`
:   열의 데이터 타입입니다. 여기에는 배열 지정자가 포함될 수 있습니다. PostgreSQL이 지원하는 데이터 타입에 관한 자세한 정보는 [8장](datatype.md)을 참고하세요.

<a id="SQL-CREATETABLE-PARMS-COLLATE"></a>`COLLATE collation`
:   `COLLATE` 절은 열(콜레이션을 지원하는 데이터 타입이어야 함)에 콜레이션을 할당합니다. 지정하지 않으면 열 데이터 타입의 기본 콜레이션을 사용합니다.

<a id="SQL-CREATETABLE-PARMS-STORAGE"></a>`STORAGE { PLAIN | EXTERNAL | EXTENDED | MAIN | DEFAULT }`
:   이 절은 열의 저장 모드를 설정합니다. 이는 이 열을 인라인으로 보관할지 보조 TOAST 테이블에 보관할지, 그리고 데이터를 압축할지 여부를 제어합니다. `PLAIN`은 `integer`와 같은 고정 길이 값에 사용해야 하며 인라인이고 압축하지 않습니다. `MAIN`은 인라인이고 압축 가능한 데이터용입니다. `EXTERNAL`은 외부에 저장하고 압축하지 않는 데이터용이며, `EXTENDED`는 외부에 저장하고 압축하는 데이터용입니다. `DEFAULT`를 쓰면 저장 모드를 열 데이터 타입의 기본 모드로 설정합니다. `EXTENDED`는 `PLAIN`이 아닌 저장소를 지원하는 대부분의 데이터 타입에서 기본값입니다. `EXTERNAL`을 사용하면 매우 큰 `text`와 `bytea` 값에 대한 부분 문자열 연산이 더 빠르게 실행되지만 저장 공간이 늘어나는 대가가 따릅니다. 자세한 정보는 [66.2절](https://www.postgresql.org/docs/19/storage-toast.html)을 참고하세요.

<a id="SQL-CREATETABLE-PARMS-COMPRESSION"></a>`COMPRESSION compression_method`
:   `COMPRESSION` 절은 열의 압축 방법을 설정합니다. 압축은 가변 폭 데이터 타입에서만 지원되며, 열의 저장 모드가 `main`이나 `extended`일 때만 사용됩니다. (열 저장 모드에 관한 정보는 [ALTER TABLE](sql-altertable.md)을 참고하세요.) 파티션된 테이블에는 자체 저장소가 없으므로 이 속성을 설정해도 직접적인 효과는 없지만, 구성한 값은 새로 만들어지는 파티션이 상속합니다. 지원되는 압축 방법은 `pglz`와 `lz4`입니다. (`lz4`는 PostgreSQL을 빌드할 때 `--with-lz4`를 사용한 경우에만 사용할 수 있습니다.) 또한 `compression_method`를 `default`로 지정하여 기본 동작을 명시적으로 지정할 수 있으며, 이 경우 데이터를 삽입할 때 [default_toast_compression](runtime-config-client.md#GUC-DEFAULT-TOAST-COMPRESSION) 설정을 참조하여 사용할 방법을 결정합니다.

<a id="SQL-CREATETABLE-PARMS-INHERITS"></a>`INHERITS ( parent_table [, ... ] )`
:   선택적 `INHERITS` 절은 새 테이블이 모든 열을 자동으로 상속하는 테이블의 목록을 지정합니다. 부모 테이블은 일반 테이블이나 외부 테이블일 수 있습니다.

    `INHERITS`를 사용하면 새 자식 테이블과 부모 테이블 사이에 지속적인 관계가 만들어집니다. 부모에 대한 스키마 수정은 보통 자식에게도 전파되며, 기본적으로 자식 테이블의 데이터는 부모에 대한 스캔에 포함됩니다.

    같은 열 이름이 둘 이상의 부모 테이블에 존재하면, 각 부모 테이블에서 열의 데이터 타입이 일치하지 않는 한 오류가 보고됩니다. 충돌이 없으면 중복된 열이 병합되어 새 테이블에서 단일 열을 이룹니다. 새 테이블의 열 이름 목록에 상속되기도 하는 열 이름이 들어 있으면, 마찬가지로 데이터 타입이 상속된 열과 일치해야 하며 열 정의는 하나로 병합됩니다. 새 테이블이 열의 기본값을 명시적으로 지정하면, 이 기본값이 상속된 열 선언의 모든 기본값을 재정의합니다. 그러지 않으면 열의 기본값을 지정하는 모든 부모가 같은 기본값을 지정해야 하며, 그렇지 않으면 오류가 보고됩니다.

    `CHECK` 제약 조건은 본질적으로 열과 같은 방식으로 병합됩니다. 여러 부모 테이블이나 새 테이블 정의에 이름이 같은 `CHECK` 제약 조건이 들어 있으면, 이 제약 조건들은 모두 같은 체크 표현식을 가져야 하며, 그렇지 않으면 오류가 보고됩니다. 이름과 표현식이 같은 제약 조건은 하나의 복사본으로 병합됩니다. 부모에서 `NO INHERIT`로 표시된 제약 조건은 고려되지 않습니다. 새 테이블의 이름 없는 `CHECK` 제약 조건은 항상 고유한 이름이 선택되므로 절대 병합되지 않는다는 점에 주목하세요.

    열 `STORAGE` 설정도 부모 테이블에서 복사됩니다.

    부모 테이블의 열이 식별 열이어도 그 속성은 상속되지 않습니다. 원하면 자식 테이블의 열을 식별 열로 선언할 수 있습니다.

<a id="SQL-CREATETABLE-PARMS-PARTITION-BY"></a>`PARTITION BY { RANGE | LIST | HASH } ( { column_name | ( expression ) } [ opclass ] [, ...] )`
:   선택적 `PARTITION BY` 절은 테이블을 파티셔닝하는 전략을 지정합니다. 이렇게 만들어진 테이블을 *파티션된* 테이블이라고 합니다. 괄호로 묶은 열이나 표현식의 목록은 테이블의 *파티션 키*를 이룹니다. 범위 파티셔닝이나 해시 파티셔닝을 사용할 때는 파티션 키에 여러 열이나 표현식(최대 32개이지만, 이 한도는 PostgreSQL을 빌드할 때 변경할 수 있음)을 포함할 수 있지만, 목록 파티셔닝의 경우 파티션 키는 단일 열이나 표현식으로 구성되어야 합니다.

    범위 파티셔닝과 목록 파티셔닝에는 btree 연산자 클래스가 필요하고, 해시 파티셔닝에는 해시 연산자 클래스가 필요합니다. 연산자 클래스를 명시적으로 지정하지 않으면 적절한 타입의 기본 연산자 클래스를 사용합니다. 기본 연산자 클래스가 존재하지 않으면 오류가 발생합니다. 해시 파티셔닝을 사용할 때 사용하는 연산자 클래스는 지원 함수 2를 구현해야 합니다(자세한 내용은 [36.16.3절](xindex.md#XINDEX-SUPPORT) 참고).

    파티션된 테이블은 별도의 `CREATE TABLE` 명령을 사용하여 만드는 하위 테이블(파티션이라고 함)로 나뉩니다. 파티션된 테이블 자체는 비어 있습니다. 테이블에 삽입되는 데이터 행은 파티션 키의 열이나 표현식 값에 따라 파티션으로 라우팅됩니다. 새 행의 값과 일치하는 기존 파티션이 없으면 오류가 보고됩니다.

    테이블 파티셔닝에 관한 자세한 설명은 [5.13절](ddl-partitioning.md)을 참고하세요.

<a id="SQL-CREATETABLE-PARTITION"></a>`PARTITION OF parent_table { FOR VALUES partition_bound_spec | DEFAULT }`
:   테이블을 지정한 부모 테이블의 *파티션*으로 만듭니다. 테이블은 `FOR VALUES`를 사용하여 특정 값에 대한 파티션으로 만들거나 `DEFAULT`를 사용하여 기본 파티션으로 만들 수 있습니다. 부모 테이블에 존재하는 모든 인덱스, 제약 조건, 사용자 정의 행 수준 트리거가 새 파티션에 복제됩니다.

    `partition_bound_spec`은 부모 테이블의 파티셔닝 방법과 파티션 키에 대응해야 하며, 그 부모의 기존 파티션과 겹치지 않아야 합니다. `IN`을 사용하는 형식은 목록 파티셔닝에, `FROM`과 `TO`를 사용하는 형식은 범위 파티셔닝에, `WITH`를 사용하는 형식은 해시 파티셔닝에 사용됩니다.

    `partition_bound_expr`는 변수가 없는 모든 표현식입니다(서브쿼리, 윈도 함수, 집계 함수, 집합 반환 함수는 허용되지 않음). 데이터 타입은 대응하는 파티션 키 열의 데이터 타입과 일치해야 합니다. 표현식은 테이블을 만들 때 한 번 평가되므로 `CURRENT_TIMESTAMP`와 같은 변동성 표현식도 들어갈 수 있습니다.

    목록 파티션을 만들 때 `NULL`을 지정하여 파티션이 파티션 키 열이 null인 것을 허용함을 나타낼 수 있습니다. 하지만 주어진 부모 테이블에 그러한 목록 파티션이 둘 이상 있을 수 없습니다. 범위 파티션에는 `NULL`을 지정할 수 없습니다.

    범위 파티션을 만들 때 `FROM`으로 지정한 하한은 경계를 포함하고, `TO`로 지정한 상한은 경계를 포함하지 않습니다. 즉, `FROM` 목록에 지정한 값은 이 파티션에 대한 대응하는 파티션 키 열의 유효한 값이지만, `TO` 목록의 값은 그렇지 않습니다. 이 문장은 행 단위 비교([9.26.5절](functions-comparisons.md#ROW-WISE-COMPARISON))의 규칙에 따라 이해해야 한다는 점에 유의하세요. 예를 들어 `PARTITION BY RANGE (x,y)`가 주어졌을 때, 파티션 경계 `FROM (1, 2) TO (3, 4)`는 `x=1`이고 `y>=2`인 모든 값, `x=2`이고 null이 아닌 모든 `y`, `x=3`이고 `y<4`인 모든 값을 허용합니다.

    범위 파티션을 만들 때 특수 값 `MINVALUE`와 `MAXVALUE`를 사용하여 열 값에 하한이나 상한이 없음을 나타낼 수 있습니다. 예를 들어 `FROM (MINVALUE) TO (10)`을 사용하여 정의한 파티션은 10보다 작은 모든 값을 허용하고, `FROM (10) TO (MAXVALUE)`를 사용하여 정의한 파티션은 10보다 크거나 같은 모든 값을 허용합니다.

    둘 이상의 열이 관련된 범위 파티션을 만들 때는 하한의 일부로 `MAXVALUE`를, 상한의 일부로 `MINVALUE`를 사용하는 것도 의미가 있을 수 있습니다. 예를 들어 `FROM (0, MAXVALUE) TO (10, MAXVALUE)`를 사용하여 정의한 파티션은 첫 번째 파티션 키 열이 0보다 크고 10보다 작거나 같은 모든 행을 허용합니다. 마찬가지로 `FROM ('a', MINVALUE) TO ('b', MINVALUE)`를 사용하여 정의한 파티션은 첫 번째 파티션 키 열이 "a"로 시작하는 모든 행을 허용합니다.

    파티셔닝 경계의 한 열에 `MINVALUE`나 `MAXVALUE`를 사용하면, 이후의 모든 열에도 같은 값을 사용해야 한다는 점에 유의하세요. 예를 들어 `(10, MINVALUE, 0)`은 유효한 경계가 아니며, `(10, MINVALUE, MINVALUE)`로 써야 합니다.

    또한 `timestamp`와 같은 일부 요소 타입에는 저장할 수 있는 또 하나의 값일 뿐인 "무한대"라는 개념이 있다는 점에 유의하세요. 이는 저장할 수 있는 실제 값이 아니라 값에 한계가 없음을 나타내는 방법인 `MINVALUE`나 `MAXVALUE`와 다릅니다. `MAXVALUE`는 "무한대"를 포함한 다른 모든 값보다 크고, `MINVALUE`는 "음의 무한대"를 포함한 다른 모든 값보다 작다고 생각할 수 있습니다. 따라서 범위 `FROM ('infinity') TO (MAXVALUE)`는 빈 범위가 아니며, 정확히 하나의 값인 "무한대"를 저장할 수 있게 합니다.

    `DEFAULT`를 지정하면 테이블이 부모 테이블의 기본 파티션으로 만들어집니다. 이 옵션은 해시 파티션된 테이블에는 사용할 수 없습니다. 주어진 부모의 다른 어떤 파티션에도 맞지 않는 파티션 키 값은 기본 파티션으로 라우팅됩니다.

    테이블에 기존 `DEFAULT` 파티션이 있고 새 파티션을 추가하면, 기본 파티션에 새 파티션에 속해야 하는 행이 들어 있지 않은지 확인하기 위해 기본 파티션을 스캔해야 합니다. 기본 파티션에 행이 많이 들어 있으면 느릴 수 있습니다. 기본 파티션이 외부 테이블이거나, 새 파티션에 넣어야 하는 행이 들어 있을 수 없음을 증명하는 제약 조건이 있으면 스캔을 건너뜁니다.

    해시 파티션을 만들 때는 모듈러스와 나머지를 지정해야 합니다. 모듈러스는 양의 정수여야 하고, 나머지는 모듈러스보다 작은 음수가 아닌 정수여야 합니다. 일반적으로 해시 파티션된 테이블을 처음 설정할 때는 파티션 수와 같은 모듈러스를 선택하고, 모든 테이블에 같은 모듈러스와 서로 다른 나머지를 할당해야 합니다(아래의 예제 참고). 하지만 모든 파티션이 같은 모듈러스를 가질 필요는 없으며, 해시 파티션된 테이블의 파티션들에 나타나는 모든 모듈러스가 그다음으로 큰 모듈러스의 약수이기만 하면 됩니다. 이렇게 하면 모든 데이터를 한 번에 이동하지 않고도 파티션 수를 점진적으로 늘릴 수 있습니다. 예를 들어 각각 모듈러스가 8인 파티션 8개가 있는 해시 파티션된 테이블이 있는데, 파티션 수를 16개로 늘려야 한다고 가정해 보겠습니다. 모듈러스가 8인 파티션 가운데 하나를 분리하고, 키 공간의 같은 부분을 포함하는 모듈러스가 16인 새 파티션 두 개(하나는 나머지가 분리한 파티션의 나머지와 같고, 다른 하나는 나머지가 그 값에 8을 더한 것과 같음)를 만들고, 데이터로 다시 채울 수 있습니다. 그런 다음 모듈러스가 8인 파티션이 남지 않을 때까지 각 파티션에 대해 (아마도 나중에) 이를 반복할 수 있습니다. 각 단계에서 여전히 많은 양의 데이터 이동이 필요할 수 있지만, 완전히 새 테이블을 만들고 모든 데이터를 한 번에 이동해야 하는 것보다는 낫습니다.

    파티션은 자신이 속한 파티션된 테이블과 같은 열 이름과 타입을 가져야 합니다. 파티션된 테이블의 열 이름이나 타입에 대한 수정은 모든 파티션에 자동으로 전파됩니다. `CHECK` 제약 조건은 모든 파티션이 자동으로 상속하지만, 개별 파티션이 추가 `CHECK` 제약 조건을 지정할 수 있습니다. 부모와 이름 및 조건이 같은 추가 제약 조건은 부모 제약 조건과 병합됩니다. 기본값은 각 파티션에 대해 별도로 지정할 수 있습니다. 하지만 파티션된 테이블을 통해 튜플을 삽입할 때는 파티션의 기본값이 적용되지 않는다는 점에 유의하세요.

    파티션된 테이블에 삽입된 행은 올바른 파티션으로 자동으로 라우팅됩니다. 적합한 파티션이 존재하지 않으면 오류가 발생합니다.

    보통 테이블과 모든 상속 자식에 영향을 주는 `TRUNCATE`와 같은 작업은 모든 파티션으로 연쇄되지만, 개별 파티션에 수행할 수도 있습니다.

    `PARTITION OF`를 사용하여 파티션을 만들려면 부모 파티션된 테이블에 `ACCESS EXCLUSIVE` 잠금을 얻어야 한다는 점에 유의하세요. 마찬가지로 `DROP TABLE`로 파티션을 삭제하려면 부모 테이블에 `ACCESS EXCLUSIVE` 잠금을 얻어야 합니다. [`ALTER TABLE ATTACH/DETACH PARTITION`](sql-altertable.md)을 사용하여 더 약한 잠금으로 이 작업을 수행할 수 있으며, 그러면 파티션된 테이블에 대한 동시 작업의 방해를 줄일 수 있습니다.

<a id="SQL-CREATETABLE-PARMS-LIKE"></a>`LIKE source_table [ like_option ... ]`
:   `LIKE` 절은 새 테이블이 모든 열 이름, 데이터 타입, not-null 제약 조건을 자동으로 복사할 테이블을 지정합니다.

    `INHERITS`와 달리, 만들기가 완료되면 새 테이블과 원래 테이블은 완전히 분리됩니다. 원래 테이블의 변경은 새 테이블에 적용되지 않으며, 원래 테이블의 스캔에 새 테이블의 데이터를 포함할 수 없습니다.

    또한 `INHERITS`와 달리, `LIKE`로 복사한 열과 제약 조건은 이름이 비슷한 열과 제약 조건에 병합되지 않습니다. 같은 이름을 명시적으로 또는 다른 `LIKE` 절에서 지정하면 오류가 발생합니다.

    선택적 `like_option` 절은 원래 테이블의 추가 속성 가운데 무엇을 복사할지 지정합니다. `INCLUDING`을 지정하면 속성을 복사하고, `EXCLUDING`을 지정하면 속성을 생략합니다. `EXCLUDING`이 기본값입니다. 같은 종류의 객체에 대해 여러 번 지정하면 마지막 것을 사용합니다. 사용할 수 있는 옵션은 다음과 같습니다.

    <a id="SQL-CREATETABLE-PARMS-LIKE-OPT-COMMENTS"></a>`INCLUDING COMMENTS`
    :   복사된 열, 체크 제약 조건, not-null 제약 조건, 인덱스, 확장 통계의 주석을 복사합니다. 기본 동작은 주석을 제외하는 것이며, 그 결과 새 테이블의 대응하는 객체에는 주석이 없습니다.

    <a id="SQL-CREATETABLE-PARMS-LIKE-OPT-COMPRESSION"></a>`INCLUDING COMPRESSION`
    :   열의 압축 방법을 복사합니다. 기본 동작은 압축 방법을 제외하는 것이며, 그 결과 열은 기본 압축 방법을 갖습니다.

    <a id="SQL-CREATETABLE-PARMS-LIKE-OPT-CONSTRAINTS"></a>`INCLUDING CONSTRAINTS`
    :   `CHECK` 제약 조건을 복사합니다. 열 제약 조건과 테이블 제약 조건은 구분하지 않습니다. not-null 제약 조건은 항상 새 테이블에 복사됩니다.

    <a id="SQL-CREATETABLE-PARMS-LIKE-OPT-DEFAULTS"></a>`INCLUDING DEFAULTS`
    :   복사된 열 정의의 기본 표현식을 복사합니다. 그러지 않으면 기본 표현식이 복사되지 않으며, 그 결과 새 테이블의 복사된 열은 null 기본값을 갖습니다. `nextval`과 같은 데이터베이스 수정 함수를 호출하는 기본값을 복사하면 원래 테이블과 새 테이블 사이에 기능적 연결이 생길 수 있다는 점에 유의하세요.

    <a id="SQL-CREATETABLE-PARMS-LIKE-OPT-GENERATED"></a>`INCLUDING GENERATED`
    :   복사된 열 정의의 모든 생성 표현식과 저장형/가상 선택을 복사합니다. 기본적으로 새 열은 일반 기본 열이 됩니다.

    <a id="SQL-CREATETABLE-PARMS-LIKE-OPT-IDENTITY"></a>`INCLUDING IDENTITY`
    :   복사된 열 정의의 모든 식별 지정을 복사합니다. 새 테이블의 각 식별 열에 대해, 이전 테이블과 연결된 시퀀스와 별개인 새 시퀀스가 만들어집니다.

    <a id="SQL-CREATETABLE-PARMS-LIKE-OPT-INDEXES"></a>`INCLUDING INDEXES`
    :   원래 테이블의 인덱스와 `PRIMARY KEY`, `UNIQUE`, `EXCLUDE` 제약 조건이 새 테이블에 만들어집니다. 새 인덱스와 제약 조건의 이름은 원래 이름이 어떻게 지어졌는지에 관계없이 기본 규칙에 따라 선택됩니다. (이 동작은 새 인덱스에 대해 발생할 수 있는 중복 이름 실패를 피합니다.)

    <a id="SQL-CREATETABLE-PARMS-LIKE-OPT-STATISTICS"></a>`INCLUDING STATISTICS`
    :   확장 통계가 새 테이블에 복사됩니다.

    <a id="SQL-CREATETABLE-PARMS-LIKE-OPT-STORAGE"></a>`INCLUDING STORAGE`
    :   복사된 열 정의의 `STORAGE` 설정을 복사합니다. 기본 동작은 `STORAGE` 설정을 제외하는 것이며, 그 결과 새 테이블의 복사된 열은 타입별 기본 설정을 갖습니다. `STORAGE` 설정에 관한 자세한 내용은 [66.2절](https://www.postgresql.org/docs/19/storage-toast.html)을 참고하세요.

    <a id="SQL-CREATETABLE-PARMS-LIKE-OPT-ALL"></a>`INCLUDING ALL`
    :   `INCLUDING ALL`은 사용할 수 있는 모든 개별 옵션을 선택하는 축약 형식입니다. (`INCLUDING ALL` 뒤에 개별 `EXCLUDING` 절을 써서 일부 특정 옵션을 제외한 모든 것을 선택하면 유용할 수 있습니다.)

    `LIKE` 절은 뷰, 외부 테이블, 복합 타입에서 열 정의를 복사하는 데도 사용할 수 있습니다. 적용할 수 없는 옵션(예: 뷰에서의 `INCLUDING INDEXES`)은 무시됩니다.

<a id="SQL-CREATETABLE-PARMS-CONSTRAINT"></a>`CONSTRAINT constraint_name`
:   열 제약 조건이나 테이블 제약 조건의 선택적 이름입니다. 제약 조건을 위반하면 제약 조건 이름이 오류 메시지에 표시되므로, `col must be positive`와 같은 제약 조건 이름을 사용하여 클라이언트 애플리케이션에 유용한 제약 조건 정보를 전달할 수 있습니다. (공백이 들어 있는 제약 조건 이름을 지정하려면 큰따옴표가 필요합니다.) 제약 조건 이름을 지정하지 않으면 시스템이 이름을 생성합니다.

<a id="SQL-CREATETABLE-PARMS-NOT-NULL"></a>`NOT NULL [ NO INHERIT ]`
:   열에 null 값이 들어갈 수 없습니다.

    `NO INHERIT`로 표시된 제약 조건은 자식 테이블로 전파되지 않습니다.

<a id="SQL-CREATETABLE-PARMS-NULL"></a>`NULL`
:   열에 null 값이 들어갈 수 있습니다. 이것이 기본값입니다.

    이 절은 비표준 SQL 데이터베이스와의 호환성을 위해서만 제공됩니다. 새 애플리케이션에서는 사용하지 않는 것이 좋습니다.

<a id="SQL-CREATETABLE-PARMS-CHECK"></a>`CHECK ( expression ) [ NO INHERIT ]`
:   `CHECK` 절은 삽입이나 갱신 작업이 성공하기 위해 새 행이나 갱신된 행이 만족해야 하는, 불리언 결과를 산출하는 표현식을 지정합니다. TRUE나 UNKNOWN으로 평가되는 표현식은 성공합니다. 삽입이나 갱신 작업의 행 가운데 하나라도 FALSE 결과를 산출하면 오류 예외가 발생하고 삽입이나 갱신은 데이터베이스를 변경하지 않습니다. 열 제약 조건으로 지정한 체크 제약 조건은 그 열의 값만 참조해야 하지만, 테이블 제약 조건에 나타나는 표현식은 여러 열을 참조할 수 있습니다.

    현재 `CHECK` 표현식에는 서브쿼리가 들어갈 수 없으며 현재 행의 열이 아닌 변수를 참조할 수도 없습니다([5.5.1절](ddl-constraints.md#DDL-CONSTRAINTS-CHECK-CONSTRAINTS) 참고). 시스템 열 `tableoid`는 참조할 수 있지만 다른 시스템 열은 참조할 수 없습니다.

    `NO INHERIT`로 표시된 제약 조건은 자식 테이블로 전파되지 않습니다.

    테이블에 `CHECK` 제약 조건이 여러 개 있으면, `NOT NULL` 제약 조건을 확인한 후 각 행에 대해 이름의 알파벳순으로 검사합니다. (PostgreSQL 9.5 이전 버전에서는 `CHECK` 제약 조건에 특정한 실행 순서를 지키지 않았습니다.)

<a id="SQL-CREATETABLE-PARMS-DEFAULT"></a>`DEFAULT default_expr`
:   `DEFAULT` 절은 자신이 나타나는 열 정의의 열에 기본 데이터 값을 할당합니다. 값은 변수가 없는 모든 표현식입니다(특히 현재 테이블의 다른 열에 대한 상호 참조는 허용되지 않습니다). 서브쿼리도 허용되지 않습니다. 기본 표현식의 데이터 타입은 열의 데이터 타입과 일치해야 합니다.

    기본 표현식은 열의 값을 지정하지 않는 모든 삽입 작업에 사용됩니다. 열에 기본값이 없으면 기본값은 null입니다.

<a id="SQL-CREATETABLE-PARMS-GENERATED-STORED"></a>`GENERATED ALWAYS AS ( generation_expr ) [ STORED | VIRTUAL ]`
:   이 절은 열을 *생성된 열*로 만듭니다. 이 열에는 쓸 수 없으며, 읽으면 지정한 표현식의 결과가 반환됩니다.

    `VIRTUAL`을 지정하면 열은 읽을 때 계산되며 저장소를 차지하지 않습니다. `STORED`를 지정하면 열은 쓸 때 계산되어 디스크에 저장됩니다. `VIRTUAL`이 기본값입니다.

    생성 표현식은 테이블의 다른 열을 참조할 수 있지만 다른 생성된 열은 참조할 수 없습니다. 사용하는 모든 함수와 연산자는 불변이어야 합니다. 다른 테이블에 대한 참조는 허용되지 않습니다.

    가상 생성된 열은 사용자 정의 타입을 가질 수 없으며, 가상 생성된 열의 생성 표현식은 사용자 정의 함수나 타입을 참조하면 안 됩니다. 즉 내장 함수나 타입만 사용할 수 있습니다. 이는 연산자나 캐스트의 기반이 되는 함수나 타입처럼 간접적인 경우에도 적용됩니다. (이 제한은 저장형 생성된 열에는 없습니다.)

<a id="SQL-CREATETABLE-PARMS-GENERATED-IDENTITY"></a>`GENERATED { ALWAYS | BY DEFAULT } AS IDENTITY [ ( sequence_options ) ]`
:   이 절은 열을 *식별 열*로 만듭니다. 이 열에는 암시적 시퀀스가 연결되며, 새로 삽입된 행에서 열은 자동으로 연결된 시퀀스의 값을 갖습니다. 그러한 열은 암시적으로 `NOT NULL`입니다.

    `ALWAYS`와 `BY DEFAULT` 절은 `INSERT`와 `UPDATE` 명령에서 사용자가 명시적으로 지정한 값을 처리하는 방법을 결정합니다.

    `INSERT` 명령에서 `ALWAYS`를 선택하면 `INSERT` 문이 `OVERRIDING SYSTEM VALUE`를 지정한 경우에만 사용자가 지정한 값을 받아들입니다. `BY DEFAULT`를 선택하면 사용자가 지정한 값이 우선합니다. 자세한 내용은 [INSERT](sql-insert.md)를 참고하세요. (`COPY` 명령에서는 이 설정에 관계없이 항상 사용자가 지정한 값을 사용합니다.)

    `UPDATE` 명령에서 `ALWAYS`를 선택하면 열을 `DEFAULT`가 아닌 값으로 갱신하는 것이 거부됩니다. `BY DEFAULT`를 선택하면 열을 정상적으로 갱신할 수 있습니다. (`UPDATE` 명령에는 `OVERRIDING` 절이 없습니다.)

    선택적 `sequence_options` 절을 사용하여 시퀀스의 매개변수를 재정의할 수 있습니다. 사용할 수 있는 옵션에는 [CREATE SEQUENCE](sql-createsequence.md)에 표시된 옵션과, 시퀀스의 이름과 지속성 수준을 선택할 수 있게 하는 `SEQUENCE NAME name`, `LOGGED`, `UNLOGGED`가 포함됩니다. `SEQUENCE NAME`이 없으면 시스템이 시퀀스에 사용되지 않은 이름을 선택합니다. `LOGGED`나 `UNLOGGED`가 없으면 시퀀스는 테이블과 같은 지속성 수준을 갖습니다.

<a id="SQL-CREATETABLE-PARMS-UNIQUE"></a>`UNIQUE [ NULLS [ NOT ] DISTINCT ]`(열 제약 조건)
`UNIQUE [ NULLS [ NOT ] DISTINCT ] ( column_name [, ... ] [, column_name WITHOUT OVERLAPS ] )` [ `INCLUDE ( column_name [, ...])` ] (테이블 제약 조건)
:   `UNIQUE` 제약 조건은 테이블의 하나 이상의 열로 이루어진 그룹에 고유한 값만 들어갈 수 있도록 지정합니다. 고유 테이블 제약 조건의 동작은 고유 열 제약 조건과 같으며, 여러 열에 걸칠 수 있는 기능이 추가됩니다. 따라서 이 제약 조건은 어떤 두 행이든 이 열들 가운데 적어도 하나에서 달라야 함을 강제합니다.

    마지막 열에 `WITHOUT OVERLAPS` 옵션을 지정하면 그 열은 같음 대신 겹침을 확인합니다. 이 경우 제약 조건의 다른 열은 중복된 값이 `WITHOUT OVERLAPS` 열에서 겹치지 않는 한 중복을 허용합니다. (열이 날짜나 타임스탬프의 범위이면 이를 시간 키라고도 하지만, PostgreSQL은 어떤 기본 타입에 대한 범위든 허용합니다.) 사실상 그러한 제약 조건은 `UNIQUE` 제약 조건이 아니라 `EXCLUDE` 제약 조건으로 강제됩니다. 따라서 예를 들어 `UNIQUE (id, valid_at WITHOUT OVERLAPS)`는 `EXCLUDE USING GIST (id WITH =, valid_at WITH &&)`처럼 동작합니다. `WITHOUT OVERLAPS` 열은 범위 타입이나 다중 범위 타입이어야 합니다. 빈 범위/다중 범위는 허용되지 않습니다. 제약 조건의 `WITHOUT OVERLAPS`가 아닌 열은 GiST 인덱스에서 같은지 비교할 수 있는 모든 타입일 수 있습니다. 기본적으로 범위 타입만 지원되지만, [btree_gist](btree-gist.md) 확장을 추가하면 다른 타입을 사용할 수 있습니다(이것이 이 기능을 사용하는 예상된 방법입니다).

    고유 제약 조건의 목적상, `NULLS NOT DISTINCT`를 지정하지 않는 한 null 값은 서로 같은 것으로 간주되지 않습니다.

    각 고유 제약 조건은 테이블에 정의된 다른 고유 제약 조건이나 기본 키 제약 조건이 지정한 열 집합과 다른 열 집합을 지정해야 합니다. (그러지 않으면 중복된 고유 제약 조건은 버려집니다.)

    다단계 파티션 계층에 고유 제약 조건을 설정할 때는 대상 파티션된 테이블의 파티션 키에 있는 모든 열과 모든 하위 파티션된 테이블의 파티션 키에 있는 모든 열을 제약 조건 정의에 포함해야 합니다.

    고유 제약 조건을 추가하면 제약 조건에 사용된 열이나 열 그룹에 고유 btree 인덱스가 자동으로 만들어집니다. 하지만 제약 조건에 `WITHOUT OVERLAPS` 절이 포함되어 있으면 GiST 인덱스를 사용합니다. 만들어진 인덱스는 고유 제약 조건과 같은 이름을 갖습니다.

    선택적 `INCLUDE` 절은 단순한 "페이로드"인 하나 이상의 열을 그 인덱스에 추가합니다. 이 열에는 고유성이 강제되지 않으며, 이 열을 기준으로 인덱스를 검색할 수 없습니다. 하지만 인덱스 전용 스캔으로 이 열을 가져올 수 있습니다. 제약 조건이 포함된 열에 강제되지는 않지만 여전히 그 열에 의존한다는 점에 유의하세요. 따라서 그런 열에 대한 일부 작업(예: `DROP COLUMN`)은 제약 조건과 인덱스의 연쇄 삭제를 일으킬 수 있습니다.

<a id="SQL-CREATETABLE-PARMS-PRIMARY-KEY"></a>`PRIMARY KEY`(열 제약 조건)
`PRIMARY KEY ( column_name [, ... ] [, column_name WITHOUT OVERLAPS ] )` [ `INCLUDE ( column_name [, ...])` ] (테이블 제약 조건)
:   `PRIMARY KEY` 제약 조건은 테이블의 열 하나 또는 여러 개에 고유하고(중복되지 않고) null이 아닌 값만 들어갈 수 있도록 지정합니다. 열 제약 조건이든 테이블 제약 조건이든, 한 테이블에는 기본 키를 하나만 지정할 수 있습니다.

    기본 키 제약 조건은 같은 테이블에 정의된 모든 고유 제약 조건이 지정한 열 집합과 다른 열 집합을 지정해야 합니다. (그러지 않으면 고유 제약 조건은 중복이므로 버려집니다.)

    `PRIMARY KEY`는 `UNIQUE`와 `NOT NULL`의 조합과 같은 데이터 제약 조건을 강제합니다. 하지만 열 집합을 기본 키로 식별하면 스키마 설계에 관한 메타데이터도 제공됩니다. 기본 키는 다른 테이블이 이 열 집합을 행의 고유 식별자로 신뢰할 수 있음을 의미하기 때문입니다.

    파티션된 테이블에 지정하면 `PRIMARY KEY` 제약 조건에는 앞에서 `UNIQUE` 제약 조건에 대해 설명한 제한이 똑같이 적용됩니다.

    `PRIMARY KEY` 제약 조건을 추가하면 제약 조건에 사용된 열이나 열 그룹에 고유 btree 인덱스가 자동으로 만들어지며, `WITHOUT OVERLAPS`를 지정했으면 GiST 인덱스가 만들어집니다.

    선택적 `INCLUDE` 절은 단순한 "페이로드"인 하나 이상의 열을 그 인덱스에 추가합니다. 이 열에는 고유성이 강제되지 않으며, 이 열을 기준으로 인덱스를 검색할 수 없습니다. 하지만 인덱스 전용 스캔으로 이 열을 가져올 수 있습니다. 제약 조건이 포함된 열에 강제되지는 않지만 여전히 그 열에 의존한다는 점에 유의하세요. 따라서 그런 열에 대한 일부 작업(예: `DROP COLUMN`)은 제약 조건과 인덱스의 연쇄 삭제를 일으킬 수 있습니다.

<a id="SQL-CREATETABLE-EXCLUDE"></a>`EXCLUDE [ USING index_method ] ( exclude_element WITH operator [, ... ] ) index_parameters [ WHERE ( predicate ) ]`
:   `EXCLUDE` 절은 배제 제약 조건을 정의합니다. 이는 어떤 두 행을 지정한 열이나 표현식에 대해 지정한 연산자를 사용하여 비교하더라도 이 비교들이 모두 `TRUE`를 반환하지는 않도록 보장합니다. 지정한 모든 연산자가 같은지 검사하면 이는 `UNIQUE` 제약 조건과 동등하지만, 일반 고유 제약 조건이 더 빠릅니다. 하지만 배제 제약 조건은 단순한 같음보다 더 일반적인 제약 조건을 지정할 수 있습니다. 예를 들어 `&&` 연산자를 사용하여 테이블의 어떤 두 행에도 겹치는 원([8.8절](datatype-geometric.md) 참고)이 들어 있지 않다는 제약 조건을 지정할 수 있습니다. 연산자는 교환 가능해야 합니다.

    배제 제약 조건은 제약 조건과 같은 이름의 인덱스를 사용하여 구현되므로, 지정한 각 연산자는 인덱스 접근 메서드 `index_method`에 대한 적절한 연산자 클래스([11.10절](indexes-opclass.md) 참고)와 연결되어 있어야 합니다. 각 `exclude_element`는 인덱스의 열을 정의하므로 선택적으로 콜레이션, 연산자 클래스, 연산자 클래스 매개변수, 정렬 옵션을 지정할 수 있습니다. 이는 [CREATE INDEX](sql-createindex.md)에 자세히 설명되어 있습니다.

    접근 메서드는 `amgettuple`을 지원해야 합니다([63장](https://www.postgresql.org/docs/19/indexam.html) 참고). 현재 이는 GIN을 사용할 수 없음을 의미합니다. 허용되기는 하지만, 배제 제약 조건에 B-tree나 해시 인덱스를 사용하는 것은 일반 고유 제약 조건이 더 잘하는 일 외에는 아무것도 하지 않으므로 별 의미가 없습니다. 따라서 실제로 접근 메서드는 항상 GiST나 SP-GiST입니다.

    `predicate`를 사용하면 테이블의 부분 집합에 배제 제약 조건을 지정할 수 있습니다. 내부적으로 이는 부분 인덱스를 만듭니다. 술어 주위에 괄호가 필요하다는 점에 유의하세요.

    다단계 파티션 계층에 배제 제약 조건을 설정할 때는 대상 파티션된 테이블의 파티션 키에 있는 모든 열과 모든 하위 파티션된 테이블의 파티션 키에 있는 모든 열을 제약 조건 정의에 포함해야 합니다. 또한 그 열들은 같음 연산자를 사용하여 비교해야 합니다. 이러한 제한은 충돌할 수 있는 행이 같은 파티션에 존재하도록 보장합니다. 제약 조건은 어떤 파티션 키에도 속하지 않는 다른 열도 참조할 수 있으며, 그 열은 적절한 어떤 연산자로든 비교할 수 있습니다.

<a id="SQL-CREATETABLE-PARMS-REFERENCES"></a>`REFERENCES reftable [ ( refcolumn ) ] [ MATCH matchtype ] [ ON DELETE referential_action ] [ ON UPDATE referential_action ]`(열 제약 조건)
`FOREIGN KEY ( column_name [, ... ] [, PERIOD column_name ] ) REFERENCES reftable [ ( refcolumn [, ... ] [, PERIOD refcolumn ] ) ] [ MATCH matchtype ] [ ON DELETE referential_action ] [ ON UPDATE referential_action ]`(테이블 제약 조건)
:   이 절들은 외래 키 제약 조건을 지정합니다. 이 제약 조건은 새 테이블의 하나 이상의 열로 이루어진 그룹에 참조되는 테이블의 어떤 행의 참조되는 열 값과 일치하는 값만 들어가야 한다고 요구합니다. `refcolumn` 목록을 생략하면 `reftable`의 기본 키를 사용합니다. 그러지 않으면 `refcolumn` 목록은 지연할 수 없는 고유 제약 조건이나 기본 키 제약 조건의 열을 참조하거나 부분 인덱스가 아닌 고유 인덱스의 열이어야 합니다.

    마지막 열에 `PERIOD`를 표시하면 특별한 방식으로 취급됩니다. `PERIOD`가 아닌 열(적어도 하나 있어야 함)은 같은지 비교하지만 `PERIOD` 열은 그렇지 않습니다. 대신 참조되는 테이블에 (키의 `PERIOD`가 아닌 부분을 기준으로) 일치하는 레코드가 있고, 그 레코드들의 `PERIOD` 값을 합친 것이 참조하는 레코드의 값을 완전히 포함하면 제약 조건이 만족된 것으로 간주합니다. 즉, 참조는 전체 기간 동안 참조 대상을 가져야 합니다. 이 열은 범위 타입이나 다중 범위 타입이어야 합니다. 또한 참조되는 테이블에는 `WITHOUT OVERLAPS`로 선언된 기본 키나 고유 제약 조건이 있어야 합니다. 마지막으로, 외래 키에 PERIOD `column_name` 지정이 있으면 대응하는 `refcolumn`(있는 경우)에도 `PERIOD`를 표시해야 합니다. `refcolumn` 절을 생략하여 reftable의 기본 키 제약 조건이 선택되면, 기본 키의 마지막 열에 `WITHOUT OVERLAPS`가 표시되어 있어야 합니다.

    참조하는 열과 참조되는 열의 각 쌍이 콜레이션을 지원하는 데이터 타입이면, 콜레이션은 둘 다 결정적이거나 둘 다 같아야 합니다. 이렇게 하면 두 열이 일관된 같음 개념을 갖게 됩니다.

    사용자에게는 참조되는 테이블(전체 테이블이나 참조되는 특정 열)에 대한 `REFERENCES` 권한이 있어야 합니다. 외래 키 제약 조건을 추가하려면 참조되는 테이블에 대한 `SHARE ROW EXCLUSIVE` 잠금이 필요합니다. 임시 테이블과 영구 테이블 사이에는 외래 키 제약 조건을 정의할 수 없다는 점에 유의하세요.

    참조하는 열에 삽입된 값은 주어진 일치 유형을 사용하여 참조되는 테이블과 참조되는 열의 값과 일치하는지 확인합니다. 일치 유형에는 `MATCH FULL`, `MATCH PARTIAL`, `MATCH SIMPLE`(기본값)의 세 가지가 있습니다. `MATCH FULL`은 모든 외래 키 열이 null이 아닌 한 다중 열 외래 키의 한 열이 null인 것을 허용하지 않습니다. 모두 null이면 행이 참조되는 테이블에서 일치하는 것을 가질 필요가 없습니다. `MATCH SIMPLE`은 외래 키 열 가운데 어느 것이든 null인 것을 허용합니다. 하나라도 null이면 행이 참조되는 테이블에서 일치하는 것을 가질 필요가 없습니다. `MATCH PARTIAL`은 아직 구현되지 않았습니다. (물론 참조하는 열에 `NOT NULL` 제약 조건을 적용하여 이런 경우가 생기지 않게 할 수 있습니다.)

    또한 참조되는 열의 데이터가 변경되면 이 테이블 열의 데이터에 특정 동작이 수행됩니다. `ON DELETE` 절은 참조되는 테이블에서 참조되는 행이 삭제될 때 수행할 동작을 지정합니다. 마찬가지로 `ON UPDATE` 절은 참조되는 테이블에서 참조되는 열이 새 값으로 갱신될 때 수행할 동작을 지정합니다. 행이 갱신되었지만 참조되는 열이 실제로 변경되지 않았으면 아무 동작도 수행하지 않습니다. 참조 동작은 제약 조건이 지연되더라도 데이터 변경 명령의 일부로 실행됩니다. 각 절에 사용할 수 있는 동작은 다음과 같습니다.

    <a id="SQL-CREATETABLE-PARMS-REFERENCES-REFACT-NO-ACTION"></a>`NO ACTION`
    :   삭제나 갱신이 외래 키 제약 조건 위반을 만들면 오류를 발생시킵니다. 제약 조건이 지연되면, 제약 조건을 확인할 때 참조하는 행이 여전히 존재하는 경우 이 오류가 발생합니다. 이것이 기본 동작입니다.

    <a id="SQL-CREATETABLE-PARMS-REFERENCES-REFACT-RESTRICT"></a>`RESTRICT`
    :   삭제하거나 갱신할 행이 참조하는 테이블의 행과 일치하면 오류를 발생시킵니다. 이는 동작 이후의 상태가 외래 키 제약 조건을 위반하지 않더라도 동작을 막습니다. 특히 참조되는 행을 구별되지만 같다고 비교되는 값으로 갱신하는 것을 막습니다. (하지만 열을 같은 값으로 갱신하는 "아무 효과 없는" 갱신은 막지 않습니다.)

        시간 외래 키에서는 이 옵션이 지원되지 않습니다.

    <a id="SQL-CREATETABLE-PARMS-REFERENCES-REFACT-CASCADE"></a>`CASCADE`
    :   각각 삭제된 행을 참조하는 모든 행을 삭제하거나, 참조하는 열의 값을 참조되는 열의 새 값으로 갱신합니다.

        시간 외래 키에서는 이 옵션이 지원되지 않습니다.

    <a id="SQL-CREATETABLE-PARMS-REFERENCES-REFACT-SET-NULL"></a>`SET NULL [ ( column_name [, ... ] ) ]`
    :   참조하는 모든 열이나 참조하는 열 가운데 지정한 부분 집합을 null로 설정합니다. 열의 부분 집합은 `ON DELETE` 동작에만 지정할 수 있습니다.

        시간 외래 키에서는 이 옵션이 지원되지 않습니다.

    <a id="SQL-CREATETABLE-PARMS-REFERENCES-REFACT-SET-DEFAULT"></a>`SET DEFAULT [ ( column_name [, ... ] ) ]`
    :   참조하는 모든 열이나 참조하는 열 가운데 지정한 부분 집합을 기본값으로 설정합니다. 열의 부분 집합은 `ON DELETE` 동작에만 지정할 수 있습니다. (기본값이 null이 아니면 참조되는 테이블에 기본값과 일치하는 행이 있어야 하며, 없으면 작업이 실패합니다.)

        시간 외래 키에서는 이 옵션이 지원되지 않습니다.

    참조되는 열이 자주 변경되면 참조하는 열에 인덱스를 추가하여 외래 키 제약 조건과 연결된 참조 동작을 더 효율적으로 수행할 수 있게 하는 것이 좋을 수 있습니다.

<a id="SQL-CREATETABLE-PARMS-DEFERRABLE"></a>`DEFERRABLE`
`NOT DEFERRABLE`
:   제약 조건을 지연할 수 있는지 제어합니다. 지연할 수 없는 제약 조건은 모든 명령 직후에 확인됩니다. 지연할 수 있는 제약 조건의 확인은 ([`SET CONSTRAINTS`](sql-set-constraints.md) 명령을 사용하여) 트랜잭션이 끝날 때까지 미룰 수 있습니다. `NOT DEFERRABLE`이 기본값입니다. 현재 `UNIQUE`, `PRIMARY KEY`, `EXCLUDE`, `REFERENCES`(외래 키) 제약 조건만 이 절을 받아들입니다. `NOT NULL`과 `CHECK` 제약 조건은 지연할 수 없습니다. 지연할 수 있는 제약 조건은 `ON CONFLICT` 절이 포함된 `INSERT` 문에서 충돌 중재자로 사용할 수 없다는 점에 유의하세요.

<a id="SQL-CREATETABLE-PARMS-INITIALLY"></a>`INITIALLY IMMEDIATE`
`INITIALLY DEFERRED`
:   제약 조건이 지연 가능하면 이 절은 제약 조건을 확인하는 기본 시점을 지정합니다. 제약 조건이 `INITIALLY IMMEDIATE`이면 각 문 이후에 확인됩니다. 이것이 기본값입니다. 제약 조건이 `INITIALLY DEFERRED`이면 트랜잭션이 끝날 때만 확인됩니다. 제약 조건 확인 시점은 [`SET CONSTRAINTS`](sql-set-constraints.md) 명령으로 변경할 수 있습니다.

<a id="SQL-CREATETABLE-PARMS-ENFORCED"></a>`ENFORCED`
`NOT ENFORCED`
:   제약 조건이 `ENFORCED`이면 데이터베이스 시스템은 적절한 시점(각 문 이후나 트랜잭션이 끝날 때 가운데 적절한 때)에 제약 조건을 확인하여 제약 조건이 만족되도록 보장합니다. 이것이 기본값입니다. 제약 조건이 `NOT ENFORCED`이면 데이터베이스 시스템은 제약 조건을 확인하지 않습니다. 이 경우 제약 조건이 만족되도록 하는 것은 애플리케이션 코드의 책임입니다. 데이터베이스 시스템은 결과의 정확성에 영향을 주지 않는 최적화 결정에서 데이터가 실제로 제약 조건을 만족한다고 여전히 가정할 수 있습니다.

    `NOT ENFORCED` 제약 조건은 실행 시간에 제약 조건을 실제로 확인하는 비용이 너무 크면 문서로서 유용할 수 있습니다.

    이는 현재 외래 키와 `CHECK` 제약 조건에서만 지원됩니다.

<a id="SQL-CREATETABLE-METHOD"></a>`USING method`
:   이 선택적 절은 새 테이블의 내용을 저장하는 데 사용할 테이블 접근 메서드를 지정합니다. 이 메서드는 `TABLE` 타입의 접근 메서드여야 합니다. 자세한 정보는 [62장](https://www.postgresql.org/docs/19/tableam.html)을 참고하세요. 이 옵션을 지정하지 않으면 새 테이블에 기본 테이블 접근 메서드가 선택됩니다. 자세한 정보는 [default_table_access_method](runtime-config-client.md#GUC-DEFAULT-TABLE-ACCESS-METHOD)를 참고하세요.

    파티션을 만들 때 테이블 접근 메서드는 파티션된 테이블에 설정된 접근 메서드가 있으면 그것입니다.

<a id="SQL-CREATETABLE-PARMS-WITH"></a>`WITH ( storage_parameter [= value] [, ... ] )`
:   이 절은 테이블이나 인덱스의 선택적 저장소 매개변수를 지정합니다. 자세한 정보는 아래의 [저장소 매개변수](#SQL-CREATETABLE-STORAGE-PARAMETERS)를 참고하세요. 하위 호환성을 위해 테이블의 `WITH` 절에는 새 테이블의 행에 OID(객체 식별자)가 들어 있지 않아야 함을 지정하는 `OIDS=FALSE`도 포함할 수 있습니다. `OIDS=TRUE`는 더 이상 지원되지 않습니다.

<a id="SQL-CREATETABLE-PARMS-WITHOUT-OIDS"></a>`WITHOUT OIDS`
:   이는 테이블을 `WITHOUT OIDS`로 선언하는 하위 호환 구문입니다. `WITH OIDS`로 테이블을 만드는 것은 더 이상 지원되지 않습니다.

<a id="SQL-CREATETABLE-PARMS-ON-COMMIT"></a>`ON COMMIT`
:   트랜잭션 블록이 끝날 때 임시 테이블의 동작은 `ON COMMIT`을 사용하여 제어할 수 있습니다. 세 가지 옵션은 다음과 같습니다.

    <a id="SQL-CREATETABLE-PARMS-ON-COMMIT-PRESERVE-ROWS"></a>`PRESERVE ROWS`
    :   트랜잭션이 끝날 때 특별한 동작을 수행하지 않습니다. 이것이 기본 동작입니다.

    <a id="SQL-CREATETABLE-PARMS-ON-COMMIT-DELETE-ROWS"></a>`DELETE ROWS`
    :   각 트랜잭션 블록이 끝날 때 임시 테이블의 모든 행을 삭제합니다. 본질적으로 커밋할 때마다 자동 [`TRUNCATE`](sql-truncate.md)가 수행됩니다. 파티션된 테이블에 사용하면 파티션으로 연쇄되지 않습니다.

    <a id="SQL-CREATETABLE-PARMS-ON-COMMIT-DROP"></a>`DROP`
    :   현재 트랜잭션 블록이 끝날 때 임시 테이블을 삭제합니다. 파티션된 테이블에 사용하면 이 동작은 그 파티션을 삭제하고, 상속 자식이 있는 테이블에 사용하면 종속된 자식을 삭제합니다.

<a id="SQL-CREATETABLE-TABLESPACE"></a>`TABLESPACE tablespace_name`
:   `tablespace_name`은 새 테이블을 만들 테이블스페이스의 이름입니다. 지정하지 않으면 [default_tablespace](runtime-config-client.md#GUC-DEFAULT-TABLESPACE)를 참조하고, 테이블이 임시 테이블이면 [temp_tablespaces](runtime-config-client.md#GUC-TEMP-TABLESPACES)를 참조합니다. 파티션된 테이블의 경우 테이블 자체에는 저장소가 필요하지 않으므로, 다른 테이블스페이스를 명시적으로 지정하지 않으면 지정한 테이블스페이스가 새로 만들어지는 파티션에 사용할 기본 테이블스페이스로서 `default_tablespace`를 재정의합니다.

<a id="SQL-CREATETABLE-PARMS-USING-INDEX-TABLESPACE"></a>`USING INDEX TABLESPACE tablespace_name`
:   이 절을 사용하면 `UNIQUE`, `PRIMARY KEY`, `EXCLUDE` 제약 조건과 연결된 인덱스를 만들 테이블스페이스를 선택할 수 있습니다. 지정하지 않으면 [default_tablespace](runtime-config-client.md#GUC-DEFAULT-TABLESPACE)를 참조하고, 테이블이 임시 테이블이면 [temp_tablespaces](runtime-config-client.md#GUC-TEMP-TABLESPACES)를 참조합니다.

### 저장소 매개변수 {#SQL-CREATETABLE-STORAGE-PARAMETERS}

`WITH` 절은 테이블과, `UNIQUE`, `PRIMARY KEY`, `EXCLUDE` 제약 조건과 연결된 인덱스의 *저장소 매개변수*를 지정할 수 있습니다. 인덱스의 저장소 매개변수는 [CREATE INDEX](sql-createindex.md)에 문서화되어 있습니다. 현재 테이블에 사용할 수 있는 저장소 매개변수는 아래에 나열되어 있습니다. 이 매개변수 가운데 상당수에는 표시된 것처럼 이름이 같고 앞에 `toast.`가 붙은 추가 매개변수가 있으며, 이는 테이블의 보조 TOAST 테이블(있는 경우)의 동작을 제어합니다(TOAST에 관한 자세한 정보는 [66.2절](https://www.postgresql.org/docs/19/storage-toast.html) 참고). 테이블 매개변수 값을 설정하고 동등한 `toast.` 매개변수를 설정하지 않으면 TOAST 테이블은 테이블의 매개변수 값을 사용합니다. 파티션된 테이블에 이 매개변수를 지정하는 것은 지원되지 않지만, 개별 리프 파티션에는 지정할 수 있습니다.

<a id="RELOPTION-FILLFACTOR"></a>`fillfactor` (`integer`)
:   테이블의 fillfactor는 10에서 100 사이의 백분율입니다. 100(완전히 채우기)이 기본값입니다. 더 작은 fillfactor를 지정하면 `INSERT` 작업은 테이블 페이지를 지정한 백분율까지만 채우고, 각 페이지의 남은 공간은 그 페이지의 행을 갱신하기 위해 예약됩니다. 이렇게 하면 `UPDATE`가 행의 갱신된 복사본을 원본과 같은 페이지에 배치할 기회를 얻습니다. 이는 다른 페이지에 배치하는 것보다 더 효율적이며 [힙 전용 튜플 갱신](https://www.postgresql.org/docs/19/storage-hot.html)의 가능성을 높입니다. 항목이 절대 갱신되지 않는 테이블에는 완전히 채우는 것이 최선의 선택이지만, 갱신이 많은 테이블에는 더 작은 fillfactor가 적절합니다. 이 매개변수는 TOAST 테이블에 설정할 수 없습니다.

<a id="RELOPTION-TOAST-TUPLE-TARGET"></a>`toast_tuple_target` (`integer`)
:   toast_tuple_target은 긴 열 값을 압축하거나 TOAST 테이블로 이동하려고 시도하기 전에 필요한 최소 튜플 길이를 지정하며, TOAST 처리가 시작되면 길이를 그 아래로 줄이려고 시도하는 목표 길이이기도 합니다. 이는 External(이동), Main(압축), Extended(둘 다)로 표시된 열에 영향을 주며 새 튜플에만 적용됩니다. 기존 행에는 영향이 없습니다. 기본적으로 이 매개변수는 블록당 적어도 4개의 튜플을 허용하도록 설정되며, 기본 블록 크기에서는 2040바이트입니다. 유효한 값은 128바이트에서 (블록 크기 - 헤더)까지이며, 기본적으로 8160바이트입니다. 매우 짧거나 매우 긴 행에는 이 값을 변경하는 것이 유용하지 않을 수 있습니다. 기본 설정은 최적에 가까운 경우가 많으며, 이 매개변수를 설정하면 경우에 따라 부정적인 영향을 줄 수 있다는 점에 유의하세요. 이 매개변수는 TOAST 테이블에 설정할 수 없습니다.

<a id="RELOPTION-PARALLEL-WORKERS"></a>`parallel_workers` (`integer`)
:   이 테이블의 병렬 스캔을 지원하는 데 사용할 워커의 수를 설정합니다. 설정하지 않으면 시스템이 릴레이션 크기를 기반으로 값을 결정합니다. 예를 들어 [max_worker_processes](runtime-config-resource.md#GUC-MAX-WORKER-PROCESSES)의 설정 때문에, 플래너나 병렬 스캔을 사용하는 유틸리티 문이 실제로 선택하는 워커 수는 더 적을 수 있습니다.

<a id="RELOPTION-AUTOVACUUM-ENABLED"></a>`autovacuum_enabled`, `toast.autovacuum_enabled` (`boolean`)
:   특정 테이블에 대한 autovacuum 데몬을 활성화하거나 비활성화합니다. true이면 autovacuum 데몬은 [24.1.6절](routine-vacuuming.md#AUTOVACUUM)에서 설명하는 규칙에 따라 이 테이블에 자동 `VACUUM`과 `ANALYZE` 작업을 수행합니다. false이면 트랜잭션 ID 순환을 방지하기 위한 경우를 제외하고 이 테이블은 자동으로 vacuum되지 않습니다. 순환 방지에 관한 자세한 내용은 [24.1.5절](routine-vacuuming.md#VACUUM-FOR-WRAPAROUND)을 참고하세요. [autovacuum](runtime-config-vacuum.md#GUC-AUTOVACUUM) 매개변수가 false이면 autovacuum 데몬은 (트랜잭션 ID 순환을 방지하기 위한 경우를 제외하고) 전혀 실행되지 않으며, 개별 테이블의 저장소 매개변수를 설정해도 이를 재정의하지 않는다는 점에 유의하세요. 따라서 이 저장소 매개변수를 명시적으로 `true`로 설정하는 것은 별 의미가 없으며, `false`로 설정하는 것만 의미가 있습니다.

<a id="RELOPTION-VACUUM-INDEX-CLEANUP"></a>`vacuum_index_cleanup`, `toast.vacuum_index_cleanup` (`enum`)
:   이 테이블에 `VACUUM`을 실행할 때 인덱스 정리를 강제하거나 비활성화합니다. 기본값은 `AUTO`입니다. `OFF`이면 인덱스 정리가 비활성화되고, `ON`이면 활성화되며, `AUTO`이면 `VACUUM`이 실행될 때마다 동적으로 결정됩니다. 동적 동작을 사용하면 `VACUUM`이 매우 적은 수의 죽은 튜플을 제거하기 위해 불필요하게 인덱스를 스캔하는 것을 피할 수 있습니다. 모든 인덱스 정리를 강제로 비활성화하면 `VACUUM`의 속도가 매우 크게 향상될 수 있지만, 테이블 수정이 잦으면 인덱스가 심하게 부풀어 오를 수도 있습니다. [`VACUUM`](sql-vacuum.md)의 `INDEX_CLEANUP` 매개변수를 지정하면 이 옵션의 값을 재정의합니다.

<a id="RELOPTION-VACUUM-TRUNCATE"></a>`vacuum_truncate`, `toast.vacuum_truncate` (`boolean`)
:   [vacuum_truncate](runtime-config-vacuum.md#GUC-VACUUM-TRUNCATE) 매개변수의 테이블별 값입니다. [`VACUUM`](sql-vacuum.md)의 `TRUNCATE` 매개변수를 지정하면 이 옵션의 값을 재정의합니다.

<a id="RELOPTION-AUTOVACUUM-PARALLEL-WORKERS"></a>`autovacuum_parallel_workers` (`integer`)
:   [autovacuum_max_parallel_workers](runtime-config-vacuum.md#GUC-AUTOVACUUM-MAX-PARALLEL-WORKERS) 매개변수의 테이블별 값입니다. -1을 지정하면 `autovacuum_max_parallel_workers` 값을 사용합니다. 0으로 설정하면 이 테이블에 대한 병렬 vacuum이 비활성화됩니다. 기본값은 -1입니다.

<a id="RELOPTION-AUTOVACUUM-VACUUM-THRESHOLD"></a>`autovacuum_vacuum_threshold`, `toast.autovacuum_vacuum_threshold` (`integer`)
:   [autovacuum_vacuum_threshold](runtime-config-vacuum.md#GUC-AUTOVACUUM-VACUUM-THRESHOLD) 매개변수의 테이블별 값입니다.

<a id="RELOPTION-AUTOVACUUM-VACUUM-MAX-THRESHOLD"></a>`autovacuum_vacuum_max_threshold`, `toast.autovacuum_vacuum_max_threshold` (`integer`)
:   [autovacuum_vacuum_max_threshold](runtime-config-vacuum.md#GUC-AUTOVACUUM-VACUUM-MAX-THRESHOLD) 매개변수의 테이블별 값입니다.

<a id="RELOPTION-AUTOVACUUM-VACUUM-SCALE-FACTOR"></a>`autovacuum_vacuum_scale_factor`, `toast.autovacuum_vacuum_scale_factor` (`floating point`)
:   [autovacuum_vacuum_scale_factor](runtime-config-vacuum.md#GUC-AUTOVACUUM-VACUUM-SCALE-FACTOR) 매개변수의 테이블별 값입니다.

<a id="RELOPTION-AUTOVACUUM-VACUUM-INSERT-THRESHOLD"></a>`autovacuum_vacuum_insert_threshold`, `toast.autovacuum_vacuum_insert_threshold` (`integer`)
:   [autovacuum_vacuum_insert_threshold](runtime-config-vacuum.md#GUC-AUTOVACUUM-VACUUM-INSERT-THRESHOLD) 매개변수의 테이블별 값입니다. 특수 값 -1을 사용하여 테이블의 삽입 vacuum을 비활성화할 수 있습니다.

<a id="RELOPTION-AUTOVACUUM-VACUUM-INSERT-SCALE-FACTOR"></a>`autovacuum_vacuum_insert_scale_factor`, `toast.autovacuum_vacuum_insert_scale_factor` (`floating point`)
:   [autovacuum_vacuum_insert_scale_factor](runtime-config-vacuum.md#GUC-AUTOVACUUM-VACUUM-INSERT-SCALE-FACTOR) 매개변수의 테이블별 값입니다.

<a id="RELOPTION-AUTOVACUUM-ANALYZE-THRESHOLD"></a>`autovacuum_analyze_threshold` (`integer`)
:   [autovacuum_analyze_threshold](runtime-config-vacuum.md#GUC-AUTOVACUUM-ANALYZE-THRESHOLD) 매개변수의 테이블별 값입니다.

<a id="RELOPTION-AUTOVACUUM-ANALYZE-SCALE-FACTOR"></a>`autovacuum_analyze_scale_factor` (`floating point`)
:   [autovacuum_analyze_scale_factor](runtime-config-vacuum.md#GUC-AUTOVACUUM-ANALYZE-SCALE-FACTOR) 매개변수의 테이블별 값입니다.

<a id="RELOPTION-AUTOVACUUM-VACUUM-COST-DELAY"></a>`autovacuum_vacuum_cost_delay`, `toast.autovacuum_vacuum_cost_delay` (`floating point`)
:   [autovacuum_vacuum_cost_delay](runtime-config-vacuum.md#GUC-AUTOVACUUM-VACUUM-COST-DELAY) 매개변수의 테이블별 값입니다.

<a id="RELOPTION-AUTOVACUUM-VACUUM-COST-LIMIT"></a>`autovacuum_vacuum_cost_limit`, `toast.autovacuum_vacuum_cost_limit` (`integer`)
:   [autovacuum_vacuum_cost_limit](runtime-config-vacuum.md#GUC-AUTOVACUUM-VACUUM-COST-LIMIT) 매개변수의 테이블별 값입니다.

<a id="RELOPTION-AUTOVACUUM-FREEZE-MIN-AGE"></a>`autovacuum_freeze_min_age`, `toast.autovacuum_freeze_min_age` (`integer`)
:   [vacuum_freeze_min_age](runtime-config-vacuum.md#GUC-VACUUM-FREEZE-MIN-AGE) 매개변수의 테이블별 값입니다. autovacuum은 시스템 전체 [autovacuum_freeze_max_age](runtime-config-vacuum.md#GUC-AUTOVACUUM-FREEZE-MAX-AGE) 설정의 절반보다 큰 테이블별 `autovacuum_freeze_min_age` 매개변수를 무시한다는 점에 유의하세요.

<a id="RELOPTION-AUTOVACUUM-FREEZE-MAX-AGE"></a>`autovacuum_freeze_max_age`, `toast.autovacuum_freeze_max_age` (`integer`)
:   [autovacuum_freeze_max_age](runtime-config-vacuum.md#GUC-AUTOVACUUM-FREEZE-MAX-AGE) 매개변수의 테이블별 값입니다. autovacuum은 시스템 전체 설정보다 큰 테이블별 `autovacuum_freeze_max_age` 매개변수를 무시한다는 점에 유의하세요(더 작게만 설정할 수 있습니다).

<a id="RELOPTION-AUTOVACUUM-FREEZE-TABLE-AGE"></a>`autovacuum_freeze_table_age`, `toast.autovacuum_freeze_table_age` (`integer`)
:   [vacuum_freeze_table_age](runtime-config-vacuum.md#GUC-VACUUM-FREEZE-TABLE-AGE) 매개변수의 테이블별 값입니다.

<a id="RELOPTION-AUTOVACUUM-MULTIXACT-FREEZE-MIN-AGE"></a>`autovacuum_multixact_freeze_min_age`, `toast.autovacuum_multixact_freeze_min_age` (`integer`)
:   [vacuum_multixact_freeze_min_age](runtime-config-vacuum.md#GUC-VACUUM-MULTIXACT-FREEZE-MIN-AGE) 매개변수의 테이블별 값입니다. autovacuum은 시스템 전체 [autovacuum_multixact_freeze_max_age](runtime-config-vacuum.md#GUC-AUTOVACUUM-MULTIXACT-FREEZE-MAX-AGE) 설정의 절반보다 큰 테이블별 `autovacuum_multixact_freeze_min_age` 매개변수를 무시한다는 점에 유의하세요.

<a id="RELOPTION-AUTOVACUUM-MULTIXACT-FREEZE-MAX-AGE"></a>`autovacuum_multixact_freeze_max_age`, `toast.autovacuum_multixact_freeze_max_age` (`integer`)
:   [autovacuum_multixact_freeze_max_age](runtime-config-vacuum.md#GUC-AUTOVACUUM-MULTIXACT-FREEZE-MAX-AGE) 매개변수의 테이블별 값입니다. autovacuum은 시스템 전체 설정보다 큰 테이블별 `autovacuum_multixact_freeze_max_age` 매개변수를 무시한다는 점에 유의하세요(더 작게만 설정할 수 있습니다).

<a id="RELOPTION-AUTOVACUUM-MULTIXACT-FREEZE-TABLE-AGE"></a>`autovacuum_multixact_freeze_table_age`, `toast.autovacuum_multixact_freeze_table_age` (`integer`)
:   [vacuum_multixact_freeze_table_age](runtime-config-vacuum.md#GUC-VACUUM-MULTIXACT-FREEZE-TABLE-AGE) 매개변수의 테이블별 값입니다.

<a id="RELOPTION-LOG-AUTOVACUUM-MIN-DURATION"></a>`log_autovacuum_min_duration`, `toast.log_autovacuum_min_duration` (`integer`)
:   [log_autovacuum_min_duration](runtime-config-logging.md#GUC-LOG-AUTOVACUUM-MIN-DURATION) 매개변수의 테이블별 값입니다.

<a id="RELOPTION-LOG-AUTOANALYZE-MIN-DURATION"></a>`log_autoanalyze_min_duration` (`integer`)
:   [log_autoanalyze_min_duration](runtime-config-logging.md#GUC-LOG-AUTOANALYZE-MIN-DURATION) 매개변수의 테이블별 값입니다.

<a id="RELOPTION-VACUUM-MAX-EAGER-FREEZE-FAILURE-RATE"></a>`vacuum_max_eager_freeze_failure_rate`, `toast.vacuum_max_eager_freeze_failure_rate` (`floating point`)
:   [vacuum_max_eager_freeze_failure_rate](runtime-config-vacuum.md#GUC-VACUUM-MAX-EAGER-FREEZE-FAILURE-RATE) 매개변수의 테이블별 값입니다.

<a id="RELOPTION-USER-CATALOG-TABLE"></a>`user_catalog_table` (`boolean`)
:   논리적 복제를 위해 테이블을 추가 카탈로그 테이블로 선언합니다. 자세한 내용은 [47.7.2절](logicaldecoding-output-plugin-writing.md#LOGICALDECODING-CAPABILITIES)을 참고하세요. 이 매개변수는 TOAST 테이블에 설정할 수 없습니다.

## 참고 {#SQL-CREATETABLE-NOTES}

PostgreSQL은 고유성을 강제하기 위해 각 고유 제약 조건과 기본 키 제약 조건에 대한 인덱스를 자동으로 만듭니다. 따라서 기본 키 열에 명시적으로 인덱스를 만들 필요가 없습니다. (자세한 정보는 [CREATE INDEX](sql-createindex.md)를 참고하세요.)

현재 구현에서 고유 제약 조건과 기본 키는 상속되지 않습니다. 이 때문에 상속과 고유 제약 조건의 조합은 제 기능을 다하지 못합니다.

테이블에는 1600개를 넘는 열이 있을 수 없습니다. (실제로는 튜플 길이 제약 때문에 유효한 한도가 보통 더 낮습니다.)

## 예제 {#SQL-CREATETABLE-EXAMPLES}

테이블 `films`와 테이블 `distributors`를 만듭니다.

```sql
CREATE TABLE films (
    code        char(5) CONSTRAINT firstkey PRIMARY KEY,
    title       varchar(40) NOT NULL,
    did         integer NOT NULL,
    date_prod   date,
    kind        varchar(10),
    len         interval hour to minute
);

CREATE TABLE distributors (
     did    integer PRIMARY KEY GENERATED BY DEFAULT AS IDENTITY,
     name   varchar(40) NOT NULL CHECK (name <> '')
);
```

2차원 배열이 있는 테이블을 만듭니다.

```sql
CREATE TABLE array_int (
    vector  int[][]
);
```

테이블 `films`에 고유 테이블 제약 조건을 정의합니다. 고유 테이블 제약 조건은 테이블의 하나 이상의 열에 정의할 수 있습니다.

```sql
CREATE TABLE films (
    code        char(5),
    title       varchar(40),
    did         integer,
    date_prod   date,
    kind        varchar(10),
    len         interval hour to minute,
    CONSTRAINT production UNIQUE(date_prod)
);
```

체크 열 제약 조건을 정의합니다.

```sql
CREATE TABLE distributors (
    did     integer CHECK (did > 100),
    name    varchar(40)
);
```

체크 테이블 제약 조건을 정의합니다.

```sql
CREATE TABLE distributors (
    did     integer,
    name    varchar(40),
    CONSTRAINT con1 CHECK (did > 100 AND name <> '')
);
```

테이블 `films`에 기본 키 테이블 제약 조건을 정의합니다.

```sql
CREATE TABLE films (
    code        char(5),
    title       varchar(40),
    did         integer,
    date_prod   date,
    kind        varchar(10),
    len         interval hour to minute,
    CONSTRAINT code_title PRIMARY KEY(code,title)
);
```

테이블 `distributors`에 기본 키 제약 조건을 정의합니다. 다음 두 예제는 동등하며, 첫 번째는 테이블 제약 조건 구문을, 두 번째는 열 제약 조건 구문을 사용합니다.

```sql
CREATE TABLE distributors (
    did     integer,
    name    varchar(40),
    PRIMARY KEY(did)
);

CREATE TABLE distributors (
    did     integer PRIMARY KEY,
    name    varchar(40)
);
```

열 `name`에 리터럴 상수 기본값을 할당하고, 열 `did`의 기본값이 시퀀스 객체의 다음 값을 선택하여 생성되도록 하고, `modtime`의 기본값을 행이 삽입되는 시간으로 만듭니다.

```sql
CREATE TABLE distributors (
    name      varchar(40) DEFAULT 'Luso Films',
    did       integer DEFAULT nextval('distributors_serial'),
    modtime   timestamp DEFAULT current_timestamp
);
```

테이블 `distributors`에 `NOT NULL` 열 제약 조건 두 개를 정의하며, 그 가운데 하나에는 명시적으로 이름을 지정합니다.

```sql
CREATE TABLE distributors (
    did     integer CONSTRAINT no_null NOT NULL,
    name    varchar(40) NOT NULL
);
```

`name` 열에 고유 제약 조건을 정의합니다.

```sql
CREATE TABLE distributors (
    did     integer,
    name    varchar(40) UNIQUE
);
```

같은 것을 테이블 제약 조건으로 지정하면 다음과 같습니다.

```sql
CREATE TABLE distributors (
    did     integer,
    name    varchar(40),
    UNIQUE(name)
);
```

테이블과 고유 인덱스 모두에 70% 채우기 비율을 지정하여 같은 테이블을 만듭니다.

```sql
CREATE TABLE distributors (
    did     integer,
    name    varchar(40),
    UNIQUE(name) WITH (fillfactor=70)
)
WITH (fillfactor=70);
```

어떤 두 원도 겹치지 못하게 하는 배제 제약 조건이 있는 테이블 `circles`를 만듭니다.

```sql
CREATE TABLE circles (
    c circle,
    EXCLUDE USING gist (c WITH &&)
);
```

테이블스페이스 `diskvol1`에 테이블 `cinemas`를 만듭니다.

```sql
CREATE TABLE cinemas (
        id serial,
        name text,
        location text
) TABLESPACE diskvol1;
```

복합 타입과 타입 있는 테이블을 만듭니다.

```sql
CREATE TYPE employee_type AS (name text, salary numeric);

CREATE TABLE employees OF employee_type (
    PRIMARY KEY (name),
    salary WITH OPTIONS DEFAULT 1000
);
```

범위 파티션된 테이블을 만듭니다.

```sql
CREATE TABLE measurement (
    logdate         date NOT NULL,
    peaktemp        int,
    unitsales       int
) PARTITION BY RANGE (logdate);
```

파티션 키에 여러 열이 있는 범위 파티션된 테이블을 만듭니다.

```sql
CREATE TABLE measurement_year_month (
    logdate         date NOT NULL,
    peaktemp        int,
    unitsales       int
) PARTITION BY RANGE (EXTRACT(YEAR FROM logdate), EXTRACT(MONTH FROM logdate));
```

목록 파티션된 테이블을 만듭니다.

```sql
CREATE TABLE cities (
    city_id      bigserial NOT NULL,
    name         text NOT NULL,
    population   bigint
) PARTITION BY LIST (left(lower(name), 1));
```

해시 파티션된 테이블을 만듭니다.

```sql
CREATE TABLE orders (
    order_id     bigint NOT NULL,
    cust_id      bigint NOT NULL,
    status       text
) PARTITION BY HASH (order_id);
```

범위 파티션된 테이블의 파티션을 만듭니다.

```sql
CREATE TABLE measurement_y2016m07
    PARTITION OF measurement (
    unitsales DEFAULT 0
) FOR VALUES FROM ('2016-07-01') TO ('2016-08-01');
```

파티션 키에 여러 열이 있는 범위 파티션된 테이블의 파티션 몇 개를 만듭니다.

```sql
CREATE TABLE measurement_ym_older
    PARTITION OF measurement_year_month
    FOR VALUES FROM (MINVALUE, MINVALUE) TO (2016, 11);

CREATE TABLE measurement_ym_y2016m11
    PARTITION OF measurement_year_month
    FOR VALUES FROM (2016, 11) TO (2016, 12);

CREATE TABLE measurement_ym_y2016m12
    PARTITION OF measurement_year_month
    FOR VALUES FROM (2016, 12) TO (2017, 01);

CREATE TABLE measurement_ym_y2017m01
    PARTITION OF measurement_year_month
    FOR VALUES FROM (2017, 01) TO (2017, 02);
```

목록 파티션된 테이블의 파티션을 만듭니다.

```sql
CREATE TABLE cities_ab
    PARTITION OF cities (
    CONSTRAINT city_id_nonzero CHECK (city_id != 0)
) FOR VALUES IN ('a', 'b');
```

그 자체가 다시 파티션되는 목록 파티션된 테이블의 파티션을 만든 다음, 거기에 파티션을 추가합니다.

```sql
CREATE TABLE cities_ab
    PARTITION OF cities (
    CONSTRAINT city_id_nonzero CHECK (city_id != 0)
) FOR VALUES IN ('a', 'b') PARTITION BY RANGE (population);

CREATE TABLE cities_ab_10000_to_100000
    PARTITION OF cities_ab FOR VALUES FROM (10000) TO (100000);
```

해시 파티션된 테이블의 파티션을 만듭니다.

```sql
CREATE TABLE orders_p1 PARTITION OF orders
    FOR VALUES WITH (MODULUS 4, REMAINDER 0);
CREATE TABLE orders_p2 PARTITION OF orders
    FOR VALUES WITH (MODULUS 4, REMAINDER 1);
CREATE TABLE orders_p3 PARTITION OF orders
    FOR VALUES WITH (MODULUS 4, REMAINDER 2);
CREATE TABLE orders_p4 PARTITION OF orders
    FOR VALUES WITH (MODULUS 4, REMAINDER 3);
```

기본 파티션을 만듭니다.

```sql
CREATE TABLE cities_partdef
    PARTITION OF cities DEFAULT;
```

## 호환성 {#SQL-CREATETABLE-COMPATIBILITY}

`CREATE TABLE` 명령은 아래에 나열된 예외를 제외하고 SQL 표준을 따릅니다.

### 임시 테이블

`CREATE TEMPORARY TABLE`의 구문은 SQL 표준의 구문과 비슷하지만 효과는 같지 않습니다. 표준에서 임시 테이블은 한 번만 정의되며, 필요로 하는 모든 세션에 (빈 내용으로 시작하여) 자동으로 존재합니다. 반면 PostgreSQL에서는 각 세션이 사용할 각 임시 테이블에 대해 자체 `CREATE TEMPORARY TABLE` 명령을 실행해야 합니다. 이렇게 하면 서로 다른 세션이 같은 임시 테이블 이름을 서로 다른 목적으로 사용할 수 있지만, 표준의 방식에서는 주어진 임시 테이블 이름의 모든 인스턴스가 같은 테이블 구조를 가져야 합니다.

임시 테이블의 동작에 관한 표준의 정의는 널리 무시됩니다. 이 점에서 PostgreSQL의 동작은 다른 여러 SQL 데이터베이스의 동작과 비슷합니다.

SQL 표준은 전역 임시 테이블과 로컬 임시 테이블도 구분합니다. 로컬 임시 테이블은 정의는 여전히 세션 사이에서 공유되지만, 각 세션 안의 각 SQL 모듈에 대해 별도의 내용 집합을 갖습니다. PostgreSQL은 SQL 모듈을 지원하지 않으므로 이 구분은 PostgreSQL과 관련이 없습니다.

호환성을 위해 PostgreSQL은 임시 테이블 선언에서 `GLOBAL`과 `LOCAL` 키워드를 받아들이지만 현재 아무 효과가 없습니다. PostgreSQL의 향후 버전이 그 의미를 표준에 더 부합하게 해석할 수 있으므로 이 키워드는 사용하지 않는 것이 좋습니다.

임시 테이블의 `ON COMMIT` 절도 SQL 표준과 비슷하지만 몇 가지 차이가 있습니다. `ON COMMIT` 절을 생략하면 SQL은 기본 동작이 `ON COMMIT DELETE ROWS`라고 지정합니다. 하지만 PostgreSQL의 기본 동작은 `ON COMMIT PRESERVE ROWS`입니다. `ON COMMIT DROP` 옵션은 SQL에 존재하지 않습니다.

### 지연되지 않는 고유성 제약 조건

`UNIQUE`나 `PRIMARY KEY` 제약 조건이 지연 가능하지 않으면, PostgreSQL은 행이 삽입되거나 수정될 때마다 즉시 고유성을 확인합니다. SQL 표준은 고유성을 문이 끝날 때만 강제해야 한다고 규정합니다. 이는 예를 들어 단일 명령이 여러 키 값을 갱신할 때 차이를 만듭니다. 표준을 준수하는 동작을 얻으려면 제약 조건을 `DEFERRABLE`로 선언하되 지연하지 않도록(즉, `INITIALLY IMMEDIATE`) 하세요. 이는 즉시 고유성을 확인하는 것보다 상당히 느릴 수 있다는 점에 유의하세요.

### 열 체크 제약 조건

SQL 표준은 `CHECK` 열 제약 조건이 적용되는 열만 참조할 수 있으며, `CHECK` 테이블 제약 조건만 여러 열을 참조할 수 있다고 규정합니다. PostgreSQL은 이 제한을 강제하지 않으며, 열 체크 제약 조건과 테이블 체크 제약 조건을 똑같이 취급합니다.

### `EXCLUDE` 제약 조건

`EXCLUDE` 제약 조건 유형은 PostgreSQL 확장입니다.

### 외래 키 제약 조건

외래 키 동작 `SET DEFAULT`와 `SET NULL`에 열 목록을 지정하는 기능은 PostgreSQL 확장입니다.

외래 키 제약 조건이 기본 키나 고유 제약 조건의 열 대신 고유 인덱스의 열을 참조할 수 있는 것은 PostgreSQL 확장입니다.

### `NULL` "제약 조건"

`NULL` "제약 조건"(실제로는 제약 조건이 아님)은 일부 다른 데이터베이스 시스템과의 호환성(및 `NOT NULL` 제약 조건과의 대칭)을 위해 포함된 SQL 표준에 대한 PostgreSQL 확장입니다. 모든 열의 기본값이므로 이것이 있어도 의미가 없습니다.

### 제약 조건 이름 지정

SQL 표준은 테이블 제약 조건과 도메인 제약 조건이 테이블이나 도메인이 들어 있는 스키마 전체에서 고유한 이름을 가져야 한다고 규정합니다. PostgreSQL은 더 느슨하여, 특정 테이블이나 도메인에 연결된 제약 조건들 사이에서만 제약 조건 이름이 고유하면 됩니다. 하지만 인덱스 기반 제약 조건(`UNIQUE`, `PRIMARY KEY`, `EXCLUDE` 제약 조건)에는 이러한 추가적인 자유가 없습니다. 연결된 인덱스의 이름이 제약 조건과 같고, 인덱스 이름은 같은 스키마 안의 모든 릴레이션에서 고유해야 하기 때문입니다.

### 상속

`INHERITS` 절을 통한 다중 상속은 PostgreSQL 언어 확장입니다. SQL:1999 이후는 다른 구문과 다른 의미를 사용하여 단일 상속을 정의합니다. SQL:1999 스타일의 상속은 아직 PostgreSQL에서 지원되지 않습니다.

### 열이 없는 테이블

PostgreSQL에서는 열이 없는 테이블을 만들 수 있습니다(예: `CREATE TABLE foo();`). 이는 열이 없는 테이블을 허용하지 않는 SQL 표준의 확장입니다. 열이 없는 테이블은 그 자체로는 별로 유용하지 않지만, 이를 허용하지 않으면 `ALTER TABLE DROP COLUMN`에 이상한 특수 사례가 생기므로 이 규격 제한을 무시하는 것이 더 깔끔해 보입니다.

### 여러 식별 열

PostgreSQL에서는 테이블에 식별 열이 둘 이상 있을 수 있습니다. 표준은 테이블에 식별 열이 최대 하나 있을 수 있다고 지정합니다. 이는 주로 스키마 변경이나 마이그레이션을 수행할 때 더 많은 유연성을 제공하기 위해 완화되었습니다. `INSERT` 명령은 전체 문에 적용되는 재정의 절을 하나만 지원하므로, 서로 다른 동작을 하는 식별 열이 여러 개 있는 경우는 잘 지원되지 않는다는 점에 유의하세요.

### 생성된 열

`STORED`와 `VIRTUAL` 옵션은 표준이 아니지만 다른 SQL 구현에서도 사용됩니다. SQL 표준은 생성된 열의 저장 방식을 지정하지 않습니다.

### `LIKE` 절

`LIKE` 절은 SQL 표준에 존재하지만, PostgreSQL이 이 절에 받아들이는 옵션 가운데 상당수는 표준에 없으며, 표준의 옵션 가운데 일부는 PostgreSQL에서 구현되지 않았습니다.

### `WITH` 절

`WITH` 절은 PostgreSQL 확장이며, 저장소 매개변수는 표준에 없습니다.

### 테이블스페이스

PostgreSQL의 테이블스페이스 개념은 표준의 일부가 아닙니다. 따라서 `TABLESPACE`와 `USING INDEX TABLESPACE` 절은 확장입니다.

### 타입 있는 테이블

타입 있는 테이블은 SQL 표준의 부분 집합을 구현합니다. 표준에 따르면 타입 있는 테이블은 기반 복합 타입에 대응하는 열과 함께 "자기 참조 열"인 다른 열 하나를 갖습니다. PostgreSQL은 자기 참조 열을 명시적으로 지원하지 않습니다.

### `PARTITION BY` 절

`PARTITION BY` 절은 PostgreSQL 확장입니다.

### `PARTITION OF` 절

`PARTITION OF` 절은 PostgreSQL 확장입니다.

## 함께 보기

-   [ALTER TABLE](sql-altertable.md)
-   [DROP TABLE](sql-droptable.md)
-   [CREATE TABLE AS](sql-createtableas.md)
-   [CREATE TABLESPACE](sql-createtablespace.md)
-   [CREATE TYPE](sql-createtype.md)
