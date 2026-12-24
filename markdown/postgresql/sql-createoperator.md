<!-- 원문: https://www.postgresql.org/docs/19/sql-createoperator.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# CREATE OPERATOR {#SQL-CREATEOPERATOR}

CREATE OPERATOR: 새 연산자를 정의합니다

## 개요

```text
CREATE OPERATOR name (
    {FUNCTION|PROCEDURE} = function_name
    [, LEFTARG = left_type ] , RIGHTARG = right_type
    [, COMMUTATOR = com_op ] [, NEGATOR = neg_op ]
    [, RESTRICT = res_proc ] [, JOIN = join_proc ]
    [, HASHES ] [, MERGES ]
)
```

## 설명

`CREATE OPERATOR`는 새 연산자 `name`을 정의합니다. 연산자를 정의한 사용자가 그 소유자가 됩니다. 스키마 이름을 지정하면 연산자가 지정한 스키마에 만들어집니다. 그렇지 않으면 현재 스키마에 만들어집니다.

연산자 이름은 다음 목록에 있는 문자를 최대 `NAMEDATALEN`-1개(기본값 63)까지 나열한 것입니다.

```text
+ - * / < > = ~ ! @ # % ^ & | ` ?
```

이름 선택에는 몇 가지 제한이 있습니다.

-   `--`와 `/*`는 주석의 시작으로 간주되므로 연산자 이름의 어디에도 나타날 수 없습니다.

-   여러 문자로 된 연산자 이름은 다음 문자 가운데 적어도 하나를 포함하지 않으면 `+`나 `-`로 끝날 수 없습니다.

    ```text
    ~ ! @ # % ^ & | ` ?
    ```

    예를 들어 `@-`는 허용되는 연산자 이름이지만 `*-`는 그렇지 않습니다. 이 제한 덕분에 PostgreSQL은 토큰 사이에 공백을 요구하지 않고 SQL을 준수하는 명령을 파싱할 수 있습니다.

-   기호 `=>`는 SQL 문법에서 예약되어 있으므로 연산자 이름으로 사용할 수 없습니다.

연산자 `!=`는 입력 시 `<>`로 매핑되므로 이 두 이름은 항상 동등합니다.

이항 연산자의 경우 `LEFTARG`와 `RIGHTARG`를 모두 정의해야 합니다. 전위 연산자의 경우 `RIGHTARG`만 정의해야 합니다. `function_name` 함수는 `CREATE FUNCTION`을 사용하여 미리 정의되어 있어야 하며, 지정된 타입의 올바른 개수(하나 또는 둘)의 인수를 받도록 정의되어 있어야 합니다.

`CREATE OPERATOR` 구문에서 키워드 `FUNCTION`과 `PROCEDURE`는 동등하지만, 참조되는 함수는 어떤 경우든 프로시저가 아니라 함수여야 합니다. 여기서 키워드 `PROCEDURE`를 사용하는 것은 역사적인 것이며 사용 중단되었습니다.

나머지 절은 선택적인 연산자 최적화 어트리뷰트를 지정합니다. 그 의미는 [36.15절](xoper-optimization.md)에 자세히 설명되어 있습니다.

연산자를 만들 수 있으려면 인수 타입과 반환 타입에 대한 `USAGE` 권한과 기반 함수에 대한 `EXECUTE` 권한이 있어야 합니다. 교환자나 부정자 연산자를 지정하면 그 연산자도 소유해야 합니다.

## 매개변수

`name`
:   정의할 연산자의 이름입니다. 허용되는 문자는 위를 참고하세요. 이름은 스키마로 한정할 수 있습니다. 예를 들면 `CREATE OPERATOR myschema.+ (...)`와 같습니다. 그렇지 않으면 연산자가 현재 스키마에 만들어집니다. 서로 다른 데이터 타입에 대해 동작하면 같은 스키마의 두 연산자가 같은 이름을 가질 수 있습니다. 이를 *오버로딩*이라고 합니다.

`function_name`
:   이 연산자를 구현하는 데 사용되는 함수입니다.

`left_type`
:   연산자의 왼쪽 피연산자가 있는 경우 그 데이터 타입입니다. 전위 연산자의 경우 이 옵션을 생략합니다.

`right_type`
:   연산자의 오른쪽 피연산자의 데이터 타입입니다.

`com_op`
:   이 연산자의 교환자입니다.

`neg_op`
:   이 연산자의 부정자입니다.

`res_proc`
:   이 연산자의 제한 선택도 추정 함수입니다.

`join_proc`
:   이 연산자의 조인 선택도 추정 함수입니다.

`HASHES`
:   이 연산자가 해시 조인을 지원할 수 있음을 나타냅니다.

`MERGES`
:   이 연산자가 병합 조인을 지원할 수 있음을 나타냅니다.

`com_op`나 다른 선택적 인수에 스키마로 한정된 연산자 이름을 지정하려면 `OPERATOR()` 구문을 사용하세요. 예를 들면 다음과 같습니다.

```text
COMMUTATOR = OPERATOR(myschema.===) ,
```

## 참고

자세한 정보는 [36.14절](xoper.md)과 [36.15절](xoper-optimization.md)을 참고하세요.

자기 자신이 교환자인 연산자를 정의할 때는 그냥 정의하면 됩니다. 한 쌍의 교환 연산자를 정의할 때는 조금 더 까다롭습니다. 먼저 정의하는 연산자가 아직 정의하지 않은 다른 연산자를 어떻게 참조할 수 있을까요? 이 문제에는 세 가지 해결책이 있습니다.

-   한 가지 방법은 먼저 정의하는 연산자에서 `COMMUTATOR` 절을 생략한 다음, 두 번째 연산자의 정의에서 이를 제공하는 것입니다. PostgreSQL은 교환 연산자가 쌍으로 존재한다는 것을 알고 있으므로, 두 번째 정의를 보면 자동으로 되돌아가 첫 번째 정의에서 빠진 `COMMUTATOR` 절을 채웁니다.

-   더 직접적인 또 다른 방법은 두 정의 모두에 `COMMUTATOR` 절을 포함하는 것입니다. PostgreSQL이 첫 번째 정의를 처리하다가 `COMMUTATOR`가 존재하지 않는 연산자를 가리킨다는 것을 알게 되면, 시스템은 시스템 카탈로그에 그 연산자에 대한 더미 항목을 만듭니다. 이 시점에 PostgreSQL이 추론할 수 있는 것은 그것뿐이므로, 이 더미 항목에는 연산자 이름, 왼쪽과 오른쪽 피연산자 타입, 소유자에 대해서만 유효한 데이터가 들어 있습니다. 첫 번째 연산자의 카탈로그 항목은 이 더미 항목에 연결됩니다. 나중에 두 번째 연산자를 정의하면 시스템이 두 번째 정의의 추가 정보로 더미 항목을 갱신합니다. 더미 연산자가 채워지기 전에 사용하려고 하면 오류 메시지만 표시됩니다.

-   또는 두 연산자를 모두 `COMMUTATOR` 절 없이 정의한 다음 `ALTER OPERATOR`를 사용하여 교환자 연결을 설정할 수 있습니다. 쌍 가운데 어느 하나에만 `ALTER`를 실행하면 충분합니다.

세 경우 모두 두 연산자를 교환자로 표시하려면 두 연산자를 모두 소유해야 합니다.

부정자 연산자의 쌍은 교환자 쌍과 같은 방법을 사용하여 정의할 수 있습니다.

파서의 우선순위 동작은 고정되어 있으므로 `CREATE OPERATOR`에서 연산자의 어휘적 우선순위를 지정할 수는 없습니다. 우선순위에 관한 자세한 내용은 [4.1.6절](sql-syntax-lexical.md#SQL-PRECEDENCE)을 참고하세요.

더 이상 쓰이지 않는 옵션 `SORT1`, `SORT2`, `LTCMP`, `GTCMP`는 예전에 병합 조인이 가능한 연산자와 연관된 정렬 연산자의 이름을 지정하는 데 사용되었습니다. 이제는 B-tree 연산자 패밀리를 살펴보아 연관된 연산자에 관한 정보를 찾으므로 더 이상 필요하지 않습니다. 이 옵션 가운데 하나를 지정하면 암시적으로 `MERGES`를 true로 설정하는 것 외에는 무시됩니다.

데이터베이스에서 사용자 정의 연산자를 삭제하려면 [`DROP OPERATOR`](sql-dropoperator.md)를 사용하세요. 데이터베이스의 연산자를 수정하려면 [`ALTER OPERATOR`](sql-alteroperator.md)를 사용하세요.

## 예제

다음 명령은 데이터 타입 `box`에 대한 새 연산자인 면적 같음 연산자를 정의합니다.

```sql
CREATE OPERATOR === (
    LEFTARG = box,
    RIGHTARG = box,
    FUNCTION = area_equal_function,
    COMMUTATOR = ===,
    NEGATOR = !==,
    RESTRICT = area_restriction_function,
    JOIN = area_join_function,
    HASHES, MERGES
);
```

## 호환성

`CREATE OPERATOR`는 PostgreSQL 확장입니다. SQL 표준에는 사용자 정의 연산자에 관한 규정이 없습니다.

## 함께 보기

-   [ALTER OPERATOR](sql-alteroperator.md)
-   [CREATE OPERATOR CLASS](sql-createopclass.md)
-   [DROP OPERATOR](sql-dropoperator.md)
