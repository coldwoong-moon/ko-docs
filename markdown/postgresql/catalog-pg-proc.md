<!-- 원문: https://www.postgresql.org/docs/19/catalog-pg-proc.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 52.39. `pg_proc` {#CATALOG-PG-PROC}

`pg_proc` 카탈로그는 함수, 프로시저, 집계 함수, 윈도 함수(통칭하여 루틴이라고도 함)에 대한 정보를 저장합니다. 자세한 내용은 [CREATE FUNCTION](sql-createfunction.md), [CREATE PROCEDURE](sql-createprocedure.md), [36.3절](xfunc.md)을 참고하세요.

`prokind`가 집계 함수에 대한 항목임을 나타내면 [`pg_aggregate`](catalog-pg-aggregate.md)에 일치하는 행이 있어야 합니다.

**표 52.39. `pg_proc` 열**

| 열 타입<br>설명 |
| --- |
| `oid oid`<br>행 식별자입니다 |
| `proname name`<br>함수의 이름입니다 |
| `pronamespace oid` ([`pg_namespace`](catalog-pg-namespace.md).`oid` 참조)<br>이 함수가 들어 있는 네임스페이스의 OID입니다 |
| `proowner oid` ([`pg_authid`](catalog-pg-authid.md).`oid` 참조)<br>함수의 소유자입니다 |
| `prolang oid` ([`pg_language`](catalog-pg-language.md).`oid` 참조)<br>이 함수의 구현 언어 또는 호출 인터페이스입니다 |
| `procost float4`<br>추정 실행 비용입니다([cpu_operator_cost](runtime-config-query.md#GUC-CPU-OPERATOR-COST) 단위). `proretset`이면 반환되는 행당 비용입니다 |
| `prorows float4`<br>추정 결과 행 수입니다(`proretset`이 아니면 0) |
| `provariadic oid` ([`pg_type`](catalog-pg-type.md).`oid` 참조)<br>가변 배열 매개변수의 요소 데이터 타입이며, 함수에 가변 매개변수가 없으면 0입니다 |
| `prosupport regproc` ([`pg_proc`](#).`oid` 참조)<br>이 함수의 플래너 지원 함수이며([36.11절](xfunc-optimization.md) 참고), 없으면 0입니다 |
| `prokind char`<br>일반 함수이면 `f`, 프로시저이면 `p`, 집계 함수이면 `a`, 윈도 함수이면 `w`입니다 |
| `prosecdef bool`<br>함수가 보안 정의자(즉 "setuid" 함수)입니다 |
| `proleakproof bool`<br>함수에 부작용이 없습니다. 반환 값을 통하는 것 외에는 인수에 대한 정보가 전혀 전달되지 않습니다. 인수의 값에 따라 오류를 발생시킬 수 있는 함수는 leakproof가 아닙니다. |
| `proisstrict bool`<br>호출 인수 중 하나라도 null이면 함수가 null을 반환합니다. 그 경우 함수는 실제로 전혀 호출되지 않습니다. "strict"가 아닌 함수는 null 입력을 처리할 준비가 되어 있어야 합니다. |
| `proretset bool`<br>함수가 집합(즉 지정된 데이터 타입의 여러 값)을 반환합니다 |
| `provolatile char`<br>`provolatile`은 함수의 결과가 입력 인수에만 의존하는지, 외부 요인의 영향을 받는지를 알려 줍니다. 같은 입력에 대해 항상 같은 결과를 내는 "immutable" 함수이면 `i`입니다. (고정된 입력에 대해) 한 스캔 안에서 결과가 바뀌지 않는 "stable" 함수이면 `s`입니다. 결과가 언제든 바뀔 수 있는 "volatile" 함수이면 `v`입니다. (부작용이 있는 함수에도 `v`를 사용하세요. 그래야 그 함수에 대한 호출이 최적화로 제거되지 않습니다.) |
| `proparallel char`<br>`proparallel`은 함수를 병렬 모드에서 안전하게 실행할 수 있는지를 알려 줍니다. 제한 없이 병렬 모드에서 안전하게 실행할 수 있는 함수이면 `s`입니다. 병렬 모드에서 실행할 수 있지만 실행이 병렬 그룹 리더로 제한되는 함수이면 `r`이며, 병렬 워커 프로세스는 이 함수를 호출할 수 없습니다. 병렬 모드에서 안전하지 않은 함수이면 `u`이며, 그러한 함수가 있으면 직렬 실행 계획이 강제됩니다. |
| `pronargs int2`<br>입력 인수의 수입니다 |
| `pronargdefaults int2`<br>기본값이 있는 인수의 수입니다 |
| `prorettype oid` ([`pg_type`](catalog-pg-type.md).`oid` 참조)<br>반환 값의 데이터 타입입니다 |
| `proargtypes oidvector` ([`pg_type`](catalog-pg-type.md).`oid` 참조)<br>함수 인수의 데이터 타입 배열입니다. (`INOUT`과 `VARIADIC` 인수를 포함한) 입력 인수만 포함하므로 함수의 호출 시그니처를 나타냅니다. |
| `proallargtypes oid[]` ([`pg_type`](catalog-pg-type.md).`oid` 참조)<br>함수 인수의 데이터 타입 배열입니다. (`OUT`과 `INOUT` 인수를 포함한) 모든 인수를 포함합니다. 하지만 모든 인수가 `IN` 인수이면 이 필드는 null입니다. 첨자는 1부터 시작하지만, 역사적인 이유로 `proargtypes`의 첨자는 0부터 시작한다는 점에 유의하세요. |
| `proargmodes char[]`<br>함수 인수의 모드 배열이며, `IN` 인수는 `i`, `OUT` 인수는 `o`, `INOUT` 인수는 `b`, `VARIADIC` 인수는 `v`, `TABLE` 인수는 `t`로 인코딩됩니다. 모든 인수가 `IN` 인수이면 이 필드는 null입니다. 첨자는 `proargtypes`가 아니라 `proallargtypes`의 위치에 해당한다는 점에 유의하세요. |
| `proargnames text[]`<br>함수 인수의 이름 배열입니다. 이름이 없는 인수는 배열에서 빈 문자열로 설정됩니다. 이름이 있는 인수가 하나도 없으면 이 필드는 null입니다. 첨자는 `proargtypes`가 아니라 `proallargtypes`의 위치에 해당한다는 점에 유의하세요. |
| `proargdefaults pg_node_tree`<br>기본값의 표현식 트리(`nodeToString()` 표현)입니다. 마지막 `N`개의 *입력* 인수(즉 마지막 `N proargtypes` 위치)에 해당하는 `pronargdefaults`개 요소의 목록입니다. 기본값이 있는 인수가 하나도 없으면 이 필드는 null입니다. |
| `protrftypes oid[]` ([`pg_type`](catalog-pg-type.md).`oid` 참조)<br>(함수의 `TRANSFORM` 절에 따라) 트랜스폼을 적용할 인수/결과 데이터 타입의 배열입니다. 없으면 null입니다. |
| `prosrc text`<br>함수 핸들러에 함수를 호출하는 방법을 알려 줍니다. 구현 언어나 호출 규약에 따라 인터프리터 언어에서 함수의 실제 소스 코드, 링크 심볼, 파일 이름 또는 거의 무엇이든 될 수 있습니다. |
| `probin text`<br>함수를 호출하는 방법에 대한 추가 정보입니다. 역시 해석은 언어마다 다릅니다. |
| `prosqlbody pg_node_tree`<br>미리 구문 분석된 SQL 함수 본문입니다. 본문이 문자열 리터럴이 아니라 SQL 표준 표기법으로 주어진 SQL 언어 함수에 사용됩니다. 다른 경우에는 null입니다. |
| `proconfig text[]`<br>런타임 구성 변수에 대한 함수의 로컬 설정입니다 |
| `proacl aclitem[]`<br>접근 권한입니다. 자세한 내용은 [5.9절](ddl-priv.md)을 참고하세요 |

내장 함수와 동적으로 로드된 함수를 모두 포함하는 컴파일된 함수의 경우 `prosrc`에는 함수의 C 언어 이름(링크 심볼)이 들어 있습니다. SQL 언어 함수의 경우 함수의 소스 텍스트가 문자열 리터럴로 지정되었으면 `prosrc`에 그 텍스트가 들어 있습니다. 하지만 함수 본문이 SQL 표준 스타일로 지정되었으면 `prosrc`는 사용되지 않고(보통 빈 문자열입니다) `prosqlbody`에 미리 구문 분석된 정의가 들어 있습니다. 현재 알려진 다른 모든 언어 유형의 경우 `prosrc`에는 함수의 소스 텍스트가 들어 있습니다. `probin`은 동적으로 로드된 C 함수를 제외하면 null이며, 동적으로 로드된 C 함수에서는 함수가 들어 있는 공유 라이브러리 파일의 이름입니다.
