<!-- 원문: https://www.postgresql.org/docs/19/spi-spi-freeplan.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# SPI_freeplan {#SPI-SPI-FREEPLAN}

SPI_freeplan: 이전에 저장한 준비된 문을 해제합니다

## 개요

```text
int SPI_freeplan(SPIPlanPtr plan)
```

## 설명

`SPI_freeplan`은 이전에 `SPI_prepare`가 반환했거나 `SPI_keepplan` 또는 `SPI_saveplan`이 저장한 준비된 문을 해제합니다.

## 인수

`SPIPlanPtr plan`
:   해제할 문에 대한 포인터

## 반환 값

성공하면 0, `plan`이 `NULL`이거나 유효하지 않으면 `SPI_ERROR_ARGUMENT`
