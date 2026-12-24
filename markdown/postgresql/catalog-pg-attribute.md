<!-- 원문: https://www.postgresql.org/docs/19/catalog-pg-attribute.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 52.7. `pg_attribute` {#CATALOG-PG-ATTRIBUTE}

`pg_attribute` 카탈로그는 테이블 열에 대한 정보를 저장합니다. 데이터베이스의 모든 테이블의 모든 열마다 정확히 하나의 `pg_attribute` 행이 있습니다. (인덱스에 대한 어트리뷰트 항목도 있으며, 실제로 [`pg_class`](catalog-pg-class.md) 항목이 있는 모든 객체에 대한 항목이 있습니다.)

어트리뷰트라는 용어는 열과 같은 뜻이며 역사적인 이유로 사용됩니다.

**표 52.7. `pg_attribute` 열**

| 열 타입<br>설명 |
| --- |
| `attrelid oid` ([`pg_class`](catalog-pg-class.md).`oid` 참조)<br>이 열이 속한 테이블입니다 |
| `attname name`<br>열 이름입니다 |
| `atttypid oid` ([`pg_type`](catalog-pg-type.md).`oid` 참조)<br>이 열의 데이터 타입입니다(삭제된 열이면 0) |
| `attlen int2`<br>이 열 타입의 `pg_type.typlen` 사본입니다 |
| `attnum int2`<br>열의 번호입니다. 일반 열은 1부터 차례로 번호가 매겨집니다. `ctid` 같은 시스템 열은 (임의의) 음수 번호를 가집니다. |
| `atttypmod int4`<br>`atttypmod`는 테이블을 생성할 때 제공된 타입별 데이터(예: `varchar` 열의 최대 길이)를 기록합니다. 이 값은 타입별 입력 함수와 길이 강제 변환 함수에 전달됩니다. `atttypmod`가 필요하지 않은 타입에서는 일반적으로 -1입니다. |
| `attndims int2`<br>열이 배열 타입이면 차원의 수이고, 그렇지 않으면 0입니다. (현재 배열의 차원 수는 강제되지 않으므로, 0이 아닌 값은 사실상 "배열임"을 의미합니다.) |
| `attbyval bool`<br>이 열 타입의 `pg_type.typbyval` 사본입니다 |
| `attalign char`<br>이 열 타입의 `pg_type.typalign` 사본입니다 |
| `attstorage char`<br>보통 이 열 타입의 `pg_type.typstorage` 사본입니다. TOAST 가능한 데이터 타입의 경우 저장 정책을 제어하기 위해 열을 생성한 후 변경할 수 있습니다. |
| `attcompression char`<br>열의 현재 압축 방법입니다. 보통은 현재 기본 설정([default_toast_compression](runtime-config-client.md#GUC-DEFAULT-TOAST-COMPRESSION) 참고)을 사용하도록 지정하는 `'\0'`입니다. 그렇지 않으면 `'p'`는 pglz 압축을, `'l'`은 LZ4 압축을 선택합니다. 하지만 `attstorage`가 압축을 허용하지 않으면 이 필드는 무시됩니다. |
| `attnotnull bool`<br>이 열에 (유효하지 않을 수도 있는) not-null 제약 조건이 있습니다. |
| `atthasdef bool`<br>이 열에 기본값 표현식이나 생성 표현식이 있으며, 이 경우 [`pg_attrdef`](catalog-pg-attrdef.md) 카탈로그에 실제로 표현식을 정의하는 해당 항목이 있습니다. (이것이 기본값인지 생성 표현식인지 확인하려면 `attgenerated`를 검사하세요.) |
| `atthasmissing bool`<br>행이 생성된 후 volatile이 아닌 `DEFAULT` 값으로 열을 추가한 경우처럼, 열이 행에 아예 없을 때 사용되는 값이 이 열에 있습니다. 실제로 사용되는 값은 `attmissingval` 열에 저장됩니다. |
| `attidentity char`<br>0 바이트(`''`)이면 식별 열이 아닙니다. 그렇지 않으면 `a` = 항상 생성, `d` = 기본적으로 생성입니다. |
| `attgenerated char`<br>0 바이트(`''`)이면 생성 열이 아닙니다. 그렇지 않으면 `s` = 저장됨, `v` = 가상입니다. 저장된 생성 열은 일반 열처럼 물리적으로 저장됩니다. 가상 생성 열은 물리적으로 null 값으로 저장되며, 실제 값은 실행 시 계산됩니다. |
| `attisdropped bool`<br>이 열은 삭제되었으며 더 이상 유효하지 않습니다. 삭제된 열은 테이블에 물리적으로 여전히 존재하지만, 파서가 무시하므로 SQL로 접근할 수 없습니다. |
| `attislocal bool`<br>이 열은 릴레이션에 로컬로 정의되어 있습니다. 열은 로컬로 정의되면서 동시에 상속될 수 있다는 점에 유의하세요. |
| `attinhcount int2`<br>이 열이 가진 직접 조상의 수입니다. 조상의 수가 0이 아닌 열은 삭제하거나 이름을 바꿀 수 없습니다. |
| `attcollation oid` ([`pg_collation`](catalog-pg-collation.md).`oid` 참조)<br>열에 정의된 콜레이션이며, 열이 콜레이션 가능한 데이터 타입이 아니면 0입니다 |
| `attstattarget int2`<br>`attstattarget`은 [`ANALYZE`](sql-analyze.md)가 이 열에 대해 축적하는 통계의 상세 수준을 제어합니다. 0은 통계를 수집하지 않아야 함을 나타냅니다. null 값은 시스템 기본 통계 대상을 사용하라는 뜻입니다. 양수 값의 정확한 의미는 데이터 타입에 따라 다릅니다. 스칼라 데이터 타입의 경우 `attstattarget`은 수집할 "최빈값"의 목표 개수이자 생성할 히스토그램 구간의 목표 개수입니다. |
| `attacl aclitem[]`<br>이 열에 대해 특별히 부여된 권한이 있으면 그 열 수준 접근 권한입니다 |
| `attoptions text[]`<br>"keyword=value" 문자열로 된 어트리뷰트 수준 옵션입니다. DDL로 설정할 수 없는, `pg_` 접두사가 붙은 일부 내부 옵션이 들어 있을 수도 있습니다. 현재 유일한 내부 옵션은 `pg_attver`입니다. |
| `attfdwoptions text[]`<br>"keyword=value" 문자열로 된 어트리뷰트 수준 외부 데이터 래퍼 옵션입니다 |
| `attmissingval anyarray`<br>이 열에는 행이 생성된 후 volatile이 아닌 `DEFAULT` 값으로 열을 추가한 경우처럼, 열이 행에 아예 없을 때 사용되는 값을 담은 요소 하나짜리 배열이 있습니다. 이 값은 `atthasmissing`이 true일 때만 사용됩니다. 값이 없으면 열은 null입니다. |

삭제된 열의 `pg_attribute` 항목에서 `atttypid`는 0으로 재설정되지만, `attlen`과 [`pg_type`](catalog-pg-type.md)에서 복사한 다른 필드는 여전히 유효합니다. 이 방식은 삭제된 열의 데이터 타입이 나중에 삭제되어 더 이상 `pg_type` 행이 없는 상황에 대처하기 위해 필요합니다. `attlen`과 다른 필드를 사용하여 테이블 행의 내용을 해석할 수 있습니다.
