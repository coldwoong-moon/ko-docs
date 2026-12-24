<!-- 원문: https://www.postgresql.org/docs/19/spi-spi-prepare.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# SPI_prepare {#SPI-SPI-PREPARE}

SPI_prepare: 문을 아직 실행하지 않고 준비합니다

## 개요

```text
SPIPlanPtr SPI_prepare(const char * command, int nargs, Oid * argtypes)
```

## 설명

`SPI_prepare`는 지정한 명령에 대한 준비된 문을 생성하여 반환하지만 명령을 실행하지는 않습니다. 준비된 문은 나중에 `SPI_execute_plan`을 사용하여 반복해서 실행할 수 있습니다.

같거나 비슷한 명령을 반복해서 실행하려면 일반적으로 파싱 분석을 한 번만 수행하는 것이 유리하며, 나아가 명령의 실행 플랜을 재사용하는 것도 유리할 수 있습니다. `SPI_prepare`는 명령 문자열을 파싱 분석의 결과를 캡슐화하는 준비된 문으로 변환합니다. 준비된 문은 실행할 때마다 사용자 정의 플랜을 생성하는 것이 도움이 되지 않는다고 판단될 때 실행 플랜을 캐시할 장소도 제공합니다.

일반 명령에서는 상수였을 자리에 매개변수(`$1`, `$2` 등)를 적어 준비된 명령을 일반화할 수 있습니다. 그러면 매개변수의 실제 값은 `SPI_execute_plan`을 호출할 때 지정합니다. 이렇게 하면 매개변수가 없을 때보다 더 다양한 상황에서 준비된 명령을 사용할 수 있습니다.

`SPI_finish`가 `SPI_prepare`가 반환한 문을 위해 할당된 메모리를 해제하므로, 이 문은 C 함수의 현재 호출에서만 사용할 수 있습니다. 하지만 `SPI_keepplan`이나 `SPI_saveplan` 함수를 사용하여 문을 더 오래 저장할 수 있습니다.

## 인수

`const char * command`
:   명령 문자열

`int nargs`
:   입력 매개변수(`$1`, `$2` 등)의 개수

`Oid * argtypes`
:   매개변수의 데이터 타입 OID가 들어 있는 배열에 대한 포인터

## 반환 값

`SPI_prepare`는 준비된 문을 나타내는 불투명 구조체인 `SPIPlan`에 대한 널이 아닌 포인터를 반환합니다. 오류가 발생하면 `NULL`이 반환되고, `SPI_result`는 `SPI_execute`가 사용하는 것과 같은 오류 코드 중 하나로 설정됩니다. 단, `command`가 `NULL`이거나, `nargs`가 0보다 작거나, `nargs`가 0보다 큰데 `argtypes`가 `NULL`이면 `SPI_ERROR_ARGUMENT`로 설정됩니다.

## 참고

매개변수가 정의되지 않으면 `SPI_execute_plan`을 처음 사용할 때 일반 플랜이 생성되어 이후의 모든 실행에도 사용됩니다. 매개변수가 있으면 처음 몇 번의 `SPI_execute_plan` 사용에서는 제공된 매개변수 값에 맞춘 사용자 정의 플랜이 생성됩니다. 같은 준비된 문을 충분히 여러 번 사용하면 `SPI_execute_plan`은 일반 플랜을 만들고, 그것이 사용자 정의 플랜보다 지나치게 비싸지 않으면 매번 플랜을 다시 세우는 대신 일반 플랜을 사용하기 시작합니다. 이 기본 동작이 적합하지 않으면 `SPI_prepare_cursor`에 `CURSOR_OPT_GENERIC_PLAN`이나 `CURSOR_OPT_CUSTOM_PLAN` 플래그를 전달하여 각각 일반 플랜이나 사용자 정의 플랜의 사용을 강제할 수 있습니다.

준비된 문의 주된 목적은 문의 반복적인 파싱 분석과 플랜 수립을 피하는 것이지만, 준비된 문을 이전에 사용한 이후로 문에 사용된 데이터베이스 객체에 정의(DDL) 변경이 있었으면 PostgreSQL은 문을 사용하기 전에 강제로 다시 분석하고 플랜을 다시 세웁니다. 또한 [search_path](runtime-config-client.md#GUC-SEARCH-PATH)의 값이 사용할 때마다 바뀌면 새 `search_path`를 사용하여 문을 다시 파싱합니다. (이 후자의 동작은 PostgreSQL 9.3에 새로 추가되었습니다.) 준비된 문의 동작에 관한 자세한 내용은 [PREPARE](sql-prepare.md)를 참고하세요.

이 함수는 연결된 C 함수에서만 호출해야 합니다.

`SPIPlanPtr`은 `spi.h`에서 불투명 구조체 타입에 대한 포인터로 선언됩니다. 그 내용에 직접 접근하려는 것은 현명하지 않습니다. 앞으로의 PostgreSQL 개정판에서 코드가 깨질 가능성이 훨씬 높아지기 때문입니다.

이 데이터 구조에 더 이상 실행 플랜이 반드시 들어 있는 것은 아니므로, `SPIPlanPtr`이라는 이름은 다소 역사적인 것입니다.
