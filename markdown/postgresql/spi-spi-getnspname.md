<!-- 원문: https://www.postgresql.org/docs/19/spi-spi-getnspname.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# SPI_getnspname {#SPI-SPI-GETNSPNAME}

SPI_getnspname: 지정한 릴레이션의 네임스페이스를 반환합니다

## 개요

```text
char * SPI_getnspname(Relation rel)
```

## 설명

`SPI_getnspname`은 지정한 `Relation`이 속한 네임스페이스의 이름 사본을 반환합니다. 이는 릴레이션의 스키마와 동등합니다. 이 함수의 반환 값을 다 사용하면 `pfree`로 해제해야 합니다.

## 인수

`Relation rel`
:   입력 릴레이션

## 반환 값

지정한 릴레이션의 네임스페이스 이름입니다.
