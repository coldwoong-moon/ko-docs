<!-- 원문: https://www.postgresql.org/docs/19/spi-spi-cursor-parse-open.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# SPI_cursor_parse_open {#SPI-SPI-CURSOR-PARSE-OPEN}

SPI_cursor_parse_open: 쿼리 문자열과 매개변수를 사용하여 커서를 설정합니다

## 개요

```text
Portal SPI_cursor_parse_open(const char *name,
                             const char *command,
                             const SPIParseOpenOptions * options)
```

## 설명

`SPI_cursor_parse_open`은 지정한 쿼리 문자열을 실행할 커서(내부적으로는 포털)를 설정합니다. 이는 `SPI_prepare_cursor`에 이어 `SPI_cursor_open_with_paramlist`를 사용하는 것과 비슷하지만, 쿼리 문자열 안의 매개변수 참조를 전적으로 `ParamListInfo` 객체를 제공하여 처리한다는 점이 다릅니다.

쿼리를 한 번만 실행하는 경우에는 `SPI_prepare_cursor`에 이어 `SPI_cursor_open_with_paramlist`를 사용하는 것보다 이 함수를 사용하는 것이 좋습니다. 같은 명령을 여러 다른 매개변수로 실행하려면, 플랜을 다시 세우는 비용과 사용자 정의 플랜의 이점에 따라 어느 방법이든 더 빠를 수 있습니다.

쿼리에는 항상 일회용 플랜이 사용되므로, `options->params` 객체는 보통 각 매개변수에 `PARAM_FLAG_CONST` 플래그를 표시해야 합니다.

전달된 매개변수 데이터는 커서의 포털에 복사되므로, 커서가 아직 존재하는 동안에도 해제할 수 있습니다.

## 인수

`const char * name`
:   포털의 이름, 또는 시스템이 이름을 선택하게 하려면 `NULL`

`const char * command`
:   명령 문자열

`const SPIParseOpenOptions * options`
:   선택적 인수가 들어 있는 구조체

호출자는 항상 전체 `options` 구조체를 0으로 채운 다음 설정하려는 필드를 채워야 합니다. 앞으로 구조체에 추가되는 필드는 모두 0일 때 하위 호환되게 동작하도록 정의되므로, 이렇게 하면 코드의 상위 호환성이 보장됩니다. 현재 사용할 수 있는 `options` 필드는 다음과 같습니다.

`ParamListInfo params`
:   쿼리 매개변수의 타입과 값이 들어 있는 데이터 구조. 없으면 NULL

`int cursorOptions`
:   커서 옵션의 정수 비트 마스크. 0이면 기본 동작이 됩니다

`bool read_only`
:   읽기 전용 실행이면 `true`

## 반환 값

커서가 들어 있는 포털에 대한 포인터입니다. 오류 반환 관례는 없다는 점에 유의하세요. 모든 오류는 `elog`를 통해 보고됩니다.
