<!-- 원문: https://www.postgresql.org/docs/19/indexes-opclass.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 11.10. 연산자 클래스와 연산자 패밀리 {#INDEXES-OPCLASS}

인덱스 정의에서 인덱스의 각 열에 대해 *연산자 클래스*를 지정할 수 있습니다.

```text
CREATE INDEX name ON table (column opclass [ ( opclass_options ) ] [sort options] [, ...]);
```

연산자 클래스는 그 열에 대해 인덱스가 사용할 연산자를 식별합니다. 예를 들어 `int4` 타입에 대한 B-tree 인덱스는 `int4_ops` 클래스를 사용합니다. 이 연산자 클래스에는 `int4` 타입의 값에 대한 비교 함수가 포함되어 있습니다. 실제로는 보통 열 데이터 타입의 기본 연산자 클래스로 충분합니다. 연산자 클래스가 있는 주된 이유는 일부 데이터 타입의 경우 의미 있는 인덱스 동작이 둘 이상 있을 수 있기 때문입니다. 예를 들어 복소수 데이터 타입을 절댓값이나 실수부를 기준으로 정렬하고 싶을 수 있습니다. 데이터 타입에 두 개의 연산자 클래스를 정의한 다음 인덱스를 만들 때 적절한 클래스를 선택하면 됩니다. 연산자 클래스는 기본 정렬 순서를 결정합니다(정렬 옵션 `COLLATE`, `ASC`/`DESC`, `NULLS FIRST`/`NULLS LAST`를 추가하여 이를 수정할 수 있습니다).

기본 연산자 클래스 외에도 몇 가지 내장 연산자 클래스가 있습니다.

-   연산자 클래스 `text_pattern_ops`, `varchar_pattern_ops`, `bpchar_pattern_ops`는 각각 `text`, `varchar`, `char` 타입에 대한 B-tree 인덱스를 지원합니다. 기본 연산자 클래스와의 차이는 로캘별 콜레이션 규칙에 따르지 않고 값을 엄격하게 문자별로 비교한다는 것입니다. 이 때문에 데이터베이스가 표준 "C" 로캘을 사용하지 않을 때, 이 연산자 클래스들은 패턴 매칭 표현식(`LIKE`나 POSIX 정규 표현식)이 관련된 쿼리에 사용하기에 적합합니다. 예를 들어 다음과 같이 `varchar` 열을 인덱싱할 수 있습니다.

    ```sql
    CREATE INDEX test_index ON test_table (col varchar_pattern_ops);
    ```

    일반적인 `<`, `<=`, `>`, `>=` 비교가 관련된 쿼리에서 인덱스를 사용하려면 기본 연산자 클래스로도 인덱스를 만들어야 한다는 점에 유의하세요. 그런 쿼리는 `xxx_pattern_ops` 연산자 클래스를 사용할 수 없습니다. (하지만 일반적인 같음 비교는 이 연산자 클래스를 사용할 수 있습니다.) 같은 열에 서로 다른 연산자 클래스로 여러 인덱스를 만들 수 있습니다. C 로캘을 사용한다면 `xxx_pattern_ops` 연산자 클래스가 필요하지 않습니다. C 로캘에서는 기본 연산자 클래스를 사용한 인덱스를 패턴 매칭 쿼리에 사용할 수 있기 때문입니다.

다음 쿼리는 정의된 모든 연산자 클래스를 보여 줍니다.

```sql
SELECT am.amname AS index_method,
       opc.opcname AS opclass_name,
       opc.opcintype::regtype AS indexed_type,
       opc.opcdefault AS is_default
    FROM pg_am am, pg_opclass opc
    WHERE opc.opcmethod = am.oid
    ORDER BY index_method, opclass_name;
```

연산자 클래스는 실제로 *연산자 패밀리*라는 더 큰 구조의 부분 집합일 뿐입니다. 여러 데이터 타입의 동작이 비슷한 경우, 데이터 타입 간 연산자를 정의하고 이를 인덱스와 함께 작동하게 하는 것이 유용한 경우가 많습니다. 이렇게 하려면 각 타입의 연산자 클래스를 같은 연산자 패밀리로 묶어야 합니다. 타입 간 연산자는 패밀리의 구성원이지만 패밀리 안의 어느 단일 클래스와도 연결되지 않습니다.

앞 쿼리의 다음 확장 버전은 각 연산자 클래스가 속하는 연산자 패밀리를 보여 줍니다.

```sql
SELECT am.amname AS index_method,
       opc.opcname AS opclass_name,
       opf.opfname AS opfamily_name,
       opc.opcintype::regtype AS indexed_type,
       opc.opcdefault AS is_default
    FROM pg_am am, pg_opclass opc, pg_opfamily opf
    WHERE opc.opcmethod = am.oid AND
          opc.opcfamily = opf.oid
    ORDER BY index_method, opclass_name;
```

다음 쿼리는 정의된 모든 연산자 패밀리와 각 패밀리에 포함된 모든 연산자를 보여 줍니다.

```sql
SELECT am.amname AS index_method,
       opf.opfname AS opfamily_name,
       amop.amopopr::regoperator AS opfamily_operator
    FROM pg_am am, pg_opfamily opf, pg_amop amop
    WHERE opf.opfmethod = am.oid AND
          amop.amopfamily = opf.oid
    ORDER BY index_method, opfamily_name, opfamily_operator;
```

!!! tip "Tip"

    [psql](app-psql.md)에는 이 쿼리들의 약간 더 정교한 버전을 제공하는 `\dAc`, `\dAf`, `\dAo` 명령이 있습니다.
