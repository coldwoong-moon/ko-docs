<!-- 원문: https://www.postgresql.org/docs/19/plpython-database.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 44.7. 데이터베이스 접근 {#PLPYTHON-DATABASE}

PL/Python 언어 모듈은 `plpy`라는 Python 모듈을 자동으로 임포트합니다. 이 모듈의 함수와 상수는 Python 코드에서 `plpy.foo`와 같이 사용할 수 있습니다.

## 44.7.1. 데이터베이스 접근 함수 {#PLPYTHON-DATABASE-ACCESS-FUNCS}

`plpy` 모듈은 데이터베이스 명령을 실행하는 여러 함수를 제공합니다.

`plpy.execute(query [, limit])`
:   쿼리 문자열과 선택적인 행 제한 인수로 `plpy.execute`를 호출하면 그 쿼리가 실행되고 결과가 결과 객체로 반환됩니다.

    `limit`를 0보다 큰 값으로 지정하면, 쿼리에 `LIMIT` 절이 포함된 것과 거의 같이 `plpy.execute`는 최대 `limit`개의 행을 가져옵니다. `limit`를 생략하거나 0으로 지정하면 행 제한이 없습니다.

    결과 객체는 리스트나 딕셔너리 객체처럼 동작합니다. 결과 객체는 행 번호와 열 이름으로 접근할 수 있습니다. 예를 들면 다음과 같습니다.

    ```text
    rv = plpy.execute("SELECT * FROM my_table", 5)
    ```

    이는 `my_table`에서 최대 5개의 행을 반환합니다. `my_table`에 `my_column` 열이 있으면 다음과 같이 접근합니다.

    ```text
    foo = rv[i]["my_column"]
    ```

    반환된 행의 개수는 내장 함수 `len`을 사용하여 얻을 수 있습니다.

    결과 객체에는 다음과 같은 추가 메서드가 있습니다.

    `nrows()`
    :   명령이 처리한 행의 개수를 반환합니다. 이는 반환된 행의 개수와 반드시 같지는 않다는 점에 유의하세요. 예를 들어 `UPDATE` 명령은 이 값을 설정하지만 (`RETURNING`을 사용하지 않는 한) 행을 반환하지 않습니다.

    `status()`
    :   `SPI_execute()` 반환 값입니다.

    `colnames()`
    `coltypes()`
    `coltypmods()`
    :   각각 열 이름의 리스트, 열 타입 OID의 리스트, 열의 타입별 타입 수정자의 리스트를 반환합니다.

        `RETURNING`이 없는 `UPDATE`나 `DROP TABLE`과 같이 결과 집합을 생성하지 않은 명령의 결과 객체에 대해 이 메서드를 호출하면 예외가 발생합니다. 하지만 행이 0개인 결과 집합에 이 메서드를 사용하는 것은 괜찮습니다.

    `__str__()`
    :   표준 `__str__` 메서드가 정의되어 있으므로, 예를 들어 `plpy.debug(rv)`를 사용하여 쿼리 실행 결과를 디버깅할 수 있습니다.

    결과 객체는 수정할 수 있습니다.

    `plpy.execute`를 호출하면 전체 결과 집합을 메모리로 읽어 들인다는 점에 유의하세요. 결과 집합이 비교적 작을 것이 확실할 때만 이 함수를 사용하세요. 큰 결과를 가져올 때 과도하게 메모리를 사용할 위험을 피하려면 `plpy.execute` 대신 `plpy.cursor`를 사용하세요.

