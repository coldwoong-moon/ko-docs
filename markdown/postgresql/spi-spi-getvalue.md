<!-- 원문: https://www.postgresql.org/docs/19/spi-spi-getvalue.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# SPI_getvalue {#SPI-SPI-GETVALUE}

SPI_getvalue: 지정한 열의 문자열 값을 반환합니다

## 개요

```text
char * SPI_getvalue(HeapTuple row, TupleDesc rowdesc, int colnumber)
```

## 설명

`SPI_getvalue`는 지정한 열 값의 문자열 표현을 반환합니다.

결과는 `palloc`을 사용하여 할당한 메모리로 반환됩니다. (메모리가 더 이상 필요하지 않으면 `pfree`를 사용하여 해제할 수 있습니다.)

## 인수

`HeapTuple row`
:   검사할 입력 행

`TupleDesc rowdesc`
:   입력 행 디스크립션

`int colnumber`
:   열 번호(1부터 시작)

## 반환 값

열 값입니다. 열이 널이거나, `colnumber`가 범위를 벗어나거나(`SPI_result`가 `SPI_ERROR_NOATTRIBUTE`로 설정됩니다), 사용할 수 있는 출력 함수가 없으면(`SPI_result`가 `SPI_ERROR_NOOUTFUNC`로 설정됩니다) `NULL`입니다.
