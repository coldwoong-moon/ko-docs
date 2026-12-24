<!-- 원문: https://www.postgresql.org/docs/19/pltcl-subtransactions.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 42.9. PL/Tcl의 명시적 서브트랜잭션 {#PLTCL-SUBTRANSACTIONS}

[42.8절](pltcl-error-handling.md)에서 설명한 대로 데이터베이스 접근으로 발생한 오류에서 복구하면, 작업 중 하나가 실패하기 전에 일부 작업이 성공하고 그 오류에서 복구한 뒤 데이터가 일관되지 않은 상태로 남는 바람직하지 않은 상황이 생길 수 있습니다. PL/Tcl은 명시적 서브트랜잭션의 형태로 이 문제에 대한 해결책을 제공합니다.

두 계좌 사이의 이체를 구현하는 함수를 생각해 보세요.

```sql
CREATE FUNCTION transfer_funds() RETURNS void AS $$
    if [catch {
        spi_exec "UPDATE accounts SET balance = balance - 100 WHERE account_name = 'joe'"
        spi_exec "UPDATE accounts SET balance = balance + 100 WHERE account_name = 'mary'"
    } errormsg] {
        set result [format "error transferring funds: %s" $errormsg]
    } else {
        set result "funds transferred successfully"
    }
    spi_exec "INSERT INTO operations (result) VALUES ('[quote $result]')"
$$ LANGUAGE pltcl;
```

두 번째 `UPDATE` 문에서 예외가 발생하면 이 함수는 실패를 기록하지만, 그럼에도 첫 번째 `UPDATE`의 결과는 커밋됩니다. 즉 Joe의 계좌에서 자금이 인출되지만 Mary의 계좌로 이체되지는 않습니다. 이는 각 `spi_exec`가 별도의 서브트랜잭션이고 그 서브트랜잭션 중 하나만 롤백되었기 때문에 발생합니다.

이런 경우를 처리하려면 여러 데이터베이스 작업을 전체로서 성공하거나 롤백되는 명시적 서브트랜잭션으로 감쌀 수 있습니다. PL/Tcl은 이를 관리하는 `subtransaction` 명령을 제공합니다. 함수를 다음과 같이 다시 작성할 수 있습니다.

```sql
CREATE FUNCTION transfer_funds2() RETURNS void AS $$
    if [catch {
        subtransaction {
            spi_exec "UPDATE accounts SET balance = balance - 100 WHERE account_name = 'joe'"
            spi_exec "UPDATE accounts SET balance = balance + 100 WHERE account_name = 'mary'"
        }
    } errormsg] {
        set result [format "error transferring funds: %s" $errormsg]
    } else {
        set result "funds transferred successfully"
    }
    spi_exec "INSERT INTO operations (result) VALUES ('[quote $result]')"
$$ LANGUAGE pltcl;
```

이를 위해 여전히 `catch`를 사용해야 한다는 점에 유의하세요. 그렇지 않으면 오류가 함수의 최상위 수준으로 전파되어 `operations` 테이블에 원하는 삽입을 하지 못하게 됩니다. `subtransaction` 명령은 오류를 잡지 않으며, 오류가 보고될 때 그 범위 안에서 실행된 모든 데이터베이스 작업이 함께 롤백되도록 보장할 뿐입니다.

명시적 서브트랜잭션의 롤백은 데이터베이스 접근에서 비롯된 오류뿐 아니라 포함된 Tcl 코드가 보고하는 모든 오류에서 발생합니다. 따라서 `subtransaction` 명령 안에서 발생한 일반 Tcl 예외도 서브트랜잭션을 롤백하게 합니다. 하지만 포함된 Tcl 코드가 오류 없이 종료되는 경우(예를 들어 `return`으로 인해)에는 롤백되지 않습니다.
