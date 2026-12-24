<!-- 원문: https://www.postgresql.org/docs/19/spi-spi-cursor-find.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# SPI_cursor_find {#SPI-SPI-CURSOR-FIND}

SPI_cursor_find: 이름으로 기존 커서를 찾습니다

## 개요

```text
Portal SPI_cursor_find(const char * name)
```

## 설명

`SPI_cursor_find`는 이름으로 기존 포털을 찾습니다. 이는 주로 다른 함수가 텍스트로 반환한 커서 이름을 확인하는 데 유용합니다.

## 인수

`const char * name`
:   포털의 이름

## 반환 값

지정한 이름의 포털에 대한 포인터, 또는 찾지 못했으면 `NULL`

## 참고

이 함수는 커서와 같은 속성을 갖지 않는 `Portal` 객체를 반환할 수 있다는 점에 주의하세요. 예를 들어 튜플을 반환하지 않을 수 있습니다. 단순히 `Portal` 포인터를 다른 SPI 함수에 전달하면 그 함수들이 이러한 경우에 스스로 대비할 수 있지만, `Portal`을 직접 검사할 때는 주의해야 합니다.
