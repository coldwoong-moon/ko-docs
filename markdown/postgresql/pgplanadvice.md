<!-- 원문: https://www.postgresql.org/docs/19/pgplanadvice.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# F.30. pg_plan_advice: 플래너가 올바른 플랜을 얻도록 지원 {#PGPLANADVICE}

`pg_plan_advice` 모듈을 사용하면 특수 목적의 "플랜 조언(plan advice)" 소형 언어로 플래너의 주요 결정을 기술하고, 재현하고, 변경할 수 있습니다. 이는 사용자가 좋다고 생각하는 플랜 선택을 안정화하고, 플래너가 최적이 아니라고 생각하는 플랜을 실험할 수 있게 하기 위한 것입니다.

플래너는 좋은 결정을 내리는 경우가 많으므로, 플래너의 판단을 재정의하면 쉽게 역효과가 날 수 있다는 점에 유의하세요. 예를 들어 기반 데이터의 분포가 바뀌면 플래너는 보통 좋은 성능을 유지하기 위해 플랜을 조정할 수 있습니다. 플랜 조언이 이를 막으면 매우 나쁜 플랜이 선택될 수 있습니다. 플랜 조언은 플래너의 선택을 제한하는 위험보다 이점이 클 때만 사용하는 것이 중요합니다.

## F.30.1. 시작하기 {#PGPLANADVICE-GETTING-STARTED}

