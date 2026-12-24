<!-- 원문: https://www.postgresql.org/docs/19/pltcl-functions.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 42.2. PL/Tcl 함수와 인수 {#PLTCL-FUNCTIONS}

PL/Tcl 언어로 함수를 생성하려면 표준 [CREATE FUNCTION](sql-createfunction.md) 구문을 사용합니다.

```sql
CREATE FUNCTION funcname (argument-types) RETURNS return-type AS $$
    # PL/Tcl function body
$$ LANGUAGE pltcl;
```

PL/TclU도 같지만 언어를 `pltclu`로 지정해야 합니다.

함수의 본문은 단순히 Tcl 스크립트입니다. 함수를 호출하면 인수 값이 `1` ... `n`이라는 이름의 변수로 Tcl 스크립트에 전달됩니다. 결과는 일반적인 방법대로 `return` 문을 사용하여 Tcl 코드에서 반환합니다. 프로시저에서는 Tcl 코드의 반환 값이 무시됩니다.

예를 들어 두 정수 값 중 더 큰 것을 반환하는 함수는 다음과 같이 정의할 수 있습니다.

```sql
CREATE FUNCTION tcl_max(integer, integer) RETURNS integer AS $$
    if {$1 > $2} {return $1}
    return $2
$$ LANGUAGE pltcl STRICT;
```

`STRICT` 절에 주목하세요. 이 절 덕분에 널 입력 값에 대해 생각할 필요가 없습니다. 널 값을 전달하면 함수가 아예 호출되지 않고 자동으로 널 결과를 반환합니다.

strict가 아닌 함수에서 인수의 실제 값이 널이면 해당 `$n` 변수는 빈 문자열로 설정됩니다. 특정 인수가 널인지 감지하려면 `argisnull` 함수를 사용하세요. 예를 들어 널 인수 하나와 널이 아닌 인수 하나로 호출한 `tcl_max`가 널이 아니라 널이 아닌 인수를 반환하게 하고 싶다고 가정합니다.

```sql
CREATE FUNCTION tcl_max(integer, integer) RETURNS integer AS $$
    if {[argisnull 1]} {
        if {[argisnull 2]} { return_null }
        return $2
    }
    if {[argisnull 2]} { return $1 }
    if {$1 > $2} {return $1}
    return $2
$$ LANGUAGE pltcl;
```

위에서 보듯이 PL/Tcl 함수에서 널 값을 반환하려면 `return_null`을 실행합니다. 이는 함수가 strict인지 여부와 관계없이 할 수 있습니다.

복합 타입 인수는 함수에 Tcl 배열로 전달됩니다. 배열의 요소 이름은 복합 타입의 속성 이름입니다. 전달된 행의 속성이 널 값이면 배열에 나타나지 않습니다. 다음은 예입니다.

```sql
CREATE TABLE employee (
    name text,
    salary integer,
    age integer
);

CREATE FUNCTION overpaid(employee) RETURNS boolean AS $$
    if {200000.0 < $1(salary)} {
        return "t"
    }
    if {$1(age) < 30 && 100000.0 < $1(salary)} {
        return "t"
    }
    return "f"
$$ LANGUAGE pltcl;
```

PL/Tcl 함수는 복합 타입 결과도 반환할 수 있습니다. 이렇게 하려면 Tcl 코드가 기대되는 결과 타입과 일치하는 열 이름/값 쌍의 리스트를 반환해야 합니다. 리스트에서 생략된 열 이름은 널로 반환되고, 예상하지 못한 열 이름이 있으면 오류가 발생합니다. 다음은 예입니다.

```sql
CREATE FUNCTION square_cube(IN int, OUT squared int, OUT cubed int) AS $$
    return [list squared [expr {$1 * $1}] cubed [expr {$1 * $1 * $1}]]
$$ LANGUAGE pltcl;
```

프로시저의 출력 인수도 같은 방식으로 반환합니다. 예를 들면 다음과 같습니다.

```sql
CREATE PROCEDURE tcl_triple(INOUT a integer, INOUT b integer) AS $$
    return [list a [expr {$1 * 3}] b [expr {$2 * 3}]]
$$ LANGUAGE pltcl;

CALL tcl_triple(5, 10);
```

!!! tip "Tip"

    결과 리스트는 `array get` Tcl 명령을 사용하여 원하는 튜플의 배열 표현에서 만들 수 있습니다. 예를 들면 다음과 같습니다.

    ```sql
    CREATE FUNCTION raise_pay(employee, delta int) RETURNS employee AS $$
        set 1(salary) [expr {$1(salary) + $2}]
        return [array get 1]
    $$ LANGUAGE pltcl;
    ```

PL/Tcl 함수는 집합을 반환할 수 있습니다. 이렇게 하려면 Tcl 코드가 반환할 행마다 한 번씩 `return_next`를 호출해야 하며, 스칼라 타입을 반환할 때는 적절한 값을, 복합 타입을 반환할 때는 열 이름/값 쌍의 리스트를 전달합니다. 다음은 스칼라 타입을 반환하는 예입니다.

```sql
CREATE FUNCTION sequence(int, int) RETURNS SETOF int AS $$
    for {set i $1} {$i < $2} {incr i} {
        return_next $i
    }
$$ LANGUAGE pltcl;
```

그리고 다음은 복합 타입을 반환하는 예입니다.

```sql
CREATE FUNCTION table_of_squares(int, int) RETURNS TABLE (x int, x2 int) AS $$
    for {set i $1} {$i < $2} {incr i} {
        return_next [list x $i x2 [expr {$i * $i}]]
    }
$$ LANGUAGE pltcl;
```
