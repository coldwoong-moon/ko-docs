<!-- 원문: https://www.postgresql.org/docs/19/fdw-planning.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 58.4. 외부 데이터 래퍼 쿼리 계획 {#FDW-PLANNING}

FDW 콜백 함수 `GetForeignRelSize`, `GetForeignPaths`, `GetForeignPlan`, `PlanForeignModify`, `GetForeignJoinPaths`, `GetForeignUpperPaths`, `PlanDirectModify`는 PostgreSQL 플래너의 동작 방식에 맞아야 합니다. 이 함수들이 해야 하는 일에 대한 몇 가지 참고 사항은 다음과 같습니다.

`root`와 `baserel`의 정보를 사용하여 외부 테이블에서 가져와야 하는 정보의 양을 줄일 수 있습니다(따라서 비용도 줄일 수 있습니다). `baserel->baserestrictinfo`는 가져올 행을 필터링하는 데 사용해야 하는 제한 조건(`WHERE` 절)을 담고 있으므로 특히 중요합니다. (코어 실행기가 대신 검사할 수 있으므로 FDW 자체가 이 조건을 반드시 적용할 필요는 없습니다.) `baserel->reltarget->exprs`를 사용하여 어떤 열을 가져와야 하는지 판단할 수 있습니다. 하지만 여기에는 `ForeignScan` 계획 노드가 내보내야 하는 열만 나열되며, 조건 평가에 사용되지만 쿼리가 출력하지 않는 열은 나열되지 않는다는 점에 유의하세요.

FDW 계획 함수가 정보를 보관할 수 있는 여러 전용 필드가 있습니다. 일반적으로 FDW 전용 필드에 저장하는 것은 모두 palloc으로 할당해야 계획이 끝날 때 회수됩니다.

`baserel->fdw_private`는 FDW 계획 함수가 특정 외부 테이블과 관련된 정보를 저장하는 데 사용할 수 있는 `void` 포인터입니다. 코어 플래너는 `RelOptInfo` 노드를 생성할 때 이를 NULL로 초기화하는 것 외에는 건드리지 않습니다. 이 필드는 `GetForeignRelSize`에서 `GetForeignPaths`로, 또는 `GetForeignPaths`에서 `GetForeignPlan`으로 정보를 전달하여 다시 계산하는 것을 피하는 데 유용합니다.

`GetForeignPaths`는 `ForeignPath` 노드의 `fdw_private` 필드에 전용 정보를 저장하여 서로 다른 접근 경로의 의미를 식별할 수 있습니다. `fdw_private`는 `List` 포인터로 선언되어 있지만, 코어 플래너가 건드리지 않으므로 실제로는 무엇이든 담을 수 있습니다. 하지만 백엔드에서 제공하는 디버깅 지원과 함께 사용할 수 있도록 `nodeToString`으로 덤프할 수 있는 표현을 사용하는 것이 가장 좋습니다.

`GetForeignPlan`은 선택된 `ForeignPath` 노드의 `fdw_private` 필드를 살펴볼 수 있으며, `ForeignScan` 계획 노드에 넣을 `fdw_exprs`와 `fdw_private` 목록을 생성할 수 있습니다. 이 목록들은 실행 시점에 계획 노드에서 사용할 수 있습니다. 두 목록 모두 `copyObject`가 복사할 수 있는 형태로 표현해야 합니다. `fdw_private` 목록에는 다른 제한이 없으며 코어 백엔드는 이를 어떤 방식으로도 해석하지 않습니다. `fdw_exprs` 목록이 NIL이 아니면 실행 시 실행될 표현식 트리가 들어 있어야 합니다. 플래너는 이 트리들을 완전히 실행 가능하게 만들기 위해 후처리합니다.

`GetForeignPlan`에서는 일반적으로 전달된 대상 목록을 그대로 계획 노드에 복사할 수 있습니다. 전달된 `scan_clauses` 목록에는 `baserel->baserestrictinfo`와 같은 절이 들어 있지만, 실행 효율을 높이기 위해 순서가 바뀌었을 수 있습니다. 간단한 경우 FDW는 `scan_clauses` 목록에서 (`extract_actual_clauses`를 사용하여) `RestrictInfo` 노드를 벗겨내고 모든 절을 계획 노드의 조건 목록에 넣기만 하면 됩니다. 이는 실행기가 실행 시 모든 절을 검사한다는 뜻입니다. 더 복잡한 FDW는 일부 절을 내부적으로 검사할 수 있으며, 이 경우 실행기가 그 절을 다시 검사하는 데 시간을 낭비하지 않도록 계획 노드의 조건 목록에서 제거할 수 있습니다.