`plpy.prepare(query [, argtypes])`
`plpy.execute(plan [, arguments [, limit]])`
:   `plpy.prepare`는 쿼리의 실행 플랜을 준비합니다. 쿼리 문자열과, 쿼리에 매개변수 참조가 있으면 매개변수 타입의 리스트로 호출합니다. 예를 들면 다음과 같습니다.

    ```text
    plan = plpy.prepare("SELECT last_name FROM my_users WHERE first_name = $1", ["text"])
    ```

    `text`는 `$1`에 전달할 변수의 타입입니다. 쿼리에 매개변수를 전달하지 않으려면 두 번째 인수는 선택적입니다.

    문을 준비한 뒤에는 `plpy.execute` 함수의 변형을 사용하여 실행합니다.

    ```text
    rv = plpy.execute(plan, ["name"], 5)
    ```

    (쿼리 문자열 대신) 플랜을 첫 번째 인수로 전달하고, 쿼리에 대입할 값의 리스트를 두 번째 인수로 전달합니다. 쿼리에 매개변수가 필요하지 않으면 두 번째 인수는 선택적입니다. 세 번째 인수는 앞에서와 같은 선택적인 행 제한입니다.

    또는 플랜 객체의 `execute` 메서드를 호출할 수도 있습니다.

    ```text
    rv = plan.execute(["name"], 5)
    ```

    쿼리 매개변수와 결과 행 필드는 [44.2절](plpython-data.md)에서 설명한 대로 PostgreSQL 데이터 타입과 Python 데이터 타입 사이에서 변환됩니다.

    PL/Python 모듈을 사용하여 플랜을 준비하면 플랜이 자동으로 저장됩니다. 이것이 무엇을 의미하는지는 SPI 문서([45장](spi.md))를 읽어 보세요. 함수 호출에 걸쳐 이를 효과적으로 활용하려면 영구 저장 딕셔너리인 `SD`나 `GD` 중 하나를 사용해야 합니다([44.3절](plpython-sharing.md) 참고). 예를 들면 다음과 같습니다.

    ```sql
    CREATE FUNCTION usesavedplan() RETURNS trigger AS $$
        if "plan" in SD:
            plan = SD["plan"]
        else:
            plan = plpy.prepare("SELECT 1")
            SD["plan"] = plan
        # rest of function
    $$ LANGUAGE plpython3u;
    ```

