<!-- 원문: https://www.postgresql.org/docs/19/spi-spi-finish.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# SPI_finish {#SPI-SPI-FINISH}

SPI_finish: C 함수를 SPI 관리자에서 연결 해제합니다

## 개요

```text
int SPI_finish(void)
```

## 설명

`SPI_finish`는 SPI 관리자에 대한 기존 연결을 닫습니다. C 함수의 현재 호출 중에 필요한 SPI 작업을 완료한 뒤 이 함수를 호출해야 합니다. 하지만 `elog(ERROR)`를 통해 트랜잭션을 중단하는 경우에는 이를 신경 쓸 필요가 없습니다. 그 경우 SPI가 자동으로 스스로를 정리합니다.

## 반환 값

`SPI_OK_FINISH`
:   제대로 연결 해제된 경우

`SPI_ERROR_UNCONNECTED`
:   연결되지 않은 C 함수에서 호출한 경우
