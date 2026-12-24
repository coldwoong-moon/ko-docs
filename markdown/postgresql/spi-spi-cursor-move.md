<!-- 원문: https://www.postgresql.org/docs/19/spi-spi-cursor-move.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# SPI_cursor_move {#SPI-SPI-CURSOR-MOVE}

SPI_cursor_move: 커서를 이동합니다

## 개요

```text
void SPI_cursor_move(Portal portal, bool forward, long count)
```

## 설명

`SPI_cursor_move`는 커서에서 일정한 개수의 행을 건너뜁니다. 이는 SQL 명령 `MOVE`의 일부 기능과 동등합니다(더 많은 기능은 `SPI_scroll_cursor_move`를 참고하세요).

## 인수

`Portal portal`
:   커서가 들어 있는 포털

`bool forward`
:   앞으로 이동하려면 true, 뒤로 이동하려면 false

`long count`
:   이동할 행의 최대 개수

## 참고

커서의 플랜을 `CURSOR_OPT_SCROLL` 옵션으로 생성하지 않았으면 뒤로 이동하는 것이 실패할 수 있습니다.