먼저 `pg_plan_advice` 모듈이 로드되도록 해야 합니다. [shared_preload_libraries](runtime-config-client.md#GUC-SHARED-PRELOAD-LIBRARIES)에 `pg_plan_advice`를 추가하고 서버를 재시작하여 시스템 전체에 적용하거나, [session_preload_libraries](runtime-config-client.md#GUC-SESSION-PRELOAD-LIBRARIES)에 추가하고 새 세션을 시작하거나, [`LOAD`](sql-load.md) 명령을 사용하여 개별 세션에 로드할 수 있습니다.

`pg_plan_advice` 모듈이 로드되면 [`EXPLAIN`](sql-explain.md)이 `PLAN_ADVICE` 옵션을 지원합니다. 이 옵션을 사용하면 선택된 플랜에 대한 플랜 조언 문자열을 볼 수 있습니다. 예를 들면 다음과 같습니다.

```text
EXPLAIN (COSTS OFF, PLAN_ADVICE)
        SELECT * FROM join_fact f JOIN join_dim d ON f.dim_id = d.id;
             QUERY PLAN
------------------------------------
 Hash Join
   Hash Cond: (f.dim_id = d.id)
   ->  Seq Scan on join_fact f
   ->  Hash
         ->  Seq Scan on join_dim d
 Generated Plan Advice:
   JOIN_ORDER(f d)
   HASH_JOIN(d)
   SEQ_SCAN(f d)
   NO_GATHER(f d)
```

이 예제에서 사용자는 아무런 조언도 지정하지 않았습니다. 대신 플래너가 최선이라고 생각하는 결정을 내리도록 허용되었고, 그 결정이 조언 문자열의 형태로 기록되었습니다. `JOIN_ORDER(f d)`는 `f`가 구동 테이블이어야 하고, 처음으로 조인해야 하는 테이블이 `d`라는 뜻입니다. `HASH_JOIN(d)`는 `d`가 해시 조인의 내부 쪽에 나타나야 한다는 뜻입니다. `SEQ_SCAN(f d)`는 `f`와 `d` 모두 순차 스캔으로 접근해야 한다는 뜻입니다. `NO_GATHER(f d)`는 `f`와 `d` 어느 것도 `Gather`나 `Gather Merge` 노드 아래에 나타나지 않아야 한다는 뜻입니다. 플랜 조언 소형 언어에 관한 자세한 내용은 아래의 [조언 대상](#PGPLANADVICE-TARGETS)과 [조언 태그](#PGPLANADVICE-TAGS)에 관한 정보를 참고하세요.

쿼리에 대한 조언 문자열이 있으면 이를 사용하여 그 쿼리를 계획하는 방법을 제어할 수 있습니다. `pg_plan_advice.advice`를 선택한 조언 문자열로 설정하면 됩니다. 이는 시스템이 생성한 조언 문자열일 수도 있고 직접 작성한 것일 수도 있습니다. 자신만의 조언 문자열을 만드는 좋은 방법 한 가지는 시스템이 생성한 문자열을 가져와 강제하려는 요소만 골라내는 것입니다. 위의 예제에서 `pg_plan_advice`는 조인 순서, 조인 방법, 스캔 방법, 병렬 처리 사용에 대한 조언을 내보내지만, 조인 순서만 제어하고 싶을 수도 있습니다.

```text
SET pg_plan_advice.advice = 'JOIN_ORDER(f d)';
EXPLAIN (COSTS OFF)
        SELECT * FROM join_fact f JOIN join_dim d ON f.dim_id = d.id;
             QUERY PLAN
------------------------------------
 Hash Join
   Hash Cond: (f.dim_id = d.id)
   ->  Seq Scan on join_fact f
   ->  Hash
         ->  Seq Scan on join_dim d
 Supplied Plan Advice:
   JOIN_ORDER(f d) /* matched */
```

`EXPLAIN`에 `PLAN_ADVICE` 옵션을 지정하지 않았으므로 플랜에 대한 조언 문자열은 생성되지 않습니다. 하지만 제공된 플랜 조언은 여전히 표시되므로, `EXPLAIN` 출력을 보는 사람은 누구나 선택된 플랜이 플랜 조언의 영향을 받았음을 알 수 있습니다. 제공된 플랜 조언에 관한 정보를 원하지 않으면 `pg_plan_advice.always_explain_supplied_advice = false`로 구성하여 표시하지 않을 수 있습니다. 출력에는 제공된 조언마다 그 조언이 쿼리에 성공적으로 적용되었는지를 나타내는 [조언 피드백](#PGPLANADVICE-FEEDBACK)이 표시됩니다. 이 경우 피드백은 `/* matched */`이며, 이는 쿼리에서 `f`와 `d`를 찾았고 결과 쿼리 플랜이 지정된 조언을 따른다는 뜻입니다.

## F.30.2. 동작 방식 {#PGPLANADVICE-HOW-IT-WORKS}

플랜 조언은 명령형으로 작성합니다. 즉, 무엇을 해야 하는지를 지정합니다. 하지만 구현 수준에서 `pg_plan_advice`는 핵심 플래너에 무엇을 하지 말아야 하는지를 알려 주는 방식으로 동작합니다. 다시 말해 플래너를 대체하는 것이 아니라 플래너의 선택을 제한하는 방식으로 작동합니다. 따라서 어떤 조언을 제공하더라도 핵심 플래너가 해당 쿼리에 대해 고려했을 플랜만 얻을 수 있습니다. 조언 문자열을 제공하여 올바르다고 생각하는 플랜을 강제하려고 했는데도 플래너가 원하는 플랜을 만들지 못하면, 조언 문자열에 버그가 있거나 핵심 플래너가 해당 플랜을 실행 가능하다고 여기지 않았다는 뜻입니다. 이는 보통 두 가지 이유 중 하나로 발생합니다. 첫째, 강제하려는 플랜이 의미상 올바르지 않다고, 즉 잘못된 결과를 만들 것이라고 플래너가 판단하여 고려하지 않았을 수 있습니다. 둘째, 생성되기를 바랐던 플랜을 플래너가 비용이 아닌 다른 근거로 거부했을 수 있습니다. 예를 들어 `SELECT * FROM some_table`과 같은 매우 단순한 쿼리가 주어지면, 쿼리 플래너는 비용 계산을 하기도 전에 여기서 인덱스를 사용하는 것은 가치가 없다고 결정합니다. `enable_seqscan = false`로 설정하더라도 이 쿼리에 인덱스를 사용하도록 강제할 수 없으며, 플랜 조언을 사용해도 인덱스를 사용하도록 강제할 수 없습니다.

플랜 조언을 지정해도 플래너가 실패하는 일은 결코 없어야 합니다. 하지만 불가능한 것을 요청하는 플랜 조언을 지정하면, `EXPLAIN` 출력에서 일부 플랜 노드가 `Disabled: true`로 표시된 플랜을 얻을 수 있습니다. 경우에 따라 그런 플랜은 조언을 전혀 제공하지 않았을 때 얻었을 플랜과 기본적으로 같지만, 훨씬 더 나쁠 때도 있습니다. 예를 들면 다음과 같습니다.

```text
SET pg_plan_advice.advice = 'JOIN_ORDER(x f d)';
EXPLAIN (COSTS OFF)
        SELECT * FROM join_fact f JOIN join_dim d ON f.dim_id = d.id;
                     QUERY PLAN
----------------------------------------------------
 Nested Loop
   Disabled: true
   ->  Seq Scan on join_fact f
   ->  Index Scan using join_dim_pkey on join_dim d
         Index Cond: (id = f.dim_id)
 Supplied Plan Advice:
   JOIN_ORDER(x f d) /* partially matched */
```

`f`와 `d` 어느 것도 `JOIN_ORDER()` 지정의 첫 번째 테이블이 아니므로, 플래너는 `x`와의 조인이 먼저 일어나야 한다고 생각하여 둘 사이의 모든 직접 조인을 비활성화합니다. 계획이 실패하는 것은 허용되지 않으므로 결국 두 릴레이션 사이의 비활성화된 플랜이 어쨌든 선택되지만, 여기서는 아무런 조언도 지정하지 않은 위의 예제에서 선택된 `Hash Join`이 아니라 `Nested Loop`입니다. 이런 일이 일어날 수 있는 방식은 여러 가지이며, 이런 일이 일어나면 결과 플랜은 일반적으로 조언을 전혀 지정하지 않았을 때보다 나쁩니다. 따라서 지정한 조언이 적용되는 쿼리에 맞는지, 그리고 결과가 예상대로인지 검증하는 것이 좋습니다.

## F.30.3. 조언 대상 {#PGPLANADVICE-TARGETS}

*조언 대상*은 특정 쿼리에 관련된 특정 릴레이션의 특정 인스턴스를 고유하게 식별합니다. 위에 나온 예제와 같은 단순한 경우 조언 대상은 단순히 릴레이션 별칭입니다. 하지만 서브쿼리를 사용할 때, 테이블이 파티션되어 있을 때, 또는 같은 서브쿼리에서 같은 릴레이션 별칭이 두 번 이상 언급될 때(예: `(foo JOIN bar ON foo.a = bar.a) x JOIN foo ON x.b = foo.b`)는 더 복잡한 구문이 필요합니다. 이 세 가지는 어떤 조합으로든 동시에 발생할 수 있습니다. 즉, 한 릴레이션이 두 번 이상 언급되고, 파티션되어 있으며, 서브쿼리 안에서 사용될 수 있습니다.

이 때문에 릴레이션 식별자의 일반적인 구문은 다음과 같습니다.

```text
alias_name#occurrence_number/partition_schema.partition_name@plan_name
```

`alias_name`을 제외한 모든 구성 요소는 선택 사항이며 필요할 때만 포함됩니다. 구성 요소를 생략하면 그 앞의 구두점도 생략해야 합니다. 주어진 서브쿼리 안에서 릴레이션이 처음 나타날 때 생성되는 조언에서는 출현 번호를 생략하지만, 원한다면 `#1`이라고 써도 됩니다. 파티션된 테이블의 자식의 경우 파티션 스키마와 파티션 이름이 필요하며, 그렇지 않으면 둘 다 생략합니다. 플랜 이름은 최상위 플랜에서는 생략하고, 모든 하위 플랜에서는 반드시 포함해야 합니다.

쿼리를 살펴보는 것만으로 올바른 조언 대상을 알아내기가 항상 쉽지는 않습니다. 예를 들어 플래너가 서브쿼리를 부모 쿼리 수준으로 끌어올리면, 그 안의 모든 것이 부모 쿼리 수준의 일부가 되어 부모 쿼리의 하위 플랜 이름을 사용합니다(최상위 수준으로 끌어올려지면 하위 플랜 이름이 없습니다). 게다가 올바른 서브쿼리 이름이 분명하지 않은 경우도 있습니다. 예를 들어 `UNION`이나 `INTERSECT`와 같은 연산으로 두 쿼리를 결합하면 SQL 구문에는 서브쿼리의 이름이 없으며, 대신 각 분기에 시스템이 생성한 이름이 할당됩니다. 적절한 조언 대상을 알아내는 가장 쉬운 방법은 `EXPLAIN (PLAN_ADVICE)`를 사용하고 생성된 조언을 살펴보는 것입니다.

## F.30.4. 조언 태그 {#PGPLANADVICE-TAGS}

*조언 태그*는 특정 조인 순서나 조인 방법과 같이 쿼리의 일부에 강제해야 하는 특정 동작을 지정합니다. 모든 조언 태그는 [조언 대상](#PGPLANADVICE-TARGETS)을 인수로 받으며, 많은 조언 태그가 조언 대상의 목록을 허용합니다. 경우에 따라 이 목록은 여러 수준으로 중첩될 수 있습니다. 조언 태그에는 여러 종류가 있으며, 각각 쿼리 계획의 서로 다른 측면을 제어합니다.

### F.30.4.1. 스캔 방법 조언 {#PGPLANADVICE-SCAN-METHOD}

```text
SEQ_SCAN(target [ ... ])
TID_SCAN(target [ ... ])
INDEX_SCAN(target index_name [ ... ])
INDEX_ONLY_SCAN(target index_name [ ... ])
FOREIGN_JOIN((target [ ... ]) [ ... ])
BITMAP_HEAP_SCAN(target [ ... ])
DO_NOT_SCAN(target [ ... ])
```

`SEQ_SCAN`은 각 대상을 `Seq Scan`을 사용하여 스캔하도록 지정합니다. `TID_SCAN`은 각 대상을 `TID Scan` 또는 `TID Range Scan`을 사용하여 스캔하도록 지정합니다. `BITMAP_HEAP_SCAN`은 각 대상을 `Bitmap Heap Scan`을 사용하여 스캔하도록 지정합니다.

`INDEX_SCAN`은 각 대상을 주어진 인덱스 이름에 대한 `Index Scan`을 사용하여 스캔하도록 지정합니다. `INDEX_ONLY_SCAN`도 비슷하지만 `Index Only Scan`을 사용하도록 지정합니다. 어느 경우든 인덱스 이름을 스키마로 한정할 수 있지만 반드시 그럴 필요는 없습니다.

`FOREIGN_JOIN`은 둘 이상의 외부 테이블 사이의 조인을 원격 서버로 밀어 내려 하나의 `Foreign Scan`으로 구현할 수 있게 하도록 지정합니다. 외부 테이블 하나에 `FOREIGN_JOIN`을 지정하는 것은 필요하지도 않고 허용되지도 않습니다. 어차피 `Foreign Scan`을 사용해야 하기 때문입니다. 조인이 밀어 내려지지 않게 하려면 `JOIN_ORDER` 태그를 사용하는 것을 고려하세요.

`DO_NOT_SCAN`은 특정 대상이 최종 플랜에 전혀 나타나지 않도록 지정합니다. 대부분의 경우 이는 불가능하며, 단순히 대상 릴레이션의 스캔이 비활성화된 것으로 표시될 뿐입니다. 하지만 어떤 경우에는 플래너가 플랜 트리의 일부를 복사하고 변형한 다음 원본의 대안으로 고려하는 최적화를 검토합니다. 그런 경우 `DO_NOT_SCAN`을 사용하여 선호하지 않는 대안을 제외할 수 있습니다.

플래너는 여기에 나열된 것 외에도 많은 유형의 스캔을 지원합니다. 하지만 그런 경우 대부분은 의미 있는 결정을 내릴 것이 없으므로 조언이 필요하지 않습니다. 예를 들어 `FROM` 절에 나타나는 집합 반환 함수의 출력은 `Function Scan`으로만 스캔할 수 있으므로 조언으로 바꿀 수 있는 것이 없습니다.

### F.30.4.2. 조인 순서 조언 {#PGPLANADVICE-JOIN-ORDER}

```text
JOIN_ORDER(join_order_item [ ... ])

where join_order_item is:

advice_target |
( join_order_item [ ... ] ) |
{ join_order_item [ ... ] }
```

`JOIN_ORDER`를 하위 목록 없이 사용하면, 첫 번째 조언 대상을 구동 테이블로 하고 이후의 각 조언 대상과 지정된 순서대로 차례로 조인하는 외부 깊이(outer-deep) 조인을 지정합니다. 예를 들어 `JOIN_ORDER(a b c)`는 `a`가 구동 테이블이어야 하며 먼저 `b`와, 그다음 `c`와 조인해야 한다는 뜻입니다. 쿼리에 `a`, `b`, `c` 외에 릴레이션이 더 있으면 나머지는 그 뒤에 어떤 방식으로든 조인할 수 있습니다.

`JOIN_ORDER` 목록에 괄호로 묶은 하위 목록이 있으면 외부 깊이가 아닌 조인을 지정합니다. 하위 목록이 최상위 `JOIN_ORDER` 목록인 것과 거의 같은 방식으로 하위 목록의 릴레이션을 먼저 서로 조인해야 하며, 그 결과로 만들어진 조인 결과물은 조인 순서의 적절한 지점에서 조인의 내부 쪽에 나타나야 합니다. 예를 들어 `JOIN_ORDER(a (b c) d)`는 다음과 같은 형태의 플랜을 요구합니다.

```text
Join
  ->  Join
        -> Scan on a
        -> Join
             -> Scan on b
             -> Scan on c
  ->  Scan on d
```

`JOIN_ORDER` 목록에 중괄호로 둘러싼 하위 목록이 있으면 이 역시 외부 깊이가 아닌 조인을 지정합니다. 하지만 하위 목록 안의 조인 순서는 제한되지 않습니다. 예를 들어 `JOIN_ORDER(a {b c} d)`를 지정하면 앞의 예제에서 `b`와 `c`의 스캔을 서로 바꿀 수 있지만, 괄호를 사용할 때는 허용되지 않습니다.

괄호로 묶은 하위 목록은 임의로 중첩할 수 있지만, 중괄호로 둘러싼 하위 목록 자체에는 하위 목록이 들어 있을 수 없습니다.

조인 순서를 완전히 제한하려면 `JOIN_ORDER()`가 여러 개 필요한 경우가 있습니다. 이는 플래너가 별도로 최적화하는 조인 문제가 여러 개 있을 때 발생합니다. 서브쿼리가 있거나 파티션별 조인이 있어서 이런 일이 일어날 수 있습니다. 후자의 경우 파티션별 조인의 각 분기는 다른 모든 분기와 독립적으로 자체 조인 순서를 가질 수 있습니다.

### F.30.4.3. 조인 방법 조언 {#PGPLANADVICE-JOIN-METHOD}

```text
join_method_name(join_method_item [ ... ])

where join_method_name is:

{ MERGE_JOIN_MATERIALIZE | MERGE_JOIN_PLAIN | NESTED_LOOP_MATERIALIZE | NESTED_LOOP_MEMOIZE | NESTED_LOOP_PLAIN | HASH_JOIN }

and join_method_item is:

{ advice_target |
( advice_target [ ... ] ) }
```

조인 방법 조언은 이름을 지정한 조인 방법을 사용하는 조인의 내부 쪽에 나타나야 하는 릴레이션 또는 릴레이션 집합을 지정합니다. 예를 들어 `HASH_JOIN(a b)`는 `a`와 `b`가 각각 해시 조인의 내부 쪽에 나타나야 한다는 뜻입니다. 이를 따르는 플랜에는 해시 조인이 적어도 두 개 있어야 하며, 그중 하나는 내부 쪽에 `a`만, 다른 하나는 내부 쪽에 `b`만 있어야 합니다. 반면 `HASH_JOIN((a b))`는 `a`와 `b`의 조인 결과물이 하나의 해시 조인의 내부 쪽에 함께 나타나야 한다는 뜻입니다.

조인 방법 조언은 부정적인 조인 순서 제약을 함축한다는 점에 유의하세요. 이름을 지정한 하나 이상의 릴레이션이 지정된 방법을 사용하는 조인의 내부 쪽에 있어야 하므로, 그중 어느 것도 전체 조인 문제의 구동 테이블이 될 수 없습니다. 또한 집합 안의 모든 릴레이션이 서로 조인될 때까지 집합 안의 어떤 릴레이션도 집합 밖의 릴레이션과 조인되어서는 안 됩니다. 예를 들어 조언이 `HASH_JOIN((a b))`를 지정했는데 시스템이 둘 중 하나를 세 번째 릴레이션 `c`와 먼저 조인하면, 결과 플랜은 정확히 그 두 릴레이션을 해시 조인의 내부 쪽에 두라는 요청을 결코 따를 수 없습니다. 같은 쿼리에 조인 순서 조언과 조인 방법 조언을 모두 사용할 때는 둘이 서로 호환되지 않는 조인 순서를 요구하지 않는지 확인하는 것이 좋습니다.

### F.30.4.4. 파티션별 조언 {#PGPLANADVICE-PARTITIONWISE}

```text
PARTITIONWISE(partitionwise_item [ ... ])

where partitionwise_item is:

{ advice_target |
( advice_target [ ... ] ) }
```

단일 대상에 적용하면 `PARTITIONWISE`는 지정된 테이블이 어떤 파티션별 조인에도 포함되지 않아야 함을 지정합니다. 대상 목록에 적용하면 `PARTITIONWISE`는 정확히 그 릴레이션 집합을 파티션별 방식으로 조인해야 함을 지정합니다. 어떤 조언을 지정하든 `enable_partitionwise_join = off`이면 파티션별 조인이 불가능하다는 점에 유의하세요.

### F.30.4.5. 세미조인 고유성 조언 {#PGPLANADVICE-SEMIJOIN-UNIQUE}

```text
SEMIJOIN_UNIQUE(sj_unique_item [ ... ])
SEMIJOIN_NON_UNIQUE(sj_unique_item [ ... ])

where sj_unique_item is:

{ advice_target |
( advice_target [ ... ] ) }
```

플래너는 세미조인을 직접 구현하는 것과, null이 가능한 쪽을 고유하게 만든 다음 내부 조인을 수행하여 세미조인을 구현하는 것 사이에서 선택할 수 있는 경우가 있습니다. `SEMIJOIN_UNIQUE`는 후자의 전략을 지정하고, `SEMIJOIN_NON_UNIQUE`는 전자의 전략을 지정합니다. 어느 경우든 인수는 조인에서 null이 가능한 쪽 아래에 나타나는 단일 릴레이션 또는 릴레이션의 목록입니다.

### F.30.4.6. 병렬 쿼리 조언 {#PGPLANADVICE-PARALLEL-QUERY}

```text
GATHER(gather_item [ ... ])
GATHER_MERGE(gather_item [ ... ])
NO_GATHER(advice_target [ ... ])

where gather_item is:

{ advice_target |
( advice_target [ ... ] ) }
```

`GATHER`나 `GATHER_MERGE`는 대상으로 지정한 단일 릴레이션 위에, 또는 대상으로 지정한 릴레이션 목록 사이의 조인 위에 각각 `Gather`나 `Gather Merge`를 두도록 지정합니다. 이는 `GATHER(a b c)`가 서로 다른 세 개의 `Gather` 노드에 대한 요청인 반면, `GATHER((a b c))`는 3방향 조인 위에 놓인 단일 `Gather` 노드에 대한 요청이라는 뜻입니다.

`NO_GATHER`는 어떤 대상 위에도 `Gather`나 `Gather Merge` 노드가 나타나지 않도록 지정합니다. 하지만 이는 주어진 조인 문제 안에서의 계획만 제한하며, 부모 테이블이나 외부 서브쿼리 수준에서는 여전히 병렬 쿼리를 사용할 수 있습니다. 예를 들어 `NO_GATHER(inner_example@any_1)`은 `any_1` 서브쿼리 안의 `inner_example` 테이블에 접근하는 데 `Parallel Seq Scan`을 사용하지 못하게 하지만, 플래너가 `SubPlan any_1`을 `Gather`나 `Gather Merge` 노드 아래에 두는 것은 막지 않습니다. 다음 플랜은 `NO_GATHER(inner_example@any_1)`과는 호환되지만 `NO_GATHER(outer_example)`과는 호환되지 않습니다.

```text
Finalize Aggregate
  ->  Gather
        ->  Partial Aggregate
              ->  Parallel Seq Scan on outer_example
                    Filter: (something = (hashed SubPlan any_1).col1)
                    SubPlan any_1
                      ->  Seq Scan on inner_example
                            Filter: (something_else > 100)
```

다음은 반대의 경우, 즉 `NO_GATHER(outer_example)`과는 호환되지만 `NO_GATHER(inner_example@any_1)`과는 호환되지 않는 플랜입니다.

```text
Aggregate
  ->  Seq Scan on outer_example
        Filter: (something = (hashed SubPlan any_1).col1)
        SubPlan any_1
          ->  Gather
                -> Parallel Seq Scan on inner_example
                     Filter: (something_else > 100)
```

마찬가지로 `NO_GATHER`를 개별 파티션에 적용하면 그 특정 파티션의 병렬 스캔은 하지 못하지만, `Parallel Append` 노드가 그 파티션에 대해 병렬이 아닌 스캔을 사용하는 것은 여전히 가능합니다. 그 가능성을 배제하려면 자식이 아니라 부모에 `NO_GATHER`를 사용하세요.

## F.30.5. 조언 피드백 {#PGPLANADVICE-FEEDBACK}

`EXPLAIN`은 제공된 조언이 쿼리에 성공적으로 적용되었는지에 관한 피드백을 제공된 각 조언에 대한 주석의 형태로 제공합니다. 예를 들면 다음과 같습니다.

```text
SET pg_plan_advice.advice = 'hash_join(f g) join_order(f g) index_scan(f no_such_index)';
EXPLAIN (COSTS OFF)
    SELECT * FROM jo_fact f
    LEFT JOIN jo_dim1 d1 ON f.dim1_id = d1.id
    LEFT JOIN jo_dim2 d2 ON f.dim2_id = d2.id
    WHERE val1 = 1 AND val2 = 1;
                            QUERY PLAN
-------------------------------------------------------------------
 Hash Join
   Hash Cond: ((d1.id = f.dim1_id) AND (d2.id = f.dim2_id))
   ->  Nested Loop
         ->  Seq Scan on jo_dim2 d2
               Filter: (val2 = 1)
         ->  Materialize
               ->  Seq Scan on jo_dim1 d1
                     Filter: (val1 = 1)
   ->  Hash
         ->  Seq Scan on jo_fact f
 Supplied Plan Advice:
   INDEX_SCAN(f no_such_index) /* matched, inapplicable, failed */
   HASH_JOIN(f) /* matched */
   HASH_JOIN(g) /* not matched */
   JOIN_ORDER(f g) /* partially matched */
```

이 쿼리에서 `f`는 유효한 조언 대상이지만 `g`는 그렇지 않습니다. 따라서 `f`를 해시 조인의 내부 쪽에 두라는 요청은 `matched`로 표시되지만, `g`를 해시 조인의 내부 쪽에 두라는 요청은 `not matched`로 표시됩니다. `JOIN_ORDER` 조언 태그에는 유효한 대상 하나와 유효하지 않은 대상 하나가 관련되어 있으므로 `partially matched`로 표시됩니다. `HASH_JOIN(f g)`는 실제로 논리적으로 별개인 두 동작에 대한 요청이므로, 피드백에서는 `HASH_JOIN(f)`와 `HASH_JOIN(g)`로 분해된다는 점에 유의하세요. 반면 `JOIN_ORDER(f g)`는 단일 요청이므로 그대로 나타납니다.

조언 피드백에는 다음 중 어느 것이든 포함될 수 있습니다.

-   `matched`는 지정된 모든 조언 대상이 쿼리 계획 중에, 조언을 강제할 수 있는 시점에 함께 관찰되었다는 뜻입니다.

-   `partially matched`는 쿼리 계획 중에 지정된 조언 대상 가운데 전부가 아니라 일부만 관찰되었거나, 모든 조언 대상이 관찰되었지만 함께 관찰되지는 않았다는 뜻입니다. 예를 들어 `JOIN_ORDER` 조언의 모든 대상이 개별적으로는 쿼리와 일치하지만 제안된 조인 순서가 허용되지 않는 경우에 이런 일이 일어날 수 있습니다.

-   `not matched`는 쿼리 계획 중에 지정된 조언 대상이 하나도 관찰되지 않았다는 뜻입니다. 조언이 단순히 쿼리와 일치하지 않는 경우에 이런 일이 일어날 수 있고, 쿼리의 관련 부분이 계획되지 않은 경우에도 일어날 수 있습니다. 예를 들면 그 부분을 제어하는 조건이 상수 false로 단순화되었기 때문일 수 있습니다.

-   `inapplicable`은 어떤 이유로 조언 태그를 조언 대상에 적용할 수 없었다는 뜻입니다. 예를 들어 존재하지 않는 인덱스를 사용하도록 요청하거나, 세미조인이 아닌 것에 대해 세미조인 고유성을 제어하려고 시도하면 이런 일이 일어납니다.

-   `conflicting`은 둘 이상의 조언이 호환되지 않는 동작을 요청한다는 뜻입니다. 예를 들어 같은 테이블에 대해 순차 스캔과 인덱스 스캔을 조언하면 두 요청 모두 충돌하는 것으로 표시됩니다. 조인 방법 조언이나 세미조인 고유성 조언이 명시적으로 지정한 조인 순서와 호환되지 않는 조인 순서를 함축하는 경우에도 흔히 이런 일이 일어납니다. [F.30.4.3절](#PGPLANADVICE-JOIN-METHOD)을 참고하세요.

-   `failed`는 쿼리 플랜이 조언을 따르지 않는다는 뜻입니다. 이는 `matched`로도 표시되는 항목에서만 발생합니다. `conflicting`이나 `inapplicable`로도 표시된 항목에서 자주 발생합니다. 하지만 `pg_plan_advice`가 판단할 수 있는 범위에서는 조언이 유효하지만 플래너가 그 조언을 따르는 적법한 플랜을 구성할 수 없는 경우에도 발생할 수 있습니다. `pg_plan_advice`가 수행하는 온전성 검사는 상당히 피상적이며 주로 조언 문자열의 논리적 모순을 찾는 데 초점을 맞춘다는 점에 유의하는 것이 중요합니다. 실제로 무엇이 동작할지는 플래너만 압니다.

모든 조언은 `matched`, `partially matched`, `not matched` 중 정확히 하나로 표시되어야 합니다.

## F.30.6. 구성 매개변수 {#PGPLANADVICE-CONFIG-PARAMS}

`pg_plan_advice.advice` (`string`)
:   `pg_plan_advice.advice`는 쿼리 계획 중에 사용할 조언 문자열입니다.

`pg_plan_advice.always_explain_supplied_advice` (`boolean`)
:   `pg_plan_advice.always_explain_supplied_advice`는 `EXPLAIN`이 제공된 모든 조언과 그에 연관된 [조언 피드백](#PGPLANADVICE-FEEDBACK)을 항상 표시하게 합니다. 기본값은 `true`입니다. `false`로 설정하면 이 정보는 `EXPLAIN (PLAN_ADVICE)`를 사용할 때만 표시됩니다.

`pg_plan_advice.always_store_advice_details` (`boolean`)
:   `pg_plan_advice.always_store_advice_details`는 준비된 쿼리를 사용할 때도 `EXPLAIN`이 플랜 조언과 관련된 세부 정보를 표시할 수 있게 합니다. 기본값은 `false`입니다. 준비된 쿼리를 계획할 때는 나중에 `EXPLAIN`이 사용될지 알 수 없으므로, 기본적으로 `pg_plan_advice`는 오버헤드를 줄이기 위해 플랜 조언이나 제공된 조언에 대한 피드백을 생성하지 않습니다. 이는 준비된 쿼리에 `EXPLAIN EXECUTE`를 사용하면 이 정보를 표시할 수 없다는 뜻입니다. 이 설정을 `true`로 바꾸면 이 문제를 피할 수 있지만 추가 오버헤드가 생깁니다. 이 옵션은 시스템 전체에 적용하기보다 필요한 세션에서만 활성화하는 것이 좋을 것입니다.

`pg_plan_advice.feedback_warnings` (`boolean`)
:   참으로 설정하면 `pg_plan_advice.feedback_warnings`는 제공된 플랜 조언이 성공적으로 강제되지 않을 때마다 경고를 내보냅니다. 기본값은 `false`입니다.

`pg_plan_advice.trace_mask` (`boolean`)
:   `pg_plan_advice.trace_mask`가 `true`이면, 제공된 플랜 조언에 따라 `pg_plan_advice`가 허용되는 쿼리 플랜 유형의 마스크를 변경할 때마다 쿼리 계획 중에 `pg_plan_advice`가 메시지를 출력합니다. 기본값은 `false`입니다. 이 설정이 출력하는 메시지는 이 모듈을 디버깅하는 목적 외에는 유용하지 않을 것으로 예상됩니다.

## F.30.7. 한계 {#PGPLANADVICE-LIMITATIONS}

현재 집계와 관련된 플래너 동작은 어떤 측면도 제어할 수 없습니다. 여기에는 집계를 정렬로 계산할지 해싱으로 계산할지와, [조기 집계](runtime-config-query.md#GUC-ENABLE-EAGER-AGGREGATE)나 [파티션별 집계](runtime-config-query.md#GUC-ENABLE-PARTITIONWISE-AGGREGATE) 같은 전략을 사용할지가 모두 포함됩니다.

또한 현재 `UNION`이나 `INTERSECT`와 같은 집합 연산과 관련된 플래너 동작도 어떤 측면도 제어할 수 없습니다.

위의 [동작 방식](#PGPLANADVICE-HOW-IT-WORKS)에서 설명한 것처럼, 플랜 조언을 사용하면 플래너가 실행 가능하다고 생각하는 플랜 중에서 어떤 플랜을 선택하는지에만 영향을 줄 수 있습니다. 플래너가 애초에 고려하기를 거부한 플랜을 선택하도록 강제할 수는 없습니다.

앞 단락에서 설명한 제한의 결과 한 가지는, [GEQO](https://www.postgresql.org/docs/19/geqo.html)를 사용할 때 플랜 조언이 확률적으로만 동작한다는 것입니다. 제공된 조언과 호환되는 플랜이 존재하더라도, 그중 하나라도 무작위로 생성된 후보 풀에 포함된다는 보장은 없습니다. 포함되지 않으면 플래너는 제공된 조언을 따르지 않는 플랜을 생성하며, 그 플랜의 일부는 비활성화된 것으로 표시됩니다. 조인 계획을 약하게만 제한하는 조언을 제공하면 GEQO는 보통 그 조언을 따르는 플랜을 찾아냅니다. 하지만 더 강하게 제한하려면 만족스러운 결과를 얻기 위해 GEQO를 비활성화해야 할 수도 있습니다. 스캔 조언은 조인 순서를 제한하지 않으므로 이 제한의 영향을 받지 않는다는 점에 유의하세요.

플랜 조언은 쿼리를 계획할 때만 참조됩니다. 준비된 문을 다른 `pg_plan_advice.advice` 값으로 다시 실행하거나, [pg_stash_advice](pgstashadvice.md)와 같은 다른 모듈이 제공한 다른 조언으로 다시 실행하면 이전에 캐시된 플랜을 여전히 사용할 수 있습니다. 플랜이 캐시될 수 있는 PL/pgSQL 블록 안에서 문을 다시 실행할 때도 같은 일이 일어날 수 있습니다. 이전에 캐시된 플랜을 재사용하지 않으려는 세션은 [`DISCARD PLANS`](sql-discard.md)를 사용할 수 있습니다.

## F.30.8. 저자 {#PGPLANADVICE-AUTHOR}

Robert Haas [rhaas@postgresql.org](mailto:rhaas@postgresql.org)
