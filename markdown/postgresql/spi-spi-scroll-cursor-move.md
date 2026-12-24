<!-- 원문: https://www.postgresql.org/docs/19/spi-spi-scroll-cursor-move.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# SPI_scroll_cursor_move {#SPI-SPI-SCROLL-CURSOR-MOVE}

SPI_scroll_cursor_move: 커서를 이동합니다

## 개요

```text
void SPI_scroll_cursor_move(Portal portal, FetchDirection direction,
                            long count)
```

## 설명

`SPI_scroll_cursor_move`는 커서에서 일정한 개수의 행을 건너뜁니다. 이는 SQL 명령 `MOVE`와 동등합니다.

## 인수

`Portal portal`
:   커서가 들어 있는 포털

`FetchDirection direction`
:   `FETCH_FORWARD`, `FETCH_BACKWARD`, `FETCH_ABSOLUTE`, `FETCH_RELATIVE` 중 하나

`long count`
:   `FETCH_FORWARD`나 `FETCH_BACKWARD`의 경우 이동할 행의 개수, `FETCH_ABSOLUTE`의 경우 이동할 절대 행 번호, `FETCH_RELATIVE`의 경우 이동할 상대 행 번호

## 반환 값

성공하면 `SPI_processed`는 `SPI_execute`에서처럼 설정됩니다. 이 함수는 행을 반환하지 않으므로 `SPI_tuptable`은 `NULL`로 설정됩니다.

## 참고

`direction`과 `count` 매개변수의 해석에 관한 자세한 내용은 SQL [FETCH](sql-fetch.md) 명령을 참고하세요.

커서의 플랜을 `CURSOR_OPT_SCROLL` 옵션으로 생성하지 않았으면 `FETCH_FORWARD` 이외의 방향 값은 실패할 수 있습니다.
