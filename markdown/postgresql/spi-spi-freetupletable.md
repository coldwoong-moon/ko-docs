<!-- 원문: https://www.postgresql.org/docs/19/spi-spi-freetupletable.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# SPI_freetuptable {#SPI-SPI-FREETUPLETABLE}

SPI_freetuptable: `SPI_execute`나 비슷한 함수가 생성한 행 집합을 해제합니다

## 개요

```text
void SPI_freetuptable(SPITupleTable * tuptable)
```

## 설명

`SPI_freetuptable`은 `SPI_execute`와 같은 이전의 SPI 명령 실행 함수가 생성한 행 집합을 해제합니다. 따라서 이 함수는 흔히 전역 변수 `SPI_tuptable`을 인수로 하여 호출합니다.

이 함수는 SPI를 사용하는 C 함수가 여러 명령을 실행해야 하고 이전 명령의 결과를 끝날 때까지 유지하고 싶지 않은 경우에 유용합니다. 해제하지 않은 행 집합은 어쨌든 `SPI_finish`에서 해제된다는 점에 유의하세요. 또한 SPI를 사용하는 C 함수를 실행하는 중에 서브트랜잭션이 시작되었다가 중단되면, SPI는 서브트랜잭션이 실행되는 동안 생성된 모든 행 집합을 자동으로 해제합니다.

PostgreSQL 9.3부터 `SPI_freetuptable`에는 같은 행 집합에 대한 중복 삭제 요청을 방지하는 보호 로직이 들어 있습니다. 이전 릴리스에서는 중복 삭제가 충돌로 이어졌습니다.

## 인수

`SPITupleTable * tuptable`
:   해제할 행 집합에 대한 포인터, 또는 아무것도 하지 않으려면 NULL
