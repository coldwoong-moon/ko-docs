<!-- 원문: https://www.postgresql.org/docs/19/spi-spi-returntuple.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# SPI_returntuple {#SPI-SPI-RETURNTUPLE}

SPI_returntuple: 튜플을 Datum으로 반환할 준비를 합니다

## 개요

```text
HeapTupleHeader SPI_returntuple(HeapTuple row, TupleDesc rowdesc)
```

## 설명

`SPI_returntuple`은 상위 실행기 컨텍스트에 행의 사본을 만들어 행 타입 `Datum`의 형태로 반환합니다. 반환된 포인터는 반환하기 전에 `PointerGetDatum`을 통해 `Datum`으로 변환하기만 하면 됩니다.

이 함수는 SPI에 연결되어 있는 동안에만 사용할 수 있습니다. 그렇지 않으면 NULL을 반환하고 `SPI_result`를 `SPI_ERROR_UNCONNECTED`로 설정합니다.

이 함수는 복합 타입을 반환하도록 선언된 함수에 사용해야 한다는 점에 유의하세요. 트리거에는 사용하지 않습니다. 트리거에서 수정된 행을 반환하려면 `SPI_copytuple`을 사용하세요.

## 인수

`HeapTuple row`
:   복사할 행

`TupleDesc rowdesc`
:   행의 디스크립터(가장 효과적으로 캐시하려면 매번 같은 디스크립터를 전달하세요)

## 반환 값

복사된 행을 가리키는 `HeapTupleHeader`이며, 오류가 발생하면 `NULL`(오류 표시는 `SPI_result`를 참고하세요)
