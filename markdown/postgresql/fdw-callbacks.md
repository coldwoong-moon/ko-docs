<!-- 원문: https://www.postgresql.org/docs/19/fdw-callbacks.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 58.2. 외부 데이터 래퍼 콜백 루틴 {#FDW-CALLBACKS}

FDW 핸들러 함수는 아래에 설명하는 콜백 함수에 대한 포인터를 담은, palloc으로 할당한 `FdwRoutine` 구조체를 반환합니다. 스캔 관련 함수는 필수이고 나머지는 선택 사항입니다.

`FdwRoutine` 구조체 타입은 `src/include/foreign/fdwapi.h`에 선언되어 있으며, 추가 세부 내용은 그 파일을 참고하세요.

## 58.2.1. 외부 테이블 스캔을 위한 FDW 루틴 {#FDW-CALLBACKS-SCAN}

```text
void
GetForeignRelSize(PlannerInfo *root,
                  RelOptInfo *baserel,
                  Oid foreigntableid);
```

외부 테이블의 릴레이션 크기 추정치를 구합니다. 이 함수는 외부 테이블을 스캔하는 쿼리의 계획을 시작할 때 호출됩니다. `root`는 쿼리에 대한 플래너의 전역 정보이고, `baserel`은 이 테이블에 대한 플래너의 정보이며, `foreigntableid`는 외부 테이블의 `pg_class` OID입니다. (`foreigntableid`는 플래너 자료 구조에서 얻을 수도 있지만, 수고를 덜기 위해 명시적으로 전달합니다.)

이 함수는 제한 조건(restriction qual)이 수행하는 필터링을 고려한 뒤 테이블 스캔이 반환할 것으로 예상되는 행 수로 `baserel->rows`를 갱신해야 합니다. `baserel->rows`의 초깃값은 상수인 기본 추정치일 뿐이므로 가능하면 반드시 바꾸어야 합니다. 평균 결과 행 너비를 더 잘 추정할 수 있다면 `baserel->width`도 갱신할 수 있습니다. (초깃값은 열 데이터 타입과 마지막 `ANALYZE`가 측정한 열 평균 너비 값을 기반으로 합니다.) 또한 외부 테이블의 전체 행 수를 더 잘 추정할 수 있다면 `baserel->tuples`를 갱신할 수 있습니다. (초깃값은 마지막 `ANALYZE`가 확인한 전체 행 수를 나타내는 `pg_class.reltuples`에서 가져옵니다. 이 외부 테이블에 `ANALYZE`를 수행한 적이 없으면 `-1`입니다.)

추가 정보는 [58.4절](fdw-planning.md)을 참고하세요.

```text
void
GetForeignPaths(PlannerInfo *root,
                RelOptInfo *baserel,
                Oid foreigntableid);
```

외부 테이블 스캔에 사용할 수 있는 접근 경로를 생성합니다. 이 함수는 쿼리 계획 중에 호출됩니다. 매개변수는 이미 호출된 `GetForeignRelSize`와 같습니다.

이 함수는 외부 테이블 스캔을 위한 접근 경로(`ForeignPath` 노드)를 하나 이상 생성해야 하며, 그러한 각 경로를 `baserel->pathlist`에 추가하기 위해 `add_path`를 호출해야 합니다. `ForeignPath` 노드를 만들 때는 `create_foreignscan_path`를 사용하는 것이 좋습니다. 이 함수는 여러 접근 경로를 생성할 수 있습니다. 예를 들어 미리 정렬된 결과를 나타내는 유효한 `pathkeys`를 가진 경로를 생성할 수 있습니다. 각 접근 경로에는 비용 추정치가 들어 있어야 하며, 의도한 특정 스캔 방법을 식별하는 데 필요한 FDW 전용 정보를 담을 수 있습니다.

추가 정보는 [58.4절](fdw-planning.md)을 참고하세요.

```text
ForeignScan *
GetForeignPlan(PlannerInfo *root,
               RelOptInfo *baserel,
               Oid foreigntableid,
               ForeignPath *best_path,
               List *tlist,
               List *scan_clauses,
               Plan *outer_plan);
```

선택된 외부 접근 경로에서 `ForeignScan` 계획 노드를 생성합니다. 이 함수는 쿼리 계획이 끝날 때 호출됩니다. 매개변수는 `GetForeignRelSize`의 매개변수에 더해, 선택된 `ForeignPath`(앞서 `GetForeignPaths`, `GetForeignJoinPaths`, `GetForeignUpperPaths` 중 하나가 생성한 것), 계획 노드가 내보낼 대상 목록, 계획 노드가 적용할 제한 절, 그리고 `RecheckForeignScan`이 수행하는 재검사에 사용되는 `ForeignScan`의 외부(outer) 하위 계획입니다. (경로가 기본 릴레이션이 아닌 조인에 대한 것이면 `foreigntableid`는 `InvalidOid`입니다.)

이 함수는 `ForeignScan` 계획 노드를 생성하여 반환해야 합니다. `ForeignScan` 노드를 만들 때는 `make_foreignscan`을 사용하는 것이 좋습니다.

추가 정보는 [58.4절](fdw-planning.md)을 참고하세요.

```text
void
BeginForeignScan(ForeignScanState *node,
                 int eflags);
```

외부 스캔 실행을 시작합니다. 이 함수는 실행기 시작 중에 호출됩니다. 스캔을 시작하기 전에 필요한 초기화를 수행해야 하지만, 실제 스캔 실행을 시작해서는 안 됩니다(실제 스캔은 `IterateForeignScan`을 처음 호출할 때 시작해야 합니다). `ForeignScanState` 노드는 이미 생성되어 있지만 그 `fdw_state` 필드는 아직 NULL입니다. 스캔할 테이블에 대한 정보는 `ForeignScanState` 노드를 통해(특히 `GetForeignPlan`이 제공한 FDW 전용 정보가 들어 있는 기반 `ForeignScan` 계획 노드에서) 접근할 수 있습니다. `eflags`에는 이 계획 노드에 대한 실행기의 동작 모드를 설명하는 플래그 비트가 들어 있습니다.

`(eflags & EXEC_FLAG_EXPLAIN_ONLY)`가 참이면 이 함수는 외부에서 볼 수 있는 어떤 동작도 수행해서는 안 됩니다. `ExplainForeignScan`과 `EndForeignScan`에 대해 노드 상태를 유효하게 만드는 데 필요한 최소한의 작업만 해야 합니다.

```text
TupleTableSlot *
IterateForeignScan(ForeignScanState *node);
```

외부 소스에서 행 하나를 가져와 튜플 테이블 슬롯에 담아 반환합니다(이 용도로는 노드의 `ScanTupleSlot`을 사용해야 합니다). 더 이상 행이 없으면 NULL을 반환합니다. 튜플 테이블 슬롯 기반 구조에서는 물리적 튜플이나 가상 튜플을 반환할 수 있으며, 대부분의 경우 성능 면에서 후자가 바람직합니다. 이 함수는 호출 사이마다 재설정되는 수명이 짧은 메모리 컨텍스트에서 호출된다는 점에 유의하세요. 수명이 더 긴 저장 공간이 필요하면 `BeginForeignScan`에서 메모리 컨텍스트를 생성하거나, 노드의 `EState`에 있는 `es_query_cxt`를 사용하세요.

반환되는 행은 `fdw_scan_tlist` 대상 목록이 제공되었으면 그 목록과 일치해야 하고, 그렇지 않으면 스캔하는 외부 테이블의 행 타입과 일치해야 합니다. 필요하지 않은 열을 가져오지 않도록 최적화하기로 했다면, 해당 열 위치에 null을 넣거나 그 열들을 뺀 `fdw_scan_tlist` 목록을 생성해야 합니다.

PostgreSQL의 실행기는 반환된 행이 외부 테이블에 정의된 제약 조건을 위반하는지 신경 쓰지 않습니다. 하지만 플래너는 신경 쓰며, 선언된 제약 조건을 충족하지 않는 행이 외부 테이블에 보이면 쿼리를 잘못 최적화할 수 있습니다. 사용자가 제약 조건이 성립해야 한다고 선언했는데 제약 조건이 위반되었다면, (데이터 타입이 일치하지 않는 경우에 그래야 하는 것처럼) 오류를 발생시키는 것이 적절할 수 있습니다.

```text
void
ReScanForeignScan(ForeignScanState *node);
```

