<!-- 원문: https://www.postgresql.org/docs/19/spi-spi-rollback.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# SPI_rollback {#SPI-SPI-ROLLBACK}

SPI_rollback, SPI_rollback_and_chain: 현재 트랜잭션을 중단합니다

## 개요

```text
void SPI_rollback(void)
```

```text
void SPI_rollback_and_chain(void)
```

## 설명

`SPI_rollback`은 현재 트랜잭션을 롤백합니다. 이는 SQL 명령 `ROLLBACK`을 실행하는 것과 거의 동등합니다. 트랜잭션이 롤백된 뒤에는 기본 트랜잭션 특성을 사용하여 새 트랜잭션이 자동으로 시작되므로, 호출자는 SPI 기능을 계속 사용할 수 있습니다.

`SPI_rollback_and_chain`도 같지만, SQL 명령 `ROLLBACK AND CHAIN`과 마찬가지로 새 트랜잭션이 방금 끝난 트랜잭션과 같은 트랜잭션 특성으로 시작됩니다.

이 함수들은 `SPI_connect_ext` 호출에서 SPI 연결을 비원자적으로 설정한 경우에만 실행할 수 있습니다.
