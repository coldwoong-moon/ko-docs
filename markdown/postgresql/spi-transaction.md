<!-- 원문: https://www.postgresql.org/docs/19/spi-transaction.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 45.4. 트랜잭션 관리 {#SPI-TRANSACTION}

`SPI_execute`와 같은 SPI 함수를 통해 `COMMIT`과 `ROLLBACK` 같은 트랜잭션 제어 명령을 실행할 수는 없습니다. 하지만 SPI를 통해 트랜잭션을 제어할 수 있게 하는 별도의 인터페이스 함수가 있습니다.

호출되는 컨텍스트를 고려하지 않고 SQL에서 호출할 수 있는 임의의 사용자 정의 함수에서 트랜잭션을 시작하고 끝내는 것은 일반적으로 안전하지도 합리적이지도 않습니다. 예를 들어 어떤 SQL 명령의 일부인 복잡한 SQL 식에 속한 함수 중간에 트랜잭션 경계가 있으면 아마 모호한 내부 오류나 충돌이 발생할 것입니다. 여기에 제시된 인터페이스 함수는 주로 절차적 언어 구현이 `CALL` 호출의 컨텍스트를 고려하면서 `CALL` 명령으로 호출되는 SQL 수준 프로시저에서 트랜잭션 관리를 지원하는 데 사용하도록 만들어졌습니다. C로 구현된 SPI 사용 프로시저도 같은 로직을 구현할 수 있지만, 그 세부 사항은 이 문서의 범위를 벗어납니다.

**목차**

-   [SPI_commit](spi-spi-commit.md): 현재 트랜잭션을 커밋합니다
-   [SPI_rollback](spi-spi-rollback.md): 현재 트랜잭션을 중단합니다
-   [SPI_start_transaction](spi-spi-start-transaction.md): 더 이상 사용하지 않는 함수입니다
