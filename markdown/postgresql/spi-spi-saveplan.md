<!-- 원문: https://www.postgresql.org/docs/19/spi-spi-saveplan.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# SPI_saveplan {#SPI-SPI-SAVEPLAN}

SPI_saveplan: 준비된 문을 저장합니다

## 개요

```text
SPIPlanPtr SPI_saveplan(SPIPlanPtr plan)
```

## 설명

`SPI_saveplan`은 전달된 (`SPI_prepare`로 준비한) 문을 `SPI_finish`나 트랜잭션 관리자가 해제하지 않는 메모리에 복사하고, 복사된 문에 대한 포인터를 반환합니다. 이렇게 하면 현재 세션에서 이후의 C 함수 호출에 준비된 문을 재사용할 수 있습니다.

## 인수

`SPIPlanPtr plan`
:   저장할 준비된 문

## 반환 값

복사된 문에 대한 포인터이며, 실패하면 `NULL`입니다. 오류가 발생하면 `SPI_result`는 다음과 같이 설정됩니다.

`SPI_ERROR_ARGUMENT`
:   `plan`이 `NULL`이거나 유효하지 않은 경우

`SPI_ERROR_UNCONNECTED`
:   연결되지 않은 C 함수에서 호출한 경우

## 참고

원래 전달된 문은 해제되지 않으므로, `SPI_finish`까지 메모리가 누수되는 것을 피하려면 그 문에 `SPI_freeplan`을 수행하는 것이 좋을 수 있습니다.

대부분의 경우 이 함수보다 `SPI_keepplan`을 사용하는 것이 좋습니다. 준비된 문의 데이터 구조를 물리적으로 복사할 필요 없이 거의 같은 결과를 얻을 수 있기 때문입니다.
