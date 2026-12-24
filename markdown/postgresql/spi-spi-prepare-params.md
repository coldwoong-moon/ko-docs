<!-- 원문: https://www.postgresql.org/docs/19/spi-spi-prepare-params.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# SPI_prepare_params {#SPI-SPI-PREPARE-PARAMS}

SPI_prepare_params: 문을 아직 실행하지 않고 준비합니다

## 개요

```text
SPIPlanPtr SPI_prepare_params(const char * command,
                              ParserSetupHook parserSetup,
                              void * parserSetupArg,
                              int cursorOptions)
```

## 설명

`SPI_prepare_params`는 지정한 명령에 대한 준비된 문을 생성하여 반환하지만 명령을 실행하지는 않습니다. 이 함수는 `SPI_prepare_cursor`와 동등하며, 추가로 호출자가 외부 매개변수 참조의 파싱을 제어하는 파서 훅 함수를 지정할 수 있습니다.

이 함수는 이제 `SPI_prepare_extended`를 위해 사용 중단되었습니다.

## 인수

`const char * command`
:   명령 문자열

`ParserSetupHook parserSetup`
:   파서 훅 설정 함수

`void * parserSetupArg`
:   `parserSetup`에 그대로 전달할 인수

`int cursorOptions`
:   커서 옵션의 정수 비트 마스크. 0이면 기본 동작이 됩니다

## 반환 값

`SPI_prepare_params`의 반환 관례는 `SPI_prepare`와 같습니다.