스캔을 처음부터 다시 시작합니다. 스캔이 의존하는 매개변수의 값이 바뀌었을 수 있으므로, 새 스캔이 반드시 정확히 같은 행을 반환하지는 않는다는 점에 유의하세요.

```text
void
EndForeignScan(ForeignScanState *node);
```

스캔을 끝내고 리소스를 해제합니다. palloc으로 할당한 메모리를 해제하는 것은 보통 중요하지 않지만, 열린 파일이나 원격 서버에 대한 연결 등은 정리해야 합니다.

## 58.2.2. 외부 조인 스캔을 위한 FDW 루틴 {#FDW-CALLBACKS-JOIN-SCAN}

FDW가 (두 테이블의 데이터를 모두 가져와 로컬에서 조인하는 대신) 외부 조인을 원격으로 수행하는 것을 지원한다면 다음 콜백 함수를 제공해야 합니다.

```text
void
GetForeignJoinPaths(PlannerInfo *root,
                    RelOptInfo *joinrel,
                    RelOptInfo *outerrel,
                    RelOptInfo *innerrel,
                    JoinType jointype,
                    JoinPathExtraData *extra);
```

모두 같은 외부 서버에 속한 둘(또는 그 이상)의 외부 테이블의 조인에 사용할 수 있는 접근 경로를 생성합니다. 이 선택적 함수는 쿼리 계획 중에 호출됩니다. `GetForeignPaths`와 마찬가지로 이 함수는 제공된 `joinrel`에 대한 `ForeignPath` 경로를 생성하고(경로를 만들 때는 `create_foreign_join_path`를 사용하세요), `add_path`를 호출하여 조인에 대해 고려할 경로 집합에 이 경로들을 추가해야 합니다. 하지만 `GetForeignPaths`와 달리 이 함수가 경로를 하나 이상 생성하는 데 성공할 필요는 없습니다. 로컬 조인을 사용하는 경로가 언제나 가능하기 때문입니다.

이 함수는 같은 조인 릴레이션에 대해 내부 릴레이션과 외부(outer) 릴레이션의 서로 다른 조합으로 반복 호출된다는 점에 유의하세요. 중복 작업을 최소화하는 것은 FDW의 책임입니다.

또한 조인에 적용할 조인 절의 집합은 `extra->restrictlist`로 전달되며, 내부 릴레이션과 외부(outer) 릴레이션의 조합에 따라 달라진다는 점에 유의하세요. `joinrel`에 대해 생성한 `ForeignPath` 경로에는 그 경로가 사용하는 조인 절의 집합이 들어 있어야 합니다. 플래너가 그 경로를 `joinrel`에 대한 최선의 경로로 선택하면, 이 집합을 사용하여 `ForeignPath` 경로를 계획으로 변환합니다.

조인에 `ForeignPath` 경로가 선택되면 그 경로가 조인 과정 전체를 나타냅니다. 구성 테이블과 하위 조인에 대해 생성된 경로는 사용되지 않습니다. 이후 조인 경로의 처리는 단일 외부 테이블을 스캔하는 경로의 경우와 거의 같게 진행됩니다. 한 가지 차이점은 결과 `ForeignScan` 계획 노드가 나타내는 단일 릴레이션이 없으므로 그 `scanrelid`를 0으로 설정해야 한다는 것입니다. 대신 `ForeignScan` 노드의 `fs_relids` 필드가 조인된 릴레이션의 집합을 나타냅니다. (후자의 필드는 코어 플래너 코드가 자동으로 설정하므로 FDW가 채울 필요가 없습니다.) 또 다른 차이점은 원격 조인의 열 목록을 시스템 카탈로그에서 찾을 수 없으므로, FDW가 실행 시 반환하는 튜플에 제공할 열의 집합을 나타내는 적절한 `TargetEntry` 노드 목록으로 `fdw_scan_tlist`를 채워야 한다는 것입니다.

!!! note "Note"

    PostgreSQL 16부터 `fs_relids`에는 이 조인에 관련된 외부 조인(outer join)이 있으면 그 외부 조인의 범위 테이블 인덱스도 포함됩니다. 새 필드 `fs_base_relids`는 기본 릴레이션 인덱스만 포함하므로 `fs_relids`의 이전 의미와 같습니다.

추가 정보는 [58.4절](fdw-planning.md)을 참고하세요.

## 58.2.3. 스캔/조인 이후 처리를 계획하기 위한 FDW 루틴 {#FDW-CALLBACKS-UPPER-PLANNING}

FDW가 원격 집계 같은 스캔/조인 이후 처리를 원격으로 수행하는 것을 지원한다면 다음 콜백 함수를 제공해야 합니다.

```text
void
GetForeignUpperPaths(PlannerInfo *root,
                     UpperRelationKind stage,
                     RelOptInfo *input_rel,
                     RelOptInfo *output_rel,
                     void *extra);
```

*상위 릴레이션*(upper relation) 처리에 사용할 수 있는 접근 경로를 생성합니다. 상위 릴레이션은 집계, 윈도 함수, 정렬, 테이블 갱신 등 스캔/조인 이후의 모든 쿼리 처리를 가리키는 플래너의 용어입니다. 이 선택적 함수는 쿼리 계획 중에 호출됩니다. 현재는 쿼리에 관련된 모든 기본 릴레이션이 같은 FDW에 속하는 경우에만 호출됩니다. 이 함수는 FDW가 원격으로 수행할 수 있는 스캔/조인 이후 처리에 대한 `ForeignPath` 경로를 생성하고(경로를 만들 때는 `create_foreign_upper_path`를 사용하세요), `add_path`를 호출하여 이 경로들을 지정된 상위 릴레이션에 추가해야 합니다. `GetForeignJoinPaths`와 마찬가지로 이 함수가 경로를 생성하는 데 성공할 필요는 없습니다. 로컬 처리를 사용하는 경로가 언제나 가능하기 때문입니다.

`stage` 매개변수는 현재 고려 중인 스캔/조인 이후 단계를 식별합니다. `output_rel`은 이 단계의 계산을 나타내는 경로를 받아야 하는 상위 릴레이션이고, `input_rel`은 이 단계의 입력을 나타내는 릴레이션입니다. `extra` 매개변수는 추가 세부 정보를 제공합니다. 현재는 `UPPERREL_PARTIAL_GROUP_AGG`나 `UPPERREL_GROUP_AGG`에 대해서만 설정되어 `GroupPathExtraData` 구조체를 가리키거나, `UPPERREL_FINAL`에 대해 설정되어 `FinalPathExtraData` 구조체를 가리킵니다. (`output_rel`에 추가되는 `ForeignPath` 경로는 처리가 외부에서 이루어질 것으로 예상되므로 보통 `input_rel`의 경로에 직접 의존하지 않습니다. 하지만 이전 처리 단계에 대해 앞서 생성된 경로를 살펴보면 중복된 계획 작업을 피하는 데 유용할 수 있습니다.)

추가 정보는 [58.4절](fdw-planning.md)을 참고하세요.

## 58.2.4. 외부 테이블 갱신을 위한 FDW 루틴 {#FDW-CALLBACKS-UPDATE}

FDW가 쓰기 가능한 외부 테이블을 지원한다면, FDW의 필요와 기능에 따라 다음 콜백 함수의 일부 또는 전부를 제공해야 합니다.

```text
void
AddForeignUpdateTargets(PlannerInfo *root,
                        Index rtindex,
                        RangeTblEntry *target_rte,
                        Relation target_relation);
```

`UPDATE`와 `DELETE` 작업은 앞서 테이블 스캔 함수가 가져온 행에 대해 수행됩니다. FDW는 갱신하거나 삭제할 정확한 행을 식별할 수 있도록 행 ID나 기본 키 열의 값 같은 추가 정보가 필요할 수 있습니다. 이를 지원하기 위해 이 함수는 `UPDATE`나 `DELETE` 중에 외부 테이블에서 가져올 열의 목록에 숨겨진 추가 대상 열, 즉 "정크(junk)" 대상 열을 추가할 수 있습니다.

