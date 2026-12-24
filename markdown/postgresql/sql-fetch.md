<!-- 원문: https://www.postgresql.org/docs/19/sql-fetch.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# FETCH {#SQL-FETCH}

FETCH: 커서를 사용하여 질의에서 행을 가져옵니다

## 개요

```text
FETCH [ direction ] [ FROM | IN ] cursor_name

where direction can be one of:

    NEXT
    PRIOR
    FIRST
    LAST
    ABSOLUTE count
    RELATIVE count
    count
    ALL
    FORWARD
    FORWARD count
    FORWARD ALL
    BACKWARD
    BACKWARD count
    BACKWARD ALL
```

## 설명

`FETCH`는 이전에 만든 커서를 사용하여 행을 가져옵니다.

커서에는 `FETCH`가 사용하는 연관된 위치가 있습니다. 커서 위치는 질의 결과의 첫 번째 행 앞, 결과의 특정 행 위, 또는 결과의 마지막 행 뒤일 수 있습니다. 커서를 만들면 첫 번째 행 앞에 놓입니다. 행을 몇 개 가져온 후에는 가장 최근에 가져온 행에 커서가 놓입니다. `FETCH`가 사용할 수 있는 행의 끝을 벗어나면 커서는 마지막 행 뒤에 놓이고, 역방향으로 가져오는 경우에는 첫 번째 행 앞에 놓입니다. `FETCH ALL`이나 `FETCH BACKWARD ALL`은 항상 커서를 마지막 행 뒤나 첫 번째 행 앞에 놓습니다.

`NEXT`, `PRIOR`, `FIRST`, `LAST`, `ABSOLUTE`, `RELATIVE` 형태는 커서를 적절히 이동한 후 단일 행을 가져옵니다. 그러한 행이 없으면 빈 결과가 반환되고, 커서는 상황에 따라 첫 번째 행 앞이나 마지막 행 뒤에 놓입니다.

`FORWARD`와 `BACKWARD`를 사용하는 형태는 정방향이나 역방향으로 이동하면서 표시된 수의 행을 가져오고, 커서를 마지막으로 반환된 행에 놓습니다(`count`가 사용할 수 있는 행의 수를 초과하면 모든 행의 뒤나 앞에 놓습니다).

`RELATIVE 0`, `FORWARD 0`, `BACKWARD 0`은 모두 커서를 이동하지 않고 현재 행을 가져오도록, 즉 가장 최근에 가져온 행을 다시 가져오도록 요청합니다. 커서가 첫 번째 행 앞이나 마지막 행 뒤에 놓여 있지 않으면 이 작업은 성공합니다. 그런 위치에 놓여 있으면 행이 반환되지 않습니다.

