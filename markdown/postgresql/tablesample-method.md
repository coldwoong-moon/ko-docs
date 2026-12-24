<!-- 원문: https://www.postgresql.org/docs/19/tablesample-method.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 59장. 테이블 샘플링 메서드 작성하기 {#TABLESAMPLE-METHOD}

PostgreSQL의 `TABLESAMPLE` 절 구현은 SQL 표준이 요구하는 `BERNOULLI`와 `SYSTEM` 방법 외에도 사용자 정의 테이블 샘플링 방법을 지원합니다. 샘플링 방법은 `TABLESAMPLE` 절을 사용할 때 테이블의 어떤 행이 선택될지 결정합니다.

SQL 수준에서 테이블 샘플링 방법은 일반적으로 C로 구현된 단일 SQL 함수로 표현되며, 시그니처는 다음과 같습니다.

```text
method_name(internal) RETURNS tsm_handler
```

함수의 이름은 `TABLESAMPLE` 절에 나타나는 방법 이름과 같습니다. `internal` 인수는 (항상 값이 0인) 더미로, 이 함수가 SQL 명령에서 직접 호출되는 것을 막는 역할만 합니다. 함수의 결과는 palloc으로 할당한 `TsmRoutine` 타입 구조체여야 하며, 이 구조체에는 샘플링 방법의 지원 함수에 대한 포인터가 들어 있습니다. 이 지원 함수는 일반 C 함수이며 SQL 수준에서는 보이지 않고 호출할 수도 없습니다. 지원 함수는 [59.1절](tablesample-support-functions.md)에서 설명합니다.

`TsmRoutine` 구조체는 함수 포인터 외에 다음 추가 필드를 제공해야 합니다.

`List *parameterTypes`
:   이 샘플링 방법을 사용할 때 `TABLESAMPLE` 절이 받는 매개변수의 데이터 타입 OID를 담은 OID 목록입니다. 예를 들어 내장 방법의 경우 이 목록에는 샘플링 백분율을 나타내는, 값이 `FLOAT4OID`인 항목 하나가 들어 있습니다. 사용자 정의 샘플링 방법에는 더 많은 매개변수나 다른 매개변수가 있을 수 있습니다.

`bool repeatable_across_queries`
:   `true`이면, 매번 같은 매개변수와 `REPEATABLE` 시드 값을 제공하고 테이블 내용이 변경되지 않은 경우, 샘플링 방법이 연속된 쿼리에서 동일한 샘플을 제공할 수 있습니다. 이 값이 `false`이면 이 샘플링 방법에 `REPEATABLE` 절을 사용할 수 없습니다.

`bool repeatable_across_scans`
:   `true`이면, 샘플링 방법이 같은 쿼리 안의 연속된 스캔에서 동일한 샘플을 제공할 수 있습니다(매개변수, 시드 값, 스냅숏이 변하지 않는다고 가정합니다). 이 값이 `false`이면 플래너는 샘플링된 테이블을 두 번 이상 스캔해야 하는 플랜을 선택하지 않습니다. 그렇게 하면 쿼리 출력이 일관되지 않을 수 있기 때문입니다.

`TsmRoutine` 구조체 타입은 `src/include/access/tsmapi.h`에 선언되어 있으며, 추가 세부 사항은 이 파일을 참고하세요.

표준 배포판에 포함된 테이블 샘플링 방법은 직접 작성하려고 할 때 좋은 참고 자료입니다. 내장 샘플링 방법은 소스 트리의 `src/backend/access/tablesample` 하위 디렉터리에서, 추가 방법은 `contrib` 하위 디렉터리에서 살펴보세요.

**목차**

-   [59.1. 샘플링 방법 지원 함수](tablesample-support-functions.md)