그렇게 하려면 필요한 추가 값을 나타내는 `Var`를 구성하고, 정크 열의 이름과 함께 `add_row_identity_var`에 전달하세요. (열이 여러 개 필요하면 이 작업을 여러 번 할 수 있습니다.) 필요한 서로 다른 `Var`마다 고유한 정크 열 이름을 선택해야 합니다. 다만 `varno` 필드만 다르고 나머지는 동일한 `Var`들은 열 이름을 공유할 수 있으며 공유해야 합니다. 코어 시스템은 테이블의 `tableoid` 열에 정크 열 이름 `tableoid`를, `ctid`에 `ctid` 또는 `ctidN`을, `vartype` = `RECORD`로 표시된 전체 행 `Var`에 `wholerow`를, `vartype`이 테이블의 선언된 행 타입과 같은 전체 행 `Var`에 `wholerowN`을 사용합니다. 가능하면 이 이름들을 재사용하세요(플래너는 동일한 정크 열에 대한 중복 요청을 합칩니다). 이 외에 다른 종류의 정크 열이 필요하면, 다른 FDW와의 충돌을 피하기 위해 확장 이름을 접두사로 붙인 이름을 선택하는 것이 현명할 수 있습니다.

`AddForeignUpdateTargets` 포인터가 `NULL`로 설정되어 있으면 추가 대상 표현식을 추가하지 않습니다. (이 경우 `DELETE` 작업을 구현할 수 없게 됩니다. 다만 FDW가 변경되지 않는 기본 키에 의존하여 행을 식별한다면 `UPDATE`는 여전히 가능할 수 있습니다.)

```text
List *
PlanForeignModify(PlannerInfo *root,
                  ModifyTable *plan,
                  Index resultRelation,
                  int subplan_index);
```

외부 테이블에 대한 삽입, 갱신, 삭제에 필요한 추가 계획 동작을 수행합니다. 이 함수는 갱신 동작을 수행하는 `ModifyTable` 계획 노드에 첨부될 FDW 전용 정보를 생성합니다. 이 전용 정보는 `List` 형태여야 하며, 실행 단계에서 `BeginForeignModify`에 전달됩니다.

`root`는 쿼리에 대한 플래너의 전역 정보입니다. `plan`은 `ModifyTable` 계획 노드이며, `fdwPrivLists` 필드를 제외하고 완성된 상태입니다. `resultRelation`은 대상 외부 테이블을 범위 테이블 인덱스로 식별합니다. `subplan_index`는 이것이 `ModifyTable` 계획 노드의 몇 번째 대상인지를 0부터 세어 식별합니다. `plan` 노드의 대상 릴레이션별 하위 구조를 인덱싱하려면 이 값을 사용하세요.

추가 정보는 [58.4절](fdw-planning.md)을 참고하세요.

`PlanForeignModify` 포인터가 `NULL`로 설정되어 있으면 계획 시점에 추가 동작을 하지 않으며, `BeginForeignModify`에 전달되는 `fdw_private` 목록은 NIL이 됩니다.

```text
void
BeginForeignModify(ModifyTableState *mtstate,
                   ResultRelInfo *rinfo,
                   List *fdw_private,
                   int subplan_index,
                   int eflags);
```

외부 테이블 수정 작업의 실행을 시작합니다. 이 루틴은 실행기 시작 중에 호출됩니다. 실제 테이블 수정에 앞서 필요한 초기화를 수행해야 합니다. 이후 삽입, 갱신, 삭제할 튜플에 대해 `ExecForeignInsert/ExecForeignBatchInsert`, `ExecForeignUpdate`, `ExecForeignDelete`가 호출됩니다.

`mtstate`는 실행 중인 `ModifyTable` 계획 노드의 전체 상태입니다. 계획과 실행 상태에 대한 전역 데이터를 이 구조체를 통해 사용할 수 있습니다. `rinfo`는 대상 외부 테이블을 설명하는 `ResultRelInfo` 구조체입니다. (FDW는 이 작업에 필요한 전용 상태를 `ResultRelInfo`의 `ri_FdwState` 필드에 저장할 수 있습니다.) `fdw_private`에는 `PlanForeignModify`가 생성한 전용 데이터가 있으면 그것이 들어 있습니다. `subplan_index`는 이것이 `ModifyTable` 계획 노드의 어느 대상인지 식별합니다. `eflags`에는 이 계획 노드에 대한 실행기의 동작 모드를 설명하는 플래그 비트가 들어 있습니다.

`(eflags & EXEC_FLAG_EXPLAIN_ONLY)`가 참이면 이 함수는 외부에서 볼 수 있는 어떤 동작도 수행해서는 안 됩니다. `ExplainForeignModify`와 `EndForeignModify`에 대해 노드 상태를 유효하게 만드는 데 필요한 최소한의 작업만 해야 합니다.

`BeginForeignModify` 포인터가 `NULL`로 설정되어 있으면 실행기 시작 중에 아무 동작도 하지 않습니다.

```text
TupleTableSlot *
ExecForeignInsert(EState *estate,
                  ResultRelInfo *rinfo,
                  TupleTableSlot *slot,
                  TupleTableSlot *planSlot);
```

외부 테이블에 튜플 하나를 삽입합니다. `estate`는 쿼리의 전역 실행 상태입니다. `rinfo`는 대상 외부 테이블을 설명하는 `ResultRelInfo` 구조체입니다. `slot`에는 삽입할 튜플이 들어 있으며, 외부 테이블의 행 타입 정의와 일치합니다. `planSlot`에는 `ModifyTable` 계획 노드의 하위 계획이 생성한 튜플이 들어 있습니다. 추가 "정크" 열이 들어 있을 수 있다는 점에서 `slot`과 다릅니다. (`planSlot`은 `INSERT`의 경우에는 보통 관심 대상이 아니지만, 완전성을 위해 제공됩니다.)

반환 값은 실제로 삽입된 데이터를 담은 슬롯(예를 들어 트리거 동작의 결과로 제공된 데이터와 다를 수 있음)이거나, 실제로 삽입된 행이 없으면(역시 보통 트리거의 결과로) NULL입니다. 전달된 `slot`을 이 용도로 재사용할 수 있습니다.

반환된 슬롯의 데이터는 `INSERT` 문에 `RETURNING` 절이 있거나 뷰의 `WITH CHECK OPTION`이 관련된 경우, 또는 외부 테이블에 `AFTER ROW` 트리거가 있는 경우에만 사용됩니다. 트리거에는 모든 열이 필요하지만, FDW는 `RETURNING` 절이나 `WITH CHECK OPTION` 제약 조건의 내용에 따라 일부 또는 모든 열을 반환하지 않도록 최적화할 수 있습니다. 어느 경우든 성공을 나타내려면 어떤 슬롯이라도 반환해야 하며, 그렇지 않으면 쿼리가 보고하는 행 수가 잘못됩니다.

`ExecForeignInsert` 포인터가 `NULL`로 설정되어 있으면 외부 테이블에 삽입하려는 시도는 오류 메시지와 함께 실패합니다.

이 함수는 라우팅된 튜플을 외부 테이블 파티션에 삽입할 때나 외부 테이블에 `COPY FROM`을 실행할 때도 호출되며, 이 경우 `INSERT`의 경우와 다른 방식으로 호출된다는 점에 유의하세요. FDW가 이를 지원할 수 있게 해 주는 아래의 콜백 함수 설명을 참고하세요.

```text
TupleTableSlot **
ExecForeignBatchInsert(EState *estate,
                       ResultRelInfo *rinfo,
                       TupleTableSlot **slots,
                       TupleTableSlot **planSlots,
                       int *numSlots);
```

외부 테이블에 여러 튜플을 대량으로 삽입합니다. 매개변수는 `slots`와 `planSlots`에 여러 튜플이 들어 있고 `*numSlots`가 그 배열에 있는 튜플의 수를 지정한다는 점을 제외하면 `ExecForeignInsert`와 같습니다.

반환 값은 실제로 삽입된 데이터를 담은 슬롯의 배열입니다(예를 들어 트리거 동작의 결과로 제공된 데이터와 다를 수 있습니다). 전달된 `slots`를 이 용도로 재사용할 수 있습니다. 성공적으로 삽입된 튜플의 수는 `*numSlots`에 반환됩니다.

반환된 슬롯의 데이터는 `INSERT` 문에 뷰의 `WITH CHECK OPTION`이 관련된 경우, 또는 외부 테이블에 `AFTER ROW` 트리거가 있는 경우에만 사용됩니다. 트리거에는 모든 열이 필요하지만, FDW는 `WITH CHECK OPTION` 제약 조건의 내용에 따라 일부 또는 모든 열을 반환하지 않도록 최적화할 수 있습니다.

`ExecForeignBatchInsert`나 `GetForeignModifyBatchSize` 포인터가 `NULL`로 설정되어 있으면 외부 테이블에 삽입하려는 시도는 `ExecForeignInsert`를 사용합니다. `INSERT`에 `RETURNING` 절이 있으면 이 함수는 사용되지 않습니다.

