<!-- 원문: https://www.postgresql.org/docs/19/spi-spi-getargtypeid.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# SPI_getargtypeid {#SPI-SPI-GETARGTYPEID}

SPI_getargtypeid: `SPI_prepare`로 준비한 문의 인수에 대한 데이터 타입 OID를 반환합니다

## 개요

```text
Oid SPI_getargtypeid(SPIPlanPtr plan, int argIndex)
```

## 설명

`SPI_getargtypeid`는 `SPI_prepare`로 준비한 문의 `argIndex`번째 인수의 타입을 나타내는 OID를 반환합니다. 첫 번째 인수의 인덱스는 0입니다.

## 인수

`SPIPlanPtr plan`
:   (`SPI_prepare`가 반환한) 준비된 문

`int argIndex`
:   0부터 시작하는 인수의 인덱스

## 반환 값

주어진 인덱스에 있는 인수의 타입 OID입니다. `plan`이 `NULL`이거나 유효하지 않은 경우, 또는 `argIndex`가 0보다 작거나 `plan`에 선언된 인수의 개수 이상인 경우 `SPI_result`는 `SPI_ERROR_ARGUMENT`로 설정되고 `InvalidOid`가 반환됩니다.
