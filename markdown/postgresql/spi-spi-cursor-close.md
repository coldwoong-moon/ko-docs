<!-- 원문: https://www.postgresql.org/docs/19/spi-spi-cursor-close.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# SPI_cursor_close {#SPI-SPI-CURSOR-CLOSE}

SPI_cursor_close: 커서를 닫습니다

## 개요

```text
void SPI_cursor_close(Portal portal)
```

## 설명

`SPI_cursor_close`는 이전에 생성한 커서를 닫고 포털 저장 공간을 해제합니다.

열려 있는 모든 커서는 트랜잭션이 끝날 때 자동으로 닫힙니다. `SPI_cursor_close`는 리소스를 더 일찍 해제하는 것이 바람직한 경우에만 호출하면 됩니다.

## 인수

`Portal portal`
:   커서가 들어 있는 포털