예를 들어 FDW는 `foreign_variable = sub_expression` 형태의 제한 절 중에서, 로컬에서 평가한 `sub_expression`의 값이 주어지면 원격 서버에서 실행할 수 있다고 판단되는 것을 식별할 수 있습니다. 그러한 절의 실제 식별은 경로의 비용 추정에 영향을 주므로 `GetForeignPaths` 중에 이루어져야 합니다. 경로의 `fdw_private` 필드에는 아마도 식별된 절의 `RestrictInfo` 노드에 대한 포인터가 포함될 것입니다. 그러면 `GetForeignPlan`은 `scan_clauses`에서 그 절을 제거하되, `sub_expression`이 실행 가능한 형태로 다듬어지도록 `fdw_exprs`에 추가합니다. 또한 실행 시 무엇을 해야 하는지 실행 함수에 알려 주기 위해 계획 노드의 `fdw_private` 필드에 제어 정보를 넣을 것입니다. 원격 서버로 전송되는 쿼리에는 `WHERE foreign_variable = $1`과 같은 것이 들어가며, 매개변수 값은 실행 시 `fdw_exprs` 표현식 트리를 평가하여 얻습니다.

`READ COMMITTED` 격리 수준에서 올바른 동작을 보장하려면, 계획 노드의 조건 목록에서 제거한 절은 대신 `fdw_recheck_quals`에 추가하거나 `RecheckForeignScan`으로 재검사해야 합니다. 쿼리에 관련된 다른 테이블에 동시 갱신이 발생하면, 실행기는 튜플에 대해 원래의 모든 조건이 여전히 충족되는지, 경우에 따라 다른 매개변수 값 집합에 대해 확인해야 할 수 있습니다. `fdw_recheck_quals`를 사용하는 것이 보통 `RecheckForeignScan` 안에 검사를 구현하는 것보다 쉽지만, 외부 조인(outer join)을 푸시다운한 경우에는 이 방법으로 충분하지 않습니다. 그 경우 조인 튜플이 완전히 거부되지 않고 일부 필드가 NULL이 될 수 있기 때문입니다.

FDW가 채울 수 있는 또 다른 `ForeignScan` 필드는 이 계획 노드에 대해 FDW가 반환하는 튜플을 설명하는 `fdw_scan_tlist`입니다. 간단한 외부 테이블 스캔의 경우 이를 `NIL`로 설정할 수 있으며, 이는 반환되는 튜플이 외부 테이블에 선언된 행 타입을 가짐을 의미합니다. `NIL`이 아닌 값은 반환되는 열을 나타내는 Var나 표현식을 담은 대상 목록(`TargetEntry`의 목록)이어야 합니다. 예를 들어 FDW가 쿼리에 필요하지 않다고 파악한 일부 열을 생략했음을 나타내는 데 사용할 수 있습니다. 또한 FDW가 쿼리에 사용되는 표현식을 로컬에서보다 더 저렴하게 계산할 수 있다면 그 표현식을 `fdw_scan_tlist`에 추가할 수 있습니다. 조인 계획(`GetForeignJoinPaths`가 만든 경로에서 생성된 것)은 반환할 열의 집합을 설명하기 위해 항상 `fdw_scan_tlist`를 제공해야 한다는 점에 유의하세요.

FDW는 항상 테이블의 제한 절에만 의존하는 경로를 하나 이상 구성해야 합니다. 조인 쿼리에서는 조인 절에 의존하는 경로, 예를 들어 `foreign_variable = local_variable`에 의존하는 경로도 구성할 수 있습니다. 그러한 절은 `baserel->baserestrictinfo`에서 찾을 수 없으며 릴레이션의 조인 목록에서 찾아야 합니다. 그러한 절을 사용하는 경로를 "매개변수화된 경로"라고 합니다. 이 경로는 선택된 조인 절에 사용된 다른 릴레이션을 적절한 `param_info` 값으로 식별해야 합니다. 그 값을 계산하려면 `get_baserel_parampathinfo`를 사용하세요. `GetForeignPlan`에서는 조인 절의 `local_variable` 부분을 `fdw_exprs`에 추가하며, 그러면 실행 시에는 일반적인 제한 절과 똑같이 동작합니다.

