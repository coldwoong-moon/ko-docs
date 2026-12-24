<!-- 원문: https://www.postgresql.org/docs/19/spi-spi-execute-plan.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# SPI_execute_plan {#SPI-SPI-EXECUTE-PLAN}

SPI_execute_plan: `SPI_prepare`로 준비한 문을 실행합니다

## 개요

```text
int SPI_execute_plan(SPIPlanPtr plan, const Datum * values, const char * nulls,
                     bool read_only, long count)
```

## 설명

`SPI_execute_plan`은 `SPI_prepare`나 그 관련 함수 중 하나로 준비한 문을 실행합니다. `read_only`와 `count`는 `SPI_execute`에서와 같이 해석됩니다.

## 인수

`SPIPlanPtr plan`
:   (`SPI_prepare`가 반환한) 준비된 문

`Datum * values`
:   실제 매개변수 값의 배열입니다. 길이가 문의 인수 개수와 같아야 합니다.

`const char * nulls`
:   어떤 매개변수가 널인지 나타내는 배열입니다. 길이가 문의 인수 개수와 같아야 합니다.

    `nulls`가 `NULL`이면 `SPI_execute_plan`은 널인 매개변수가 없다고 가정합니다. 그렇지 않으면 `nulls` 배열의 각 항목은 해당 매개변수 값이 널이 아니면 `' '`이고, 해당 매개변수 값이 널이면 `'n'`이어야 합니다. (후자의 경우 해당 `values` 항목의 실제 값은 중요하지 않습니다.) `nulls`는 텍스트 문자열이 아니라 배열일 뿐이므로 `'\0'` 종료 문자가 필요하지 않다는 점에 유의하세요.

`bool read_only`
:   읽기 전용 실행이면 `true`

`long count`
:   반환할 행의 최대 개수, 또는 제한이 없으면 `0`

## 반환 값

반환 값은 `SPI_execute`와 같으며, 다음과 같은 오류(음수) 결과가 추가로 나올 수 있습니다.

`SPI_ERROR_ARGUMENT`
:   `plan`이 `NULL`이거나 유효하지 않은 경우, 또는 `count`가 0보다 작은 경우

`SPI_ERROR_PARAM`
:   `values`가 `NULL`인데 `plan`을 매개변수와 함께 준비한 경우

성공하면 `SPI_processed`와 `SPI_tuptable`은 `SPI_execute`에서처럼 설정됩니다.
