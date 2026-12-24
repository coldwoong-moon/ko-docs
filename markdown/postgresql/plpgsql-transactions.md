<!-- 원문: https://www.postgresql.org/docs/19/plpgsql-transactions.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 41.8. 트랜잭션 관리 {#PLPGSQL-TRANSACTIONS}

`CALL` 명령으로 호출한 프로시저와 익명 코드 블록(`DO` 명령)에서는 `COMMIT`과 `ROLLBACK` 명령을 사용하여 트랜잭션을 끝낼 수 있습니다. 이 명령들을 사용하여 트랜잭션을 끝내면 새 트랜잭션이 자동으로 시작되므로 별도의 `START TRANSACTION` 명령은 없습니다. (`BEGIN`과 `END`는 PL/pgSQL에서 다른 의미를 갖는다는 점에 유의하세요.)

간단한 예는 다음과 같습니다.

```sql
CREATE PROCEDURE transaction_test1()
LANGUAGE plpgsql
AS $$
BEGIN
    FOR i IN 0..9 LOOP
        INSERT INTO test1 (a) VALUES (i);
        IF i % 2 = 0 THEN
            COMMIT;
        ELSE
            ROLLBACK;
        END IF;
    END LOOP;
END;
$$;

CALL transaction_test1();
```

<a id="PLPGSQL-TRANSACTION-CHAIN"></a>새 트랜잭션은 트랜잭션 격리 수준과 같은 기본 트랜잭션 특성으로 시작합니다. 루프에서 트랜잭션을 커밋하는 경우에는 이전 트랜잭션과 같은 특성으로 새 트랜잭션을 자동으로 시작하는 것이 바람직할 수 있습니다. `COMMIT AND CHAIN`과 `ROLLBACK AND CHAIN` 명령이 이를 수행합니다.

트랜잭션 제어는 최상위 수준에서의 `CALL`이나 `DO` 호출, 또는 중간에 다른 명령이 없는 중첩된 `CALL`이나 `DO` 호출에서만 가능합니다. 예를 들어 호출 스택이 `CALL proc1()` → `CALL proc2()` → `CALL proc3()`이면, 두 번째와 세 번째 프로시저는 트랜잭션 제어 동작을 수행할 수 있습니다. 하지만 호출 스택이 `CALL proc1()` → `SELECT func2()` → `CALL proc3()`이면, 중간에 있는 `SELECT` 때문에 마지막 프로시저는 트랜잭션 제어를 할 수 없습니다.

PL/pgSQL은 세이브포인트(`SAVEPOINT`/`ROLLBACK TO SAVEPOINT`/`RELEASE SAVEPOINT` 명령)을 지원하지 않습니다. 세이브포인트의 일반적인 사용 패턴은 예외 처리기가 있는 블록으로 대체할 수 있습니다([41.6.8절](plpgsql-control-structures.md#PLPGSQL-ERROR-TRAPPING) 참고). 내부적으로 예외 처리기가 있는 블록은 서브트랜잭션을 형성하므로, 그러한 블록 안에서는 트랜잭션을 끝낼 수 없습니다.

커서 루프에는 특별히 고려할 사항이 있습니다. 다음 예제를 생각해 보세요.

```sql
CREATE PROCEDURE transaction_test2()
LANGUAGE plpgsql
AS $$
DECLARE
    r RECORD;
BEGIN
    FOR r IN SELECT * FROM test2 ORDER BY x LOOP
        INSERT INTO test1 (a) VALUES (r.x);
        COMMIT;
    END LOOP;
END;
$$;

CALL transaction_test2();
```

보통 커서는 트랜잭션을 커밋할 때 자동으로 닫힙니다. 하지만 이와 같은 루프의 일부로 만들어진 커서는 첫 번째 `COMMIT`이나 `ROLLBACK`에 의해 자동으로 유지 가능한 커서로 변환됩니다. 즉, 커서는 행 단위가 아니라 첫 번째 `COMMIT`이나 `ROLLBACK`에서 완전히 평가됩니다. 커서는 여전히 루프가 끝난 후 자동으로 제거되므로, 사용자에게는 이 과정이 대부분 보이지 않습니다. 하지만 커서의 질의가 획득한 모든 테이블 잠금이나 행 잠금은 첫 번째 `COMMIT`이나 `ROLLBACK` 이후에는 더 이상 유지되지 않는다는 점을 염두에 두어야 합니다.

읽기 전용이 아닌 명령(예: `UPDATE ... RETURNING`)으로 구동되는 커서 루프에서는 트랜잭션 명령이 허용되지 않습니다.
