<!-- 원문: https://www.postgresql.org/docs/19/spi-spi-keepplan.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# SPI_keepplan {#SPI-SPI-KEEPPLAN}

SPI_keepplan: 준비된 문을 저장합니다

## 개요

```text
int SPI_keepplan(SPIPlanPtr plan)
```

## 설명

`SPI_keepplan`은 전달된 (`SPI_prepare`로 준비한) 문을 `SPI_finish`나 트랜잭션 관리자가 해제하지 않도록 저장합니다. 이렇게 하면 현재 세션에서 이후의 C 함수 호출에 준비된 문을 재사용할 수 있습니다.

## 인수

`SPIPlanPtr plan`
:   저장할 준비된 문

## 반환 값

성공하면 0, `plan`이 `NULL`이거나 유효하지 않으면 `SPI_ERROR_ARGUMENT`

## 참고

전달된 문은 포인터 조정을 통해 영구 저장 공간으로 옮겨집니다(데이터를 복사할 필요가 없습니다). 나중에 삭제하려면 그 문에 `SPI_freeplan`을 사용하세요.
