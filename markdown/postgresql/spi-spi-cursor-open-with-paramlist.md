<!-- 원문: https://www.postgresql.org/docs/19/spi-spi-cursor-open-with-paramlist.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# SPI_cursor_open_with_paramlist {#SPI-SPI-CURSOR-OPEN-WITH-PARAMLIST}

SPI_cursor_open_with_paramlist: 매개변수를 사용하여 커서를 설정합니다

## 개요

```text
Portal SPI_cursor_open_with_paramlist(const char *name,
                                      SPIPlanPtr plan,
                                      ParamListInfo params,
                                      bool read_only)
```

## 설명

`SPI_cursor_open_with_paramlist`는 `SPI_prepare`로 준비한 문을 실행할 커서(내부적으로는 포털)를 설정합니다. 이 함수는 쿼리에 전달할 매개변수 값에 관한 정보를 다르게 제시한다는 점을 제외하면 `SPI_cursor_open`과 동등합니다. `ParamListInfo` 표현은 이미 그 형식으로 사용할 수 있는 값을 전달할 때 편리할 수 있습니다. `ParamListInfo`에 지정된 훅 함수를 통해 동적 매개변수 집합을 사용하는 것도 지원합니다.

전달된 매개변수 데이터는 커서의 포털에 복사되므로, 커서가 아직 존재하는 동안에도 해제할 수 있습니다.

## 인수

`const char * name`
:   포털의 이름, 또는 시스템이 이름을 선택하게 하려면 `NULL`

`SPIPlanPtr plan`
:   (`SPI_prepare`가 반환한) 준비된 문

`ParamListInfo params`
:   매개변수의 타입과 값이 들어 있는 데이터 구조. 없으면 NULL

`bool read_only`
:   읽기 전용 실행이면 `true`

## 반환 값

커서가 들어 있는 포털에 대한 포인터입니다. 오류 반환 관례는 없다는 점에 유의하세요. 모든 오류는 `elog`를 통해 보고됩니다.
