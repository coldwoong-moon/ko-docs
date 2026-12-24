<!-- 원문: https://www.postgresql.org/docs/19/spi-spi-cursor-open-with-args.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# SPI_cursor_open_with_args {#SPI-SPI-CURSOR-OPEN-WITH-ARGS}

SPI_cursor_open_with_args: 쿼리와 매개변수를 사용하여 커서를 설정합니다

## 개요

```text
Portal SPI_cursor_open_with_args(const char *name,
                                 const char *command,
                                 int nargs, Oid *argtypes,
                                 const Datum *values, const char *nulls,
                                 bool read_only, int cursorOptions)
```

## 설명

`SPI_cursor_open_with_args`는 지정한 쿼리를 실행할 커서(내부적으로는 포털)를 설정합니다. 대부분의 매개변수의 의미는 `SPI_prepare_cursor`와 `SPI_cursor_open`의 해당 매개변수와 같습니다.

쿼리를 한 번만 실행하는 경우에는 `SPI_prepare_cursor`에 이어 `SPI_cursor_open`을 사용하는 것보다 이 함수를 사용하는 것이 좋습니다. 같은 명령을 여러 다른 매개변수로 실행하려면, 플랜을 다시 세우는 비용과 사용자 정의 플랜의 이점에 따라 어느 방법이든 더 빠를 수 있습니다.

전달된 매개변수 데이터는 커서의 포털에 복사되므로, 커서가 아직 존재하는 동안에도 해제할 수 있습니다.

이 함수는 이제 `SPI_cursor_parse_open`을 위해 사용 중단되었습니다. 이 함수는 쿼리 매개변수를 처리하는 더 현대적인 API를 사용하여 동등한 기능을 제공합니다.

## 인수

`const char * name`
:   포털의 이름, 또는 시스템이 이름을 선택하게 하려면 `NULL`

`const char * command`
:   명령 문자열

`int nargs`
:   입력 매개변수(`$1`, `$2` 등)의 개수

`Oid * argtypes`
:   매개변수의 데이터 타입 OID가 들어 있는, 길이가 `nargs`인 배열

`Datum * values`
:   실제 매개변수 값이 들어 있는, 길이가 `nargs`인 배열

`const char * nulls`
:   어떤 매개변수가 널인지 나타내는, 길이가 `nargs`인 배열

    `nulls`가 `NULL`이면 `SPI_cursor_open_with_args`는 널인 매개변수가 없다고 가정합니다. 그렇지 않으면 `nulls` 배열의 각 항목은 해당 매개변수 값이 널이 아니면 `' '`이고, 해당 매개변수 값이 널이면 `'n'`이어야 합니다. (후자의 경우 해당 `values` 항목의 실제 값은 중요하지 않습니다.) `nulls`는 텍스트 문자열이 아니라 배열일 뿐이므로 `'\0'` 종료 문자가 필요하지 않다는 점에 유의하세요.

`bool read_only`
:   읽기 전용 실행이면 `true`

`int cursorOptions`
:   커서 옵션의 정수 비트 마스크. 0이면 기본 동작이 됩니다

## 반환 값

커서가 들어 있는 포털에 대한 포인터입니다. 오류 반환 관례는 없다는 점에 유의하세요. 모든 오류는 `elog`를 통해 보고됩니다.