이 함수는 라우팅된 튜플을 외부 테이블 파티션에 삽입할 때나 외부 테이블에 `COPY FROM`을 실행할 때도 호출되며, 이 경우 `INSERT`의 경우와 다른 방식으로 호출된다는 점에 유의하세요. FDW가 이를 지원할 수 있게 해 주는 아래의 콜백 함수 설명을 참고하세요.

```text
int
GetForeignModifyBatchSize(ResultRelInfo *rinfo);
```

지정된 외부 테이블에 대해 한 번의 `ExecForeignBatchInsert` 호출이 처리할 수 있는 최대 튜플 수를 보고합니다. 실행기는 `ExecForeignBatchInsert`에 최대 이 수만큼의 튜플을 전달합니다. `rinfo`는 대상 외부 테이블을 설명하는 `ResultRelInfo` 구조체입니다. FDW는 사용자가 이 값을 설정할 수 있는 외부 서버 옵션이나 외부 테이블 옵션을 제공하거나, 고정된 값을 제공해야 합니다.

`ExecForeignBatchInsert`나 `GetForeignModifyBatchSize` 포인터가 `NULL`로 설정되어 있으면 외부 테이블에 삽입하려는 시도는 `ExecForeignInsert`를 사용합니다.

```text
TupleTableSlot *
ExecForeignUpdate(EState *estate,
                  ResultRelInfo *rinfo,
                  TupleTableSlot *slot,
                  TupleTableSlot *planSlot);
```

외부 테이블의 튜플 하나를 갱신합니다. `estate`는 쿼리의 전역 실행 상태입니다. `rinfo`는 대상 외부 테이블을 설명하는 `ResultRelInfo` 구조체입니다. `slot`에는 튜플의 새 데이터가 들어 있으며, 외부 테이블의 행 타입 정의와 일치합니다. `planSlot`에는 `ModifyTable` 계획 노드의 하위 계획이 생성한 튜플이 들어 있습니다. `slot`과 달리 이 튜플에는 쿼리가 변경한 열의 새 값만 들어 있으므로, 외부 테이블의 어트리뷰트 번호로 `planSlot`을 인덱싱하지 마세요. 또한 `planSlot`에는 보통 추가 "정크" 열이 들어 있습니다. 특히 `AddForeignUpdateTargets`가 요청한 정크 열을 이 슬롯에서 사용할 수 있습니다.

반환 값은 실제로 갱신된 행을 담은 슬롯(예를 들어 트리거 동작의 결과로 제공된 데이터와 다를 수 있음)이거나, 실제로 갱신된 행이 없으면(역시 보통 트리거의 결과로) NULL입니다. 전달된 `slot`을 이 용도로 재사용할 수 있습니다.

반환된 슬롯의 데이터는 `UPDATE` 문에 `RETURNING` 절이 있거나 뷰의 `WITH CHECK OPTION`이 관련된 경우, 또는 외부 테이블에 `AFTER ROW` 트리거가 있는 경우에만 사용됩니다. 트리거에는 모든 열이 필요하지만, FDW는 `RETURNING` 절이나 `WITH CHECK OPTION` 제약 조건의 내용에 따라 일부 또는 모든 열을 반환하지 않도록 최적화할 수 있습니다. 어느 경우든 성공을 나타내려면 어떤 슬롯이라도 반환해야 하며, 그렇지 않으면 쿼리가 보고하는 행 수가 잘못됩니다.

`ExecForeignUpdate` 포인터가 `NULL`로 설정되어 있으면 외부 테이블을 갱신하려는 시도는 오류 메시지와 함께 실패합니다.

```text
TupleTableSlot *
ExecForeignDelete(EState *estate,
                  ResultRelInfo *rinfo,
                  TupleTableSlot *slot,
                  TupleTableSlot *planSlot);
```

외부 테이블에서 튜플 하나를 삭제합니다. `estate`는 쿼리의 전역 실행 상태입니다. `rinfo`는 대상 외부 테이블을 설명하는 `ResultRelInfo` 구조체입니다. `slot`에는 호출 시 유용한 내용이 없지만, 반환할 튜플을 담는 데 사용할 수 있습니다. `planSlot`에는 `ModifyTable` 계획 노드의 하위 계획이 생성한 튜플이 들어 있습니다. 특히 `AddForeignUpdateTargets`가 요청한 정크 열이 들어 있습니다. 삭제할 튜플을 식별하려면 정크 열을 사용해야 합니다.

반환 값은 삭제된 행을 담은 슬롯이거나, 삭제된 행이 없으면(보통 트리거의 결과로) NULL입니다. 전달된 `slot`을 반환할 튜플을 담는 데 사용할 수 있습니다.

반환된 슬롯의 데이터는 `DELETE` 쿼리에 `RETURNING` 절이 있거나 외부 테이블에 `AFTER ROW` 트리거가 있는 경우에만 사용됩니다. 트리거에는 모든 열이 필요하지만, FDW는 `RETURNING` 절의 내용에 따라 일부 또는 모든 열을 반환하지 않도록 최적화할 수 있습니다. 어느 경우든 성공을 나타내려면 어떤 슬롯이라도 반환해야 하며, 그렇지 않으면 쿼리가 보고하는 행 수가 잘못됩니다.

`ExecForeignDelete` 포인터가 `NULL`로 설정되어 있으면 외부 테이블에서 삭제하려는 시도는 오류 메시지와 함께 실패합니다.

```text
void
EndForeignModify(EState *estate,
                 ResultRelInfo *rinfo);
```

테이블 갱신을 끝내고 리소스를 해제합니다. palloc으로 할당한 메모리를 해제하는 것은 보통 중요하지 않지만, 열린 파일이나 원격 서버에 대한 연결 등은 정리해야 합니다.

`EndForeignModify` 포인터가 `NULL`로 설정되어 있으면 실행기 종료 중에 아무 동작도 하지 않습니다.

`INSERT`나 `COPY FROM`으로 파티션된 테이블에 삽입된 튜플은 파티션으로 라우팅됩니다. FDW가 라우팅 가능한 외부 테이블 파티션을 지원한다면 다음 콜백 함수도 제공해야 합니다. 이 함수들은 외부 테이블에 `COPY FROM`을 실행할 때도 호출됩니다.

```text
void
BeginForeignInsert(ModifyTableState *mtstate,
                   ResultRelInfo *rinfo);
```

외부 테이블에 대한 삽입 작업의 실행을 시작합니다. 이 루틴은 외부 테이블이 튜플 라우팅에서 선택된 파티션인 경우와 `COPY FROM` 명령에 지정된 대상인 경우 모두, 외부 테이블에 첫 번째 튜플이 삽입되기 직전에 호출됩니다. 실제 삽입에 앞서 필요한 초기화를 수행해야 합니다. 이후 외부 테이블에 삽입할 튜플에 대해 `ExecForeignInsert`나 `ExecForeignBatchInsert`가 호출됩니다.

`mtstate`는 실행 중인 `ModifyTable` 계획 노드의 전체 상태입니다. 계획과 실행 상태에 대한 전역 데이터를 이 구조체를 통해 사용할 수 있습니다. `rinfo`는 대상 외부 테이블을 설명하는 `ResultRelInfo` 구조체입니다. (FDW는 이 작업에 필요한 전용 상태를 `ResultRelInfo`의 `ri_FdwState` 필드에 저장할 수 있습니다.)

`COPY FROM` 명령이 이 함수를 호출하는 경우, 외부 테이블이 튜플 라우팅에서 선택된 파티션이든 명령에 지정된 대상이든 관계없이 `mtstate`의 계획 관련 전역 데이터는 제공되지 않으며, 이후 삽입되는 튜플마다 호출되는 `ExecForeignInsert`의 `planSlot` 매개변수는 `NULL`입니다.

`BeginForeignInsert` 포인터가 `NULL`로 설정되어 있으면 초기화를 위해 아무 동작도 하지 않습니다.

FDW가 라우팅 가능한 외부 테이블 파티션이나 외부 테이블에 대한 `COPY FROM` 실행을 지원하지 않는다면, 이 함수 또는 이후 호출되는 `ExecForeignInsert/ExecForeignBatchInsert`가 필요에 따라 오류를 발생시켜야 한다는 점에 유의하세요.

```text
void
EndForeignInsert(EState *estate,
                 ResultRelInfo *rinfo);
```

