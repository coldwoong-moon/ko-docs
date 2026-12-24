<!-- 원문: https://www.postgresql.org/docs/19/spi-spi-getargcount.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# SPI_getargcount {#SPI-SPI-GETARGCOUNT}

SPI_getargcount: `SPI_prepare`로 준비한 문에 필요한 인수의 개수를 반환합니다

## 개요

```text
int SPI_getargcount(SPIPlanPtr plan)
```

## 설명

`SPI_getargcount`는 `SPI_prepare`로 준비한 문을 실행하는 데 필요한 인수의 개수를 반환합니다.

## 인수

`SPIPlanPtr plan`
:   (`SPI_prepare`가 반환한) 준비된 문

## 반환 값

`plan`에 필요한 인수의 개수입니다. `plan`이 `NULL`이거나 유효하지 않으면 `SPI_result`는 `SPI_ERROR_ARGUMENT`로 설정되고 -1이 반환됩니다.