!!! note "Note"

    이 페이지에서는 SQL 명령 수준에서 커서를 사용하는 방법을 설명합니다. PL/pgSQL 함수 안에서 커서를 사용하려는 경우에는 규칙이 다릅니다. [41.7.3절](plpgsql-cursors.md#PLPGSQL-CURSOR-USING)을 참고하세요.

## 매개변수

`direction`
:   `direction`은 가져오는 방향과 가져올 행의 수를 정의합니다. 다음 가운데 하나일 수 있습니다.

    `NEXT`
    :   다음 행을 가져옵니다. `direction`을 생략하면 이것이 기본값입니다.

    `PRIOR`
    :   이전 행을 가져옵니다.

    `FIRST`
    :   질의의 첫 번째 행을 가져옵니다(`ABSOLUTE 1`과 같음).

    `LAST`
    :   질의의 마지막 행을 가져옵니다(`ABSOLUTE -1`과 같음).

    `ABSOLUTE count`
    :   질의의 `count`번째 행을 가져오거나, `count`가 음수이면 끝에서 `abs(count)`번째 행을 가져옵니다. `count`가 범위를 벗어나면 첫 번째 행 앞이나 마지막 행 뒤에 놓입니다. 특히 `ABSOLUTE 0`은 첫 번째 행 앞에 놓입니다.

    `RELATIVE count`
    :   `count`번째 다음 행을 가져오거나, `count`가 음수이면 `abs(count)`번째 이전 행을 가져옵니다. `RELATIVE 0`은 현재 행이 있으면 다시 가져옵니다.

    `count`
    :   다음 `count`개의 행을 가져옵니다(`FORWARD count`와 같음).

    `ALL`
    :   남아 있는 모든 행을 가져옵니다(`FORWARD ALL`과 같음).

    `FORWARD`
    :   다음 행을 가져옵니다(`NEXT`와 같음).

    `FORWARD count`
    :   다음 `count`개의 행을 가져옵니다. `FORWARD 0`은 현재 행을 다시 가져옵니다.

    `FORWARD ALL`
    :   남아 있는 모든 행을 가져옵니다.

    `BACKWARD`
    :   이전 행을 가져옵니다(`PRIOR`와 같음).

    `BACKWARD count`
    :   이전 `count`개의 행을 가져옵니다(역방향으로 스캔). `BACKWARD 0`은 현재 행을 다시 가져옵니다.

    `BACKWARD ALL`
    :   이전의 모든 행을 가져옵니다(역방향으로 스캔).

`count`
:   `count`는 가져올 행의 위치나 수를 결정하는, 부호가 있을 수 있는 정수 상수입니다. `FORWARD`와 `BACKWARD`의 경우 음수 `count`를 지정하는 것은 `FORWARD`와 `BACKWARD`의 의미를 서로 바꾸는 것과 동등합니다.

`cursor_name`
:   열린 커서의 이름입니다.

## 출력

성공적으로 완료되면 `FETCH` 명령은 다음 형태의 명령 태그를 반환합니다.

```text
FETCH count
```

`count`는 가져온 행의 수입니다(0일 수도 있습니다). psql은 명령 태그 대신 가져온 행을 표시하므로, psql에서는 명령 태그가 실제로 표시되지 않는다는 점에 유의하세요.

## 참고

`FETCH NEXT`나 양수 개수를 사용한 `FETCH FORWARD` 외의 `FETCH` 변형을 사용하려면 커서를 `SCROLL` 옵션으로 선언해야 합니다. 단순한 질의의 경우 PostgreSQL은 `SCROLL`로 선언하지 않은 커서에서도 역방향 가져오기를 허용하지만, 이 동작에는 의존하지 않는 것이 가장 좋습니다. 커서를 `NO SCROLL`로 선언하면 역방향 가져오기가 허용되지 않습니다.

`ABSOLUTE` 가져오기는 상대 이동으로 원하는 행으로 이동하는 것보다 빠르지 않습니다. 기반 구현은 어차피 중간의 모든 행을 거쳐야 합니다. 음수 절대 가져오기는 더욱 나쁩니다. 마지막 행을 찾기 위해 질의를 끝까지 읽은 다음 거기에서 역방향으로 거쳐야 합니다. 하지만 (`FETCH ABSOLUTE 0`과 같이) 질의의 시작으로 되감는 것은 빠릅니다.

[`DECLARE`](sql-declare.md)는 커서를 정의하는 데 사용됩니다. 데이터를 가져오지 않고 커서 위치를 변경하려면 [`MOVE`](sql-move.md)를 사용하세요.

## 예제

다음 예제는 커서를 사용하여 테이블을 순회합니다.

```text
BEGIN WORK;

-- Set up a cursor:
DECLARE liahona SCROLL CURSOR FOR SELECT * FROM films;

-- Fetch the first 5 rows in the cursor liahona:
FETCH FORWARD 5 FROM liahona;

 code  |          title          | did | date_prod  |   kind   |  len
-------+-------------------------+-----+------------+----------+-------
 BL101 | The Third Man           | 101 | 1949-12-23 | Drama    | 01:44
 BL102 | The African Queen       | 101 | 1951-08-11 | Romantic | 01:43
 JL201 | Une Femme est une Femme | 102 | 1961-03-12 | Romantic | 01:25
 P_301 | Vertigo                 | 103 | 1958-11-14 | Action   | 02:08
 P_302 | Becket                  | 103 | 1964-02-03 | Drama    | 02:28

-- Fetch the previous row:
FETCH PRIOR FROM liahona;

 code  |  title  | did | date_prod  |  kind  |  len
-------+---------+-----+------------+--------+-------
 P_301 | Vertigo | 103 | 1958-11-14 | Action | 02:08

-- Close the cursor and end the transaction:
CLOSE liahona;
COMMIT WORK;
```

## 호환성

SQL 표준은 임베디드 SQL에서 사용하기 위한 용도로만 `FETCH`를 정의합니다. 여기에 설명된 `FETCH` 변형은 데이터를 호스트 변수에 넣는 대신 `SELECT` 결과인 것처럼 반환합니다. 이 점을 제외하면 `FETCH`는 SQL 표준과 완전히 상위 호환됩니다.

`FORWARD`와 `BACKWARD`를 사용하는 `FETCH` 형태와, `FORWARD`가 암시적인 `FETCH count`와 `FETCH ALL` 형태는 PostgreSQL 확장입니다.

SQL 표준은 커서 이름 앞에 `FROM`만 허용합니다. `IN`을 사용하거나 둘 다 생략하는 옵션은 확장입니다.

## 함께 보기

-   [CLOSE](sql-close.md)
-   [DECLARE](sql-declare.md)
-   [MOVE](sql-move.md)