삽입 작업을 끝내고 리소스를 해제합니다. palloc으로 할당한 메모리를 해제하는 것은 보통 중요하지 않지만, 열린 파일이나 원격 서버에 대한 연결 등은 정리해야 합니다.

`EndForeignInsert` 포인터가 `NULL`로 설정되어 있으면 종료를 위해 아무 동작도 하지 않습니다.

```text
int
IsForeignRelUpdatable(Relation rel);
```

지정된 외부 테이블이 어떤 갱신 작업을 지원하는지 보고합니다. 반환 값은 외부 테이블이 지원하는 작업을 나타내는 규칙 이벤트 번호의 비트 마스크여야 하며, `CmdType` 열거형을 사용합니다. 즉 `UPDATE`는 `(1 << CMD_UPDATE) = 4`, `INSERT`는 `(1 << CMD_INSERT) = 8`, `DELETE`는 `(1 << CMD_DELETE) = 16`입니다.

`IsForeignRelUpdatable` 포인터가 `NULL`로 설정되어 있으면, FDW가 `ExecForeignInsert`, `ExecForeignUpdate`, `ExecForeignDelete`를 제공하는 경우 외부 테이블을 각각 삽입, 갱신, 삭제할 수 있는 것으로 간주합니다. 이 함수는 FDW가 갱신할 수 있는 테이블과 그렇지 않은 테이블을 함께 지원하는 경우에만 필요합니다. (그런 경우에도 이 함수에서 검사하는 대신 실행 루틴에서 오류를 발생시켜도 됩니다. 하지만 이 함수는 `information_schema` 뷰에 표시할 갱신 가능 여부를 판단하는 데 사용됩니다.)

외부 테이블에 대한 일부 삽입, 갱신, 삭제는 대체 인터페이스 집합을 구현하여 최적화할 수 있습니다. 삽입, 갱신, 삭제를 위한 일반적인 인터페이스는 원격 서버에서 행을 가져온 다음 그 행을 한 번에 하나씩 수정합니다. 어떤 경우에는 이러한 행 단위 접근 방식이 필요하지만 비효율적일 수 있습니다. 외부 서버가 행을 실제로 가져오지 않고도 어떤 행을 수정해야 하는지 판단할 수 있고, 작업에 영향을 주는 로컬 구조(행 수준 로컬 트리거, 저장된 생성 열, 부모 뷰의 `WITH CHECK OPTION` 제약 조건)가 없다면, 전체 작업이 원격 서버에서 수행되도록 구성할 수 있습니다. 아래에 설명하는 인터페이스가 이를 가능하게 합니다.

```text
bool
PlanDirectModify(PlannerInfo *root,
                 ModifyTable *plan,
                 Index resultRelation,
                 int subplan_index);
```

원격 서버에서 직접 수정을 실행하는 것이 안전한지 결정합니다. 안전하다면 이를 위해 필요한 계획 동작을 수행한 뒤 `true`를 반환합니다. 그렇지 않으면 `false`를 반환합니다. 이 선택적 함수는 쿼리 계획 중에 호출됩니다. 이 함수가 성공하면 실행 단계에서 대신 `BeginDirectModify`, `IterateDirectModify`, `EndDirectModify`가 호출됩니다. 그렇지 않으면 앞에서 설명한 테이블 갱신 함수를 사용하여 테이블 수정을 실행합니다. 매개변수는 `PlanForeignModify`와 같습니다.

원격 서버에서 직접 수정을 실행하려면, 이 함수는 원격 서버에서 직접 수정을 실행하는 `ForeignScan` 계획 노드로 대상 하위 계획을 다시 작성해야 합니다. `ForeignScan`의 `operation`과 `resultRelation` 필드를 적절히 설정해야 합니다. `operation`은 문의 종류에 해당하는 `CmdType` 열거형 값으로 설정해야 하며(즉 `UPDATE`는 `CMD_UPDATE`, `INSERT`는 `CMD_INSERT`, `DELETE`는 `CMD_DELETE`), `resultRelation` 인수는 `resultRelation` 필드에 복사해야 합니다.

추가 정보는 [58.4절](fdw-planning.md)을 참고하세요.

`PlanDirectModify` 포인터가 `NULL`로 설정되어 있으면 원격 서버에서 직접 수정을 실행하려고 시도하지 않습니다.

```text
void
BeginDirectModify(ForeignScanState *node,
                  int eflags);
```

원격 서버에서 직접 수정을 실행할 준비를 합니다. 이 함수는 실행기 시작 중에 호출됩니다. 직접 수정에 앞서 필요한 초기화를 수행해야 합니다(직접 수정은 `IterateDirectModify`를 처음 호출할 때 수행해야 합니다). `ForeignScanState` 노드는 이미 생성되어 있지만 그 `fdw_state` 필드는 아직 NULL입니다. 수정할 테이블에 대한 정보는 `ForeignScanState` 노드를 통해(특히 `PlanDirectModify`가 제공한 FDW 전용 정보가 들어 있는 기반 `ForeignScan` 계획 노드에서) 접근할 수 있습니다. `eflags`에는 이 계획 노드에 대한 실행기의 동작 모드를 설명하는 플래그 비트가 들어 있습니다.

`(eflags & EXEC_FLAG_EXPLAIN_ONLY)`가 참이면 이 함수는 외부에서 볼 수 있는 어떤 동작도 수행해서는 안 됩니다. `ExplainDirectModify`와 `EndDirectModify`에 대해 노드 상태를 유효하게 만드는 데 필요한 최소한의 작업만 해야 합니다.

`BeginDirectModify` 포인터가 `NULL`로 설정되어 있으면 원격 서버에서 직접 수정을 실행하려고 시도하지 않습니다.

```text
TupleTableSlot *
IterateDirectModify(ForeignScanState *node);
```

`INSERT`, `UPDATE`, `DELETE` 쿼리에 `RETURNING` 절이 없으면 원격 서버에서 직접 수정한 뒤 NULL을 반환하기만 합니다. 쿼리에 그 절이 있으면 `RETURNING` 계산에 필요한 데이터를 담은 결과 하나를 가져와 튜플 테이블 슬롯에 담아 반환합니다(이 용도로는 노드의 `ScanTupleSlot`을 사용해야 합니다). 실제로 삽입, 갱신, 삭제된 데이터는 `node->resultRelInfo->ri_projectReturning->pi_exprContext->ecxt_scantuple`에 저장해야 합니다. 더 이상 행이 없으면 NULL을 반환합니다. 이 함수는 호출 사이마다 재설정되는 수명이 짧은 메모리 컨텍스트에서 호출된다는 점에 유의하세요. 수명이 더 긴 저장 공간이 필요하면 `BeginDirectModify`에서 메모리 컨텍스트를 생성하거나, 노드의 `EState`에 있는 `es_query_cxt`를 사용하세요.

반환되는 행은 `fdw_scan_tlist` 대상 목록이 제공되었으면 그 목록과 일치해야 하고, 그렇지 않으면 갱신하는 외부 테이블의 행 타입과 일치해야 합니다. `RETURNING` 계산에 필요하지 않은 열을 가져오지 않도록 최적화하기로 했다면, 해당 열 위치에 null을 넣거나 그 열들을 뺀 `fdw_scan_tlist` 목록을 생성해야 합니다.

쿼리에 그 절이 있든 없든, 쿼리가 보고하는 행 수는 FDW가 직접 증가시켜야 합니다. 쿼리에 그 절이 없으면, `EXPLAIN ANALYZE`의 경우 FDW는 `ForeignScanState` 노드의 행 수도 증가시켜야 합니다.

`IterateDirectModify` 포인터가 `NULL`로 설정되어 있으면 원격 서버에서 직접 수정을 실행하려고 시도하지 않습니다.

```text
void
EndDirectModify(ForeignScanState *node);
```

원격 서버에서 직접 수정한 뒤 정리합니다. palloc으로 할당한 메모리를 해제하는 것은 보통 중요하지 않지만, 열린 파일이나 원격 서버에 대한 연결 등은 정리해야 합니다.

`EndDirectModify` 포인터가 `NULL`로 설정되어 있으면 원격 서버에서 직접 수정을 실행하려고 시도하지 않습니다.

## 58.2.5. `TRUNCATE`를 위한 FDW 루틴 {#FDW-CALLBACKS-TRUNCATE}

```text
void
ExecForeignTruncate(List *rels,
                    DropBehavior behavior,
                    bool restart_seqs);
```

