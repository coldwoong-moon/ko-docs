<!-- 원문: https://www.postgresql.org/docs/19/spi-spi-prepare-cursor.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# SPI_prepare_cursor {#SPI-SPI-PREPARE-CURSOR}

SPI_prepare_cursor: 문을 아직 실행하지 않고 준비합니다

## 개요

```text
SPIPlanPtr SPI_prepare_cursor(const char * command, int nargs,
                              Oid * argtypes, int cursorOptions)
```

## 설명

`SPI_prepare_cursor`는 플래너의 "커서 옵션" 매개변수도 지정할 수 있다는 점을 제외하면 `SPI_prepare`와 동일합니다. 이는 `DeclareCursorStmt`의 `options` 필드에 대해 `nodes/parsenodes.h`에 나와 있는 값을 갖는 비트 마스크입니다. `SPI_prepare`는 항상 커서 옵션을 0으로 취급합니다.

이 함수는 이제 `SPI_prepare_extended`를 위해 사용 중단되었습니다.

## 인수

`const char * command`
:   명령 문자열

`int nargs`
:   입력 매개변수(`$1`, `$2` 등)의 개수

`Oid * argtypes`
:   매개변수의 데이터 타입 OID가 들어 있는 배열에 대한 포인터

`int cursorOptions`
:   커서 옵션의 정수 비트 마스크. 0이면 기본 동작이 됩니다

## 반환 값

`SPI_prepare_cursor`의 반환 관례는 `SPI_prepare`와 같습니다.

## 참고

`cursorOptions`에 설정할 유용한 비트로는 `CURSOR_OPT_SCROLL`, `CURSOR_OPT_NO_SCROLL`, `CURSOR_OPT_FAST_PLAN`, `CURSOR_OPT_GENERIC_PLAN`, `CURSOR_OPT_CUSTOM_PLAN`이 있습니다. 특히 `CURSOR_OPT_HOLD`는 무시된다는 점에 유의하세요.
