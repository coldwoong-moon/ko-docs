<!-- 원문: https://www.postgresql.org/docs/19/bki-commands.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 68.4. BKI 명령 {#BKI-COMMANDS}

`create tablename tableoid` [`bootstrap`] [`shared_relation`] [`rowtype_oid oid`] (`name1` = `type1` [`FORCE NOT NULL` | `FORCE NULL` ] [, `name2` = `type2` [`FORCE NOT NULL` | `FORCE NULL` ], ...])
:   괄호 안에 주어진 열을 가지고 OID가 `tableoid`인 `tablename`이라는 이름의 테이블을 만듭니다.

    `bootstrap.c`가 직접 지원하는 열 타입은 `bool`, `bytea`, `char`(1바이트), `int2`, `int4`, `int8`, `float4`, `float8`, `name`, `regproc`, `text`, `jsonb`, `oid`, `pg_node_tree`, `int2vector`, `oidvector`, `_int4`(배열), `_text`(배열), `_oid`(배열), `_char`(배열), `_aclitem`(배열)입니다. 다른 타입의 열이 포함된 테이블을 만들 수도 있지만, `pg_type`을 만들고 적절한 항목으로 채운 뒤에야 가능합니다. (이는 사실상 부트스트랩 카탈로그에는 이 열 타입들만 사용할 수 있고, 부트스트랩이 아닌 카탈로그에는 어떤 내장 타입이든 들어갈 수 있음을 의미합니다.)

    `bootstrap`을 지정하면 테이블은 디스크에만 만들어지며, 그 테이블에 대한 내용이 `pg_class`, `pg_attribute` 등에 전혀 입력되지 않습니다. 따라서 그러한 항목을 (`insert` 명령을 사용하여) 어려운 방식으로 만들기 전까지는 일반적인 SQL 작업으로 테이블에 접근할 수 없습니다. 이 옵션은 `pg_class` 등의 카탈로그 자체를 만드는 데 사용됩니다.

    `shared_relation`을 지정하면 테이블이 공유 테이블로 만들어집니다. `rowtype_oid` 절을 통해 테이블의 행 타입 OID(`pg_type` OID)를 선택적으로 지정할 수 있으며, 지정하지 않으면 OID가 자동으로 생성됩니다. (`bootstrap`을 지정하면 `rowtype_oid` 절은 쓸모가 없지만, 문서화를 위해 제공할 수는 있습니다.)

`open tablename`
:   데이터를 삽입하기 위해 `tablename`이라는 이름의 테이블을 엽니다. 현재 열려 있는 테이블이 있으면 닫습니다.

`close tablename`
:   열려 있는 테이블을 닫습니다. 교차 확인을 위해 테이블의 이름을 제공해야 합니다.

`insert ( value1 value2` ... `)`
:   `value1`, `value2` 등을 열 값으로 사용하여 열려 있는 테이블에 새 행을 삽입합니다.

    NULL 값은 특수 키워드 `_null_`을 사용하여 지정할 수 있습니다. 식별자나 숫자 문자열처럼 보이지 않는 값은 작은따옴표로 묶어야 합니다. (값에 작은따옴표를 포함하려면 두 번 쓰세요. 문자열에는 이스케이프 문자열 방식의 백슬래시 이스케이프도 사용할 수 있습니다.)

    대부분의 경우 `value` 문자열은 필요하면 따옴표를 제거한 뒤 그대로 열의 데이터 타입에 대한 데이터 타입 입력 루틴에 전달됩니다. 하지만 앞에서 자세히 설명한 것처럼 특정 필드에는 예외가 있습니다.

`declare` [`unique`] `index indexname indexoid on tablename using amname ( opclass1 name1` [, ...] `)`
:   `amname` 접근 메서드를 사용하여 `tablename`이라는 이름의 테이블에 OID가 `indexoid`이고 이름이 `indexname`인 인덱스를 만듭니다. 인덱싱할 필드는 `name1`, `name2` 등이고, 사용할 연산자 클래스는 각각 `opclass1`, `opclass2` 등입니다. 이 명령은 인덱스 파일을 만들고 그에 대한 적절한 카탈로그 항목을 만들지만, 인덱스 내용을 초기화하지는 않습니다.

`declare toast toasttableoid toastindexoid on tablename`
:   `tablename`이라는 이름의 테이블에 대한 TOAST 테이블을 만듭니다. TOAST 테이블에는 OID `toasttableoid`가 할당되고 그 인덱스에는 OID `toastindexoid`가 할당됩니다. `declare index`와 마찬가지로 인덱스를 채우는 일은 연기됩니다.

`build indices`
:   이전에 선언된 인덱스를 채웁니다.