외부 테이블을 비웁니다. 이 함수는 외부 테이블에 [TRUNCATE](sql-truncate.md)을 실행할 때 호출됩니다. `rels`는 비울 외부 테이블의 `Relation` 자료 구조 목록입니다.

`behavior`는 `DROP_RESTRICT` 또는 `DROP_CASCADE`이며, 각각 원래 `TRUNCATE` 명령에서 `RESTRICT` 또는 `CASCADE` 옵션을 요청했음을 나타냅니다.

`restart_seqs`가 `true`이면 원래 `TRUNCATE` 명령이 `RESTART IDENTITY` 동작을 요청한 것이고, 그렇지 않으면 `CONTINUE IDENTITY` 동작을 요청한 것입니다.

원래 `TRUNCATE` 명령에 지정된 `ONLY` 옵션은 `ExecForeignTruncate`에 전달되지 않는다는 점에 유의하세요. 이 동작은 외부 테이블에 대한 `SELECT`, `UPDATE`, `DELETE`의 콜백 함수와 비슷합니다.

`ExecForeignTruncate`는 비울 외부 테이블이 있는 외부 서버마다 한 번씩 호출됩니다. 이는 `rels`에 포함된 모든 외부 테이블이 같은 서버에 속해야 한다는 뜻입니다.

`ExecForeignTruncate` 포인터가 `NULL`로 설정되어 있으면 외부 테이블을 비우려는 시도는 오류 메시지와 함께 실패합니다.

## 58.2.6. 행 잠금을 위한 FDW 루틴 {#FDW-CALLBACKS-ROW-LOCKING}

FDW가 ([58.5절](fdw-row-locking.md)에서 설명하는) *늦은 행 잠금*(late row locking)을 지원하려면 다음 콜백 함수를 제공해야 합니다.

```text
RowMarkType
GetForeignRowMarkType(RangeTblEntry *rte,
                      LockClauseStrength strength);
```

외부 테이블에 사용할 행 표시(row-marking) 옵션을 보고합니다. `rte`는 테이블의 `RangeTblEntry` 노드이고, `strength`는 관련 `FOR UPDATE/SHARE` 절이 있으면 그 절이 요청한 잠금 강도를 나타냅니다. 결과는 `RowMarkType` 열거형 타입의 멤버여야 합니다.

이 함수는 `UPDATE`, `DELETE`, `SELECT FOR UPDATE/SHARE` 쿼리에 나타나면서 `UPDATE`나 `DELETE`의 대상이 아닌 각 외부 테이블에 대해 쿼리 계획 중에 호출됩니다.

`GetForeignRowMarkType` 포인터가 `NULL`로 설정되어 있으면 항상 `ROW_MARK_COPY` 옵션을 사용합니다. (이는 `RefetchForeignRow`가 결코 호출되지 않음을 의미하므로 그 함수도 제공할 필요가 없습니다.)

자세한 내용은 [58.5절](fdw-row-locking.md)을 참고하세요.

```text
void
RefetchForeignRow(EState *estate,
                  ExecRowMark *erm,
                  Datum rowid,
                  TupleTableSlot *slot,
                  bool *updated);
```

필요하면 잠근 뒤, 외부 테이블에서 튜플 슬롯 하나를 다시 가져옵니다. `estate`는 쿼리의 전역 실행 상태입니다. `erm`은 대상 외부 테이블과 획득할 행 잠금 유형(있는 경우)을 설명하는 `ExecRowMark` 구조체입니다. `rowid`는 가져올 튜플을 식별합니다. `slot`에는 호출 시 유용한 내용이 없지만, 반환할 튜플을 담는 데 사용할 수 있습니다. `updated`는 출력 매개변수입니다.

이 함수는 제공된 슬롯에 튜플을 저장하거나, 행 잠금을 얻지 못했으면 슬롯을 비워야 합니다. 획득할 행 잠금 유형은 `erm->markType`에 정의되어 있으며, 이는 앞서 `GetForeignRowMarkType`이 반환한 값입니다. (`ROW_MARK_REFERENCE`는 잠금을 획득하지 않고 튜플을 다시 가져오기만 한다는 뜻이며, `ROW_MARK_COPY`는 이 루틴에 결코 나타나지 않습니다.)

또한 가져온 것이 앞서 얻은 것과 같은 버전이 아니라 튜플의 갱신된 버전이면 `*updated`를 `true`로 설정해야 합니다. (FDW가 이를 확신할 수 없으면 항상 `true`를 반환하는 것이 좋습니다.)

기본적으로 행 잠금을 획득하지 못하면 오류를 발생시켜야 한다는 점에 유의하세요. 빈 슬롯을 반환하는 것은 `erm->waitPolicy`에 `SKIP LOCKED` 옵션이 지정된 경우에만 적절합니다.

`rowid`는 다시 가져올 행에 대해 앞서 읽은 `ctid` 값입니다. `rowid` 값은 `Datum`으로 전달되지만 현재는 `tid`만 될 수 있습니다. 이 함수 API는 앞으로 행 ID에 다른 데이터 타입도 허용할 수 있기를 바라며 선택한 것입니다.

`RefetchForeignRow` 포인터가 `NULL`로 설정되어 있으면 행을 다시 가져오려는 시도는 오류 메시지와 함께 실패합니다.

자세한 내용은 [58.5절](fdw-row-locking.md)을 참고하세요.

```text
bool
RecheckForeignScan(ForeignScanState *node,
                   TupleTableSlot *slot);
```

앞서 반환한 튜플이 관련 스캔 및 조인 조건과 여전히 일치하는지 재검사하고, 경우에 따라 튜플의 수정된 버전을 제공합니다. 조인 푸시다운을 수행하지 않는 외부 데이터 래퍼에서는 보통 이를 `NULL`로 설정하고 대신 `fdw_recheck_quals`를 적절히 설정하는 것이 더 편리합니다. 하지만 외부 조인(outer join)을 푸시다운하는 경우에는, 필요한 어트리뷰트가 모두 있더라도 모든 기본 테이블과 관련된 검사를 결과 튜플에 다시 적용하는 것만으로는 충분하지 않습니다. 어떤 조건과 일치하지 않을 때 튜플이 반환되지 않는 대신 일부 어트리뷰트가 NULL이 될 수 있기 때문입니다. `RecheckForeignScan`은 조건을 재검사하여 여전히 충족되면 true를, 그렇지 않으면 false를 반환할 수 있으며, 제공된 슬롯에 대체 튜플을 저장할 수도 있습니다.

조인 푸시다운을 구현하기 위해 외부 데이터 래퍼는 보통 재검사에만 사용되는 대체 로컬 조인 계획을 구성합니다. 이 계획은 `ForeignScan`의 외부(outer) 하위 계획이 됩니다. 재검사가 필요할 때 이 하위 계획을 실행하고 그 결과 튜플을 슬롯에 저장할 수 있습니다. 어떤 기본 테이블도 행을 둘 이상 반환하지 않으므로 이 계획은 효율적일 필요가 없습니다. 예를 들어 모든 조인을 중첩 루프로 구현할 수 있습니다. 대체 로컬 조인 계획으로 사용할 수 있는 적절한 로컬 조인 경로를 기존 경로에서 찾으려면 `GetExistingLocalJoinPath` 함수를 사용할 수 있습니다. `GetExistingLocalJoinPath`는 지정된 조인 릴레이션의 경로 목록에서 매개변수화되지 않은 경로를 찾습니다. (그러한 경로를 찾지 못하면 NULL을 반환하며, 이 경우 외부 데이터 래퍼는 로컬 경로를 직접 만들거나 그 조인에 대한 접근 경로를 생성하지 않기로 할 수 있습니다.)

## 58.2.7. `EXPLAIN`을 위한 FDW 루틴 {#FDW-CALLBACKS-EXPLAIN}

```text
void
ExplainForeignScan(ForeignScanState *node,
                   ExplainState *es);
```

외부 테이블 스캔에 대한 추가 `EXPLAIN` 출력을 인쇄합니다. 이 함수는 `ExplainPropertyText`와 관련 함수를 호출하여 `EXPLAIN` 출력에 필드를 추가할 수 있습니다. `es`의 플래그 필드를 사용하여 무엇을 인쇄할지 결정할 수 있으며, `EXPLAIN ANALYZE`의 경우 `ForeignScanState` 노드의 상태를 살펴 실행 시 통계를 제공할 수 있습니다.

