<!-- 원문: https://www.postgresql.org/docs/19/spi-spi-getbinval.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# SPI_getbinval {#SPI-SPI-GETBINVAL}

SPI_getbinval: 지정한 열의 바이너리 값을 반환합니다

## 개요

```text
Datum SPI_getbinval(HeapTuple row, TupleDesc rowdesc, int colnumber,
                    bool * isnull)
```

## 설명

`SPI_getbinval`은 지정한 열의 값을 내부 형식(`Datum` 타입)으로 반환합니다.

이 함수는 데이텀을 위해 새 공간을 할당하지 않습니다. 참조로 전달되는 데이터 타입의 경우 반환 값은 전달된 행 안을 가리키는 포인터입니다.

## 인수

`HeapTuple row`
:   검사할 입력 행

`TupleDesc rowdesc`
:   입력 행 디스크립션

`int colnumber`
:   열 번호(1부터 시작)

`bool * isnull`
:   열의 널 값을 나타내는 플래그

## 반환 값

열의 바이너리 값이 반환됩니다. `isnull`이 가리키는 변수는 열이 널이면 true로, 그렇지 않으면 false로 설정됩니다.

오류가 발생하면 `SPI_result`가 `SPI_ERROR_NOATTRIBUTE`로 설정됩니다.
