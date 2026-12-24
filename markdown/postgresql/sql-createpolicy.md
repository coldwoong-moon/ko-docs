<!-- 원문: https://www.postgresql.org/docs/19/sql-createpolicy.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# CREATE POLICY {#SQL-CREATEPOLICY}

CREATE POLICY: 테이블에 새 행 수준 보안 정책을 정의합니다

## 개요

```text
CREATE POLICY name ON table_name
    [ AS { PERMISSIVE | RESTRICTIVE } ]
    [ FOR { ALL | SELECT | INSERT | UPDATE | DELETE } ]
    [ TO { role_name | PUBLIC | CURRENT_ROLE | CURRENT_USER | SESSION_USER } [, ...] ]
    [ USING ( using_expression ) ]
    [ WITH CHECK ( check_expression ) ]
```

## 설명

`CREATE POLICY` 명령은 테이블에 새 행 수준 보안 정책을 정의합니다. 만들어진 정책이 적용되려면 (`ALTER TABLE ... ENABLE ROW LEVEL SECURITY`를 사용하여) 테이블에 행 수준 보안을 활성화해야 한다는 점에 유의하세요.

정책은 관련된 정책 표현식과 일치하는 행을 선택, 삽입, 갱신, 삭제할 수 있는 권한을 부여합니다. 기존 테이블 행은 `USING`에 지정한 표현식에 대해 검사하고, `INSERT`나 `UPDATE`를 통해 만들어질 새 행은 `WITH CHECK`에 지정한 표현식에 대해 검사합니다. 주어진 행에 대해 `USING` 표현식이 true를 반환하면 그 행은 사용자에게 보이고, false나 null을 반환하면 행이 보이지 않습니다. 일반적으로 행이 보이지 않을 때 오류는 발생하지 않지만, 예외는 [표 308](#SQL-CREATEPOLICY-SUMMARY)을 참고하세요. 행에 대해 `WITH CHECK` 표현식이 true를 반환하면 그 행이 삽입되거나 갱신되고, false나 null을 반환하면 오류가 발생합니다.

`INSERT`, `UPDATE`, `MERGE` 문에서 `WITH CHECK` 표현식은 `BEFORE` 트리거가 실행된 후, 실제 데이터 수정이 이루어지기 전에 적용됩니다. 따라서 `BEFORE ROW` 트리거가 삽입할 데이터를 수정하여 보안 정책 검사의 결과에 영향을 줄 수 있습니다. `WITH CHECK` 표현식은 다른 모든 제약 조건보다 먼저 적용됩니다.

정책 이름은 테이블별로 존재합니다. 따라서 하나의 정책 이름을 여러 다른 테이블에 사용하고, 각 테이블에 적합한 정의를 테이블마다 둘 수 있습니다.

정책은 특정 명령이나 특정 역할에 적용할 수 있습니다. 달리 지정하지 않는 한 새로 만든 정책은 기본적으로 모든 명령과 역할에 적용됩니다. 단일 명령에 여러 정책이 적용될 수 있습니다. 자세한 내용은 아래를 참고하세요. [표 308](#SQL-CREATEPOLICY-SUMMARY)는 여러 유형의 정책이 특정 명령에 어떻게 적용되는지 요약합니다.

`USING`과 `WITH CHECK` 표현식을 모두 가질 수 있는 정책(`ALL`과 `UPDATE`)에서 `WITH CHECK` 표현식을 정의하지 않으면, `USING` 표현식이 어떤 행이 보이는지(일반적인 `USING`의 경우)와 어떤 새 행을 추가할 수 있는지(`WITH CHECK`의 경우)를 모두 결정하는 데 사용됩니다.

테이블에 행 수준 보안을 활성화했지만 적용할 수 있는 정책이 없으면 "기본 거부" 정책이 가정되므로, 어떤 행도 보이거나 갱신할 수 없습니다.

## 매개변수

`name`
:   만들 정책의 이름입니다. 테이블의 다른 모든 정책의 이름과 달라야 합니다.

`table_name`
:   정책이 적용되는 테이블의 이름(선택적으로 스키마로 한정)입니다.

`PERMISSIVE`
:   정책을 허용적 정책으로 만들도록 지정합니다. 주어진 쿼리에 적용할 수 있는 모든 허용적 정책은 불리언 "OR" 연산자를 사용하여 결합됩니다. 관리자는 허용적 정책을 만들어 접근할 수 있는 레코드의 집합을 늘릴 수 있습니다. 정책은 기본적으로 허용적입니다.

`RESTRICTIVE`
:   정책을 제한적 정책으로 만들도록 지정합니다. 주어진 쿼리에 적용할 수 있는 모든 제한적 정책은 불리언 "AND" 연산자를 사용하여 결합됩니다. 각 레코드는 모든 제한적 정책을 통과해야 하므로, 관리자는 제한적 정책을 만들어 접근할 수 있는 레코드의 집합을 줄일 수 있습니다.

    제한적 정책을 유용하게 사용하여 접근을 줄이려면, 먼저 레코드에 대한 접근을 부여하는 허용적 정책이 적어도 하나 있어야 한다는 점에 유의하세요. 제한적 정책만 존재하면 어떤 레코드에도 접근할 수 없습니다. 허용적 정책과 제한적 정책이 섞여 있으면, 모든 제한적 정책과 더불어 허용적 정책 가운데 적어도 하나를 통과하는 레코드에만 접근할 수 있습니다.

`command`
:   정책이 적용되는 명령입니다. 유효한 옵션은 `ALL`, `SELECT`, `INSERT`, `UPDATE`, `DELETE`입니다. `ALL`이 기본값입니다. 이들이 적용되는 방식에 관한 구체적인 내용은 아래를 참고하세요.

`role_name`
:   정책을 적용할 역할입니다. 기본값은 모든 역할에 정책을 적용하는 `PUBLIC`입니다.

`using_expression`
:   (`boolean`을 반환하는) 모든 SQL 조건 표현식입니다. 조건 표현식에는 집계 함수나 윈도 함수가 들어 있을 수 없습니다. 행 수준 보안이 활성화되어 있으면 이 표현식이 테이블을 참조하는 쿼리에 추가됩니다. 표현식이 true를 반환하는 행은 보입니다. 표현식이 false나 null을 반환하는 행은 (`SELECT`에서) 사용자에게 보이지 않으며, (`UPDATE`나 `DELETE`에서) 수정할 수 없습니다. 일반적으로 그러한 행은 조용히 제외되며 오류가 보고되지 않습니다(예외는 [표 308](#SQL-CREATEPOLICY-SUMMARY) 참고).

`check_expression`
:   (`boolean`을 반환하는) 모든 SQL 조건 표현식입니다. 조건 표현식에는 집계 함수나 윈도 함수가 들어 있을 수 없습니다. 행 수준 보안이 활성화되어 있으면 이 표현식이 테이블에 대한 `INSERT`와 `UPDATE` 쿼리에 사용됩니다. 표현식이 true로 평가되는 행만 허용됩니다. 삽입되는 레코드나 갱신의 결과로 생기는 레코드 가운데 하나라도 표현식이 false나 null로 평가되면 오류가 발생합니다. `check_expression`은 행의 원래 내용이 아니라 제안된 새 내용에 대해 평가된다는 점에 유의하세요.

### 명령별 정책

<a id="SQL-CREATEPOLICY-ALL"></a>`ALL`
:   정책에 `ALL`을 사용하면 명령의 유형에 관계없이 모든 명령에 적용됩니다. `ALL` 정책과 더 구체적인 정책이 존재하면, `ALL` 정책과 더 구체적인 정책(들)이 모두 적용됩니다. 또한 `ALL` 정책은 쿼리의 선택하는 쪽과 수정하는 쪽 모두에 적용되며, `USING` 표현식만 정의되어 있으면 두 경우 모두에 `USING` 표현식을 사용합니다.

    예를 들어 `UPDATE`를 실행하면, `ALL` 정책은 `UPDATE`가 갱신할 행으로 선택할 수 있는 것(`USING` 표현식을 적용)과, 그 결과로 갱신된 행을 테이블에 추가할 수 있는지 확인하는 것(`WITH CHECK` 표현식이 정의되어 있으면 이를 적용하고, 그러지 않으면 `USING` 표현식을 적용) 모두에 적용됩니다. `INSERT`나 `UPDATE` 명령이 `ALL` 정책의 `WITH CHECK` 표현식(`WITH CHECK` 표현식이 없으면 `USING` 표현식)을 통과하지 못하는 행을 테이블에 추가하려고 하면 전체 명령이 중단됩니다.

<a id="SQL-CREATEPOLICY-SELECT"></a>`SELECT`
:   정책에 `SELECT`를 사용하면 `SELECT` 쿼리와, 정책이 정의된 릴레이션에 대한 `SELECT` 권한이 필요한 모든 경우에 적용됩니다. 그 결과 `SELECT` 쿼리 중에는 릴레이션에서 `SELECT` 정책을 통과하는 레코드만 반환되며, `UPDATE`, `DELETE`, `MERGE`와 같이 `SELECT` 권한이 필요한 쿼리도 `SELECT` 정책이 허용하는 레코드만 보게 됩니다. `SELECT` 정책은 아래에 설명된 경우를 제외하고 릴레이션에서 레코드를 가져오는 경우에만 적용되므로 `WITH CHECK` 표현식을 가질 수 없습니다.

    데이터를 수정하는 쿼리에 `RETURNING` 절이 있으면 릴레이션에 대한 `SELECT` 권한이 필요하며, 릴레이션에서 새로 삽입되거나 갱신된 행을 `RETURNING` 절에서 사용하려면 그 행이 릴레이션의 `SELECT` 정책을 만족해야 합니다. 새로 삽입되거나 갱신된 행이 릴레이션의 `SELECT` 정책을 만족하지 않으면 오류가 발생합니다(반환할 삽입되거나 갱신된 행은 *절대* 조용히 무시되지 않습니다).

    `INSERT`에 `ON CONFLICT DO SELECT/UPDATE` 절이 있거나, 중재자 인덱스나 제약 조건을 지정한 `ON CONFLICT DO NOTHING` 절이 있으면, 릴레이션에 대한 `SELECT` 권한이 필요하며 삽입이 제안된 행은 릴레이션의 `SELECT` 정책을 사용하여 검사됩니다. 삽입이 제안된 행이 릴레이션의 `SELECT` 정책을 만족하지 않으면 오류가 발생합니다(`INSERT`는 *절대* 조용히 회피되지 않습니다). 또한 `UPDATE` 경로를 택하면 갱신할 행과 새로 갱신된 행을 릴레이션의 `SELECT` 정책에 대해 검사하고, 만족하지 않으면 오류가 발생합니다(보조 `UPDATE`는 *절대* 조용히 회피되지 않습니다).

    `MERGE` 명령에는 원본 릴레이션과 대상 릴레이션 모두에 대한 `SELECT` 권한이 필요하므로, 각 릴레이션의 `SELECT` 정책은 두 릴레이션을 조인하기 전에 적용되고, `MERGE` 동작은 그 정책이 허용하는 레코드만 보게 됩니다. 또한 `UPDATE` 동작이 실행되면, 단독 `UPDATE`와 마찬가지로 대상 릴레이션의 `SELECT` 정책이 갱신된 행에 적용되지만, 만족하지 않으면 오류가 발생한다는 점이 다릅니다.

<a id="SQL-CREATEPOLICY-INSERT"></a>`INSERT`
:   정책에 `INSERT`를 사용하면 `INSERT` 명령과, `INSERT` 동작이 들어 있는 `MERGE` 명령에 적용됩니다. 삽입되는 행이 이 정책을 통과하지 못하면 정책 위반 오류가 발생하고 전체 `INSERT` 명령이 중단됩니다. `INSERT` 정책은 릴레이션에 레코드를 추가하는 경우에만 적용되므로 `USING` 표현식을 가질 수 없습니다.

    `ON CONFLICT` 절이 있는 `INSERT`는 결국 삽입되는지 여부와 관계없이, 삽입이 제안된 모든 행에 대해 `INSERT` 정책의 `WITH CHECK` 표현식을 검사한다는 점에 유의하세요.

<a id="SQL-CREATEPOLICY-UPDATE"></a>`UPDATE`
:   정책에 `UPDATE`를 사용하면 `UPDATE`와 `SELECT FOR UPDATE/SHARE` 명령뿐 아니라, `INSERT` 명령의 보조 `ON CONFLICT DO UPDATE`와 `ON CONFLICT DO SELECT FOR UPDATE/SHARE` 절, 그리고 `UPDATE` 동작이 들어 있는 `MERGE` 명령에 적용됩니다. `UPDATE` 명령은 기존 레코드를 가져와 수정된 새 레코드로 교체하는 것이므로, `UPDATE` 정책은 `USING` 표현식과 `WITH CHECK` 표현식을 모두 받습니다. `USING` 표현식은 `UPDATE` 명령이 작업 대상으로 볼 레코드를 결정하고, `WITH CHECK` 표현식은 수정된 어떤 행을 릴레이션에 다시 저장할 수 있는지 정의합니다.

    갱신된 값이 `WITH CHECK` 표현식을 통과하지 못하는 행이 있으면 오류가 발생하고 전체 명령이 중단됩니다. `USING` 절만 지정하면 `USING`과 `WITH CHECK`의 경우 모두에 그 절이 사용됩니다.

    일반적으로 `UPDATE` 명령은 갱신되는 릴레이션의 열에서 데이터를 읽어야 하기도 합니다(예: `WHERE` 절이나 `RETURNING` 절, 또는 `SET` 절의 오른쪽에 있는 표현식). 이 경우 갱신되는 릴레이션에 대한 `SELECT` 권리도 필요하며, `UPDATE` 정책과 더불어 적절한 `SELECT`나 `ALL` 정책이 적용됩니다. 따라서 사용자는 `UPDATE`나 `ALL` 정책을 통해 행을 갱신할 권한을 부여받는 것 외에도, `SELECT`나 `ALL` 정책을 통해 갱신되는 행에 접근할 수 있어야 합니다.

    `INSERT` 명령에 보조 `ON CONFLICT DO UPDATE` 절이 있을 때 `UPDATE` 경로를 택하면, 갱신할 행을 먼저 `UPDATE` 정책의 `USING` 표현식에 대해 검사한 다음, 새로 갱신된 행을 `WITH CHECK` 표현식에 대해 검사합니다. 하지만 단독 `UPDATE` 명령과 달리, 기존 행이 `USING` 표현식을 통과하지 못하면 오류가 발생한다는 점에 유의하세요(`UPDATE` 경로는 *절대* 조용히 회피되지 않습니다). `MERGE` 명령의 `UPDATE` 동작에도 같은 내용이 적용됩니다.

<a id="SQL-CREATEPOLICY-DELETE"></a>`DELETE`
:   정책에 `DELETE`를 사용하면 `DELETE` 명령과, `DELETE` 동작이 들어 있는 `MERGE` 명령에 적용됩니다. `DELETE` 명령의 경우 이 정책을 통과하는 행만 `DELETE` 명령에 보입니다. `SELECT` 정책을 통해 보이는 행이라도 `DELETE` 정책의 `USING` 표현식을 통과하지 못하면 삭제할 수 없을 수 있습니다. 하지만 `MERGE` 명령의 `DELETE` 동작은 `SELECT` 정책을 통해 보이는 행을 보게 되며, 그러한 행에 대해 `DELETE` 정책이 통과되지 않으면 오류가 발생한다는 점에 유의하세요.

    대부분의 경우 `DELETE` 명령은 삭제 대상 릴레이션의 열에서 데이터를 읽어야 하기도 합니다(예: `WHERE` 절이나 `RETURNING` 절). 이 경우 릴레이션에 대한 `SELECT` 권리도 필요하며, `DELETE` 정책과 더불어 적절한 `SELECT`나 `ALL` 정책이 적용됩니다. 따라서 사용자는 `DELETE`나 `ALL` 정책을 통해 행을 삭제할 권한을 부여받는 것 외에도, `SELECT`나 `ALL` 정책을 통해 삭제되는 행에 접근할 수 있어야 합니다.

    `DELETE` 정책은 릴레이션에서 레코드를 삭제하는 경우에만 적용되어 검사할 새 행이 없으므로 `WITH CHECK` 표현식을 가질 수 없습니다.

[표 308](#SQL-CREATEPOLICY-SUMMARY)는 여러 유형의 정책이 특정 명령에 어떻게 적용되는지 요약합니다. 표에서 "검사"는 정책 표현식을 검사하여 false나 null을 반환하면 오류가 발생함을 의미하고, "필터링"은 정책 표현식이 false나 null을 반환하면 행을 조용히 무시함을 의미합니다.

<a id="SQL-CREATEPOLICY-SUMMARY"></a>**표 308. 명령 유형별로 적용되는 정책**

| 명령 | `SELECT/ALL policy`<br>`USING expression` | `INSERT/ALL policy`<br>`WITH CHECK expression` | `UPDATE/ALL policy`<br>`USING expression` | `WITH CHECK expression` | `DELETE/ALL policy`<br>`USING expression` |
| --- | --- | --- | --- | --- | --- |
| `SELECT` / `COPY ... TO` | 기존 행 필터링 | — | — | — | — |
| `SELECT FOR UPDATE/SHARE` | 기존 행 필터링 | — | 기존 행 필터링 | — | — |
| `INSERT` | 새 행 검사 [^1] | 새 행 검사 | — | — | — |
| `UPDATE` | 기존 행 필터링 [^1] 및 새 행 검사 [^1] | — | 기존 행 필터링 | 새 행 검사 | — |
| `DELETE` | 기존 행 필터링 [^1] | — | — | — | 기존 행 필터링 |
| `INSERT ... ON CONFLICT` | 새 행 검사 [^2][^3] | 새 행 검사 [^3] | — | — | — |
| `ON CONFLICT DO UPDATE` | 기존 행 및 새 행 검사 [^4] | — | 기존 행 검사 | 새 행 검사 [^4] | — |
| `ON CONFLICT DO SELECT` | 기존 행 검사 | — | — | — | — |
| `ON CONFLICT DO SELECT FOR UPDATE/SHARE` | 기존 행 검사 | — | 기존 행 검사 | — | — |
| `MERGE` | 원본 행 및 대상 행 필터링 | — | — | — | — |
| `MERGE ... THEN INSERT` | 새 행 검사 [^1] | 새 행 검사 | — | — | — |
| `MERGE ... THEN UPDATE` | 새 행 검사 | — | 기존 행 검사 | 새 행 검사 | — |
| `MERGE ... THEN DELETE` | — | — | — | — | 기존 행 검사 |

### 여러 정책의 적용

서로 다른 명령 유형의 여러 정책이 같은 명령에 적용되면(예: `UPDATE` 명령에 적용되는 `SELECT`와 `UPDATE` 정책), 사용자는 두 유형의 권한을 모두 가지고 있어야 합니다(예: 릴레이션에서 행을 선택할 권한과 행을 갱신할 권한). 따라서 한 정책 유형의 표현식은 `AND` 연산자를 사용하여 다른 정책 유형의 표현식과 결합됩니다.

같은 명령 유형의 여러 정책이 같은 명령에 적용되면, 릴레이션에 대한 접근을 부여하는 `PERMISSIVE` 정책이 적어도 하나 있어야 하고 모든 `RESTRICTIVE` 정책을 통과해야 합니다. 따라서 모든 `PERMISSIVE` 정책 표현식은 `OR`를 사용하여 결합되고, 모든 `RESTRICTIVE` 정책 표현식은 `AND`를 사용하여 결합되며, 그 결과들은 `AND`를 사용하여 결합됩니다. `PERMISSIVE` 정책이 없으면 접근이 거부됩니다.

여러 정책을 결합할 때 `ALL` 정책은 함께 적용되는 다른 정책의 유형이 무엇이든 그와 같은 유형인 것으로 취급된다는 점에 유의하세요.

예를 들어 `SELECT`와 `UPDATE` 권한이 모두 필요한 `UPDATE` 명령에서 각 유형의 적용할 수 있는 정책이 여러 개 있으면 다음과 같이 결합됩니다.

```text
expression from RESTRICTIVE SELECT/ALL policy 1
AND
expression from RESTRICTIVE SELECT/ALL policy 2
AND
...
AND
(
  expression from PERMISSIVE SELECT/ALL policy 1
  OR
  expression from PERMISSIVE SELECT/ALL policy 2
  OR
  ...
)
AND
expression from RESTRICTIVE UPDATE/ALL policy 1
AND
expression from RESTRICTIVE UPDATE/ALL policy 2
AND
...
AND
(
  expression from PERMISSIVE UPDATE/ALL policy 1
  OR
  expression from PERMISSIVE UPDATE/ALL policy 2
  OR
  ...
)
```

## 참고

테이블의 정책을 만들거나 변경하려면 그 테이블의 소유자여야 합니다.

정책은 데이터베이스에 있는 테이블에 대한 명시적 쿼리에는 적용되지만, 시스템이 내부 참조 무결성 검사를 수행하거나 제약 조건을 검증할 때는 적용되지 않습니다. 즉, 주어진 값이 존재하는지 알아낼 수 있는 간접적인 방법이 있습니다. 한 예는 기본 키이거나 고유 제약 조건이 있는 열에 중복된 값을 삽입하려고 시도하는 것입니다. 삽입이 실패하면 사용자는 그 값이 이미 존재한다고 추론할 수 있습니다. (이 예는 사용자가 볼 수 없는 레코드를 삽입하는 것이 정책에 따라 허용된다고 가정합니다.) 또 다른 예는 사용자가, 숨겨진 다른 테이블을 참조하는 테이블에 삽입할 수 있는 경우입니다. 사용자는 참조하는 테이블에 값을 삽입하여 존재 여부를 알아낼 수 있으며, 성공하면 참조되는 테이블에 그 값이 존재함을 의미합니다. 이러한 문제는 사용자가 달리 볼 수 없는 값을 드러낼 수 있는 레코드를 아예 삽입, 삭제, 갱신하지 못하도록 정책을 주의 깊게 작성하거나, 외부적 의미가 있는 키 대신 생성된 값(예: 대리 키)을 사용하여 해결할 수 있습니다.

일반적으로 시스템은 신뢰할 수 없을지도 모르는 사용자 정의 함수에 보호된 데이터가 의도치 않게 노출되는 것을 막기 위해, 사용자 쿼리에 나타나는 조건보다 먼저 보안 정책이 부과하는 필터 조건을 적용합니다. 하지만 시스템(또는 시스템 관리자)이 `LEAKPROOF`로 표시한 함수와 연산자는 신뢰할 수 있다고 가정되므로 정책 표현식보다 먼저 평가될 수 있습니다.

정책 표현식은 사용자의 쿼리에 직접 추가되므로 전체 쿼리를 실행하는 사용자의 권한으로 실행됩니다. 따라서 주어진 정책을 사용하는 사용자는 표현식에서 참조하는 모든 테이블이나 함수에 접근할 수 있어야 하며, 그러지 않으면 행 수준 보안이 활성화된 테이블을 쿼리하려고 할 때 권한 거부 오류를 받게 됩니다. 하지만 이것이 뷰의 동작 방식을 바꾸지는 않습니다. 일반 쿼리 및 뷰와 마찬가지로, 뷰가 참조하는 테이블에 대한 권한 검사와 정책은 뷰 소유자의 권한과 뷰 소유자에게 적용되는 정책을 사용합니다. 단, 뷰가 `security_invoker` 옵션([`CREATE VIEW`](sql-createview.md) 참고)을 사용하여 정의된 경우는 예외입니다.

`MERGE`를 위한 별도의 정책은 존재하지 않습니다. 대신 `MERGE`를 실행하는 동안 수행되는 동작에 따라 `SELECT`, `INSERT`, `UPDATE`, `DELETE`에 대해 정의된 정책이 적용됩니다.

추가 논의와 실용적인 예제는 [5.10절](ddl-rowsecurity.md)에 있습니다.

## 호환성

`CREATE POLICY`는 PostgreSQL 확장입니다.

## 함께 보기

-   [ALTER POLICY](sql-alterpolicy.md)
-   [DROP POLICY](sql-droppolicy.md)
-   [ALTER TABLE](sql-altertable.md)

[^1]: 기존 행이나 새 행에 대한 읽기 접근이 필요한 경우입니다(예: 릴레이션의 열을 참조하는 `WHERE`나 `RETURNING` 절).

[^2]: 중재자 인덱스나 제약 조건을 지정한 경우입니다.

[^3]: 충돌이 발생하는지 여부와 관계없이 삽입이 제안된 행을 검사합니다.

[^4]: 보조 `UPDATE` 명령의 새 행이며, 원래 `INSERT` 명령의 새 행과 다를 수 있습니다.
