<!-- 원문: https://www.postgresql.org/docs/19/spi-spi-fnumber.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# SPI_fnumber {#SPI-SPI-FNUMBER}

SPI_fnumber: 지정한 열 이름의 열 번호를 확인합니다

## 개요

```text
int SPI_fnumber(TupleDesc rowdesc, const char * colname)
```

## 설명

`SPI_fnumber`는 지정한 이름을 가진 열의 열 번호를 반환합니다.

`colname`이 시스템 열(예: `ctid`)을 가리키면 해당하는 음수 열 번호가 반환됩니다. 호출자는 오류를 감지하기 위해 반환 값이 `SPI_ERROR_NOATTRIBUTE`와 정확히 같은지 검사하도록 주의해야 합니다. 시스템 열을 거부해야 하는 경우가 아니라면 결과가 0 이하인지 검사하는 것은 올바르지 않습니다.

## 인수

`TupleDesc rowdesc`
:   입력 행 디스크립션

`const char * colname`
:   열 이름

## 반환 값

열 번호(사용자 정의 열은 1부터 시작)이며, 해당 이름의 열을 찾지 못했으면 `SPI_ERROR_NOATTRIBUTE`입니다.
