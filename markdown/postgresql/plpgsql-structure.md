<!-- 원문: https://www.postgresql.org/docs/19/plpgsql-structure.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 41.2. PL/pgSQL의 구조 {#PLPGSQL-STRUCTURE}

PL/pgSQL로 작성된 함수는 [CREATE FUNCTION](sql-createfunction.md) 명령을 실행하여 서버에 정의합니다. 그러한 명령은 보통 다음과 같은 모습입니다.

```sql
CREATE FUNCTION somefunc(integer, text) RETURNS integer
AS 'function body text'
LANGUAGE plpgsql;
```

`CREATE FUNCTION`의 관점에서 함수 본문은 단순히 문자열 리터럴입니다. 함수 본문을 작성할 때는 일반적인 작은따옴표 구문보다 달러 인용([4.1.2.4절](sql-syntax-lexical.md#SQL-SYNTAX-DOLLAR-QUOTING) 참고)을 사용하는 것이 도움이 되는 경우가 많습니다. 달러 인용을 사용하지 않으면 함수 본문에 있는 모든 작은따옴표나 백슬래시를 두 번 써서 이스케이프해야 합니다. 이 장의 거의 모든 예제는 함수 본문에 달러 인용 리터럴을 사용합니다.

PL/pgSQL은 블록 구조 언어입니다. 함수 본문의 전체 텍스트는 *블록*이어야 합니다. 블록은 다음과 같이 정의합니다.

```text
[ <<label>> ]
[ DECLARE
    declarations ]
BEGIN
    statements
END [ label ];
```

블록 안의 각 선언과 각 문은 세미콜론으로 끝납니다. 다른 블록 안에 나타나는 블록은 위에 표시된 것처럼 `END` 뒤에 세미콜론이 있어야 합니다. 하지만 함수 본문을 끝내는 마지막 `END`에는 세미콜론이 필요하지 않습니다.

!!! tip "Tip"

    흔한 실수는 `BEGIN` 바로 뒤에 세미콜론을 쓰는 것입니다. 이는 잘못된 것이며 구문 오류가 발생합니다.

`label`은 `EXIT` 문에서 사용하기 위해 블록을 식별하거나, 블록에 선언된 변수의 이름을 한정하려는 경우에만 필요합니다. `END` 뒤에 레이블을 지정하면 블록 시작 부분의 레이블과 일치해야 합니다.

모든 키워드는 대소문자를 구분하지 않습니다. 식별자는 일반적인 SQL 명령에서와 마찬가지로 큰따옴표로 묶지 않으면 암시적으로 소문자로 변환됩니다.

주석은 PL/pgSQL 코드에서도 일반적인 SQL에서와 같은 방식으로 동작합니다. 두 개의 대시(`--`)는 줄 끝까지 이어지는 주석을 시작합니다. `/*`는 일치하는 `*/`가 나타날 때까지 이어지는 블록 주석을 시작합니다. 블록 주석은 중첩됩니다.

블록의 문 섹션에 있는 모든 문은 *하위 블록*일 수 있습니다. 하위 블록은 논리적으로 그룹화하거나 변수를 작은 문 그룹에 국한시키는 데 사용할 수 있습니다. 하위 블록에 선언된 변수는 하위 블록이 지속되는 동안 바깥쪽 블록에 있는 비슷한 이름의 변수를 가립니다. 하지만 블록의 레이블로 이름을 한정하면 바깥쪽 변수에도 접근할 수 있습니다. 예를 들면 다음과 같습니다.

```sql
CREATE FUNCTION somefunc() RETURNS integer AS $$
<< outerblock >>
DECLARE
    quantity integer := 30;
BEGIN
    RAISE NOTICE 'Quantity here is %', quantity;  -- Prints 30
    quantity := 50;
    --
    -- Create a subblock
    --
    DECLARE
        quantity integer := 80;
    BEGIN
        RAISE NOTICE 'Quantity here is %', quantity;  -- Prints 80
        RAISE NOTICE 'Outer quantity here is %', outerblock.quantity;  -- Prints 50
    END;

    RAISE NOTICE 'Quantity here is %', quantity;  -- Prints 50

    RETURN quantity;
END;
$$ LANGUAGE plpgsql;
```

!!! note "Note"

    실제로는 모든 PL/pgSQL 함수의 본문을 둘러싸는 숨겨진 "바깥쪽 블록"이 있습니다. 이 블록은 함수의 매개변수(있는 경우)와 `FOUND`([41.5.5절](plpgsql-statements.md#PLPGSQL-STATEMENTS-DIAGNOSTICS) 참고)와 같은 일부 특수 변수의 선언을 제공합니다. 바깥쪽 블록에는 함수의 이름이 레이블로 붙으므로, 매개변수와 특수 변수를 함수의 이름으로 한정할 수 있습니다.

PL/pgSQL에서 문을 그룹화하기 위한 `BEGIN`/`END`의 사용을, 트랜잭션 제어를 위한 비슷한 이름의 SQL 명령과 혼동하지 않는 것이 중요합니다. PL/pgSQL의 `BEGIN`/`END`는 그룹화만을 위한 것이며 트랜잭션을 시작하거나 끝내지 않습니다. PL/pgSQL에서 트랜잭션을 관리하는 방법에 관한 정보는 [41.8절](plpgsql-transactions.md)을 참고하세요. 또한 `EXCEPTION` 절이 들어 있는 블록은 사실상 바깥쪽 트랜잭션에 영향을 주지 않고 롤백할 수 있는 서브트랜잭션을 형성합니다. 이에 관한 자세한 내용은 [41.6.8절](plpgsql-control-structures.md#PLPGSQL-ERROR-TRAPPING)을 참고하세요.
