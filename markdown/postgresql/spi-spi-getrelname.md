<!-- 원문: https://www.postgresql.org/docs/19/spi-spi-getrelname.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# SPI_getrelname {#SPI-SPI-GETRELNAME}

SPI_getrelname: 지정한 릴레이션의 이름을 반환합니다

## 개요

```text
char * SPI_getrelname(Relation rel)
```

## 설명

`SPI_getrelname`은 지정한 릴레이션의 이름 사본을 반환합니다. (이름의 사본이 더 이상 필요하지 않으면 `pfree`를 사용하여 해제할 수 있습니다.)

## 인수

`Relation rel`
:   입력 릴레이션

## 반환 값

지정한 릴레이션의 이름입니다.
