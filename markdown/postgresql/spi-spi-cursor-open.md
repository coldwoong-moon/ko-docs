<!-- 원문: https://www.postgresql.org/docs/19/spi-spi-cursor-open.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# SPI_cursor_open {#SPI-SPI-CURSOR-OPEN}

SPI_cursor_open: `SPI_prepare`로 생성한 문을 사용하여 커서를 설정합니다

## 개요

```text
Portal SPI_cursor_open(const char * name, SPIPlanPtr plan,
                       const Datum * values, const char * nulls,
                       bool read_only)
```

## 설명

`SPI_cursor_open`은 `SPI_prepare`로 준비한 문을 실행할 커서(내부적으로는 포털)를 설정합니다. 매개변수의 의미는 `SPI_execute_plan`의 해당 매개변수와 같습니다.

문을 직접 실행하는 대신 커서를 사용하면 두 가지 이점이 있습니다. 첫째, 결과 행을 한 번에 몇 개씩 가져올 수 있어 많은 행을 반환하는 쿼리에서 메모리 초과를 피할 수 있습니다. 둘째, 포털은 현재 C 함수보다 오래 지속될 수 있습니다(실제로 현재 트랜잭션이 끝날 때까지 지속될 수 있습니다). C 함수의 호출자에게 포털 이름을 반환하면 행 집합을 결과로 반환하는 방법이 됩니다.

전달된 매개변수 데이터는 커서의 포털에 복사되므로, 커서가 아직 존재하는 동안에도 해제할 수 있습니다.

대부분의 경우 커서는 함수가 반환된 뒤에도 명시적으로 닫을 때까지 남아 있습니다. 예외로, `SPI_register_relation`이나 `SPI_register_trigger_data`로 SPI 연결에 임시 이름 있는 릴레이션이나 전환 테이블을 등록했으면 함수가 종료될 때 모든 커서가 자동으로 닫힙니다.

## 인수

`const char * name`
:   포털의 이름, 또는 시스템이 이름을 선택하게 하려면 `NULL`

`SPIPlanPtr plan`
:   (`SPI_prepare`가 반환한) 준비된 문

`Datum * values`
:   실제 매개변수 값의 배열입니다. 길이가 문의 인수 개수와 같아야 합니다.

`const char * nulls`
:   어떤 매개변수가 널인지 나타내는 배열입니다. 길이가 문의 인수 개수와 같아야 합니다.

    `nulls`가 `NULL`이면 `SPI_cursor_open`은 널인 매개변수가 없다고 가정합니다. 그렇지 않으면 `nulls` 배열의 각 항목은 해당 매개변수 값이 널이 아니면 `' '`이고, 해당 매개변수 값이 널이면 `'n'`이어야 합니다. (후자의 경우 해당 `values` 항목의 실제 값은 중요하지 않습니다.) `nulls`는 텍스트 문자열이 아니라 배열일 뿐이므로 `'\0'` 종료 문자가 필요하지 않다는 점에 유의하세요.

`bool read_only`
:   읽기 전용 실행이면 `true`

## 반환 값

커서가 들어 있는 포털에 대한 포인터입니다. 오류 반환 관례는 없다는 점에 유의하세요. 모든 오류는 `elog`를 통해 보고됩니다.
