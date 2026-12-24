<!-- 원문: https://www.postgresql.org/docs/19/spi-spi-copytuple.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# SPI_copytuple {#SPI-SPI-COPYTUPLE}

SPI_copytuple: 상위 실행기 컨텍스트에 행의 사본을 만듭니다

## 개요

```text
HeapTuple SPI_copytuple(HeapTuple row)
```

## 설명

`SPI_copytuple`은 상위 실행기 컨텍스트에 행의 사본을 만듭니다. 이는 보통 트리거에서 수정된 행을 반환하는 데 사용합니다. 복합 타입을 반환하도록 선언된 함수에서는 대신 `SPI_returntuple`을 사용하세요.

이 함수는 SPI에 연결되어 있는 동안에만 사용할 수 있습니다. 그렇지 않으면 NULL을 반환하고 `SPI_result`를 `SPI_ERROR_UNCONNECTED`로 설정합니다.

## 인수

`HeapTuple row`
:   복사할 행

## 반환 값

복사된 행이며, 오류가 발생하면 `NULL`(오류 표시는 `SPI_result`를 참고하세요)
