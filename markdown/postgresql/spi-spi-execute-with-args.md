<!-- 원문: https://www.postgresql.org/docs/19/spi-spi-execute-with-args.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# SPI_execute_with_args {#SPI-SPI-EXECUTE-WITH-ARGS}

SPI_execute_with_args: 별도로 전달하는 매개변수를 사용하여 명령을 실행합니다

## 개요

```text
int SPI_execute_with_args(const char *command,
                          int nargs, Oid *argtypes,
                          const Datum *values, const char *nulls,
                          bool read_only, long count)
```

## 설명

`SPI_execute_with_args`는 외부에서 제공되는 매개변수에 대한 참조가 포함될 수 있는 명령을 실행합니다. 명령 텍스트는 매개변수를 `$n`으로 참조하며, 호출에서 이러한 각 기호의 데이터 타입과 값을 지정합니다. `read_only`와 `count`는 `SPI_execute`에서와 같이 해석됩니다.

`SPI_execute`에 비해 이 루틴이 갖는 주된 장점은 번거로운 따옴표 처리/이스케이프 없이 데이터 값을 명령에 삽입할 수 있고, 따라서 SQL 인젝션 공격의 위험이 훨씬 적다는 것입니다.

`SPI_prepare`에 이어 `SPI_execute_plan`을 사용해도 비슷한 결과를 얻을 수 있습니다. 하지만 이 함수를 사용하면 쿼리 플랜이 항상 제공된 특정 매개변수 값에 맞추어집니다. 쿼리를 한 번만 실행하는 경우에는 이 함수를 사용하는 것이 좋습니다. 같은 명령을 여러 다른 매개변수로 실행하려면, 플랜을 다시 세우는 비용과 사용자 정의 플랜의 이점에 따라 어느 방법이든 더 빠를 수 있습니다.

## 인수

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

    `nulls`가 `NULL`이면 `SPI_execute_with_args`는 널인 매개변수가 없다고 가정합니다. 그렇지 않으면 `nulls` 배열의 각 항목은 해당 매개변수 값이 널이 아니면 `' '`이고, 해당 매개변수 값이 널이면 `'n'`이어야 합니다. (후자의 경우 해당 `values` 항목의 실제 값은 중요하지 않습니다.) `nulls`는 텍스트 문자열이 아니라 배열일 뿐이므로 `'\0'` 종료 문자가 필요하지 않다는 점에 유의하세요.

`bool read_only`
:   읽기 전용 실행이면 `true`

`long count`
:   반환할 행의 최대 개수, 또는 제한이 없으면 `0`

## 반환 값

반환 값은 `SPI_execute`와 같습니다.

성공하면 `SPI_processed`와 `SPI_tuptable`은 `SPI_execute`에서처럼 설정됩니다.
