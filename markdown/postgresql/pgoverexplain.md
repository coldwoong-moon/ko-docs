<!-- 원문: https://www.postgresql.org/docs/19/pgoverexplain.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# F.29. pg_overexplain: EXPLAIN이 더 많은 세부 정보를 덤프하도록 허용 {#PGOVEREXPLAIN}

`pg_overexplain` 모듈은 추가 출력을 제공하는 새로운 옵션으로 `EXPLAIN`을 확장합니다. 일반적인 용도보다는 주로 플래너의 디버깅과 개발을 돕기 위한 것입니다. 이 모듈은 플래너 데이터 구조의 내부 세부 사항을 표시하므로, 출력을 이해하려면 소스 코드를 참고해야 할 수도 있습니다. 또한 이러한 데이터 구조가 바뀔 때마다(그리고 바뀌는 만큼 자주) 출력도 바뀔 가능성이 높습니다.

사용하려면 서버에 로드하기만 하면 됩니다. 개별 세션에 로드할 수 있습니다.

```text
LOAD 'pg_overexplain';
```

`postgresql.conf`의 [session_preload_libraries](runtime-config-client.md#GUC-SESSION-PRELOAD-LIBRARIES)나 [shared_preload_libraries](runtime-config-client.md#GUC-SHARED-PRELOAD-LIBRARIES)에 `pg_overexplain`을 포함하여 일부 또는 모든 세션에 미리 로드할 수도 있습니다.

## F.29.1. EXPLAIN (DEBUG) {#PGOVEREXPLAIN-DEBUG}

`DEBUG` 옵션은 일반적인 관심사가 아닐 것으로 예상되어 보통은 표시되지 않는 플랜 트리의 여러 가지 정보를 표시합니다. 개별 플랜 노드마다 다음 필드를 표시합니다. 이러한 필드에 관한 추가 문서는 `nodes/plannodes.h`의 `Plan`을 참고하세요.

-   `Disabled Nodes`. 일반 `EXPLAIN`은 노드의 비활성화된 노드 수가 하위 노드의 수를 합한 것보다 큰지 확인하여 노드가 비활성화되었는지 판단합니다. 이 옵션은 원시 카운터 값을 보여 줍니다.

-   `Parallel Safe`. 플랜 트리 노드가 실제로 `Gather`나 `Gather Merge` 노드 아래에 있는지와 관계없이, 그런 노드 아래에 나타나도 안전한지를 나타냅니다.

-   `Plan Node ID`. 플랜 트리의 모든 노드에 대해 고유해야 하는 내부 ID 번호입니다. 병렬 쿼리 활동을 조율하는 데 사용됩니다.

-   `extParam`과 `allParam`. 번호가 매겨진 매개변수 중 어떤 것이 이 플랜 노드나 그 자식에 영향을 주는지에 관한 정보입니다. 텍스트 모드에서 이 필드들은 비어 있지 않은 집합일 때만 표시됩니다.

`DEBUG` 옵션은 쿼리마다 한 번씩 다음 필드를 표시합니다. 자세한 내용은 `nodes/plannodes.h`의 `PlannedStmt`를 참고하세요.

-   `Command Type`. 예를 들면 `select` 또는 `update`입니다.

-   `Flags`. `PlannedStmt`에서 `true`로 설정된 불리언 구조체 멤버 이름을 쉼표로 구분한 목록입니다. 다음 구조체 멤버를 다룹니다. `hasReturning`, `hasModifyingCTE`, `canSetTag`, `transientPlan`, `dependsOnRole`, `parallelModeNeeded`.

-   `Subplans Needing Rewind`. 실행기가 되감아야 할 수 있는 하위 플랜의 정수 ID입니다.

-   `Relation OIDs`. 이 플랜이 의존하는 릴레이션의 OID입니다.

-   `Executor Parameter Types`. 각 실행기 매개변수의 타입 OID입니다(예: 중첩 루프가 선택되고 내부 인덱스 스캔으로 값을 전달하는 데 매개변수가 사용되는 경우). 사용자가 준비된 문에 제공한 매개변수는 포함하지 않습니다.

-   `Parse Location`. 플래너에 제공된 쿼리 문자열 안에서 이 쿼리의 텍스트를 찾을 수 있는 위치입니다. 일부 맥락에서는 `Unknown`일 수 있습니다. 그렇지 않으면 어떤 정수 `NNN`에 대해 `NNN to end`이거나, 어떤 정수 `NNN`과 `MMM`에 대해 `NNN for MMM bytes`일 수 있습니다.

## F.29.2. EXPLAIN (RANGE_TABLE) {#PGOVEREXPLAIN-RANGE-TABLE}

`RANGE_TABLE` 옵션은 플랜 트리에서 특히 쿼리의 범위 테이블에 관한 정보를 표시합니다. 범위 테이블 항목은 대체로 쿼리의 `FROM` 절에 나타나는 항목에 해당하지만 예외가 많습니다. 예를 들어 불필요한 것으로 증명된 서브쿼리는 범위 테이블에서 완전히 삭제될 수 있는 반면, 상속 확장은 쿼리에 직접 이름이 나오지 않는 자식 테이블에 대한 범위 테이블 항목을 추가합니다.

범위 테이블 항목은 일반적으로 쿼리 플랜 안에서 범위 테이블 인덱스, 즉 RTI로 참조됩니다. 하나 이상의 RTI를 참조하는 플랜 노드에는 그에 따라 다음 필드 중 하나를 사용하여 레이블이 붙습니다. `Scan RTI`, `Nominal RTI`, `Exclude Relation RTI`, `Append RTIs`.

또한 쿼리 전체는 다양한 목적에 필요한 범위 테이블 인덱스의 목록을 유지할 수 있습니다. 이 목록은 쿼리마다 한 번씩 표시되며, 해당하는 대로 `Unprunable RTIs` 또는 `Result RTIs`로 레이블이 붙습니다. 텍스트 모드에서 이 필드들은 비어 있지 않은 집합일 때만 표시됩니다.

마지막으로, 하지만 가장 중요하게, `RANGE_TABLE` 옵션은 쿼리의 범위 테이블 전체의 덤프를 표시합니다. 각 범위 테이블 항목에는 해당하는 범위 테이블 인덱스와 범위 테이블 항목의 종류(예: `relation`, `subquery`, `join`)로 레이블이 붙고, 그 뒤에 보통은 `EXPLAIN` 출력에 포함되지 않는 여러 범위 테이블 항목 필드의 내용이 이어집니다. 이 필드 중 일부는 특정 종류의 범위 테이블 항목에 대해서만 표시됩니다. 예를 들어 `Eref`는 모든 유형의 범위 테이블 항목에 대해 표시되지만, `CTE Name`은 `cte` 유형의 범위 테이블 항목에 대해서만 표시됩니다.

범위 테이블 항목에 관한 자세한 정보는 `nodes/parsenodes.h`에 있는 `RangeTblEntry`의 정의를 참고하세요.

## F.29.3. 저자 {#PGOVEREXPLAIN-AUTHOR}

Robert Haas [rhaas@postgresql.org](mailto:rhaas@postgresql.org)
