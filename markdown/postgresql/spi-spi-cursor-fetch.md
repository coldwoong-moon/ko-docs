<!-- 원문: https://www.postgresql.org/docs/19/spi-spi-cursor-fetch.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# SPI_cursor_fetch {#SPI-SPI-CURSOR-FETCH}

SPI_cursor_fetch: 커서에서 일부 행을 가져옵니다

## 개요

```text
void SPI_cursor_fetch(Portal portal, bool forward, long count)
```

## 설명

`SPI_cursor_fetch`는 커서에서 일부 행을 가져옵니다. 이는 SQL 명령 `FETCH`의 일부 기능과 동등합니다(더 많은 기능은 `SPI_scroll_cursor_fetch`를 참고하세요).

## 인수

`Portal portal`
:   커서가 들어 있는 포털

`bool forward`
:   앞으로 가져오려면 true, 뒤로 가져오려면 false

`long count`
:   가져올 행의 최대 개수

## 반환 값

성공하면 `SPI_processed`와 `SPI_tuptable`은 `SPI_execute`에서처럼 설정됩니다.

## 참고

커서의 플랜을 `CURSOR_OPT_SCROLL` 옵션으로 생성하지 않았으면 뒤로 가져오는 것이 실패할 수 있습니다.
