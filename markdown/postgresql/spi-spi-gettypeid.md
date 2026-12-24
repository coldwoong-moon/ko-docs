<!-- 원문: https://www.postgresql.org/docs/19/spi-spi-gettypeid.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# SPI_gettypeid {#SPI-SPI-GETTYPEID}

SPI_gettypeid: 지정한 열의 데이터 타입 OID를 반환합니다

## 개요

```text
Oid SPI_gettypeid(TupleDesc rowdesc, int colnumber)
```

## 설명

`SPI_gettypeid`는 지정한 열의 데이터 타입 OID를 반환합니다.

## 인수

`TupleDesc rowdesc`
:   입력 행 디스크립션

`int colnumber`
:   열 번호(1부터 시작)

## 반환 값

지정한 열의 데이터 타입 OID이며, 오류가 발생하면 `InvalidOid`입니다. 오류가 발생하면 `SPI_result`가 `SPI_ERROR_NOATTRIBUTE`로 설정됩니다.