`ExplainForeignScan` 포인터가 `NULL`로 설정되어 있으면 `EXPLAIN` 중에 추가 정보를 인쇄하지 않습니다.

```text
void
ExplainForeignModify(ModifyTableState *mtstate,
                     ResultRelInfo *rinfo,
                     List *fdw_private,
                     int subplan_index,
                     ExplainState *es);
```

외부 테이블 갱신에 대한 추가 `EXPLAIN` 출력을 인쇄합니다. 이 함수는 `ExplainPropertyText`와 관련 함수를 호출하여 `EXPLAIN` 출력에 필드를 추가할 수 있습니다. `es`의 플래그 필드를 사용하여 무엇을 인쇄할지 결정할 수 있으며, `EXPLAIN ANALYZE`의 경우 `ModifyTableState` 노드의 상태를 살펴 실행 시 통계를 제공할 수 있습니다. 처음 네 개의 인수는 `BeginForeignModify`와 같습니다.

`ExplainForeignModify` 포인터가 `NULL`로 설정되어 있으면 `EXPLAIN` 중에 추가 정보를 인쇄하지 않습니다.

```text
void
ExplainDirectModify(ForeignScanState *node,
                    ExplainState *es);
```

원격 서버에서의 직접 수정에 대한 추가 `EXPLAIN` 출력을 인쇄합니다. 이 함수는 `ExplainPropertyText`와 관련 함수를 호출하여 `EXPLAIN` 출력에 필드를 추가할 수 있습니다. `es`의 플래그 필드를 사용하여 무엇을 인쇄할지 결정할 수 있으며, `EXPLAIN ANALYZE`의 경우 `ForeignScanState` 노드의 상태를 살펴 실행 시 통계를 제공할 수 있습니다.

`ExplainDirectModify` 포인터가 `NULL`로 설정되어 있으면 `EXPLAIN` 중에 추가 정보를 인쇄하지 않습니다.

## 58.2.8. `ANALYZE`를 위한 FDW 루틴 {#FDW-CALLBACKS-ANALYZE}

```text
bool
AnalyzeForeignTable(Relation relation,
                    AcquireSampleRowsFunc *func,
                    BlockNumber *totalpages);
```

이 함수는 외부 테이블에 [ANALYZE](sql-analyze.md)를 실행할 때 호출됩니다. FDW가 이 외부 테이블의 통계를 수집할 수 있으면 `true`를 반환하고, 테이블에서 표본 행을 수집할 함수에 대한 포인터를 `func`에, 페이지 단위로 추정한 테이블 크기를 `totalpages`에 제공해야 합니다. 그렇지 않으면 `false`를 반환합니다.

FDW가 어떤 테이블에 대해서도 통계 수집을 지원하지 않으면 `AnalyzeForeignTable` 포인터를 `NULL`로 설정할 수 있습니다.

표본 수집 함수를 제공하는 경우 그 시그니처는 다음과 같아야 합니다.

```text
int
AcquireSampleRowsFunc(Relation relation,
                      int elevel,
                      HeapTuple *rows,
                      int targrows,
                      double *totalrows,
                      double *totaldeadrows);
```

테이블에서 최대 `targrows`개 행의 무작위 표본을 수집하여 호출자가 제공한 `rows` 배열에 저장해야 합니다. 실제로 수집한 행 수를 반환해야 합니다. 또한 테이블에 있는 살아 있는 행과 죽은 행의 전체 수에 대한 추정치를 출력 매개변수 `totalrows`와 `totaldeadrows`에 저장합니다. (FDW에 죽은 행이라는 개념이 없으면 `totaldeadrows`를 0으로 설정하세요.)

```text
bool
ImportForeignStatistics(Relation relation,
                        List *va_cols,
                        int elevel);
```

이 함수는 외부 테이블에 [ANALYZE](sql-analyze.md)를 실행할 때 `AnalyzeForeignTable` 콜백 함수보다 먼저 호출되며, 외부 테이블에 대해 원격에서 계산된 통계(테이블 수준과 열 수준 모두)를 로컬 서버로 직접 가져오는 데 사용됩니다. `relation`은 대상 외부 테이블을 설명하는 `Relation` 구조체입니다. `va_cols`가 NIL이 아니면 `ANALYZE` 명령에 지정된 열이 들어 있습니다. `elevel`에는 사용할 로깅 수준을 나타내는 플래그가 들어 있습니다. 함수가 통계를 성공적으로 가져오면 `true`를 반환해야 합니다. 그렇지 않으면 `false`를 반환하며, 이 경우 지원된다면 외부 테이블에 대해 `AnalyzeForeignTable` 콜백 함수를 호출하여 로컬에서 통계를 생성합니다.

참고로 PostgreSQL에서 통계를 계산하는 로직은 `src/backend/command/analyze.c`에 있습니다. 외부 테이블의 테이블 수준 및 열 수준 통계를 가져올 때는 `import_relation_statistics`, `import_attribute_statistics`, `delete_attribute_statistics`를 사용하는 것이 좋습니다.

FDW가 어떤 테이블에 대해서도 원격에서 계산된 통계를 가져오는 것을 지원하지 않으면 `ImportForeignStatistics` 포인터를 `NULL`로 설정할 수 있습니다.

## 58.2.9. `IMPORT FOREIGN SCHEMA`를 위한 FDW 루틴 {#FDW-CALLBACKS-IMPORT}

```text
List *
ImportForeignSchema(ImportForeignSchemaStmt *stmt, Oid serverOid);
```

외부 테이블 생성 명령의 목록을 구합니다. 이 함수는 [IMPORT FOREIGN SCHEMA](sql-importforeignschema.md)를 실행할 때 호출되며, 그 문의 구문 분석 트리와 사용할 외부 서버의 OID를 전달받습니다. C 문자열의 목록을 반환해야 하며, 각 문자열에는 [CREATE FOREIGN TABLE](sql-createforeigntable.md) 명령이 들어 있어야 합니다. 코어 서버가 이 문자열을 구문 분석하고 실행합니다.

`ImportForeignSchemaStmt` 구조체에서 `remote_schema`는 테이블을 가져올 원격 스키마의 이름입니다. `list_type`은 테이블 이름을 필터링하는 방법을 식별합니다. `FDW_IMPORT_SCHEMA_ALL`은 원격 스키마의 모든 테이블을 가져와야 함을 의미하고(이 경우 `table_list`는 비어 있습니다), `FDW_IMPORT_SCHEMA_LIMIT_TO`는 `table_list`에 나열된 테이블만 포함함을 의미하며, `FDW_IMPORT_SCHEMA_EXCEPT`는 `table_list`에 나열된 테이블을 제외함을 의미합니다. `options`는 가져오기 과정에 사용되는 옵션의 목록입니다. 옵션의 의미는 FDW에 달려 있습니다. 예를 들어 FDW는 열의 `NOT NULL` 어트리뷰트를 가져올지를 정의하는 옵션을 사용할 수 있습니다. 이 옵션들은 FDW가 데이터베이스 객체 옵션으로 지원하는 것과 아무 관련이 없어도 됩니다.

FDW는 `ImportForeignSchemaStmt`의 `local_schema` 필드를 무시해도 됩니다. 코어 서버가 구문 분석한 `CREATE FOREIGN TABLE` 명령에 그 이름을 자동으로 삽입하기 때문입니다.

FDW는 `list_type`과 `table_list`가 지정하는 필터링을 구현하는 데에도 신경 쓸 필요가 없습니다. 그 옵션에 따라 제외되는 테이블에 대한 명령이 반환되면 코어 서버가 자동으로 건너뛰기 때문입니다. 하지만 애초에 제외될 테이블에 대한 명령을 생성하는 작업을 피하는 것이 유용한 경우가 많습니다. 주어진 외부 테이블 이름이 필터를 통과하는지 테스트하는 데 `IsImportableForeignTable()` 함수가 유용할 수 있습니다.

FDW가 테이블 정의 가져오기를 지원하지 않으면 `ImportForeignSchema` 포인터를 `NULL`로 설정할 수 있습니다.

## 58.2.10. 병렬 실행을 위한 FDW 루틴 {#FDW-CALLBACKS-PARALLEL}

`ForeignScan` 노드는 선택적으로 병렬 실행을 지원할 수 있습니다. 병렬 `ForeignScan`은 여러 프로세스에서 실행되며, 협력하는 모든 프로세스를 통틀어 각 행을 정확히 한 번씩 반환해야 합니다. 이를 위해 프로세스들은 고정 크기의 동적 공유 메모리 청크를 통해 조율할 수 있습니다. 이 공유 메모리는 모든 프로세스에서 같은 주소에 매핑된다고 보장되지 않으므로 포인터를 담아서는 안 됩니다. 다음 함수들은 모두 선택 사항이지만, 병렬 실행을 지원하려면 대부분이 필요합니다.