FDW가 원격 조인을 지원하면 `GetForeignJoinPaths`는 `GetForeignPaths`가 기본 테이블에 대해 동작하는 것과 거의 같은 방식으로 가능한 원격 조인에 대한 `ForeignPath`를 생성해야 합니다. 의도한 조인에 대한 정보는 위에서 설명한 것과 같은 방식으로 `GetForeignPlan`에 전달할 수 있습니다. 하지만 `baserestrictinfo`는 조인 릴레이션과 관련이 없습니다. 대신 특정 조인에 관련된 조인 절은 별도의 매개변수(`extra->restrictlist`)로 `GetForeignJoinPaths`에 전달됩니다.

FDW는 그룹화나 집계처럼 스캔과 조인 수준보다 위에 있는 일부 계획 동작의 직접 실행도 추가로 지원할 수 있습니다. 그러한 선택지를 제공하려면 FDW는 경로를 생성하여 적절한 *상위 릴레이션*에 삽입해야 합니다. 예를 들어 원격 집계를 나타내는 경로는 `add_path`를 사용하여 `UPPERREL_GROUP_AGG` 릴레이션에 삽입해야 합니다. 이 경로는 외부 릴레이션에 대한 단순 스캔 경로를 읽어 수행하는 로컬 집계와 비용을 기준으로 비교됩니다(그러한 경로도 반드시 제공해야 하며, 그렇지 않으면 계획 시점에 오류가 발생한다는 점에 유의하세요). 원격 집계 경로가 선택되면(보통 그렇게 됩니다), `GetForeignPlan`을 호출하여 일반적인 방식으로 계획으로 변환됩니다. 그러한 경로를 생성하기에 권장되는 곳은 `GetForeignUpperPaths` 콜백 함수입니다. 이 함수는 쿼리의 모든 기본 릴레이션이 같은 FDW에서 온 경우 각 상위 릴레이션(즉 각 스캔/조인 이후 처리 단계)에 대해 호출됩니다.

`PlanForeignModify`와 [58.2.4절](fdw-callbacks.md#FDW-CALLBACKS-UPDATE)에서 설명하는 다른 콜백은 외부 릴레이션을 일반적인 방식으로 스캔한 다음 로컬 `ModifyTable` 계획 노드가 개별 행 갱신을 구동한다는 가정을 바탕으로 설계되었습니다. 이 접근 방식은 갱신에 외부 테이블뿐 아니라 로컬 테이블도 읽어야 하는 일반적인 경우에 필요합니다. 하지만 외부 서버가 작업을 전부 실행할 수 있다면, FDW는 이를 나타내는 경로를 생성하여 `UPPERREL_FINAL` 상위 릴레이션에 삽입할 수 있으며, 거기서 이 경로는 `ModifyTable` 방식과 경쟁합니다. 이 접근 방식은 [58.2.6절](fdw-callbacks.md#FDW-CALLBACKS-ROW-LOCKING)에서 설명하는 행 잠금 콜백을 사용하는 대신 원격 `SELECT FOR UPDATE`를 구현하는 데에도 사용할 수 있습니다. `UPPERREL_FINAL`에 삽입된 경로는 쿼리의 *모든* 동작을 구현할 책임이 있다는 점을 명심하세요.

`UPDATE`나 `DELETE`를 계획할 때 `PlanForeignModify`와 `PlanDirectModify`는 외부 테이블의 `RelOptInfo` 구조체를 찾아 앞서 스캔 계획 함수가 생성한 `baserel->fdw_private` 데이터를 사용할 수 있습니다. 하지만 `INSERT`에서는 대상 테이블을 스캔하지 않으므로 그에 대한 `RelOptInfo`가 없습니다. `PlanForeignModify`가 반환하는 `List`에는 `ForeignScan` 계획 노드의 `fdw_private` 목록과 같은 제한이 있습니다. 즉 `copyObject`가 복사할 수 있는 구조만 담아야 합니다.

`ON CONFLICT` 절이 있는 `INSERT`는 충돌 대상 지정을 지원하지 않습니다. 원격 테이블의 고유 제약 조건이나 배제 제약 조건을 로컬에서 알 수 없기 때문입니다. 이는 다시 `ON CONFLICT DO SELECT/UPDATE`가 지원되지 않음을 의미합니다. 거기서는 그 지정이 필수이기 때문입니다.
