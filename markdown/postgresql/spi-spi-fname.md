<!-- 원문: https://www.postgresql.org/docs/19/spi-spi-fname.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# SPI_fname {#SPI-SPI-FNAME}

SPI_fname: 지정한 열 번호의 열 이름을 확인합니다

## 개요

```text
char * SPI_fname(TupleDesc rowdesc, int colnumber)
```

## 설명

`SPI_fname`은 지정한 열의 열 이름 사본을 반환합니다. (이름의 사본이 더 이상 필요하지 않으면 `pfree`를 사용하여 해제할 수 있습니다.)

## 인수

`TupleDesc rowdesc`
:   입력 행 디스크립션

`int colnumber`
:   열 번호(1부터 시작)

## 반환 값

열 이름입니다. `colnumber`가 범위를 벗어나면 `NULL`입니다. 오류가 발생하면 `SPI_result`가 `SPI_ERROR_NOATTRIBUTE`로 설정됩니다.
