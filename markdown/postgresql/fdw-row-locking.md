<!-- 원문: https://www.postgresql.org/docs/19/fdw-row-locking.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 58.5. 외부 데이터 래퍼에서의 행 잠금 {#FDW-ROW-LOCKING}

FDW의 기반 저장 메커니즘에 개별 행을 잠가 그 행의 동시 갱신을 막는 개념이 있다면, FDW가 일반 PostgreSQL 테이블에서 사용되는 의미론에 실용적인 범위에서 최대한 가깝게 행 수준 잠금을 수행하는 것이 보통 가치가 있습니다. 여기에는 여러 고려 사항이 있습니다.

결정해야 할 핵심 사항 하나는 *이른 잠금*(early locking)을 수행할지 *늦은 잠금*(late locking)을 수행할지입니다. 이른 잠금에서는 기반 저장소에서 행을 처음 가져올 때 행을 잠그고, 늦은 잠금에서는 잠가야 한다는 것이 확인된 경우에만 행을 잠급니다. (이 차이는 일부 행이 로컬에서 검사하는 제한 조건이나 조인 조건에 의해 버려질 수 있기 때문에 생깁니다.) 이른 잠금은 훨씬 간단하고 원격 저장소와의 추가 왕복을 피할 수 있지만, 잠글 필요가 없었던 행을 잠글 수 있으므로 동시성이 떨어지거나 예기치 않은 교착 상태까지 일어날 수 있습니다. 또한 늦은 잠금은 잠글 행을 나중에 고유하게 다시 식별할 수 있는 경우에만 가능합니다. PostgreSQL TID처럼 행 식별자가 행의 특정 버전을 식별하는 것이 바람직합니다.

기본적으로 PostgreSQL은 FDW와 상호 작용할 때 잠금 고려 사항을 무시하지만, FDW는 코어 코드의 명시적인 지원 없이도 이른 잠금을 수행할 수 있습니다. PostgreSQL 9.5에 추가된, [58.2.6절](fdw-callbacks.md#FDW-CALLBACKS-ROW-LOCKING)에서 설명하는 API 함수를 사용하면 FDW가 원하는 경우 늦은 잠금을 사용할 수 있습니다.

추가로 고려할 사항은 `READ COMMITTED` 격리 모드에서 PostgreSQL이 어떤 대상 튜플의 갱신된 버전에 대해 제한 조건과 조인 조건을 재검사해야 할 수 있다는 것입니다. 조인 조건을 재검사하려면 앞서 대상 튜플과 조인된 비대상 행의 사본을 다시 얻어야 합니다. 표준 PostgreSQL 테이블로 작업할 때는 비대상 테이블의 TID를 조인을 통해 투영되는 열 목록에 포함시킨 다음 필요할 때 비대상 행을 다시 가져오는 방식으로 이를 수행합니다. 이 접근 방식은 조인 데이터 집합을 작게 유지하지만, 저렴하게 다시 가져올 수 있는 기능과 다시 가져올 행 버전을 고유하게 식별할 수 있는 TID가 필요합니다. 따라서 외부 테이블에 사용되는 기본 접근 방식은 외부 테이블에서 가져온 전체 행의 사본을 조인을 통해 투영되는 열 목록에 포함하는 것입니다. 이는 FDW에 특별한 요구를 하지 않지만 병합 조인과 해시 조인의 성능을 떨어뜨릴 수 있습니다. 다시 가져오기 요구 사항을 충족할 수 있는 FDW는 첫 번째 방식을 선택할 수 있습니다.

외부 테이블에 대한 `UPDATE`나 `DELETE`의 경우, 대상 테이블에 대한 `ForeignScan` 작업이 가져오는 행에 대해 이른 잠금을, 아마도 `SELECT FOR UPDATE`에 상응하는 것을 통해 수행하는 것이 좋습니다. FDW는 계획 시점에는 테이블의 relid를 `root->parse->resultRelation`과 비교하여, 실행 시점에는 `ExecRelationIsTargetRelation()`을 사용하여 테이블이 `UPDATE`/`DELETE` 대상인지 감지할 수 있습니다. 다른 가능성은 `ExecForeignUpdate`나 `ExecForeignDelete` 콜백 안에서 늦은 잠금을 수행하는 것이지만, 이를 위한 특별한 지원은 제공되지 않습니다.

`SELECT FOR UPDATE/SHARE` 명령으로 잠그도록 지정된 외부 테이블의 경우, `ForeignScan` 작업은 여기서도 `SELECT FOR UPDATE/SHARE`에 상응하는 것으로 튜플을 가져와 이른 잠금을 수행할 수 있습니다. 대신 늦은 잠금을 수행하려면 [58.2.6절](fdw-callbacks.md#FDW-CALLBACKS-ROW-LOCKING)에 정의된 콜백 함수를 제공하세요. `GetForeignRowMarkType`에서 요청된 잠금 강도에 따라 행 표시 옵션 `ROW_MARK_EXCLUSIVE`, `ROW_MARK_NOKEYEXCLUSIVE`, `ROW_MARK_SHARE`, `ROW_MARK_KEYSHARE` 중 하나를 선택하세요. (이 네 옵션 중 무엇을 선택하든 코어 코드는 똑같이 동작합니다.) 다른 곳에서는 계획 시점에 `get_plan_rowmark`를, 실행 시점에 `ExecFindRowMark`를 사용하여 외부 테이블이 이 유형의 명령으로 잠그도록 지정되었는지 감지할 수 있습니다. 이때 null이 아닌 행 표시 구조체가 반환되는지뿐 아니라 그 `strength` 필드가 `LCS_NONE`이 아닌지도 확인해야 합니다.

마지막으로 `UPDATE`, `DELETE`, `SELECT FOR UPDATE/SHARE` 명령에 사용되지만 행을 잠그도록 지정되지 않은 외부 테이블의 경우, `GetForeignRowMarkType`이 잠금 강도 `LCS_NONE`을 볼 때 `ROW_MARK_REFERENCE` 옵션을 선택하게 하여 전체 행을 복사하는 기본 선택을 재정의할 수 있습니다. 그러면 `RefetchForeignRow`가 그 값을 `markType`으로 하여 호출되며, 이 함수는 새 잠금을 획득하지 않고 행을 다시 가져와야 합니다. (`GetForeignRowMarkType` 함수가 있지만 잠기지 않은 행을 다시 가져오고 싶지 않다면 `LCS_NONE`에 대해 `ROW_MARK_COPY` 옵션을 선택하세요.)

추가 정보는 `src/include/nodes/lockoptions.h`, `src/include/nodes/plannodes.h`에 있는 `RowMarkType`과 `PlanRowMark`의 주석, `src/include/nodes/execnodes.h`에 있는 `ExecRowMark`의 주석을 참고하세요.
