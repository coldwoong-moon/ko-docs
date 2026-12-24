<!-- 원문: https://www.postgresql.org/docs/19/plpgsql-development-tips.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 41.12. PL/pgSQL 개발 팁 {#PLPGSQL-DEVELOPMENT-TIPS}

PL/pgSQL로 개발하는 한 가지 좋은 방법은 원하는 텍스트 편집기를 사용하여 함수를 만들고, 다른 창에서 psql을 사용하여 그 함수를 로드하고 테스트하는 것입니다. 이런 식으로 하는 경우 `CREATE OR REPLACE FUNCTION`을 사용하여 함수를 작성하는 것이 좋습니다. 그러면 파일을 다시 로드하기만 하면 함수 정의를 갱신할 수 있습니다. 예를 들면 다음과 같습니다.

```sql
CREATE OR REPLACE FUNCTION testfunc(integer) RETURNS integer AS $$
          ....
$$ LANGUAGE plpgsql;
```

psql을 실행하는 동안 다음과 같이 그러한 함수 정의 파일을 로드하거나 다시 로드할 수 있습니다.

```text
\i filename.sql
```

그런 다음 즉시 SQL 명령을 실행하여 함수를 테스트할 수 있습니다.

PL/pgSQL로 개발하는 또 다른 좋은 방법은 절차적 언어로 개발하는 것을 도와주는 GUI 데이터베이스 접근 도구를 사용하는 것입니다. 그러한 도구의 한 가지 예는 pgAdmin이며, 다른 도구도 있습니다. 이러한 도구는 작은따옴표를 이스케이프하거나 함수를 더 쉽게 다시 만들고 디버그하는 것과 같은 편리한 기능을 제공하는 경우가 많습니다.

## 41.12.1. 따옴표 처리 {#PLPGSQL-QUOTE-TIPS}

