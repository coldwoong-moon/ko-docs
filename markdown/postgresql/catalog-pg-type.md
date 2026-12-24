<!-- 원문: https://www.postgresql.org/docs/19/catalog-pg-type.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 52.64. `pg_type` {#CATALOG-PG-TYPE}

`pg_type` 카탈로그는 데이터 타입에 대한 정보를 저장합니다. 기본 타입과 열거형 타입(스칼라 타입)은 [`CREATE TYPE`](sql-createtype.md)으로, 도메인은 [`CREATE DOMAIN`](sql-createdomain.md)으로 생성합니다. 테이블의 행 구조를 나타내기 위해 데이터베이스의 각 테이블마다 복합 타입이 자동으로 생성됩니다. `CREATE TYPE AS`로 복합 타입을 생성할 수도 있습니다.

**표 52.64. `pg_type` 열**

| 열 타입<br>설명 |
| --- |
| `oid oid`<br>행 식별자입니다 |
| `typname name`<br>데이터 타입 이름입니다 |
| `typnamespace oid` ([`pg_namespace`](catalog-pg-namespace.md).`oid` 참조)<br>이 타입이 들어 있는 네임스페이스의 OID입니다 |
| `typowner oid` ([`pg_authid`](catalog-pg-authid.md).`oid` 참조)<br>타입의 소유자입니다 |
| `typlen int2`<br>고정 크기 타입의 경우 `typlen`은 타입의 내부 표현에 있는 바이트 수입니다. 하지만 가변 길이 타입의 경우 `typlen`은 음수입니다. -1은 "varlena" 타입(길이 워드가 있는 타입)을, -2는 null로 끝나는 C 문자열을 나타냅니다. |
| `typbyval bool`<br>`typbyval`은 내부 루틴이 이 타입의 값을 값으로 전달할지 참조로 전달할지를 결정합니다. `typlen`이 1, 2, 4(또는 Datum이 8바이트인 머신에서는 8)가 아니면 `typbyval`은 false여야 합니다. 가변 길이 타입은 항상 참조로 전달됩니다. 길이가 값에 의한 전달을 허용하더라도 `typbyval`이 false일 수 있다는 점에 유의하세요. |
| `typtype char`<br>`typtype`은 기본 타입이면 `b`, 복합 타입(예: 테이블의 행 타입)이면 `c`, 도메인이면 `d`, 열거형 타입이면 `e`, 의사 타입이면 `p`, 범위 타입이면 `r`, 다중 범위 타입이면 `m`입니다. `typrelid`와 `typbasetype`도 참고하세요. |
| `typcategory char`<br>`typcategory`는 파서가 어떤 암시적 캐스트를 "선호"해야 하는지 결정하는 데 사용하는, 데이터 타입의 임의 분류입니다. [표 52.65](#CATALOG-TYPCATEGORY-TABLE)를 참고하세요. |
| `typispreferred bool`<br>타입이 `typcategory` 안에서 선호되는 캐스트 대상이면 true입니다 |
| `typisdefined bool`<br>타입이 정의되어 있으면 true이고, 아직 정의되지 않은 타입의 자리 표시자 항목이면 false입니다. `typisdefined`가 false이면 타입 이름, 네임스페이스, OID 외에는 아무것도 신뢰할 수 없습니다. |
| `typdelim char`<br>배열 입력을 구문 분석할 때 이 타입의 두 값을 구분하는 문자입니다. 구분자는 배열 데이터 타입이 아니라 배열 요소 데이터 타입과 연결된다는 점에 유의하세요. |
| `typrelid oid` ([`pg_class`](catalog-pg-class.md).`oid` 참조)<br>복합 타입이면(`typtype` 참고) 이 열은 해당 테이블을 정의하는 [`pg_class`](catalog-pg-class.md) 항목을 가리킵니다. (독립된 복합 타입의 경우 [`pg_class`](catalog-pg-class.md) 항목은 실제로 테이블을 나타내지 않지만, 타입의 [`pg_attribute`](catalog-pg-attribute.md) 항목이 연결될 대상으로 어차피 필요합니다.) 복합 타입이 아니면 0입니다. |
| `typsubscript regproc` ([`pg_proc`](catalog-pg-proc.md).`oid` 참조)<br>첨자 처리 핸들러 함수의 OID이며, 이 타입이 첨자를 지원하지 않으면 0입니다. "진정한" 배열 타입인 타입은 `typsubscript` = `array_subscript_handler`이지만, 다른 타입은 특수한 첨자 동작을 구현하기 위해 다른 핸들러 함수를 가질 수 있습니다. |
| `typelem oid` ([`pg_type`](#).`oid` 참조)<br>`typelem`이 0이 아니면 `pg_type`의 다른 행을 식별하며, 그 행은 첨자를 적용하여 얻는 타입을 정의합니다. `typsubscript`가 0이면 이 값도 0이어야 합니다. 하지만 핸들러가 첨자 결과 타입을 결정하는 데 `typelem`이 필요하지 않으면, `typsubscript`가 0이 아니더라도 이 값은 0일 수 있습니다. `typelem` 의존성은 이 타입에 요소 타입이 물리적으로 포함됨을 의미하는 것으로 간주한다는 점에 유의하세요. 따라서 이 타입이 존재하면 요소 타입에 대한 DDL 변경이 제한될 수 있습니다. |
| `typarray oid` ([`pg_type`](#).`oid` 참조)<br>`typarray`가 0이 아니면 `pg_type`의 다른 행을 식별하며, 그 행은 이 타입을 요소로 갖는 "진정한" 배열 타입입니다 |
| `typinput regproc` ([`pg_proc`](catalog-pg-proc.md).`oid` 참조)<br>입력 변환 함수입니다(텍스트 형식) |
| `typoutput regproc` ([`pg_proc`](catalog-pg-proc.md).`oid` 참조)<br>출력 변환 함수입니다(텍스트 형식) |
| `typreceive regproc` ([`pg_proc`](catalog-pg-proc.md).`oid` 참조)<br>입력 변환 함수이며(이진 형식), 없으면 0입니다 |
| `typsend regproc` ([`pg_proc`](catalog-pg-proc.md).`oid` 참조)<br>출력 변환 함수이며(이진 형식), 없으면 0입니다 |
| `typmodin regproc` ([`pg_proc`](catalog-pg-proc.md).`oid` 참조)<br>타입 수정자 입력 함수이며, 타입이 수정자를 지원하지 않으면 0입니다 |
| `typmodout regproc` ([`pg_proc`](catalog-pg-proc.md).`oid` 참조)<br>타입 수정자 출력 함수이며, 표준 형식을 사용하면 0입니다 |
| `typanalyze regproc` ([`pg_proc`](catalog-pg-proc.md).`oid` 참조)<br>사용자 정의 [ANALYZE](sql-analyze.md) 함수이며, 표준 함수를 사용하면 0입니다 |
| `typalign char`<br>`typalign`은 이 타입의 값을 저장할 때 필요한 정렬입니다. 디스크 저장뿐 아니라 PostgreSQL 내부에서 값의 대부분의 표현에도 적용됩니다. 디스크에 있는 완전한 행의 표현처럼 여러 값을 연속으로 저장할 때는, 이 타입의 데이텀이 지정된 경계에서 시작하도록 그 앞에 패딩을 삽입합니다. 정렬 기준은 순서에서 첫 번째 데이텀의 시작입니다. 가능한 값은 다음과 같습니다.<br>• `c` = `char` 정렬, 즉 정렬이 필요하지 않음.<br>• `s` = `short` 정렬(대부분의 머신에서 2바이트).<br>• `i` = `int` 정렬(대부분의 머신에서 4바이트).<br>• `d` = `double` 정렬(많은 머신에서 8바이트이지만 모든 머신에서 그런 것은 결코 아님). |
| `typstorage char`<br>`typstorage`는 varlena 타입(`typlen` = -1인 타입)에 대해 타입이 TOAST될 준비가 되어 있는지, 그리고 이 타입의 어트리뷰트에 대한 기본 전략이 무엇이어야 하는지를 알려 줍니다. 가능한 값은 다음과 같습니다.<br>• `p`(plain): 값을 항상 있는 그대로 저장해야 합니다(varlena가 아닌 타입은 항상 이 값을 사용합니다).<br>• `e`(external): 값을 보조 "TOAST" 릴레이션에 저장할 수 있습니다(릴레이션에 TOAST 릴레이션이 있는 경우, `pg_class.reltoastrelid` 참고).<br>• `m`(main): 값을 압축하여 행 내부에 저장할 수 있습니다.<br>• `x`(extended): 값을 압축하거나 보조 릴레이션으로 옮기거나 둘 다 할 수 있습니다.<br>TOAST 가능한 타입에는 보통 `x`를 선택합니다. `m` 값도 보조 저장소로 옮길 수 있지만 최후의 수단으로만 그렇게 한다는 점에 유의하세요(`e`와 `x` 값이 먼저 옮겨집니다). |
| `typnotnull bool`<br>`typnotnull`은 타입에 대한 not-null 제약 조건을 나타냅니다. 도메인에만 사용됩니다. |
| `typbasetype oid` ([`pg_type`](#).`oid` 참조)<br>도메인이면(`typtype` 참고) `typbasetype`은 이 도메인이 기반으로 하는 타입을 식별합니다. 이 타입이 도메인이 아니면 0입니다. |
| `typtypmod int4`<br>도메인은 `typtypmod`를 사용하여 기본 타입에 적용할 `typmod`를 기록합니다(기본 타입이 `typmod`를 사용하지 않으면 -1). 이 타입이 도메인이 아니면 -1입니다. |
| `typndims int4`<br>`typndims`는 배열에 대한 도메인(즉 `typbasetype`이 배열 타입)의 배열 차원 수입니다. 배열 타입에 대한 도메인이 아닌 타입에서는 0입니다. |
| `typcollation oid` ([`pg_collation`](catalog-pg-collation.md).`oid` 참조)<br>`typcollation`은 타입의 콜레이션을 지정합니다. 타입이 콜레이션을 지원하지 않으면 0입니다. 콜레이션을 지원하는 기본 타입은 여기에 0이 아닌 값을 가지며, 보통 `DEFAULT_COLLATION_OID`입니다. 콜레이션 가능한 타입에 대한 도메인은 도메인에 콜레이션이 지정되었으면 기본 타입과 다른 콜레이션 OID를 가질 수 있습니다. |
| `typdefaultbin pg_node_tree`<br>`typdefaultbin`이 null이 아니면 타입의 기본값 표현식에 대한 `nodeToString()` 표현입니다. 도메인에만 사용됩니다. |
| `typdefault text`<br>타입에 연결된 기본값이 없으면 `typdefault`는 null입니다. `typdefaultbin`이 null이 아니면 `typdefault`에는 `typdefaultbin`이 나타내는 기본값 표현식을 사람이 읽을 수 있는 버전으로 담아야 합니다. `typdefaultbin`이 null이고 `typdefault`가 null이 아니면 `typdefault`는 타입 기본값의 외부 표현이며, 이를 타입의 입력 변환기에 전달하여 상수를 만들 수 있습니다. |
| `typacl aclitem[]`<br>접근 권한입니다. 자세한 내용은 [5.9절](ddl-priv.md)을 참고하세요 |

!!! note "Note"

    시스템 테이블에 사용되는 고정 너비 타입의 경우, `pg_type`에 정의된 크기와 정렬이 컴파일러가 테이블 행을 나타내는 구조체에서 열을 배치하는 방식과 일치하는 것이 매우 중요합니다.

[표 52.65](#CATALOG-TYPCATEGORY-TABLE)는 시스템이 정의한 `typcategory` 값을 나열합니다. 앞으로 이 목록에 추가되는 것도 대문자 ASCII 문자입니다. 다른 모든 ASCII 문자는 사용자 정의 범주용으로 예약되어 있습니다.

<a id="CATALOG-TYPCATEGORY-TABLE"></a>**표 52.65. `typcategory` 코드**

| 코드 | 범주 |
| --- | --- |
| `A` | 배열 타입 |
| `B` | 불리언 타입 |
| `C` | 복합 타입 |
| `D` | 날짜/시간 타입 |
| `E` | 열거형 타입 |
| `G` | 기하 타입 |
| `I` | 네트워크 주소 타입 |
| `N` | 숫자 타입 |
| `P` | 의사 타입 |
| `R` | 범위 타입 |
| `S` | 문자열 타입 |
| `T` | 시간 간격 타입 |
| `U` | 사용자 정의 타입 |
| `V` | 비트 문자열 타입 |
| `X` | `unknown` 타입 |
| `Z` | 내부 사용 타입 |