`plpy.cursor(query)`
`plpy.cursor(plan [, arguments])`
:   `plpy.cursor` 함수는 (행 제한을 제외하고) `plpy.execute`와 같은 인수를 받아 커서 객체를 반환하며, 이를 사용하면 큰 결과 집합을 더 작은 청크로 나누어 처리할 수 있습니다. `plpy.execute`와 마찬가지로 쿼리 문자열이나 플랜 객체를 인수 리스트와 함께 사용할 수 있으며, `cursor` 함수를 플랜 객체의 메서드로 호출할 수도 있습니다.

    커서 객체는 정수 매개변수를 받아 결과 객체를 반환하는 `fetch` 메서드를 제공합니다. `fetch`를 호출할 때마다 반환되는 객체에는 다음 행 묶음이 들어 있으며, 그 크기는 매개변수 값보다 결코 크지 않습니다. 모든 행을 소진하면 `fetch`는 빈 결과 객체를 반환하기 시작합니다. 커서 객체는 모든 행을 소진할 때까지 한 번에 한 행씩 산출하는 [이터레이터 인터페이스](https://docs.python.org/library/stdtypes.html#iterator-types)도 제공합니다. 이 방식으로 가져온 데이터는 결과 객체가 아니라 딕셔너리로 반환되며, 각 딕셔너리는 단일 결과 행에 해당합니다.

    다음은 큰 테이블의 데이터를 처리하는 두 가지 방법의 예입니다.

    ```sql
    CREATE FUNCTION count_odd_iterator() RETURNS integer AS $$
    odd = 0
    for row in plpy.cursor("SELECT num FROM largetable"):
        if row['num'] % 2:
             odd += 1
    return odd
    $$ LANGUAGE plpython3u;

    CREATE FUNCTION count_odd_fetch(batch_size integer) RETURNS integer AS $$
    odd = 0
    cursor = plpy.cursor("SELECT num FROM largetable")
    while True:
        rows = cursor.fetch(batch_size)
        if not rows:
            break
        for row in rows:
            if row['num'] % 2:
                odd += 1
    return odd
    $$ LANGUAGE plpython3u;

    CREATE FUNCTION count_odd_prepared() RETURNS integer AS $$
    odd = 0
    plan = plpy.prepare("SELECT num FROM largetable WHERE num % $1 <> 0", ["integer"])
    rows = list(plpy.cursor(plan, [2]))  # or: = list(plan.cursor([2]))

    return len(rows)
    $$ LANGUAGE plpython3u;
    ```

    커서는 자동으로 폐기됩니다. 하지만 커서가 보유한 모든 리소스를 명시적으로 해제하려면 `close` 메서드를 사용하세요. 커서를 닫으면 더 이상 커서에서 가져올 수 없습니다.

    !!! tip "Tip"

        `plpy.cursor`가 생성한 객체를 [Python Database API 명세](https://www.python.org/dev/peps/pep-0249/)에 정의된 DB-API 커서와 혼동하지 마세요. 둘은 이름 외에는 공통점이 없습니다.

## 44.7.2. 오류 포착 {#PLPYTHON-TRAPPING}

데이터베이스에 접근하는 함수는 오류를 만날 수 있으며, 그러면 함수가 중단되고 예외가 발생합니다. `plpy.execute`와 `plpy.prepare`는 모두 `plpy.SPIError`의 서브클래스 인스턴스를 발생시킬 수 있으며, 이는 기본적으로 함수를 종료합니다. 이 오류는 다른 Python 예외와 마찬가지로 `try/except` 구문을 사용하여 처리할 수 있습니다. 예를 들면 다음과 같습니다.

```sql
CREATE FUNCTION try_adding_joe() RETURNS text AS $$
    try:
        plpy.execute("INSERT INTO users(username) VALUES ('joe')")
    except plpy.SPIError:
        return "something went wrong"
    else:
        return "Joe added"
$$ LANGUAGE plpython3u;
```

발생하는 예외의 실제 클래스는 오류를 일으킨 특정 조건에 대응합니다. 가능한 조건의 목록은 [표 A.1](errcodes-appendix.md#ERRCODES-TABLE)을 참고하세요. `plpy.spiexceptions` 모듈은 각 PostgreSQL 조건에 대한 예외 클래스를 정의하며, 그 이름은 조건 이름에서 파생됩니다. 예를 들어 `division_by_zero`는 `DivisionByZero`가 되고, `unique_violation`은 `UniqueViolation`이 되며, `fdw_error`는 `FdwError`가 되는 식입니다. 이 예외 클래스는 각각 `SPIError`를 상속합니다. 이렇게 분리되어 있으면 특정 오류를 처리하기가 더 쉽습니다. 예를 들면 다음과 같습니다.

```sql
CREATE FUNCTION insert_fraction(numerator int, denominator int) RETURNS text AS $$
from plpy import spiexceptions
try:
    plan = plpy.prepare("INSERT INTO fractions (frac) VALUES ($1 / $2)", ["int", "int"])
    plpy.execute(plan, [numerator, denominator])
except spiexceptions.DivisionByZero:
    return "denominator cannot equal zero"
except spiexceptions.UniqueViolation:
    return "already have that fraction"
except plpy.SPIError as e:
    return "other error, SQLSTATE %s" % e.sqlstate
else:
    return "fraction inserted"
$$ LANGUAGE plpython3u;
```

`plpy.spiexceptions` 모듈의 모든 예외는 `SPIError`를 상속하므로, 이를 처리하는 `except` 절은 모든 데이터베이스 접근 오류를 잡는다는 점에 유의하세요.

서로 다른 오류 조건을 처리하는 또 다른 방법으로, `SPIError` 예외를 잡은 다음 `except` 블록 안에서 예외 객체의 `sqlstate` 속성을 보고 특정 오류 조건을 판단할 수 있습니다. 이 속성은 "SQLSTATE" 오류 코드가 들어 있는 문자열 값입니다. 이 방식은 거의 같은 기능을 제공합니다.
