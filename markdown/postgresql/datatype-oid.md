<!-- 원문: https://www.postgresql.org/docs/19/datatype-oid.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 8.19. 객체 식별자 타입 {#DATATYPE-OID}

객체 식별자(OID)는 PostgreSQL이 내부적으로 여러 시스템 테이블의 기본 키로 사용합니다. `oid` 타입은 객체 식별자를 나타냅니다. `oid`에 대한 별칭 타입도 여러 가지 있으며, 각각 이름이 `regsomething`입니다. [표 8.26](#DATATYPE-OID-TABLE)에 개요가 나와 있습니다.

`oid` 타입은 현재 부호 없는 4바이트 정수로 구현되어 있습니다. 따라서 큰 데이터베이스나 심지어 큰 개별 테이블에서 데이터베이스 전체의 고유성을 제공할 만큼 크지 않습니다.

일부 상황에서는 64비트 변형인 `oid8`을 사용할 수 있습니다. 부호 없는 8바이트 정수로 구현되어 있습니다. `oid`와 달리 큰 개별 테이블에서도 고유성을 보장할 수 있습니다.

`oid`와 `oid8` 타입 자체에는 비교 외의 연산이 거의 없습니다. 하지만 정수로 캐스트한 다음 표준 정수 연산자를 사용하여 조작할 수 있습니다. (이렇게 할 때는 부호 있는 정수와 부호 없는 정수를 혼동하지 않도록 주의하세요.)

OID 별칭 타입에는 전용 입력 및 출력 루틴을 제외하면 자체 연산이 없습니다. 이 루틴은 `oid` 타입이 사용하는 원시 숫자 값 대신 시스템 객체의 기호 이름을 받아들이고 표시할 수 있습니다. 별칭 타입을 사용하면 객체의 OID 값을 간단하게 찾을 수 있습니다. 예를 들어 `mytable` 테이블과 관련된 `pg_attribute` 행을 살펴보려면 다음과 같이 쓸 수 있습니다.

```sql
SELECT * FROM pg_attribute WHERE attrelid = 'mytable'::regclass;
```

다음과 같이 쓰지 않아도 됩니다.

```sql
SELECT * FROM pg_attribute
  WHERE attrelid = (SELECT oid FROM pg_class WHERE relname = 'mytable');
```

이것만으로는 그리 나빠 보이지 않지만, 여전히 지나치게 단순화한 것입니다. 서로 다른 스키마에 `mytable`이라는 테이블이 여러 개 있으면 올바른 OID를 선택하기 위해 훨씬 더 복잡한 하위 SELECT가 필요합니다. `regclass` 입력 변환기는 스키마 경로 설정에 따라 테이블 검색을 처리하므로 자동으로 "올바른 일"을 합니다. 마찬가지로 테이블의 OID를 `regclass`로 캐스트하면 숫자 OID를 기호로 표시하는 데 편리합니다.

<a id="DATATYPE-OID-TABLE"></a>**표 8.26. 객체 식별자 타입**

| 이름 | 참조 대상 | 설명 | 값의 예 |
| --- | --- | --- | --- |
| `oid` | 임의 | 숫자 객체 식별자 | `564182` |
| `regclass` | `pg_class` | 릴레이션 이름 | `pg_type` |
| `regcollation` | `pg_collation` | 콜레이션 이름 | `"POSIX"` |
| `regconfig` | `pg_ts_config` | 텍스트 검색 구성 | `english` |
| `regdatabase` | `pg_database` | 데이터베이스 이름 | `template1` |
| `regdictionary` | `pg_ts_dict` | 텍스트 검색 사전 | `simple` |
| `regnamespace` | `pg_namespace` | 네임스페이스 이름 | `pg_catalog` |
| `regoper` | `pg_operator` | 연산자 이름 | `+` |
| `regoperator` | `pg_operator` | 인수 타입이 있는 연산자 | `*(integer,​integer)` 또는 `-(NONE,​integer)` |
| `regproc` | `pg_proc` | 함수 이름 | `sum` |
| `regprocedure` | `pg_proc` | 인수 타입이 있는 함수 | `sum(int4)` |
| `regrole` | `pg_authid` | 역할 이름 | `smithee` |
| `regtype` | `pg_type` | 데이터 타입 이름 | `integer` |

네임스페이스별로 그룹화되는 객체의 모든 OID 별칭 타입은 스키마로 한정된 이름을 받아들이며, 한정하지 않으면 현재 검색 경로에서 객체를 찾을 수 없는 경우 출력할 때 스키마로 한정된 이름을 표시합니다. 예를 들어 `myschema.mytable`은 (그런 테이블이 있다면) `regclass`에 허용되는 입력입니다. 그 값은 현재 검색 경로에 따라 `myschema.mytable`이나 단순히 `mytable`로 출력될 수 있습니다. `regproc`과 `regoper` 별칭 타입은 고유한(오버로드되지 않은) 입력 이름만 받아들이므로 용도가 제한적입니다. 대부분의 경우 `regprocedure`나 `regoperator`가 더 적절합니다. `regoperator`에서 단항 연산자는 사용하지 않는 피연산자에 `NONE`을 써서 식별합니다.

이 타입들의 입력 함수는 토큰 사이의 공백을 허용하고, 큰따옴표 안을 제외하고 대문자를 소문자로 변환합니다. 이는 구문 규칙을 SQL에서 객체 이름을 쓰는 방식과 비슷하게 만들기 위한 것입니다. 반대로 출력 함수는 출력이 유효한 SQL 식별자가 되도록 필요하면 큰따옴표를 사용합니다. 예를 들어 정수 인수 두 개를 받는 (대문자 `F`가 있는) `Foo`라는 함수의 OID는 `' "Foo" ( int, integer ) '::regprocedure`로 입력할 수 있습니다. 출력은 `"Foo"(integer,integer)`와 같습니다. 함수 이름과 인수 타입 이름도 모두 스키마로 한정할 수 있습니다.

많은 내장 PostgreSQL 함수는 테이블이나 다른 종류의 데이터베이스 객체의 OID를 받아들이며, 편의를 위해 `regclass`(또는 적절한 OID 별칭 타입)를 받도록 선언되어 있습니다. 즉 객체의 OID를 직접 찾을 필요 없이 이름을 문자열 리터럴로 입력하면 됩니다. 예를 들어 `nextval(regclass)` 함수는 시퀀스 릴레이션의 OID를 받으므로 다음과 같이 호출할 수 있습니다.

```text
nextval('foo')              operates on sequence foo
nextval('FOO')              same as above
nextval('"Foo"')            operates on sequence Foo
nextval('myschema.foo')     operates on myschema.foo
nextval('"myschema".foo')   same as above
nextval('foo')              searches search path for foo
```

!!! note "Note"

    이런 함수의 인수를 아무 장식 없는 리터럴 문자열로 쓰면 `regclass`(또는 적절한 타입)의 상수가 됩니다. 이는 실제로는 OID일 뿐이므로, 나중에 이름을 바꾸거나 스키마를 재할당하는 등의 작업을 하더라도 원래 식별된 객체를 추적합니다. 이런 "이른 바인딩" 동작은 보통 열 기본값과 뷰의 객체 참조에 바람직합니다. 하지만 때로는 객체 참조가 런타임에 해석되는 "늦은 바인딩"을 원할 수 있습니다. 늦은 바인딩 동작을 얻으려면 상수를 `regclass` 대신 `text` 상수로 저장하도록 강제합니다.

    ```text
    nextval('foo'::text)      foo is looked up at runtime
    ```

    `to_regclass()` 함수와 그 형제 함수들을 사용하여 런타임 검색을 수행할 수도 있습니다. [표 9.77](functions-info.md#FUNCTIONS-INFO-CATALOG-TABLE)을 참고하세요.

`regclass` 사용의 또 다른 실용적인 예는 `information_schema` 뷰에 나열된 테이블의 OID를 찾는 것입니다. 이 뷰들은 그런 OID를 직접 제공하지 않습니다. 예를 들어 테이블 OID가 필요한 `pg_relation_size()` 함수를 호출하고 싶을 수 있습니다. 위의 규칙을 고려하면 올바른 방법은 다음과 같습니다.

```sql
SELECT table_schema, table_name,
       pg_relation_size((quote_ident(table_schema) || '.' ||
                         quote_ident(table_name))::regclass)
FROM information_schema.tables
WHERE ...
```

`quote_ident()` 함수가 필요한 곳에서 식별자를 큰따옴표로 묶는 일을 처리합니다. 더 쉬워 보이는 다음 방법은

```sql
SELECT pg_relation_size(table_name)
FROM information_schema.tables
WHERE ...
```

*권장하지 않습니다*. 검색 경로 밖에 있거나 이름에 따옴표가 필요한 테이블에서 실패하기 때문입니다.

대부분의 OID 별칭 타입의 또 다른 속성은 의존성을 생성한다는 것입니다. 이 타입 가운데 하나의 상수가 저장된 표현식(열 기본값 표현식이나 뷰 등)에 나타나면 참조된 객체에 대한 의존성이 생성됩니다. 예를 들어 열에 기본값 표현식 `nextval('my_seq'::regclass)`가 있으면 PostgreSQL은 기본값 표현식이 `my_seq` 시퀀스에 의존한다는 것을 이해하므로, 먼저 기본값 표현식을 제거하지 않으면 시퀀스를 삭제할 수 없게 합니다. 대안인 `nextval('my_seq'::text)`는 의존성을 생성하지 않습니다. (`regdatabase`와 `regrole`은 이 속성의 예외입니다. 이 타입의 상수는 저장된 표현식에 허용되지 않습니다.)

시스템이 사용하는 또 다른 식별자 타입은 `xid`, 즉 트랜잭션(xact로 줄여 씀) 식별자입니다. 이는 시스템 열 `xmin`과 `xmax`의 데이터 타입입니다. 트랜잭션 식별자는 32비트 크기입니다. 일부 상황에서는 64비트 변형인 `xid8`을 사용합니다. `xid` 값과 달리 `xid8` 값은 엄격하게 단조 증가하며 데이터베이스 클러스터의 수명 동안 재사용할 수 없습니다. 자세한 내용은 [67.1절](https://www.postgresql.org/docs/19/transaction-id.html)을 참고하세요.

시스템이 사용하는 세 번째 식별자 타입은 `cid`, 즉 명령 식별자입니다. 이는 시스템 열 `cmin`과 `cmax`의 데이터 타입입니다. 명령 식별자도 32비트 크기입니다.

시스템이 사용하는 마지막 식별자 타입은 `tid`, 즉 튜플 식별자(행 식별자)입니다. 이는 시스템 열 `ctid`의 데이터 타입입니다. 튜플 ID는 테이블 안에서 행의 물리적 위치를 식별하는 쌍(블록 번호, 블록 안의 튜플 인덱스)입니다.

(시스템 열에 관해서는 [5.6절](ddl-system-columns.md)에서 더 자세히 설명합니다.)
