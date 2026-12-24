<!-- 원문: https://www.postgresql.org/docs/19/spi-spi-prepare-extended.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# SPI_prepare_extended {#SPI-SPI-PREPARE-EXTENDED}

SPI_prepare_extended: 문을 아직 실행하지 않고 준비합니다

## 개요

```text
SPIPlanPtr SPI_prepare_extended(const char * command,
                                const SPIPrepareOptions * options)
```

## 설명

`SPI_prepare_extended`는 지정한 명령에 대한 준비된 문을 생성하여 반환하지만 명령을 실행하지는 않습니다. 이 함수는 `SPI_prepare`와 동등하며, 추가로 호출자가 외부 매개변수 참조의 파싱과 쿼리 파싱 및 플랜 수립의 다른 측면을 제어하는 옵션을 지정할 수 있습니다.

## 인수

`const char * command`
:   명령 문자열

`const SPIPrepareOptions * options`
:   선택적 인수가 들어 있는 구조체

호출자는 항상 전체 `options` 구조체를 0으로 채운 다음 설정하려는 필드를 채워야 합니다. 앞으로 구조체에 추가되는 필드는 모두 0일 때 하위 호환되게 동작하도록 정의되므로, 이렇게 하면 코드의 상위 호환성이 보장됩니다. 현재 사용할 수 있는 `options` 필드는 다음과 같습니다.

`ParserSetupHook parserSetup`
:   파서 훅 설정 함수

`void * parserSetupArg`
:   `parserSetup`에 그대로 전달할 인수

`RawParseMode parseMode`
:   원시 파싱 모드. `RAW_PARSE_DEFAULT`(0)이면 기본 동작이 됩니다

`int cursorOptions`
:   커서 옵션의 정수 비트 마스크. 0이면 기본 동작이 됩니다

## 반환 값

`SPI_prepare_extended`의 반환 관례는 `SPI_prepare`와 같습니다.
