<!-- 원문: https://www.postgresql.org/docs/19/routine-vacuuming.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 24.1. 정기적인 vacuum 작업 {#ROUTINE-VACUUMING}

PostgreSQL 데이터베이스에는 *vacuum*이라는 주기적인 유지 관리가 필요합니다. 많은 설치에서는 [24.1.6절](#AUTOVACUUM)에서 설명하는 *autovacuum 데몬*이 vacuum을 수행하게 하는 것으로 충분합니다. 상황에 맞는 최상의 결과를 얻으려면 그곳에서 설명하는 autovacuum 매개변수를 조정해야 할 수 있습니다. 일부 데이터베이스 관리자는 수동으로 관리하는 `VACUUM` 명령으로 데몬의 활동을 보완하거나 대체하고 싶을 것입니다. 이 명령은 일반적으로 cron이나 작업 스케줄러 스크립트로 일정에 따라 실행합니다. 수동으로 관리하는 vacuum을 올바르게 설정하려면 다음 몇 개의 하위 절에서 설명하는 문제를 이해하는 것이 필수적입니다. autovacuum에 의존하는 관리자도 autovacuum을 이해하고 조정하는 데 도움이 되도록 이 내용을 훑어보는 것이 좋습니다.

## 24.1.1. vacuum의 기초 {#VACUUM-BASICS}

PostgreSQL의 [`VACUUM`](sql-vacuum.md) 명령은 여러 가지 이유로 각 테이블을 정기적으로 처리해야 합니다.

1.  업데이트되거나 삭제된 행이 차지한 디스크 공간을 회수하거나 재사용하기 위해.

2.  PostgreSQL 쿼리 플래너가 사용하는 데이터 통계를 업데이트하기 위해.

3.  [인덱스 전용 스캔](indexes-index-only-scans.md)의 속도를 높이는 가시성 맵을 업데이트하기 위해.

4.  *트랜잭션 ID 순환*이나 *멀티트랜잭션 ID 순환*으로 인한 매우 오래된 데이터의 손실을 막기 위해.

이런 이유마다 필요한 `VACUUM` 작업의 빈도와 범위가 다르며, 다음 하위 절에서 설명합니다.

`VACUUM`에는 표준 `VACUUM`과 `VACUUM FULL`의 두 가지 변형이 있습니다. `VACUUM FULL`은 더 많은 디스크 공간을 회수할 수 있지만 훨씬 느리게 실행됩니다. 또한 표준 형태의 `VACUUM`은 운영 데이터베이스 작업과 병렬로 실행할 수 있습니다. (`SELECT`, `INSERT`, `UPDATE`, `DELETE` 같은 명령은 계속 정상적으로 작동하지만, 테이블을 vacuum하는 동안에는 `ALTER TABLE` 같은 명령으로 테이블의 정의를 수정할 수 없습니다.) `VACUUM FULL`은 작업 대상 테이블에 대한 `ACCESS EXCLUSIVE` 잠금이 필요하므로 테이블의 다른 사용과 병렬로 수행할 수 없습니다. 따라서 일반적으로 관리자는 표준 `VACUUM`을 사용하고 `VACUUM FULL`을 피하도록 노력해야 합니다.

`VACUUM`은 상당한 양의 I/O 트래픽을 만들어 다른 활성 세션의 성능을 떨어뜨릴 수 있습니다. 백그라운드 vacuum의 성능 영향을 줄이도록 조정할 수 있는 구성 매개변수가 있습니다. [19.10.2절](runtime-config-vacuum.md#RUNTIME-CONFIG-RESOURCE-VACUUM-COST)을 참고하세요.

## 24.1.2. 디스크 공간 회수하기 {#VACUUM-FOR-SPACE-RECOVERY}

PostgreSQL에서 행을 `UPDATE`하거나 `DELETE`해도 행의 이전 버전이 즉시 제거되지 않습니다. 다중 버전 동시성 제어(MVCC, [13장](mvcc.md) 참고)의 이점을 얻으려면 이 방식이 필요합니다. 행 버전이 다른 트랜잭션에 여전히 보일 가능성이 있는 동안에는 삭제해서는 안 되기 때문입니다. 하지만 결국 오래되었거나 삭제된 행 버전은 더 이상 어떤 트랜잭션에도 필요하지 않게 됩니다. 그러면 디스크 공간 요구량이 무한정 늘어나는 것을 피하기 위해, 그 행 버전이 차지한 공간을 새 행이 재사용할 수 있도록 회수해야 합니다. 이는 `VACUUM`을 실행하여 수행합니다.

표준 형태의 `VACUUM`은 테이블과 인덱스에서 죽은 행 버전을 제거하고, 그 공간을 향후 재사용할 수 있는 것으로 표시합니다. 하지만 테이블 끝의 하나 이상의 페이지가 완전히 비게 되고 배타적 테이블 잠금을 쉽게 얻을 수 있는 특수한 경우를 제외하면, 공간을 운영 체제에 반환하지 않습니다. 반면 `VACUUM FULL`, `CLUSTER`, `REPACK` 같은 테이블 재작성 명령은 이전 행 버전이 남긴 죽은 공간이 없는 완전히 새로운 버전의 테이블 파일을 기록하여 적극적으로 테이블을 압축합니다. 이렇게 하면 테이블 크기가 최소화되지만 오랜 시간이 걸릴 수 있습니다. 또한 작업이 완료될 때까지 테이블의 새 사본을 위한 추가 디스크 공간이 필요합니다.

일상적인 vacuum의 일반적인 목표는 `VACUUM FULL`이 필요하지 않을 만큼 표준 `VACUUM`을 자주 수행하는 것입니다. autovacuum 데몬은 이런 방식으로 작동하려고 하며, 실제로 `VACUUM FULL`을 절대 실행하지 않습니다. 이 방법의 개념은 테이블을 최소 크기로 유지하는 것이 아니라 디스크 공간의 사용을 안정된 상태로 유지하는 것입니다. 각 테이블은 최소 크기에 vacuum 실행 사이에 사용되는 공간을 더한 만큼의 공간을 차지합니다. `VACUUM FULL`, `CLUSTER`, `REPACK` 같은 테이블 재작성 압축 작업을 사용하여 테이블을 최소 크기로 줄이고 디스크 공간을 운영 체제에 반환할 수 있지만, 테이블이 앞으로 다시 커질 것이라면 별 의미가 없습니다. 따라서 업데이트가 많은 테이블을 유지 관리하는 데는 이런 작업을 드물게 사용하는 것보다 표준 `VACUUM`을 적당히 자주 실행하는 것이 더 나은 방법입니다.

일부 관리자는 예를 들어 부하가 적은 밤에 모든 작업을 수행하는 것처럼 직접 vacuum 일정을 잡는 것을 선호합니다. 고정된 일정에 따라 vacuum을 수행할 때의 어려움은, 테이블의 업데이트 활동이 예상치 못하게 급증하면 공간을 회수하기 위해 `VACUUM FULL`이나 `REPACK` 같은 테이블 재작성 압축 작업이 필요할 정도로 테이블이 비대해질 수 있다는 것입니다. autovacuum 데몬을 사용하면 데몬이 업데이트 활동에 따라 동적으로 vacuum 일정을 잡으므로 이 문제가 완화됩니다. 워크로드가 극도로 예측 가능한 경우가 아니라면 데몬을 완전히 비활성화하는 것은 현명하지 않습니다. 한 가지 절충안은 데몬이 비정상적으로 많은 업데이트 활동에만 반응하도록 데몬의 매개변수를 설정하여 상황이 통제를 벗어나지 않게 하면서, 부하가 일반적일 때는 일정에 따른 `VACUUM`이 대부분의 작업을 하게 하는 것입니다.

autovacuum을 사용하지 않는 경우 일반적인 방법은 사용량이 적은 시간대에 하루 한 번 데이터베이스 전체에 대한 `VACUUM`을 예약하고, 필요에 따라 업데이트가 많은 테이블을 더 자주 vacuum하여 보완하는 것입니다. (업데이트 빈도가 극도로 높은 일부 설치에서는 가장 바쁜 테이블을 몇 분에 한 번씩 vacuum합니다.) 클러스터에 데이터베이스가 여러 개 있다면 각각을 `VACUUM`하는 것을 잊지 마세요. [vacuumdb](app-vacuumdb.md) 프로그램이 도움이 될 수 있습니다.

!!! tip "Tip"

    대량의 업데이트나 삭제 활동의 결과로 테이블에 죽은 행 버전이 많이 있을 때는 일반 `VACUUM`으로 만족스럽지 않을 수 있습니다. 이런 테이블이 있고 그 테이블이 차지하는 과도한 디스크 공간을 회수해야 한다면, `VACUUM FULL`, [`CLUSTER`](sql-cluster.md), [`REPACK`](sql-repack.md) 또는 [`ALTER TABLE`](sql-altertable.md)의 테이블 재작성 변형 중 하나를 사용해야 합니다. 이 명령들은 테이블의 완전히 새로운 사본을 다시 기록하고 새 인덱스를 구축합니다. 이 모든 옵션에는 `ACCESS EXCLUSIVE` 잠금이 필요합니다. 단, `REPACK`은 `CONCURRENTLY`와 함께 실행할 수 있으며, 이 경우 `ACCESS EXCLUSIVE` 잠금은 테이블과 인덱스 파일을 교체하는 동안에만 유지됩니다. 새 사본이 완성될 때까지 테이블과 인덱스의 이전 사본을 해제할 수 없으므로, 이 명령들은 일시적으로 테이블 크기와 거의 같은 추가 디스크 공간도 사용한다는 점에 유의하세요.

!!! tip "Tip"

    전체 내용이 주기적으로 삭제되는 테이블이 있다면, `DELETE` 후 `VACUUM`을 사용하는 대신 [`TRUNCATE`](sql-truncate.md)로 수행하는 것을 고려하세요. `TRUNCATE`는 이후에 사용되지 않는 디스크 공간을 회수하기 위한 `VACUUM`이나 `VACUUM FULL` 없이 테이블의 전체 내용을 즉시 제거합니다. 단점은 엄격한 MVCC 의미 체계를 위반한다는 것입니다.

## 24.1.3. 플래너 통계 업데이트하기 {#VACUUM-FOR-STATISTICS}

PostgreSQL 쿼리 플래너는 쿼리에 대한 좋은 플랜을 생성하기 위해 테이블 내용에 대한 통계 정보에 의존합니다. 이 통계는 [`ANALYZE`](sql-analyze.md) 명령으로 수집하며, 이 명령은 단독으로 호출하거나 `VACUUM`의 선택적 단계로 호출할 수 있습니다. 통계가 충분히 정확한 것이 중요하며, 그렇지 않으면 플랜을 잘못 선택하여 데이터베이스 성능이 떨어질 수 있습니다.

autovacuum 데몬이 활성화되어 있으면 테이블의 내용이 충분히 변경될 때마다 자동으로 `ANALYZE` 명령을 실행합니다. 하지만 특히 테이블의 업데이트 활동이 "관심 있는" 열의 통계에 영향을 주지 않는다는 것을 안다면, 관리자는 수동으로 예약한 `ANALYZE` 작업에 의존하는 것을 선호할 수 있습니다. 데몬은 삽입되거나 업데이트된 행의 수만을 기준으로 `ANALYZE` 일정을 잡으며, 그것이 의미 있는 통계적 변화로 이어질지는 알지 못합니다.

파티션과 상속 자식에서 변경된 튜플은 부모 테이블의 analyze를 실행시키지 않습니다. 부모 테이블이 비어 있거나 거의 변경되지 않으면 autovacuum이 전혀 처리하지 않을 수 있으며, 상속 트리 전체의 통계가 수집되지 않습니다. 통계를 최신으로 유지하려면 부모 테이블에서 수동으로 `ANALYZE`를 실행해야 합니다.

공간 회수를 위한 vacuum과 마찬가지로, 통계를 자주 업데이트하는 것은 거의 업데이트되지 않는 테이블보다 업데이트가 많은 테이블에 더 유용합니다. 하지만 업데이트가 많은 테이블이라도 데이터의 통계적 분포가 크게 변하지 않으면 통계를 업데이트할 필요가 없을 수 있습니다. 간단한 기준은 테이블에 있는 열의 최솟값과 최댓값이 얼마나 변하는지 생각해 보는 것입니다. 예를 들어 행이 업데이트된 시각이 들어 있는 `timestamp` 열은 행이 추가되고 업데이트됨에 따라 최댓값이 계속 증가합니다. 이런 열은 아마 웹사이트에서 접근한 페이지의 URL이 들어 있는 열보다 통계를 더 자주 업데이트해야 할 것입니다. URL 열도 그만큼 자주 변경될 수 있지만, 값의 통계적 분포는 아마 비교적 천천히 변할 것입니다.

특정 테이블이나 테이블의 특정 열에만 `ANALYZE`를 실행할 수 있으므로, 애플리케이션에 필요하다면 일부 통계를 다른 통계보다 더 자주 업데이트하는 유연성이 있습니다. 하지만 실제로는 빠른 작업이므로 보통 데이터베이스 전체를 analyze하는 것이 가장 좋습니다. `ANALYZE`는 모든 행을 읽는 대신 테이블 행의 통계적 무작위 샘플을 사용합니다.

!!! tip "Tip"

    열마다 `ANALYZE` 빈도를 조정하는 것은 그다지 생산적이지 않을 수 있지만, `ANALYZE`가 수집하는 통계의 세부 수준을 열마다 조정하는 것은 가치가 있을 수 있습니다. `WHERE` 절에서 많이 사용되고 데이터 분포가 매우 불규칙한 열에는 다른 열보다 더 세밀한 데이터 히스토그램이 필요할 수 있습니다. `ALTER TABLE SET STATISTICS`를 참고하거나, [default_statistics_target](runtime-config-query.md#GUC-DEFAULT-STATISTICS-TARGET) 구성 매개변수를 사용하여 데이터베이스 전체의 기본값을 변경하세요.

    또한 기본적으로 함수의 선택도에 대해 사용할 수 있는 정보는 제한적입니다. 하지만 함수 호출을 사용하는 통계 객체나 표현식 인덱스를 생성하면 함수에 대한 유용한 통계가 수집되어, 표현식 인덱스를 사용하는 쿼리 플랜이 크게 개선될 수 있습니다.

!!! tip "Tip"

    autovacuum 데몬은 외부 테이블에 대해서는 얼마나 자주 유용할지 판단할 방법이 없으므로 `ANALYZE` 명령을 실행하지 않습니다. 쿼리를 제대로 계획하기 위해 외부 테이블의 통계가 필요하다면, 적절한 일정에 따라 그 테이블에 대해 수동으로 관리하는 `ANALYZE` 명령을 실행하는 것이 좋습니다.

!!! tip "Tip"

    autovacuum 데몬은 파티션된 테이블에 대해 `ANALYZE` 명령을 실행하지 않습니다. 상속 부모는 부모 자체가 변경된 경우에만 analyze됩니다. 자식 테이블의 변경은 부모 테이블의 자동 analyze를 실행시키지 않습니다. 쿼리를 제대로 계획하기 위해 부모 테이블의 통계가 필요하다면, 통계를 최신으로 유지하도록 그 테이블에 대해 주기적으로 수동 `ANALYZE`를 실행해야 합니다.

## 24.1.4. 가시성 맵 업데이트하기 {#VACUUM-FOR-VISIBILITY-MAP}

vacuum은 모든 활성 트랜잭션(그리고 페이지가 다시 수정될 때까지의 모든 미래 트랜잭션)에 보이는 것으로 알려진 튜플만 들어 있는 페이지를 추적하기 위해 각 테이블의 [가시성 맵](https://www.postgresql.org/docs/19/storage-vm.html)을 유지합니다. 여기에는 두 가지 목적이 있습니다. 첫째, 정리할 것이 없으므로 vacuum 자체가 다음 실행에서 이런 페이지를 건너뛸 수 있습니다.

둘째, PostgreSQL이 기반 테이블을 참조하지 않고 인덱스만 사용하여 일부 쿼리에 답할 수 있게 합니다. PostgreSQL 인덱스에는 튜플 가시성 정보가 없으므로, 일반 인덱스 스캔은 현재 트랜잭션에 보여야 하는지 확인하기 위해 일치하는 각 인덱스 항목의 힙 튜플을 가져옵니다. 반면 [*인덱스 전용 스캔*](indexes-index-only-scans.md)은 먼저 가시성 맵을 확인합니다. 페이지의 모든 튜플이 보이는 것으로 알려져 있으면 힙에서 가져오는 것을 건너뛸 수 있습니다. 이는 가시성 맵이 디스크 접근을 막을 수 있는 큰 데이터 집합에서 가장 유용합니다. 가시성 맵은 힙보다 훨씬 작으므로 힙이 매우 클 때도 쉽게 캐시할 수 있습니다.

## 24.1.5. 트랜잭션 ID 순환 장애 막기 {#VACUUM-FOR-WRAPAROUND}

PostgreSQL의 [MVCC](mvcc-intro.md) 트랜잭션 의미 체계는 트랜잭션 ID(XID) 번호를 비교할 수 있다는 데 의존합니다. 삽입 XID가 현재 트랜잭션의 XID보다 큰 행 버전은 "미래에" 있으며 현재 트랜잭션에 보이지 않아야 합니다. 하지만 트랜잭션 ID의 크기는 제한되어 있으므로(32비트), 오랫동안 실행되는 클러스터(40억 트랜잭션 초과)는 *트랜잭션 ID 순환*을 겪게 됩니다. XID 카운터가 0으로 되돌아가고, 갑자기 과거에 있던 트랜잭션이 미래에 있는 것처럼 보입니다. 즉 그 출력이 보이지 않게 됩니다. 한마디로 재앙적인 데이터 손실입니다. (실제로 데이터는 여전히 있지만 접근할 수 없다면 별 위안이 되지 않습니다.) 이를 피하려면 모든 데이터베이스의 모든 테이블을 적어도 20억 트랜잭션마다 한 번 vacuum해야 합니다.

주기적인 vacuum이 이 문제를 해결하는 이유는, `VACUUM`이 행을 *동결된* 것으로 표시하여, 삽입한 트랜잭션의 효과가 현재와 미래의 모든 트랜잭션에 확실히 보일 만큼 충분히 먼 과거에 커밋된 트랜잭션이 행을 삽입했음을 나타내기 때문입니다. 일반 XID는 모듈로 2<sup>32</sup> 산술을 사용하여 비교합니다. 이는 모든 일반 XID에 대해 "더 오래된" XID가 20억 개, "더 새로운" XID가 20억 개 있다는 뜻입니다. 다르게 말하면 일반 XID 공간은 끝점이 없는 원형입니다. 따라서 특정한 일반 XID로 행 버전이 만들어지면, 어떤 일반 XID에 대해 이야기하든 다음 20억 트랜잭션 동안 그 행 버전은 "과거에" 있는 것으로 보입니다. 20억이 넘는 트랜잭션이 지난 후에도 행 버전이 여전히 존재하면 갑자기 미래에 있는 것으로 보입니다. 이를 막기 위해 PostgreSQL은 특수 XID인 `FrozenTransactionId`를 예약해 두며, 이는 일반 XID 비교 규칙을 따르지 않고 항상 모든 일반 XID보다 오래된 것으로 간주됩니다. 동결된 행 버전은 삽입한 XID가 `FrozenTransactionId`인 것처럼 취급되므로, 순환 문제와 관계없이 모든 일반 트랜잭션에 "과거에" 있는 것으로 보이며, 이런 행 버전은 삭제될 때까지 얼마나 오래 걸리든 유효합니다.

!!! note "Note"

    9.4 이전의 PostgreSQL 버전에서는 행의 삽입 XID를 실제로 `FrozenTransactionId`로 바꾸어 동결을 구현했으며, 이는 행의 `xmin` 시스템 열에 보였습니다. 새 버전은 플래그 비트만 설정하고, 조사에 사용할 수 있도록 행의 원래 `xmin`을 보존합니다. 하지만 9.4 이전 버전에서 pg_upgrade한 데이터베이스에서는 `xmin`이 `FrozenTransactionId`(2)인 행을 여전히 찾을 수 있습니다.

    또한 시스템 카탈로그에는 initdb의 첫 단계에서 삽입되었음을 나타내는, `xmin`이 `BootstrapTransactionId`(1)인 행이 있을 수 있습니다. `FrozenTransactionId`와 마찬가지로 이 특수 XID는 모든 일반 XID보다 오래된 것으로 취급됩니다.

[vacuum_freeze_min_age](runtime-config-vacuum.md#GUC-VACUUM-FREEZE-MIN-AGE)는 XID 값이 얼마나 오래되어야 그 XID를 가진 행을 동결할지 제어합니다. 이 설정을 높이면 동결될 행이 곧 다시 수정될 경우 불필요한 작업을 피할 수 있지만, 이 설정을 낮추면 테이블을 다시 vacuum해야 할 때까지 지날 수 있는 트랜잭션 수가 늘어납니다.

`VACUUM`은 [가시성 맵](https://www.postgresql.org/docs/19/storage-vm.html)을 사용하여 테이블의 어떤 페이지를 스캔해야 하는지 판단합니다. 일반적으로 죽은 행 버전이 없는 페이지는, 그 페이지에 오래된 XID 값을 가진 행 버전이 여전히 있을 수 있더라도 건너뜁니다. 따라서 일반 `VACUUM`이 항상 테이블의 모든 오래된 행 버전을 동결하는 것은 아닙니다. 그런 경우 `VACUUM`은 결국 *적극적인 vacuum*을 수행해야 합니다. 이는 전체 가시 상태이지만 전체 동결 상태는 아닌 페이지에 있는 것을 포함하여, 조건에 맞는 동결되지 않은 모든 XID와 MXID 값을 동결합니다.

테이블에 전체 가시 상태이지만 전체 동결 상태는 아닌 페이지가 쌓이고 있으면, 일반 vacuum은 건너뛸 수 있는 페이지를 동결하기 위해 스캔하기로 선택할 수 있습니다. 그렇게 하면 다음 적극적인 vacuum이 스캔해야 하는 페이지 수가 줄어듭니다. 이를 *조기 스캔된* 페이지라고 합니다. [vacuum_max_eager_freeze_failure_rate](runtime-config-vacuum.md#GUC-VACUUM-MAX-EAGER-FREEZE-FAILURE-RATE)를 높여 더 많은 전체 가시 페이지를 동결하려고 시도하도록 조기 스캔을 조정할 수 있습니다. 조기 스캔이 전체 가시 상태이지만 전체 동결 상태는 아닌 페이지의 수를 최소로 유지했더라도, 대부분의 테이블에는 여전히 주기적인 적극적 vacuum이 필요합니다. 하지만 조기에 동결하는 데 성공한 페이지는 적극적인 vacuum 중에 건너뛸 수 있으므로, 조기 동결은 적극적인 vacuum의 오버헤드를 최소화할 수 있습니다.

[vacuum_freeze_table_age](runtime-config-vacuum.md#GUC-VACUUM-FREEZE-TABLE-AGE)는 테이블을 언제 적극적으로 vacuum할지 제어합니다. 마지막으로 그런 스캔을 한 후 지난 트랜잭션 수가 `vacuum_freeze_table_age`에서 `vacuum_freeze_min_age`를 뺀 값보다 크면, 전체 가시 상태이지만 전체 동결 상태는 아닌 모든 페이지를 스캔합니다. `vacuum_freeze_table_age`를 0으로 설정하면 `VACUUM`이 항상 적극적인 전략을 사용하도록 강제합니다.

테이블을 vacuum하지 않고 둘 수 있는 최대 시간은 20억 트랜잭션에서 마지막 적극적인 vacuum 시점의 `vacuum_freeze_min_age` 값을 뺀 것입니다. 이보다 오래 vacuum하지 않으면 데이터 손실이 발생할 수 있습니다. 이런 일이 일어나지 않도록, 구성 매개변수 [autovacuum_freeze_max_age](runtime-config-vacuum.md#GUC-AUTOVACUUM-FREEZE-MAX-AGE)로 지정한 나이보다 오래된 XID를 가진 동결되지 않은 행이 있을 수 있는 모든 테이블에 autovacuum이 호출됩니다. (autovacuum이 비활성화되어 있어도 이렇게 됩니다.)

이는 다른 방식으로 테이블을 vacuum하지 않으면, 대략 `autovacuum_freeze_max_age`에서 `vacuum_freeze_min_age`를 뺀 트랜잭션마다 한 번씩 autovacuum이 호출된다는 것을 의미합니다. 공간 회수를 위해 정기적으로 vacuum하는 테이블에서는 별로 중요하지 않습니다. 하지만 정적 테이블(삽입은 받지만 업데이트나 삭제는 없는 테이블 포함)은 공간 회수를 위해 vacuum할 필요가 없으므로, 매우 큰 정적 테이블에서는 강제되는 autovacuum 사이의 간격을 최대화하려고 하는 것이 유용할 수 있습니다. 분명히 `autovacuum_freeze_max_age`를 늘리거나 `vacuum_freeze_min_age`를 줄여 이를 달성할 수 있습니다.

`vacuum_freeze_table_age`의 유효한 최댓값은 0.95 \* `autovacuum_freeze_max_age`이며, 그보다 높게 설정하면 최댓값으로 제한됩니다. `autovacuum_freeze_max_age`보다 높은 값은 의미가 없습니다. 어차피 그 시점에 순환 방지 autovacuum이 시작되기 때문이며, 0.95를 곱하는 것은 그 전에 수동 `VACUUM`을 실행할 여유를 남기기 위한 것입니다. 경험적으로 `vacuum_freeze_table_age`는 `autovacuum_freeze_max_age`보다 약간 낮은 값으로 설정하여, 정기적으로 예약된 `VACUUM`이나 일반적인 삭제와 업데이트 활동으로 시작된 autovacuum이 그 사이에 실행될 만큼 충분한 간격을 두어야 합니다. 너무 가깝게 설정하면 공간을 회수하기 위해 최근에 테이블을 vacuum했더라도 순환 방지 autovacuum이 발생할 수 있고, 값이 낮으면 적극적인 vacuum이 더 자주 발생합니다.

`autovacuum_freeze_max_age`(그리고 이와 함께 `vacuum_freeze_table_age`)를 늘리는 것의 유일한 단점은 데이터베이스 클러스터의 `pg_xact`와 `pg_commit_ts` 하위 디렉터리가 더 많은 공간을 차지한다는 것입니다. `autovacuum_freeze_max_age` 한계까지 거슬러 올라가는 모든 트랜잭션의 커밋 상태와 (`track_commit_timestamp`가 활성화된 경우) 타임스탬프를 저장해야 하기 때문입니다. 커밋 상태는 트랜잭션마다 2비트를 사용하므로, `autovacuum_freeze_max_age`를 허용되는 최댓값인 20억으로 설정하면 `pg_xact`는 약 0.5기가바이트, `pg_commit_ts`는 약 20GB까지 커질 것으로 예상할 수 있습니다. 전체 데이터베이스 크기에 비해 이것이 사소하다면 `autovacuum_freeze_max_age`를 허용되는 최댓값으로 설정하는 것이 좋습니다. 그렇지 않으면 `pg_xact`와 `pg_commit_ts` 저장소에 허용할 수 있는 크기에 따라 설정하세요. (기본값인 2억 트랜잭션은 약 50MB의 `pg_xact` 저장소와 약 2GB의 `pg_commit_ts` 저장소에 해당합니다.)

`vacuum_freeze_min_age`를 줄이는 것의 단점 중 하나는 `VACUUM`이 쓸모없는 작업을 하게 될 수 있다는 것입니다. 행이 곧 수정되면(새 XID를 얻게 되면) 행 버전을 동결하는 것은 시간 낭비입니다. 따라서 더 이상 변경될 가능성이 작아질 때까지 행이 동결되지 않도록 설정을 충분히 크게 해야 합니다.

데이터베이스에서 가장 오래된 동결되지 않은 XID의 나이를 추적하기 위해, `VACUUM`은 시스템 테이블 `pg_class`와 `pg_database`에 XID 통계를 저장합니다. 특히 테이블의 `pg_class` 행에 있는 `relfrozenxid` 열에는, `relfrozenxid`를 성공적으로 전진시킨 가장 최근 `VACUUM`(일반적으로 가장 최근의 적극적인 VACUUM)이 끝난 시점에 남아 있던 가장 오래된 동결되지 않은 XID가 들어 있습니다. 마찬가지로 데이터베이스의 `pg_database` 행에 있는 `datfrozenxid` 열은 그 데이터베이스에 나타나는 동결되지 않은 XID의 하한입니다. 이는 단순히 데이터베이스 안의 테이블별 `relfrozenxid` 값의 최솟값입니다. 이 정보를 살펴보는 편리한 방법은 다음과 같은 쿼리를 실행하는 것입니다.

```sql
SELECT c.oid::regclass AS table_name,
       greatest(age(c.relfrozenxid), age(t.relfrozenxid)) AS age
FROM pg_class c
LEFT JOIN pg_class t ON c.reltoastrelid = t.oid
WHERE c.relkind IN ('r', 'm');

SELECT datname, age(datfrozenxid) FROM pg_database;
```

`age` 열은 기준 XID부터 현재 트랜잭션의 XID까지의 트랜잭션 수를 측정합니다.

!!! tip "Tip"

    `VACUUM` 명령의 `VERBOSE` 매개변수를 지정하면 `VACUUM`은 테이블에 대한 여러 통계를 출력합니다. 여기에는 `relfrozenxid`와 `relminmxid`가 어떻게 전진했는지에 대한 정보와 새로 동결된 페이지 수가 포함됩니다. autovacuum 로깅([log_autovacuum_min_duration](runtime-config-logging.md#GUC-LOG-AUTOVACUUM-MIN-DURATION)으로 제어)이 autovacuum이 실행한 `VACUUM` 작업을 보고할 때도 같은 세부 정보가 서버 로그에 나타납니다.

`VACUUM`은 대체로 마지막 vacuum 이후 수정된 페이지를 스캔하지만, 전체 가시 상태이지만 전체 동결 상태는 아닌 일부 페이지를 동결하기 위해 조기에 스캔할 수도 있습니다. 하지만 `relfrozenxid`는 동결되지 않은 XID가 있을 수 있는 테이블의 모든 페이지를 스캔했을 때만 전진합니다. 이는 `relfrozenxid`가 `vacuum_freeze_table_age` 트랜잭션보다 오래되었을 때, `VACUUM`의 `FREEZE` 옵션을 사용했을 때, 또는 아직 전체 동결 상태가 아닌 모든 페이지에서 마침 죽은 행 버전을 제거하기 위한 vacuum이 필요할 때 일어납니다. `VACUUM`이 테이블에서 아직 전체 동결 상태가 아닌 모든 페이지를 스캔하면, `age(relfrozenxid)`를 사용된 `vacuum_freeze_min_age` 설정보다 약간 큰 값(`VACUUM`이 시작된 후 시작된 트랜잭션 수만큼 큼)으로 설정하게 됩니다. `VACUUM`은 `relfrozenxid`를 테이블에 남아 있는 가장 오래된 XID로 설정하므로, 최종 값이 엄밀히 필요한 것보다 훨씬 최근일 수 있습니다. `autovacuum_freeze_max_age`에 도달할 때까지 테이블에 `relfrozenxid`를 전진시키는 `VACUUM`이 실행되지 않으면, 곧 그 테이블에 autovacuum이 강제됩니다.

어떤 이유로 autovacuum이 테이블에서 오래된 XID를 지우지 못하면, 데이터베이스의 가장 오래된 XID가 순환 지점까지 1억 트랜잭션 남은 지점에 도달했을 때 시스템은 다음과 같은 경고 메시지를 내보내기 시작합니다.

```text
WARNING:  database "mydb" must be vacuumed within 99985967 transactions
DETAIL:  Approximately 4.66% of transaction ID space remains before wraparound.
HINT:  To avoid transaction ID assignment failures, execute a database-wide VACUUM in that database.
```

(힌트에서 제안하듯이 수동 `VACUUM`으로 문제가 해결됩니다. 하지만 `VACUUM`은 슈퍼유저가 수행해야 한다는 점에 유의하세요. 그렇지 않으면 시스템 카탈로그를 처리하지 못하므로 데이터베이스의 `datfrozenxid`를 전진시킬 수 없습니다.) 이 경고를 무시하면, 순환까지 남은 트랜잭션이 3백만 개 미만이 되었을 때 시스템은 새 XID 할당을 거부합니다.

```text
ERROR:  database is not accepting commands that assign new transaction IDs to avoid wraparound data loss in database "mydb"
HINT:  Execute a database-wide VACUUM in that database.
```

이 상태에서 이미 진행 중인 트랜잭션은 계속할 수 있지만 읽기 전용 트랜잭션만 시작할 수 있습니다. 데이터베이스 레코드를 수정하거나 릴레이션을 잘라 내는 작업은 실패합니다. `VACUUM` 명령은 여전히 정상적으로 실행할 수 있습니다. 이전 릴리스에서 때때로 권장했던 것과 달리, 정상 작동을 복원하기 위해 postmaster를 중지하거나 단일 사용자 모드로 들어갈 필요가 없으며 바람직하지도 않다는 점에 유의하세요. 대신 다음 단계를 따르세요.

1.  오래된 준비된 트랜잭션을 해결합니다. [`pg_prepared_xacts`](https://www.postgresql.org/docs/19/view-pg-prepared-xacts.html)에서 `age(transactionid)`가 큰 행을 확인하여 찾을 수 있습니다. 이런 트랜잭션은 커밋하거나 롤백해야 합니다.

2.  오래 실행 중인 열린 트랜잭션을 끝냅니다. [`pg_stat_activity`](monitoring-stats.md#MONITORING-PG-STAT-ACTIVITY-VIEW)에서 `age(backend_xid)`나 `age(backend_xmin)`이 큰 행을 확인하여 찾을 수 있습니다. 이런 트랜잭션은 커밋하거나 롤백해야 하며, 또는 `pg_terminate_backend`를 사용하여 세션을 종료할 수 있습니다.

3.  오래된 복제 슬롯을 모두 삭제합니다. [`pg_replication_slots`](https://www.postgresql.org/docs/19/view-pg-replication-slots.html)를 사용하여 `age(xmin)`이나 `age(catalog_xmin)`이 큰 슬롯을 찾습니다. 많은 경우 이런 슬롯은 더 이상 존재하지 않거나 오랫동안 중단된 서버로의 복제를 위해 생성된 것입니다. 여전히 존재하며 그 슬롯에 연결을 시도할 수 있는 서버의 슬롯을 삭제하면 그 복제본을 다시 구축해야 할 수 있습니다.

4.  대상 데이터베이스에서 `VACUUM`을 실행합니다. 데이터베이스 전체에 대한 `VACUUM`이 가장 간단합니다. 필요한 시간을 줄이기 위해 `relminxid`가 가장 오래된 테이블에 수동 `VACUUM` 명령을 실행할 수도 있습니다. 이 상황에서는 `VACUUM FULL`을 사용하지 마세요. XID가 필요하므로 실패하며, 슈퍼유저 모드에서는 실패하는 대신 XID를 소비하여 트랜잭션 ID 순환의 위험을 높입니다. `VACUUM FREEZE`도 사용하지 마세요. 정상 작동을 복원하는 데 필요한 최소한의 작업보다 많은 작업을 하기 때문입니다.

5.  정상 작동이 복원되면, 향후 문제를 피하기 위해 대상 데이터베이스에서 autovacuum이 올바르게 구성되어 있는지 확인하세요.

!!! note "Note"

    이전 버전에서는 때때로 postmaster를 중지하고 단일 사용자 모드에서 데이터베이스를 `VACUUM`해야 했습니다. 일반적인 상황에서는 더 이상 필요하지 않으며, 시스템을 중단해야 하므로 가능하면 피해야 합니다. 또한 데이터 손실을 막도록 설계된 트랜잭션 ID 순환 안전장치를 비활성화하므로 더 위험합니다. 이 상황에서 단일 사용자 모드를 사용할 유일한 이유는 필요 없는 테이블을 `VACUUM`하지 않아도 되도록 `TRUNCATE`하거나 `DROP`하려는 경우입니다. 3백만 트랜잭션의 안전 여유는 관리자가 이렇게 할 수 있도록 존재합니다. 단일 사용자 모드 사용에 대한 자세한 내용은 [postgres](app-postgres.md) 레퍼런스 페이지를 참고하세요.

### 24.1.5.1. 멀티트랜잭션과 순환 {#VACUUM-FOR-MULTIXACT-WRAPAROUND}

*멀티트랜잭션 ID*는 여러 트랜잭션의 행 잠금을 지원하는 데 사용됩니다. 튜플 헤더에는 잠금 정보를 저장할 공간이 제한되어 있으므로, 둘 이상의 트랜잭션이 동시에 행을 잠글 때마다 그 정보는 "다중 트랜잭션 ID", 줄여서 멀티트랜잭션 ID로 인코딩됩니다. 특정 멀티트랜잭션 ID에 어떤 트랜잭션 ID가 포함되어 있는지에 대한 정보는 `pg_multixact` 하위 디렉터리에 별도로 저장되며, 튜플 헤더의 `xmax` 필드에는 멀티트랜잭션 ID만 나타납니다. 트랜잭션 ID와 마찬가지로 멀티트랜잭션 ID도 32비트 카운터와 그에 해당하는 저장소로 구현되므로, 세심한 나이 관리, 저장소 정리, 순환 처리가 필요합니다. 각 멀티트랜잭션의 멤버 목록을 담는 별도의 저장 영역이 있으며, 이 영역은 순환할 수 없지만 디스크 사용량을 통제하기 위해 역시 관리해야 합니다. [표 9.85](functions-info.md#FUNCTIONS-PG-SNAPSHOT)에서 설명하는 시스템 함수 `pg_get_multixact_members()`를 사용하여 멀티트랜잭션 ID와 연결된 트랜잭션 ID를 살펴볼 수 있습니다.

`VACUUM`은 테이블의 어떤 부분을 스캔할 때마다, [vacuum_multixact_freeze_min_age](runtime-config-vacuum.md#GUC-VACUUM-MULTIXACT-FREEZE-MIN-AGE)보다 오래된 멀티트랜잭션 ID를 만나면 모두 다른 값으로 바꿉니다. 이 값은 0 값, 단일 트랜잭션 ID 또는 더 새로운 멀티트랜잭션 ID일 수 있습니다. 각 테이블에 대해 `pg_class.relminmxid`는 그 테이블의 튜플에 여전히 나타날 수 있는 가장 오래된 멀티트랜잭션 ID를 저장합니다. 이 값이 [vacuum_multixact_freeze_table_age](runtime-config-vacuum.md#GUC-VACUUM-MULTIXACT-FREEZE-TABLE-AGE)보다 오래되면 적극적인 vacuum이 강제됩니다. 앞 절에서 설명했듯이 적극적인 vacuum은 전체 동결 상태로 알려진 페이지만 건너뛴다는 뜻입니다. `pg_class.relminmxid`에 `mxid_age()`를 사용하여 나이를 알 수 있습니다.

적극적인 `VACUUM`은 무엇 때문에 일어나든 테이블의 `relminmxid`를 전진시킬 수 있음이 *보장됩니다*. 결국 모든 데이터베이스의 모든 테이블이 스캔되고 가장 오래된 멀티트랜잭션 값이 전진하면, 오래된 멀티트랜잭션의 디스크 저장소를 제거할 수 있습니다.

안전장치로서, 멀티트랜잭션 나이가 [autovacuum_multixact_freeze_max_age](runtime-config-vacuum.md#GUC-AUTOVACUUM-MULTIXACT-FREEZE-MAX-AGE)보다 큰 모든 테이블에 적극적인 vacuum 스캔이 일어납니다. 명목상 autovacuum이 비활성화되어 있어도 적극적인 스캔은 일어납니다. 또한 생성된 멀티트랜잭션 멤버 항목의 수가 약 20억 개(`pg_multixact/members` 디렉터리에서 대략 10GB를 차지)를 초과하면, 멀티트랜잭션 나이가 가장 많은 테이블부터 시작하여 모든 테이블에 적극적인 vacuum 스캔이 더 자주 일어납니다.

[표 9.85](functions-info.md#FUNCTIONS-PG-SNAPSHOT)에서 설명하는 `pg_get_multixact_stats()` 함수를 사용하면 멀티트랜잭션 할당과 사용 패턴을 실시간으로 모니터링할 수 있습니다. 예를 들면 다음과 같습니다.

```text
=# SELECT *, pg_size_pretty(members_size) members_size_pretty
     FROM pg_catalog.pg_get_multixact_stats();
 num_mxids | num_members | members_size | oldest_multixact | members_size_pretty
-----------+-------------+--------------+------------------+---------------------
 311740299 |  2785241176 |  13926205880 |                2 | 13 GB
(1 row)
```

이 출력은 멀티트랜잭션 활동이 상당한 시스템을 보여 줍니다. 약 3억 1,200만 개의 멀티트랜잭션 ID와 13GB의 저장 공간을 사용하는 약 28억 개의 멤버 항목이 있습니다. `num_mxids`의 급증은 여러 세션이 외래 키 검사가 있는 `UPDATE` 문을 실행하거나, 동시 `SELECT FOR SHARE` 작업이 있거나, 잠금 경합을 일으키는 세이브포인트를 자주 사용하고 있음을 나타낼 수 있습니다. `num_members`가 증가하는 동안 `oldest_multixact` 값이 변하지 않으면, 오래 실행되는 트랜잭션이 정리를 막고 있거나 autovacuum이 워크로드를 따라가지 못하고 있음을 나타낼 수 있습니다.

XID의 경우와 비슷하게, autovacuum이 테이블에서 오래된 MXID를 지우지 못하면 데이터베이스의 가장 오래된 MXID가 순환 지점까지 1억 트랜잭션 남은 지점에 도달했을 때 시스템이 경고 메시지를 내보내기 시작합니다. 그리고 XID의 경우와 마찬가지로 이 경고를 무시하면, 순환까지 남은 MXID가 3백만 개 미만이 되었을 때 시스템은 새 MXID 생성을 거부합니다.

MXID가 고갈되었을 때도 XID가 고갈되었을 때와 거의 같은 방법으로 정상 작동을 복원할 수 있습니다. 앞 절의 같은 단계를 따르되 다음과 같은 차이가 있습니다.

1.  멀티트랜잭션에 나타날 가능성이 없는 실행 중인 트랜잭션과 준비된 트랜잭션은 무시할 수 있습니다.

2.  트랜잭션 ID 순환과 달리 복제 슬롯은 멀티트랜잭션 정리를 직접 막지 않습니다. 따라서 오래된 복제 슬롯을 삭제하는 것은 보통 멀티트랜잭션 ID 순환 문제를 해결하는 것과 관련이 없습니다.

3.  MXID 정보는 `pg_stat_activity` 같은 시스템 뷰에 직접 보이지 않습니다. 하지만 오래된 XID를 찾는 것은 여전히 어떤 트랜잭션이 MXID 순환 문제를 일으키는지 판단하는 좋은 방법입니다.

4.  XID가 고갈되면 모든 쓰기 트랜잭션이 차단되지만, MXID가 고갈되면 일부 쓰기 트랜잭션, 구체적으로 MXID가 필요한 행 잠금과 관련된 트랜잭션만 차단됩니다.

## 24.1.6. autovacuum 데몬 {#AUTOVACUUM}

PostgreSQL에는 *autovacuum*이라는, 선택 사항이지만 강력히 권장되는 기능이 있습니다. 목적은 `VACUUM`과 `ANALYZE` 명령의 실행을 자동화하는 것입니다. 활성화되면 autovacuum은 많은 수의 튜플이 삽입, 업데이트 또는 삭제된 테이블이 있는지 검사합니다. 이 검사는 통계 수집 기능을 사용하므로, [track_counts](runtime-config-statistics.md#GUC-TRACK-COUNTS)가 `true`로 설정되어 있지 않으면 autovacuum을 사용할 수 없습니다. 기본 구성에서는 autovacuum이 활성화되어 있고 관련 구성 매개변수가 적절하게 설정되어 있습니다.

"autovacuum 데몬"은 실제로 여러 프로세스로 이루어져 있습니다. *autovacuum 시작 프로세스*(launcher)라는 영구적인 데몬 프로세스가 모든 데이터베이스에 대한 *autovacuum 워커* 프로세스를 시작하는 일을 담당합니다. 시작 프로세스는 시간에 걸쳐 작업을 분산하며, [autovacuum_naptime](runtime-config-vacuum.md#GUC-AUTOVACUUM-NAPTIME)초마다 각 데이터베이스 안에서 워커 하나를 시작하려고 시도합니다. (따라서 설치에 데이터베이스가 `N`개 있으면 `autovacuum_naptime`/`N`초마다 새 워커가 시작됩니다.) 최대 [autovacuum_max_workers](runtime-config-vacuum.md#GUC-AUTOVACUUM-MAX-WORKERS)개의 워커 프로세스가 동시에 실행될 수 있습니다. 처리할 데이터베이스가 `autovacuum_max_workers`개보다 많으면, 첫 번째 워커가 끝나는 대로 다음 데이터베이스를 처리합니다. 각 워커 프로세스는 자신의 데이터베이스 안에 있는 각 테이블을 검사하고 필요에 따라 `VACUUM`이나 `ANALYZE`를 실행합니다. [log_autovacuum_min_duration](runtime-config-logging.md#GUC-LOG-AUTOVACUUM-MIN-DURATION)과 [log_autoanalyze_min_duration](runtime-config-logging.md#GUC-LOG-AUTOANALYZE-MIN-DURATION)을 설정하여 autovacuum 워커의 활동을 모니터링할 수 있습니다.

짧은 시간 안에 여러 큰 테이블이 모두 vacuum 대상이 되면, 모든 autovacuum 워커가 오랫동안 그 테이블들을 vacuum하느라 바쁠 수 있습니다. 그러면 워커를 사용할 수 있게 될 때까지 다른 테이블과 데이터베이스가 vacuum되지 않습니다. 한 데이터베이스에 있을 수 있는 워커 수에는 제한이 없지만, 워커는 다른 워커가 이미 수행한 작업을 반복하지 않으려고 합니다. 실행 중인 워커의 수는 [max_connections](runtime-config-connection.md#GUC-MAX-CONNECTIONS)나 [superuser_reserved_connections](runtime-config-connection.md#GUC-SUPERUSER-RESERVED-CONNECTIONS) 제한에 포함되지 않는다는 점에 유의하세요.

`relfrozenxid` 값이 [autovacuum_freeze_max_age](runtime-config-vacuum.md#GUC-AUTOVACUUM-FREEZE-MAX-AGE) 트랜잭션보다 오래된 테이블은 항상 vacuum합니다(저장소 매개변수로 최대 동결 나이를 수정한 테이블에도 적용됩니다. 아래를 참고하세요). 그렇지 않으면 마지막 `VACUUM` 이후 쓸모없게 된 튜플의 수가 "vacuum 임계값"을 초과할 때 테이블을 vacuum합니다. vacuum 임계값은 다음과 같이 정의됩니다.

```sql
vacuum threshold = Minimum(vacuum max threshold, vacuum base threshold + vacuum scale factor * number of tuples)
```

여기서 vacuum 최대 임계값은 [autovacuum_vacuum_max_threshold](runtime-config-vacuum.md#GUC-AUTOVACUUM-VACUUM-MAX-THRESHOLD), vacuum 기본 임계값은 [autovacuum_vacuum_threshold](runtime-config-vacuum.md#GUC-AUTOVACUUM-VACUUM-THRESHOLD), vacuum 비율 인자는 [autovacuum_vacuum_scale_factor](runtime-config-vacuum.md#GUC-AUTOVACUUM-VACUUM-SCALE-FACTOR)이고, 튜플 수는 `pg_class.reltuples`입니다.

마지막 vacuum 이후 삽입된 튜플의 수가 정의된 삽입 임계값을 초과해도 테이블을 vacuum합니다. 삽입 임계값은 다음과 같이 정의됩니다.

```sql
vacuum insert threshold = vacuum base insert threshold + vacuum insert scale factor * number of tuples * percent of table not frozen
```

여기서 vacuum 삽입 기본 임계값은 [autovacuum_vacuum_insert_threshold](runtime-config-vacuum.md#GUC-AUTOVACUUM-VACUUM-INSERT-THRESHOLD), vacuum 삽입 비율 인자는 [autovacuum_vacuum_insert_scale_factor](runtime-config-vacuum.md#GUC-AUTOVACUUM-VACUUM-INSERT-SCALE-FACTOR), 튜플 수는 `pg_class.reltuples`이고, 테이블에서 동결되지 않은 비율은 `1 - pg_class.relallfrozen / pg_class.relpages`입니다. 이런 vacuum을 수행하면 테이블의 일부를 *전체 가시*로 표시할 수 있고 튜플을 동결할 수도 있어, 이후 vacuum에 필요한 작업이 줄어들 수 있습니다. `INSERT` 작업은 받지만 `UPDATE`/`DELETE` 작업은 없거나 거의 없는 테이블에서는, 더 이른 vacuum이 튜플을 동결할 수 있도록 테이블의 [autovacuum_freeze_min_age](sql-createtable.md#RELOPTION-AUTOVACUUM-FREEZE-MIN-AGE)를 낮추는 것이 유익할 수 있습니다. 쓸모없는 튜플의 수와 삽입된 튜플의 수는 누적 통계 시스템에서 얻으며, 이는 각 `UPDATE`, `DELETE`, `INSERT` 작업이 업데이트하는 최종적으로 일관된 카운트입니다. 테이블의 `relfrozenxid` 값이 `vacuum_freeze_table_age` 트랜잭션보다 오래되면, 오래된 튜플을 동결하고 `relfrozenxid`를 전진시키기 위해 적극적인 vacuum을 수행합니다.

analyze에도 비슷한 조건을 사용합니다. 다음과 같이 정의된 임계값을

```sql
analyze threshold = analyze base threshold + analyze scale factor * number of tuples
```

마지막 `ANALYZE` 이후 삽입, 업데이트 또는 삭제된 튜플의 총수와 비교합니다.

파티션된 테이블은 튜플을 직접 저장하지 않으므로 autovacuum이 처리하지 않습니다. (autovacuum은 테이블 파티션은 다른 테이블과 똑같이 처리합니다.) 불행히도 이는 autovacuum이 파티션된 테이블에 `ANALYZE`를 실행하지 않는다는 뜻이며, 파티션된 테이블 통계를 참조하는 쿼리의 플랜이 최적이 아니게 될 수 있습니다. 파티션된 테이블에 처음 데이터를 채울 때와, 파티션의 데이터 분포가 크게 변할 때마다 수동으로 `ANALYZE`를 실행하여 이 문제를 우회할 수 있습니다.

autovacuum은 임시 테이블에 접근할 수 없습니다. 따라서 세션의 SQL 명령을 통해 적절한 vacuum과 analyze 작업을 수행해야 합니다.

기본 임계값과 비율 인자는 `postgresql.conf`에서 가져오지만, 테이블별로 이를(그리고 다른 많은 autovacuum 제어 매개변수를) 재정의할 수 있습니다. 자세한 내용은 [저장소 매개변수](sql-createtable.md#SQL-CREATETABLE-STORAGE-PARAMETERS)를 참고하세요. 테이블의 저장소 매개변수로 설정을 변경했으면 그 테이블을 처리할 때 그 값을 사용하고, 그렇지 않으면 전역 설정을 사용합니다. 전역 설정에 대한 자세한 내용은 [19.10.1절](runtime-config-vacuum.md#RUNTIME-CONFIG-AUTOVACUUM)을 참고하세요.

여러 워커가 실행 중일 때 autovacuum 비용 지연 매개변수([19.10.2절](runtime-config-vacuum.md#RUNTIME-CONFIG-RESOURCE-VACUUM-COST) 참고)는 실행 중인 모든 워커 사이에 "균형 있게 배분"되므로, 실제로 실행 중인 워커 수와 관계없이 시스템에 미치는 총 I/O 영향이 같습니다. 하지만 테이블별 저장소 매개변수 `autovacuum_vacuum_cost_delay`나 `autovacuum_vacuum_cost_limit`이 설정된 테이블을 처리하는 워커는 균형 알고리즘에서 고려되지 않습니다. [병렬 vacuum](#PARALLEL-VACUUM)의 경우 리더와 그 병렬 워커는 같은 비용 지연을 사용하지만 비용 제한은 공유합니다. 리더 워커에서 이 매개변수 중 하나가 변경되면, 새 매개변수 값을 모든 병렬 워커에 전파합니다.

일반적으로 autovacuum 워커는 다른 명령을 차단하지 않습니다. 프로세스가 autovacuum이 보유한 `SHARE UPDATE EXCLUSIVE` 잠금과 충돌하는 잠금을 획득하려고 하면, 잠금 획득이 autovacuum을 중단시킵니다. 충돌하는 잠금 모드는 [표 13.2](explicit-locking.md#TABLE-LOCK-COMPATIBILITY)를 참고하세요. 하지만 트랜잭션 ID 순환을 막기 위해 autovacuum이 실행 중이면(즉, `pg_stat_activity` 뷰의 autovacuum 쿼리 이름이 `(to prevent wraparound)`로 끝나거나 `pg_stat_progress_vacuum` 뷰의 `started_by` 열이 `autovacuum_wraparound` 값을 표시하면) autovacuum이 자동으로 중단되지 않습니다.

!!! warning "Warning"

    `SHARE UPDATE EXCLUSIVE` 잠금과 충돌하는 잠금을 획득하는 명령(예: ANALYZE)을 정기적으로 실행하면 사실상 autovacuum이 전혀 완료되지 못할 수 있습니다.

### 24.1.6.1. autovacuum의 우선순위 결정 {#AUTOVACUUM-PRIORITY}

autovacuum은 무엇을 처리할지 두 단계로 결정합니다. 먼저 데이터베이스를 선택한 다음, 그 데이터베이스 안에서 테이블을 선택합니다. autovacuum 시작 프로세스는 트랜잭션 ID 또는 멀티트랜잭션 ID 순환의 위험이 있는 데이터베이스를 우선하고, 그런 데이터베이스가 없으면 가장 오래전에 처리한 데이터베이스를 선택합니다. 예외적으로, 순환의 위험이 없는 한 연결이 없거나 마지막 통계 재설정 이후 활동이 없는 데이터베이스는 건너뜁니다.

데이터베이스 안에서 autovacuum 워커 프로세스는 vacuum이나 analyze가 필요한 테이블의 목록을 만들고 점수 체계를 사용하여 정렬합니다. vacuum이나 analyze에 중요한 여러 기준을 나타내는 몇 가지 구성 요소 점수의 최댓값을 취하여 각 테이블의 점수를 매깁니다. 구성 요소는 다음과 같습니다.

-   *트랜잭션 ID* 구성 요소는 테이블의 `pg_class.relfrozenxid` 필드의 트랜잭션 나이를 [autovacuum_freeze_max_age](runtime-config-vacuum.md#GUC-AUTOVACUUM-FREEZE-MAX-AGE)와 비교하여 측정합니다. 또한 나이가 [vacuum_failsafe_age](runtime-config-vacuum.md#GUC-VACUUM-FAILSAFE-AGE)를 넘으면 이 구성 요소가 크게 증가합니다. 이 구성 요소의 최종 값은 [autovacuum_freeze_score_weight](runtime-config-vacuum.md#GUC-AUTOVACUUM-FREEZE-SCORE-WEIGHT)로 조정할 수 있습니다. 이 매개변수의 값을 높이면 이 구성 요소가 적극적으로 증가하기 시작하는 나이도 낮아진다는 점에 유의하세요. 즉 값이 `1.0`보다 크면 증가하기 시작하는 나이를 그 값으로 나눕니다.

-   *멀티트랜잭션 ID* 구성 요소는 테이블의 `pg_class.relminmxid` 필드의 멀티트랜잭션 나이를 [autovacuum_multixact_freeze_max_age](runtime-config-vacuum.md#GUC-AUTOVACUUM-MULTIXACT-FREEZE-MAX-AGE)와 비교하여 측정합니다. 또한 나이가 [vacuum_multixact_failsafe_age](runtime-config-vacuum.md#GUC-VACUUM-MULTIXACT-FAILSAFE-AGE)를 넘거나 생성된 멀티트랜잭션 멤버 항목의 수가 약 20억 개를 초과하면([24.1.5.1절](#VACUUM-FOR-MULTIXACT-WRAPAROUND) 참고) 이 구성 요소가 크게 증가합니다. 이 구성 요소의 최종 값은 [autovacuum_multixact_freeze_score_weight](runtime-config-vacuum.md#GUC-AUTOVACUUM-MULTIXACT-FREEZE-SCORE-WEIGHT)로 조정할 수 있습니다. 이 매개변수의 값을 높이면 이 구성 요소가 적극적으로 증가하기 시작하는 나이도 낮아진다는 점에 유의하세요. 즉 값이 `1.0`보다 크면 증가하기 시작하는 나이를 그 값으로 나눕니다.

-   *vacuum* 구성 요소는 업데이트되거나 삭제된 튜플의 수를 [autovacuum_vacuum_threshold](runtime-config-vacuum.md#GUC-AUTOVACUUM-VACUUM-THRESHOLD), [autovacuum_vacuum_scale_factor](runtime-config-vacuum.md#GUC-AUTOVACUUM-VACUUM-SCALE-FACTOR), [autovacuum_vacuum_max_threshold](runtime-config-vacuum.md#GUC-AUTOVACUUM-VACUUM-MAX-THRESHOLD)로 계산한 임계값과 비교하여 측정합니다. 이 구성 요소의 최종 값은 [autovacuum_vacuum_score_weight](runtime-config-vacuum.md#GUC-AUTOVACUUM-VACUUM-SCORE-WEIGHT)로 조정할 수 있습니다.

-   *vacuum 삽입* 구성 요소는 삽입된 튜플의 수를 [autovacuum_vacuum_insert_threshold](runtime-config-vacuum.md#GUC-AUTOVACUUM-VACUUM-INSERT-THRESHOLD)와 [autovacuum_vacuum_insert_scale_factor](runtime-config-vacuum.md#GUC-AUTOVACUUM-VACUUM-INSERT-SCALE-FACTOR)로 계산한 임계값과 비교하여 측정합니다. 이 구성 요소의 최종 값은 [autovacuum_vacuum_insert_score_weight](runtime-config-vacuum.md#GUC-AUTOVACUUM-VACUUM-INSERT-SCORE-WEIGHT)로 조정할 수 있습니다.

-   *analyze* 구성 요소는 삽입, 업데이트 또는 삭제된 튜플의 수를 [autovacuum_analyze_threshold](runtime-config-vacuum.md#GUC-AUTOVACUUM-ANALYZE-THRESHOLD)와 [autovacuum_analyze_scale_factor](runtime-config-vacuum.md#GUC-AUTOVACUUM-ANALYZE-SCALE-FACTOR)로 계산한 임계값과 비교하여 측정합니다. 이 구성 요소의 최종 값은 [autovacuum_analyze_score_weight](runtime-config-vacuum.md#GUC-AUTOVACUUM-ANALYZE-SCORE-WEIGHT)로 조정할 수 있습니다.

PostgreSQL 19 이전에 사용하던 우선순위 결정 전략(즉, 테이블이 `pg_class` 시스템 카탈로그에 나열된 순서)으로 되돌리려면, 앞에서 언급한 모든 "weight" 매개변수를 `0.0`으로 설정하세요. 그 외의 경우 이 "weight" 매개변수는 각 구성 요소 점수에 곱해집니다. 예를 들어 [autovacuum_analyze_score_weight](runtime-config-vacuum.md#GUC-AUTOVACUUM-ANALYZE-SCORE-WEIGHT)를 `2.0`으로 높이면 사실상 *analyze* 구성 요소 점수가 두 배가 됩니다.

[`pg_stat_autovacuum_scores`](monitoring-stats.md#MONITORING-PG-STAT-AUTOVACUUM-SCORES-VIEW) 뷰는 현재 데이터베이스에 있는 모든 테이블의 현재 점수를 보여 줍니다.

## 24.1.7. 병렬 vacuum {#PARALLEL-VACUUM}

`VACUUM`은 백그라운드 워커를 사용하여 인덱스 vacuum과 인덱스 정리 단계를 병렬로 수행할 수 있습니다(각 vacuum 단계에 대한 자세한 내용은 [표 27.51](progress-reporting.md#VACUUM-PHASES)을 참고하세요). 병렬 처리의 정도는 릴레이션에서 병렬 vacuum을 지원하는 인덱스의 수로 결정됩니다. 수동 `VACUUM`의 경우 `PARALLEL` 옵션을 지정했으면 그것으로 제한되고, [max_parallel_maintenance_workers](runtime-config-resource.md#GUC-MAX-PARALLEL-MAINTENANCE-WORKERS)로 추가로 제한됩니다. autovacuum의 경우 테이블의 [autovacuum_parallel_workers](sql-createtable.md#RELOPTION-AUTOVACUUM-PARALLEL-WORKERS)가 지정되어 있으면 그것으로 제한되고, [autovacuum_max_parallel_workers](runtime-config-vacuum.md#GUC-AUTOVACUUM-MAX-PARALLEL-WORKERS) 매개변수로 추가로 제한됩니다. 계산된 병렬 워커 수가 실행 중에 사용된다고 보장되지는 않는다는 점에 유의하세요. 지정한 것보다 적은 워커로 vacuum이 실행되거나 워커 없이 실행될 수도 있습니다.

인덱스는 크기가 [min_parallel_index_scan_size](runtime-config-query.md#GUC-MIN-PARALLEL-INDEX-SCAN-SIZE)보다 큰 경우에만 병렬 vacuum에 참여할 수 있습니다. 인덱스마다 워커를 하나만 사용할 수 있습니다. 따라서 테이블에 인덱스가 `2`개 이상 있을 때만 병렬 워커가 시작됩니다. vacuum의 워커는 각 단계가 시작되기 전에 시작되고 단계가 끝나면 종료됩니다. 이런 동작은 향후 릴리스에서 바뀔 수 있습니다.