```text
bool
IsForeignScanParallelSafe(PlannerInfo *root, RelOptInfo *rel,
                          RangeTblEntry *rte);
```

병렬 워커 안에서 스캔을 수행할 수 있는지 테스트합니다. 이 함수는 플래너가 병렬 계획이 가능할 수 있다고 판단할 때만 호출되며, 그 스캔을 병렬 워커 안에서 실행해도 안전하면 true를 반환해야 합니다. 원격 데이터 소스에 트랜잭션 의미론이 있으면, 데이터에 대한 워커의 연결이 어떻게든 리더와 같은 트랜잭션 컨텍스트를 공유하도록 만들 수 있는 경우가 아닌 한 일반적으로 안전하지 않습니다.

이 함수를 정의하지 않으면 스캔이 병렬 리더 안에서 이루어져야 한다고 간주합니다. true를 반환하는 것은 스캔 자체를 병렬로 수행할 수 있다는 뜻이 아니라, 스캔을 병렬 워커 안에서 수행할 수 있다는 뜻일 뿐임에 유의하세요. 따라서 병렬 실행을 지원하지 않는 경우에도 이 메서드를 정의하는 것이 유용할 수 있습니다.

```text
Size
EstimateDSMForeignScan(ForeignScanState *node, ParallelContext *pcxt);
```

병렬 작업에 필요한 동적 공유 메모리의 양을 추정합니다. 실제로 사용될 양보다 클 수는 있지만 작아서는 안 됩니다. 반환 값은 바이트 단위입니다. 이 함수는 선택 사항이며 필요하지 않으면 생략할 수 있습니다. 하지만 이 함수를 생략하면 FDW가 사용할 공유 메모리가 할당되지 않으므로 다음 세 함수도 생략해야 합니다.

```text
void
InitializeDSMForeignScan(ForeignScanState *node, ParallelContext *pcxt,
                         void *coordinate);
```

병렬 작업에 필요한 동적 공유 메모리를 초기화합니다. `coordinate`는 `EstimateDSMForeignScan`의 반환 값과 같은 크기의 공유 메모리 영역을 가리킵니다. 이 함수는 선택 사항이며 필요하지 않으면 생략할 수 있습니다.

```text
void
ReInitializeDSMForeignScan(ForeignScanState *node, ParallelContext *pcxt,
                           void *coordinate);
```

외부 스캔 계획 노드가 다시 스캔되려고 할 때 병렬 작업에 필요한 동적 공유 메모리를 다시 초기화합니다. 이 함수는 선택 사항이며 필요하지 않으면 생략할 수 있습니다. 이 함수는 공유 상태만 재설정하고 `ReScanForeignScan` 함수는 로컬 상태만 재설정하는 것이 권장되는 방식입니다. 현재 이 함수는 `ReScanForeignScan`보다 먼저 호출되지만, 그 순서에 의존하지 않는 것이 가장 좋습니다.

```text
void
InitializeWorkerForeignScan(ForeignScanState *node, shm_toc *toc,
                            void *coordinate);
```

`InitializeDSMForeignScan` 중에 리더가 설정한 공유 상태를 기반으로 병렬 워커의 로컬 상태를 초기화합니다. 이 함수는 선택 사항이며 필요하지 않으면 생략할 수 있습니다.

```text
void
ShutdownForeignScan(ForeignScanState *node);
```

노드가 끝까지 실행되지 않을 것으로 예상될 때 리소스를 해제합니다. 이 함수가 모든 경우에 호출되지는 않습니다. 때로는 이 함수가 먼저 호출되지 않은 채 `EndForeignScan`이 호출될 수 있습니다. 병렬 쿼리가 사용하는 DSM 세그먼트는 이 콜백이 호출된 직후에 파괴되므로, DSM 세그먼트가 사라지기 전에 어떤 동작을 하려는 외부 데이터 래퍼는 이 메서드를 구현해야 합니다.

## 58.2.11. 비동기 실행을 위한 FDW 루틴 {#FDW-CALLBACKS-ASYNC}

`ForeignScan` 노드는 선택적으로 `src/backend/executor/README`에 설명된 비동기 실행을 지원할 수 있습니다. 다음 함수들은 모두 선택 사항이지만, 비동기 실행을 지원하려면 모두 필요합니다.

```text
bool
IsForeignPathAsyncCapable(ForeignPath *path);
```

주어진 `ForeignPath` 경로가 기반 외부 릴레이션을 비동기로 스캔할 수 있는지 테스트합니다. 이 함수는 주어진 경로가 `AppendPath` 경로의 직접적인 자식이고 플래너가 비동기 실행이 성능을 향상시킨다고 판단할 때만 쿼리 계획이 끝날 때 호출되며, 주어진 경로가 외부 릴레이션을 비동기로 스캔할 수 있으면 true를 반환해야 합니다.

이 함수를 정의하지 않으면 주어진 경로가 `IterateForeignScan`을 사용하여 외부 릴레이션을 스캔한다고 간주합니다. (이는 아래에 설명하는 콜백 함수가 결코 호출되지 않음을 의미하므로 그 함수들도 제공할 필요가 없습니다.)

```text
void
ForeignAsyncRequest(AsyncRequest *areq);
```

`ForeignScan` 노드에서 튜플 하나를 비동기로 생성합니다. `areq`는 `ForeignScan` 노드와 그 노드에 튜플을 요청한 부모 `Append` 노드를 설명하는 `AsyncRequest` 구조체입니다. 이 함수는 `areq->result`가 지정하는 슬롯에 튜플을 저장하고 `areq->request_complete`를 `true`로 설정해야 합니다. 또는 네트워크 I/O처럼 코어 서버 외부의 이벤트를 기다려야 해서 튜플을 즉시 생성할 수 없다면, 그 플래그를 `false`로 설정하고, `ForeignScan` 노드가 아래에 설명하는 콜백 함수로부터 콜백을 받도록 `areq->callback_pending`을 `true`로 설정해야 합니다. 더 이상 튜플이 없으면 슬롯을 NULL이나 빈 슬롯으로, `areq->request_complete` 플래그를 `true`로 설정합니다. `areq`의 출력 매개변수를 설정할 때는 `ExecAsyncRequestDone`이나 `ExecAsyncRequestPending`을 사용하는 것이 좋습니다.

```text
void
ForeignAsyncConfigureWait(AsyncRequest *areq);
```

`ForeignScan` 노드가 기다리려는 파일 디스크립터 이벤트를 구성합니다. 이 함수는 `ForeignScan` 노드에 `areq->callback_pending` 플래그가 설정되어 있을 때만 호출되며, `areq`가 설명하는 부모 `Append` 노드의 `as_eventset`에 이벤트를 추가해야 합니다. 추가 정보는 `src/backend/executor/execAsync.c`에 있는 `ExecAsyncConfigureWait`의 주석을 참고하세요. 파일 디스크립터 이벤트가 발생하면 `ForeignAsyncNotify`가 호출됩니다.

```text
void
ForeignAsyncNotify(AsyncRequest *areq);
```

발생한 관련 이벤트를 처리한 다음 `ForeignScan` 노드에서 튜플 하나를 비동기로 생성합니다. 이 함수는 `ForeignAsyncRequest`와 같은 방식으로 `areq`의 출력 매개변수를 설정해야 합니다.

## 58.2.12. 경로의 재매개변수화를 위한 FDW 루틴 {#FDW-CALLBACKS-REPARAMETERIZE-PATHS}

```text
List *
ReparameterizeForeignPathByChild(PlannerInfo *root, List *fdw_private,
                                 RelOptInfo *child_rel);
```

이 함수는 주어진 자식 릴레이션 `child_rel`의 최상위 부모로 매개변수화된 경로를 자식 릴레이션으로 매개변수화되도록 변환할 때 호출됩니다. 이 함수는 `ForeignPath`의 주어진 `fdw_private` 멤버에 저장된 경로를 재매개변수화하거나 표현식 노드를 변환하는 데 사용됩니다. 콜백은 필요에 따라 `reparameterize_path_by_child`, `adjust_appendrel_attrs`, `adjust_appendrel_attrs_multilevel`을 사용할 수 있습니다.
