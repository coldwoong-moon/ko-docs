<!-- 원문: https://www.postgresql.org/docs/19/spi-spi-execute-plan-extended.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# SPI_execute_plan_extended {#SPI-SPI-EXECUTE-PLAN-EXTENDED}

SPI_execute_plan_extended: `SPI_prepare`로 준비한 문을 실행합니다

## 개요

```text
int SPI_execute_plan_extended(SPIPlanPtr plan,
                              const SPIExecuteOptions * options)
```

## 설명

`SPI_execute_plan_extended`는 `SPI_prepare`나 그 관련 함수 중 하나로 준비한 문을 실행합니다. 이 함수는 쿼리에 전달할 매개변수 값에 관한 정보를 다르게 제시하고 실행을 제어하는 추가 옵션을 전달할 수 있다는 점을 제외하면 `SPI_execute_plan`과 동등합니다.

쿼리 매개변수 값은 `ParamListInfo` 구조체로 표현하며, 이는 이미 그 형식으로 사용할 수 있는 값을 전달할 때 편리합니다. `ParamListInfo`에 지정된 훅 함수를 통해 동적 매개변수 집합도 사용할 수 있습니다.

또한 결과 튜플을 항상 `SPI_tuptable` 구조체에 누적하는 대신, 실행기가 생성하는 대로 호출자가 제공하는 `DestReceiver` 객체에 튜플을 전달할 수 있습니다. 데이터를 메모리에 누적하는 대신 즉석에서 처리할 수 있으므로, 많은 튜플을 생성할 수 있는 쿼리에 특히 유용합니다.

## 인수

`SPIPlanPtr plan`
:   (`SPI_prepare`가 반환한) 준비된 문

`const SPIExecuteOptions * options`
:   선택적 인수가 들어 있는 구조체

호출자는 항상 전체 `options` 구조체를 0으로 채운 다음 설정하려는 필드를 채워야 합니다. 앞으로 구조체에 추가되는 필드는 모두 0일 때 하위 호환되게 동작하도록 정의되므로, 이렇게 하면 코드의 상위 호환성이 보장됩니다. 현재 사용할 수 있는 `options` 필드는 다음과 같습니다.

`ParamListInfo params`
:   쿼리 매개변수의 타입과 값이 들어 있는 데이터 구조. 없으면 NULL

`bool read_only`
:   읽기 전용 실행이면 `true`

`bool allow_nonatomic`
:   `true`이면 CALL 문과 DO 문의 비원자적 실행을 허용합니다(하지만 `SPI_connect_ext`에 `SPI_OPT_NONATOMIC` 플래그를 전달하지 않았으면 이 필드는 무시됩니다)

`bool must_return_tuples`
:   `true`이면 쿼리가 튜플을 반환하는 종류가 아닌 경우 오류를 발생시킵니다(이는 공교롭게 0개의 튜플을 반환하는 경우를 금지하지 않습니다)

`uint64 tcount`
:   반환할 행의 최대 개수, 또는 제한이 없으면 `0`

`DestReceiver * dest`
:   쿼리가 내보내는 모든 튜플을 받을 `DestReceiver` 객체. NULL이면 `SPI_execute_plan`에서처럼 결과 튜플이 `SPI_tuptable` 구조체에 누적됩니다

`ResourceOwner owner`
:   플랜이 실행되는 동안 플랜에 대한 참조 카운트를 보유할 리소스 소유자입니다. NULL이면 CurrentResourceOwner가 사용됩니다. SPI는 저장되지 않은 플랜에 대한 참조 카운트를 획득하지 않으므로, 이러한 플랜에서는 무시됩니다.

## 반환 값

반환 값은 `SPI_execute_plan`과 같습니다.

`options->dest`가 NULL이면 `SPI_processed`와 `SPI_tuptable`은 `SPI_execute_plan`에서처럼 설정됩니다. `options->dest`가 NULL이 아니면 `SPI_processed`는 0으로, `SPI_tuptable`은 NULL로 설정됩니다. 튜플 개수가 필요하면 호출자의 `DestReceiver` 객체가 계산해야 합니다.