PL/pgSQL 함수의 코드는 `CREATE FUNCTION`에서 문자열 리터럴로 지정합니다. 작은따옴표로 둘러싸는 일반적인 방식으로 문자열 리터럴을 쓰면, 함수 본문 안의 모든 작은따옴표를 두 번 써야 합니다. 마찬가지로 모든 백슬래시도 두 번 써야 합니다(이스케이프 문자열 구문을 사용한다고 가정합니다). 따옴표를 두 번 쓰는 것은 기껏해야 지루한 일이며, 더 복잡한 경우에는 인접한 따옴표가 여섯 개 이상 필요한 상황이 쉽게 생기므로 코드를 아예 이해할 수 없게 될 수도 있습니다. 대신 함수 본문을 "달러 인용" 문자열 리터럴([4.1.2.4절](sql-syntax-lexical.md#SQL-SYNTAX-DOLLAR-QUOTING) 참고)로 쓰는 것이 좋습니다. 달러 인용 방식에서는 따옴표를 두 번 쓰는 일이 없으며, 대신 필요한 중첩 수준마다 다른 달러 인용 구분자를 선택하도록 주의합니다. 예를 들어 `CREATE FUNCTION` 명령을 다음과 같이 쓸 수 있습니다.

```sql
CREATE OR REPLACE FUNCTION testfunc(integer) RETURNS integer AS $PROC$
          ....
$PROC$ LANGUAGE plpgsql;
```

이 안에서 SQL 명령의 단순한 리터럴 문자열에는 따옴표를 사용하고, 문자열로 조립하는 SQL 명령의 조각을 구분하는 데는 `$$`를 사용할 수 있습니다. `$$`가 포함된 텍스트를 인용해야 하면 `$Q$` 등을 사용할 수 있습니다.

다음 표는 달러 인용 없이 따옴표를 쓸 때 해야 하는 일을 보여 줍니다. 달러 인용 이전의 코드를 더 이해하기 쉬운 것으로 옮길 때 유용할 수 있습니다.

<a id="PLPGSQL-QUOTE-TIPS-1-QUOT"></a>따옴표 1개
:   함수 본문을 시작하고 끝낼 때 사용합니다. 예를 들면 다음과 같습니다.

    ```sql
    CREATE FUNCTION foo() RETURNS integer AS '
              ....
    ' LANGUAGE plpgsql;
    ```

    작은따옴표로 묶인 함수 본문 안에서는 어디에서든 따옴표가 *반드시* 쌍으로 나타나야 합니다.

<a id="PLPGSQL-QUOTE-TIPS-2-QUOT"></a>따옴표 2개
:   함수 본문 안의 문자열 리터럴에 사용합니다. 예를 들면 다음과 같습니다.

    ```text
    a_output := ''Blah'';
    SELECT * FROM users WHERE f_name=''foobar'';
    ```

    달러 인용 방식에서는 다음과 같이 쓰면 됩니다.

    ```text
    a_output := 'Blah';
    SELECT * FROM users WHERE f_name='foobar';
    ```

    두 경우 모두 PL/pgSQL 파서가 보는 것은 정확히 이것입니다.

<a id="PLPGSQL-QUOTE-TIPS-4-QUOT"></a>따옴표 4개
:   함수 본문 안의 문자열 상수에 작은따옴표 하나가 필요할 때 사용합니다. 예를 들면 다음과 같습니다.

    ```text
    a_output := a_output || '' AND name LIKE ''''foobar'''' AND xyz''
    ```

    실제로 `a_output`에 추가되는 값은 `AND name LIKE 'foobar' AND xyz`입니다.

    달러 인용 방식에서는 다음과 같이 씁니다.

    ```text
    a_output := a_output || $$ AND name LIKE 'foobar' AND xyz$$
    ```

    이때 이를 둘러싼 달러 인용 구분자가 단순히 `$$`가 아니도록 주의해야 합니다.

<a id="PLPGSQL-QUOTE-TIPS-6-QUOT"></a>따옴표 6개
:   함수 본문 안의 문자열에 있는 작은따옴표가 그 문자열 상수의 끝에 인접해 있을 때 사용합니다. 예를 들면 다음과 같습니다.

    ```text
    a_output := a_output || '' AND name LIKE ''''foobar''''''
    ```

    그러면 `a_output`에 추가되는 값은 `AND name LIKE 'foobar'`입니다.

    달러 인용 방식에서는 다음과 같이 됩니다.

    ```text
    a_output := a_output || $$ AND name LIKE 'foobar'$$
    ```

<a id="PLPGSQL-QUOTE-TIPS-10-QUOT"></a>따옴표 10개
:   문자열 상수에 작은따옴표 두 개가 필요하고(따옴표 8개에 해당함) 이것이 그 문자열 상수의 끝에 인접해 있을 때(2개 추가) 사용합니다. 아마도 [예제 41.10](plpgsql-porting.md#PLPGSQL-PORTING-EX2)과 같이 다른 함수를 생성하는 함수를 작성하는 경우에만 필요할 것입니다. 예를 들면 다음과 같습니다.

    ```text
    a_output := a_output || '' IF v_'' ||
        referrer_keys.kind || '' LIKE ''''''''''
        || referrer_keys.key_string || ''''''''''
        THEN RETURN '''''' || referrer_keys.referrer_type
        || ''''''; END IF;'';
    ```

    그러면 `a_output`의 값은 다음과 같습니다.

    ```text
    IF v_... LIKE ''...'' THEN RETURN ''...''; END IF;
    ```

    달러 인용 방식에서는 다음과 같이 됩니다.

    ```text
    a_output := a_output || $$ IF v_$$ || referrer_keys.kind || $$ LIKE '$$
        || referrer_keys.key_string || $$'
        THEN RETURN '$$ || referrer_keys.referrer_type
        || $$'; END IF;$$;
    ```

    여기서는 `a_output`이 사용되기 전에 다시 인용되므로 작은따옴표만 넣으면 된다고 가정합니다.

## 41.12.2. 추가 컴파일 시점 및 실행 시점 검사 {#PLPGSQL-EXTRA-CHECKS}

간단하지만 흔한 문제가 해를 끼치기 전에 사용자가 이를 찾을 수 있도록 돕기 위해, PL/pgSQL은 추가 `checks`를 제공합니다. 활성화하면 구성에 따라 함수를 컴파일하는 동안 `WARNING`이나 `ERROR`를 내보내는 데 사용할 수 있습니다. `WARNING`을 받은 함수는 추가 메시지를 만들지 않고 실행할 수 있으므로, 별도의 개발 환경에서 테스트하는 것이 좋습니다.

개발 환경이나 테스트 환경에서는 `plpgsql.extra_warnings`나 `plpgsql.extra_errors`를 상황에 맞게 `"all"`로 설정하는 것이 권장됩니다.

이러한 추가 검사는 경고의 경우 구성 변수 `plpgsql.extra_warnings`, 오류의 경우 `plpgsql.extra_errors`를 통해 활성화합니다. 둘 다 검사의 쉼표로 구분된 목록, `"none"`, `"all"` 가운데 하나로 설정할 수 있습니다. 기본값은 `"none"`입니다. 현재 사용할 수 있는 검사의 목록은 다음과 같습니다.

<a id="PLPGSQL-EXTRA-CHECKS-SHADOWED-VARIABLES"></a>`shadowed_variables`
:   선언이 이전에 정의된 변수를 가리는지 검사합니다.

<a id="PLPGSQL-EXTRA-CHECKS-STRICT-MULTI-ASSIGNMENT"></a>`strict_multi_assignment`
:   `SELECT INTO`와 같은 일부 PL/pgSQL 명령은 한 번에 둘 이상의 변수에 값을 할당할 수 있습니다. 일반적으로 대상 변수의 수와 원본 변수의 수가 일치해야 하지만, PL/pgSQL은 누락된 값에 `NULL`을 사용하고 남는 변수는 무시합니다. 이 검사를 활성화하면 대상 변수의 수와 원본 변수의 수가 다를 때마다 PL/pgSQL이 `WARNING`이나 `ERROR`를 발생시킵니다.

<a id="PLPGSQL-EXTRA-CHECKS-TOO-MANY-ROWS"></a>`too_many_rows`
:   이 검사를 활성화하면 PL/pgSQL은 `INTO` 절을 사용할 때 주어진 질의가 둘 이상의 행을 반환하는지 검사합니다. `INTO` 문은 항상 하나의 행만 사용하므로, 질의가 여러 행을 반환하게 하는 것은 일반적으로 비효율적이거나 비결정적이며(또는 둘 다이며), 따라서 오류일 가능성이 큽니다.

다음 예제는 `plpgsql.extra_warnings`를 `shadowed_variables`로 설정한 효과를 보여 줍니다.

```sql
SET plpgsql.extra_warnings TO 'shadowed_variables';

CREATE FUNCTION foo(f1 int) RETURNS int AS $$
DECLARE
f1 int;
BEGIN
RETURN f1;
END;
$$ LANGUAGE plpgsql;
WARNING:  variable "f1" shadows a previously defined variable
LINE 3: f1 int;
        ^
CREATE FUNCTION
```

아래 예제는 `plpgsql.extra_warnings`를 `strict_multi_assignment`로 설정한 효과를 보여 줍니다.

```text
SET plpgsql.extra_warnings TO 'strict_multi_assignment';

CREATE OR REPLACE FUNCTION public.foo()
 RETURNS void
 LANGUAGE plpgsql
AS $$
DECLARE
  x int;
  y int;
BEGIN
  SELECT 1 INTO x, y;
  SELECT 1, 2 INTO x, y;
  SELECT 1, 2, 3 INTO x, y;
END;
$$;

SELECT foo();
WARNING:  number of source and target fields in assignment does not match
DETAIL:  strict_multi_assignment check of extra_warnings is active.
HINT:  Make sure the query returns the exact list of columns.
WARNING:  number of source and target fields in assignment does not match
DETAIL:  strict_multi_assignment check of extra_warnings is active.
HINT:  Make sure the query returns the exact list of columns.

 foo
-----

(1 row)
```
