<!-- 원문: https://www.postgresql.org/docs/19/spi-spi-start-transaction.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# SPI_start_transaction {#SPI-SPI-START-TRANSACTION}

SPI_start_transaction: 더 이상 사용하지 않는 함수입니다

## 개요

```text
void SPI_start_transaction(void)
```

## 설명

`SPI_start_transaction`은 아무 일도 하지 않으며, 이전 PostgreSQL 릴리스와의 코드 호환성을 위해서만 존재합니다. 이전에는 `SPI_commit`이나 `SPI_rollback`을 호출한 뒤에 필요했지만, 이제 그 함수들이 새 트랜잭션을 자동으로 시작합니다.
