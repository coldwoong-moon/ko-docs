<!-- 원문: https://www.postgresql.org/docs/19/plpython-transactions.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 44.9. 트랜잭션 관리 {#PLPYTHON-TRANSACTIONS}

최상위 수준에서 호출한 프로시저나 최상위 수준에서 호출한 익명 코드 블록(`DO` 명령)에서는 트랜잭션을 제어할 수 있습니다. 현재 트랜잭션을 커밋하려면 `plpy.commit()`을 호출합니다. 현재 트랜잭션을 롤백하려면 `plpy.rollback()`을 호출합니다. (`plpy.execute` 등을 통해 SQL 명령 `COMMIT`이나 `ROLLBACK`을 실행할 수는 없다는 점에 유의하세요. 반드시 이 함수를 사용해야 합니다.) 트랜잭션이 끝나면 새 트랜잭션이 자동으로 시작되므로 이를 위한 별도의 함수는 없습니다.

다음은 예제입니다.

```sql
CREATE PROCEDURE transaction_test1()
LANGUAGE plpython3u
AS $$
for i in range(0, 10):
    plpy.execute("INSERT INTO test1 (a) VALUES (%d)" % i)
    if i % 2 == 0:
        plpy.commit()
    else:
        plpy.rollback()
$$;

CALL transaction_test1();
```

명시적 서브트랜잭션이 활성 상태일 때는 트랜잭션을 끝낼 수 없습니다.
