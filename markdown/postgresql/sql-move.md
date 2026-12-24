<!-- 원문: https://www.postgresql.org/docs/19/sql-move.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# MOVE {#SQL-MOVE}

MOVE: 커서의 위치를 지정합니다

## 개요

```text
MOVE [ direction ] [ FROM | IN ] cursor_name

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

`MOVE`는 데이터를 가져오지 않고 커서의 위치를 변경합니다. `MOVE`는 커서의 위치만 지정하고 행을 반환하지 않는다는 점을 제외하면 `FETCH` 명령과 똑같이 동작합니다.

`MOVE` 명령의 매개변수는 `FETCH` 명령의 매개변수와 동일합니다. 구문과 사용법에 관한 자세한 내용은 [FETCH](sql-fetch.md)를 참고하세요.

## 출력

성공적으로 완료되면 `MOVE` 명령은 다음 형태의 명령 태그를 반환합니다.

```text
MOVE count
```

`count`는 같은 매개변수의 `FETCH` 명령이 반환했을 행의 수입니다(0일 수도 있습니다).

## 예제

```text
BEGIN WORK;
DECLARE liahona CURSOR FOR SELECT * FROM films;

-- Skip the first 5 rows:
MOVE FORWARD 5 IN liahona;
MOVE 5

-- Fetch the 6th row from the cursor liahona:
FETCH 1 FROM liahona;
 code  | title  | did | date_prod  |  kind  |  len
-------+--------+-----+------------+--------+-------
 P_303 | 48 Hrs | 103 | 1982-10-22 | Action | 01:37
(1 row)

-- Close the cursor liahona and end the transaction:
CLOSE liahona;
COMMIT WORK;
```

## 호환성

SQL 표준에는 `MOVE` 문이 없습니다.

## 함께 보기

-   [CLOSE](sql-close.md)
-   [DECLARE](sql-declare.md)
-   [FETCH](sql-fetch.md)
