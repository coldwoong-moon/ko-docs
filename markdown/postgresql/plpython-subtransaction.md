<!-- 원문: https://www.postgresql.org/docs/19/plpython-subtransaction.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 44.8. 명시적 서브트랜잭션 {#PLPYTHON-SUBTRANSACTION}

[44.7.2절](plpython-database.md#PLPYTHON-TRAPPING)에서 설명한 대로 데이터베이스 접근으로 발생한 오류에서 복구하면, 작업 중 하나가 실패하기 전에 일부 작업이 성공하고 그 오류에서 복구한 뒤 데이터가 일관되지 않은 상태로 남는 바람직하지 않은 상황이 생길 수 있습니다. PL/Python은 명시적 서브트랜잭션의 형태로 이 문제에 대한 해결책을 제공합니다.

## 44.8.1. 서브트랜잭션 컨텍스트 관리자 {#PLPYTHON-SUBTRANSACTION-CONTEXT-MANAGERS}

두 계좌 사이의 이체를 구현하는 함수를 생각해 보세요.

```sql
CREATE FUNCTION transfer_funds() RETURNS void AS $$
try:
    plpy.execute("UPDATE accounts SET balance = balance - 100 WHERE account_name = 'joe'")
    plpy.execute("UPDATE accounts SET balance = balance + 100 WHERE account_name = 'mary'")
except plpy.SPIError as e:
    result = "error transferring funds: %s" % e.args
else:
    result = "funds transferred correctly"
plan = plpy.prepare("INSERT INTO operations (result) VALUES ($1)", ["text"])
plpy.execute(plan, [result])
$$ LANGUAGE plpython3u;
```

두 번째 `UPDATE` 문에서 예외가 발생하면 이 함수는 오류를 보고하지만, 그럼에도 첫 번째 `UPDATE`의 결과는 커밋됩니다. 즉 Joe의 계좌에서 자금이 인출되지만 Mary의 계좌로 이체되지는 않습니다.

이러한 문제를 피하려면 `plpy.execute` 호출을 명시적 서브트랜잭션으로 감쌀 수 있습니다. `plpy` 모듈은 명시적 서브트랜잭션을 관리하는 헬퍼 객체를 제공하며, 이 객체는 `plpy.subtransaction()` 함수로 생성합니다. 이 함수가 생성한 객체는 [컨텍스트 관리자 인터페이스](https://docs.python.org/library/stdtypes.html#context-manager-types)를 구현합니다. 명시적 서브트랜잭션을 사용하면 함수를 다음과 같이 다시 작성할 수 있습니다.

```sql
CREATE FUNCTION transfer_funds2() RETURNS void AS $$
try:
    with plpy.subtransaction():
        plpy.execute("UPDATE accounts SET balance = balance - 100 WHERE account_name = 'joe'")
        plpy.execute("UPDATE accounts SET balance = balance + 100 WHERE account_name = 'mary'")
except plpy.SPIError as e:
    result = "error transferring funds: %s" % e.args
else:
    result = "funds transferred correctly"
plan = plpy.prepare("INSERT INTO operations (result) VALUES ($1)", ["text"])
plpy.execute(plan, [result])
$$ LANGUAGE plpython3u;
```

여전히 `try`/`except`를 사용해야 한다는 점에 유의하세요. 그렇지 않으면 예외가 Python 스택의 최상위로 전파되어 전체 함수가 PostgreSQL 오류와 함께 중단되고, 따라서 `operations` 테이블에 행이 삽입되지 않습니다. 서브트랜잭션 컨텍스트 관리자는 오류를 잡지 않으며, 그 범위 안에서 실행된 모든 데이터베이스 작업이 원자적으로 커밋되거나 롤백되도록 보장할 뿐입니다. 서브트랜잭션 블록의 롤백은 데이터베이스 접근에서 비롯된 오류로 인한 것뿐 아니라 모든 종류의 예외로 종료될 때 발생합니다. 명시적 서브트랜잭션 블록 안에서 발생한 일반 Python 예외도 서브트랜잭션을 롤백하게 합니다.
