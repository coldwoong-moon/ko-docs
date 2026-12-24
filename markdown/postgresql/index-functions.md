<!-- 원문: https://www.postgresql.org/docs/19/index-functions.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 63.2. 인덱스 접근 메서드 함수 {#INDEX-FUNCTIONS}

인덱스 접근 메서드가 `IndexAmRoutine`에서 제공해야 하는 인덱스 생성 및 유지 관리 함수는 다음과 같습니다.

```text
IndexBuildResult *
ambuild (Relation heapRelation,
         Relation indexRelation,
         IndexInfo *indexInfo);
```

새 인덱스를 만듭니다. 인덱스 릴레이션은 물리적으로 생성되어 있지만 비어 있습니다. 접근 메서드에 필요한 고정 데이터와 테이블에 이미 존재하는 모든 튜플에 대한 항목으로 채워야 합니다. 보통 `ambuild` 함수는 `table_index_build_scan()`을 호출하여 테이블에서 기존 튜플을 스캔하고 인덱스에 삽입해야 할 키를 계산합니다. 함수는 새 인덱스에 대한 통계를 담은, palloc으로 할당한 구조체를 반환해야 합니다. `amcanbuildparallel` 플래그는 접근 메서드가 병렬 인덱스 생성을 지원하는지를 나타냅니다. `true`로 설정하면 시스템은 생성 작업에 병렬 워커를 할당하려고 시도합니다. 비병렬 인덱스 생성만 지원하는 접근 메서드는 이 플래그를 `false`로 두어야 합니다.

```text
void
ambuildempty (Relation indexRelation);
```

빈 인덱스를 만들어 주어진 릴레이션의 초기화 포크(`INIT_FORKNUM`)에 씁니다. 이 메서드는 로그되지 않는 인덱스에 대해서만 호출됩니다. 초기화 포크에 쓴 빈 인덱스는 서버가 다시 시작할 때마다 주 릴레이션 포크 위에 복사됩니다.

```text
bool
aminsert (Relation indexRelation,
          Datum *values,
          bool *isnull,
          ItemPointer heap_tid,
          Relation heapRelation,
          IndexUniqueCheck checkUnique,
          bool indexUnchanged,
          IndexInfo *indexInfo);
```

기존 인덱스에 새 튜플을 삽입합니다. `values`와 `isnull` 배열은 인덱싱할 키 값을 제공하고, `heap_tid`는 인덱싱할 TID입니다. 접근 메서드가 고유 인덱스를 지원하면(`amcanunique` 플래그가 true이면) `checkUnique`는 수행할 고유성 검사의 유형을 나타냅니다. 이는 고유 제약 조건이 지연 가능한지에 따라 달라집니다. 자세한 내용은 [63.5절](index-unique-checks.md)을 참고하세요. 보통 접근 메서드는 고유성 검사를 수행할 때만 `heapRelation` 매개변수가 필요합니다(그때는 튜플이 살아 있는지 확인하기 위해 힙을 조회해야 하기 때문입니다).

`indexUnchanged` 불리언 값은 인덱싱할 튜플의 성격에 대한 힌트를 제공합니다. 이 값이 true이면 튜플은 인덱스에 있는 어떤 기존 튜플의 중복입니다. 새 튜플은 논리적으로 변경되지 않은 후속 MVCC 튜플 버전입니다. 이는 인덱스가 포괄하는 열을 하나도 수정하지 않지만 그럼에도 인덱스에 새 버전이 필요한 `UPDATE`가 일어날 때 발생합니다. 인덱스 AM은 이 힌트를 사용하여, 같은 논리적 행의 버전이 많이 쌓이는 인덱스 부분에 상향식 인덱스 삭제를 적용할지 결정할 수 있습니다. 키가 아닌 열이나 부분 인덱스 술어에만 나타나는 열을 갱신하는 것은 `indexUnchanged`의 값에 영향을 주지 않는다는 점에 유의하세요. 코어 코드는 거짓 양성과 거짓 음성을 모두 허용하는 오버헤드가 낮은 방법으로 각 튜플의 `indexUnchanged` 값을 결정합니다. 인덱스 AM은 `indexUnchanged`를 튜플 가시성이나 버전 관리에 대한 권위 있는 정보 출처로 취급해서는 안 됩니다.

함수의 불리언 결과 값은 `checkUnique`가 `UNIQUE_CHECK_PARTIAL`일 때만 의미가 있습니다. 이 경우 true 결과는 새 항목이 고유한 것으로 확인되었음을 의미하고, false는 고유하지 않을 수 있음(따라서 지연된 고유성 검사를 예약해야 함)을 의미합니다. 다른 경우에는 항상 false를 결과로 반환하는 것이 좋습니다.

일부 인덱스는 모든 튜플을 인덱싱하지 않을 수 있습니다. 튜플을 인덱싱하지 않아야 한다면 `aminsert`는 아무 작업도 하지 않고 반환해야 합니다.

인덱스 AM이 한 SQL 문 안에서 연속된 인덱스 삽입에 걸쳐 데이터를 캐시하려면, `indexInfo->ii_Context`에 공간을 할당하고 데이터에 대한 포인터를 `indexInfo->ii_AmCache`(처음에는 NULL)에 저장할 수 있습니다. 인덱스 삽입 후 메모리 외의 리소스를 해제해야 한다면 `aminsertcleanup`을 제공할 수 있으며, 이 함수는 메모리가 해제되기 전에 호출됩니다.

```text
void
aminsertcleanup (Relation indexRelation,
                 IndexInfo *indexInfo);
```

연속된 삽입에 걸쳐 `indexInfo->ii_AmCache`에 유지된 상태를 정리합니다. 데이터에 추가 정리 단계(예: 고정된 버퍼 해제)가 필요하여 단순히 메모리를 해제하는 것으로는 충분하지 않은 경우에 유용합니다.

```text
IndexBulkDeleteResult *
ambulkdelete (IndexVacuumInfo *info,
              IndexBulkDeleteResult *stats,
              IndexBulkDeleteCallback callback,
              void *callback_state);
```

인덱스에서 튜플을 삭제합니다. 이는 "대량 삭제" 작업으로, 전체 인덱스를 스캔하면서 각 항목을 삭제해야 하는지 검사하는 방식으로 구현하도록 의도된 것입니다. 참조하는 TID로 식별되는 특정 인덱스 항목을 삭제할지 판단하려면, 전달된 `callback` 함수를 `callback(TID, callback_state) returns bool` 형식으로 호출해야 합니다. NULL 또는 삭제 작업의 효과에 대한 통계를 담은, palloc으로 할당한 구조체를 반환해야 합니다. `amvacuumcleanup`에 전달할 정보가 없으면 NULL을 반환해도 됩니다.

`maintenance_work_mem`이 제한되어 있으므로, 삭제할 튜플이 많으면 `ambulkdelete`를 두 번 이상 호출해야 할 수 있습니다. `stats` 인수는 이 인덱스에 대한 이전 호출의 결과입니다(한 `VACUUM` 작업 안에서 첫 번째 호출이면 NULL입니다). 이를 통해 AM은 전체 작업에 걸쳐 통계를 누적할 수 있습니다. 보통 전달된 `stats`가 null이 아니면 `ambulkdelete`는 같은 구조체를 수정하여 반환합니다.

```text
IndexBulkDeleteResult *
amvacuumcleanup (IndexVacuumInfo *info,
                 IndexBulkDeleteResult *stats);
```

`VACUUM` 작업(0회 이상의 `ambulkdelete` 호출) 후에 정리합니다. 인덱스 통계를 반환하는 것 외에 아무 일도 하지 않아도 되지만, 빈 인덱스 페이지 회수 같은 대량 정리를 수행할 수 있습니다. `stats`는 마지막 `ambulkdelete` 호출이 반환한 것이거나, 삭제할 튜플이 없어서 `ambulkdelete`가 호출되지 않았으면 NULL입니다. 결과가 NULL이 아니면 palloc으로 할당한 구조체여야 합니다. 구조체에 담긴 통계는 `pg_class`를 갱신하는 데 사용되며, `VERBOSE`가 지정되면 `VACUUM`이 보고합니다. `VACUUM` 작업 중에 인덱스가 전혀 변경되지 않았으면 NULL을 반환해도 되지만, 그렇지 않으면 올바른 통계를 반환해야 합니다.

`amvacuumcleanup`은 `ANALYZE` 작업이 완료될 때도 호출됩니다. 이 경우 `stats`는 항상 NULL이며 반환 값은 무시됩니다. 이 경우는 `info->analyze_only`를 검사하여 구별할 수 있습니다. 접근 메서드는 그러한 호출에서 삽입 후 정리 외에는 아무것도 하지 않는 것이 좋으며, 그것도 autovacuum 워커 프로세스에서만 하는 것이 좋습니다.

```text
bool
amcanreturn (Relation indexRelation, int attno);
```

열의 원래 인덱싱된 값을 반환하는 방식으로, 인덱스가 주어진 열에 대해 [*인덱스 전용 스캔*](indexes-index-only-scans.md)을 지원할 수 있는지 검사합니다. 어트리뷰트 번호는 1부터 시작합니다. 즉 첫 번째 열의 attno는 1입니다. 지원하면 true를, 그렇지 않으면 false를 반환합니다. 포함된 열을 지원한다면 이 함수는 포함된 열에 대해 항상 true를 반환해야 합니다. 가져올 수 없는 포함된 열은 별 의미가 없기 때문입니다. 접근 메서드가 인덱스 전용 스캔을 전혀 지원하지 않으면 `IndexAmRoutine` 구조체의 `amcanreturn` 필드를 NULL로 설정할 수 있습니다.

```text
void
amcostestimate (PlannerInfo *root,
                IndexPath *path,
                double loop_count,
                Cost *indexStartupCost,
                Cost *indexTotalCost,
                Selectivity *indexSelectivity,
                double *indexCorrelation,
                double *indexPages);
```

인덱스 스캔의 비용을 추정합니다. 이 함수는 아래의 [63.6절](index-cost-estimation.md)에서 자세히 설명합니다.

```text
int
amgettreeheight (Relation rel);
```

트리 형태 인덱스의 높이를 계산합니다. 이 정보는 `path->indexinfo->tree_height`로 `amcostestimate` 함수에 제공되며 비용 추정을 지원하는 데 사용할 수 있습니다. 결과는 다른 곳에서 사용되지 않으므로, 이 함수는 실제로 비용 추정 함수가 알고 싶어 할 만한, 인덱스에 대한 (정수에 들어가는) 어떤 종류의 데이터든 계산하는 데 사용할 수 있습니다. 계산 비용이 크다면 결과를 `RelationData.rd_amcache`의 일부로 캐시하는 것이 유용할 수 있습니다.

```text
bytea *
amoptions (ArrayType *reloptions,
           bool validate);
```

인덱스의 reloptions 배열을 구문 분석하고 검증합니다. 인덱스에 null이 아닌 reloptions 배열이 있을 때만 호출됩니다. `reloptions`는 `name=value` 형태의 항목을 담은 `text` 배열입니다. 함수는 `bytea` 값을 구성해야 하며, 이 값은 인덱스의 relcache 항목의 `rd_options` 필드에 복사됩니다. `bytea` 값의 데이터 내용은 접근 메서드가 자유롭게 정의할 수 있습니다. 대부분의 표준 접근 메서드는 `StdRdOptions` 구조체를 사용합니다. `validate`가 true이면 인식할 수 없거나 값이 유효하지 않은 옵션이 있을 때 함수가 적절한 오류 메시지를 보고해야 합니다. `validate`가 false이면 유효하지 않은 항목을 조용히 무시해야 합니다. (이미 `pg_catalog`에 저장된 옵션을 로드할 때 `validate`는 false입니다. 유효하지 않은 항목은 접근 메서드가 옵션 규칙을 변경한 경우에만 발견될 수 있으며, 그 경우 더 이상 쓰이지 않는 항목을 무시하는 것이 적절합니다.) 기본 동작을 원하면 NULL을 반환해도 됩니다.

```text
bool
amproperty (Oid index_oid, int attno,
            IndexAMProperty prop, const char *propname,
            bool *res, bool *isnull);
```

인덱스 접근 메서드는 `amproperty` 메서드를 사용하여 `pg_index_column_has_property`와 관련 함수의 기본 동작을 재정의할 수 있습니다. 접근 메서드에 인덱스 프로퍼티 조회에 대한 특별한 동작이 없으면 `IndexAmRoutine` 구조체의 `amproperty` 필드를 NULL로 설정할 수 있습니다. 그렇지 않으면 `amproperty` 메서드는 `pg_indexam_has_property` 호출의 경우 `index_oid`와 `attno`가 모두 0인 상태로, `pg_index_has_property` 호출의 경우 `index_oid`가 유효하고 `attno`가 0인 상태로, `pg_index_column_has_property` 호출의 경우 `index_oid`가 유효하고 `attno`가 0보다 큰 상태로 호출됩니다. `prop`은 테스트할 프로퍼티를 식별하는 열거형 값이고, `propname`은 원래 프로퍼티 이름 문자열입니다. 코어 코드가 프로퍼티 이름을 인식하지 못하면 `prop`은 `AMPROP_UNKNOWN`입니다. 접근 메서드는 `propname`이 일치하는지 검사하여 사용자 정의 프로퍼티 이름을 정의할 수 있습니다(코어 코드와의 일관성을 위해 일치 검사에는 `pg_strcasecmp`를 사용하세요). 코어 코드가 아는 이름의 경우에는 `prop`을 살펴보는 것이 더 좋습니다. `amproperty` 메서드가 `true`를 반환하면 프로퍼티 테스트 결과를 결정했다는 뜻입니다. 이때 `*res`를 반환할 불리언 값으로 설정하거나, NULL을 반환하려면 `*isnull`을 `true`로 설정해야 합니다. (참조되는 두 변수는 모두 호출 전에 `false`로 초기화됩니다.) `amproperty` 메서드가 `false`를 반환하면 코어 코드는 프로퍼티 테스트 결과를 결정하기 위한 일반적인 로직을 진행합니다.

순서 연산자를 지원하는 접근 메서드는 `AMPROP_DISTANCE_ORDERABLE` 프로퍼티 테스트를 구현해야 합니다. 코어 코드는 그 방법을 알지 못하므로 NULL을 반환하기 때문입니다. 코어 코드의 기본 동작처럼 인덱스를 열고 `amcanreturn`을 호출하는 것보다 더 저렴하게 수행할 수 있다면, `AMPROP_RETURNABLE` 테스트를 구현하는 것도 유리할 수 있습니다. 다른 모든 표준 프로퍼티의 경우 기본 동작으로 충분할 것입니다.

```text
char *
ambuildphasename (int64 phasenum);
```

주어진 생성 단계 번호의 텍스트 이름을 반환합니다. 단계 번호는 인덱스 생성 중에 `pgstat_progress_update_param` 인터페이스를 통해 보고되는 번호입니다. 그런 다음 단계 이름은 `pg_stat_progress_create_index` 뷰에 노출됩니다.

```text
bool
amvalidate (Oid opclassoid);
```

접근 메서드가 합리적으로 할 수 있는 범위에서, 지정된 연산자 클래스의 카탈로그 항목을 검증합니다. 예를 들어 필요한 모든 지원 함수가 제공되는지 테스트하는 것이 포함될 수 있습니다. `amvalidate` 함수는 opclass가 유효하지 않으면 false를 반환해야 합니다. 문제는 보통 `INFO` 수준의 `ereport` 메시지로 보고해야 합니다.

```text
void
amadjustmembers (Oid opfamilyoid,
                 Oid opclassoid,
                 List *operators,
                 List *functions);
```

접근 메서드가 합리적으로 할 수 있는 범위에서, 연산자 패밀리에 새로 추가하려는 연산자 멤버와 함수 멤버를 검증하고, 기본값이 만족스럽지 않으면 그 의존성 유형을 설정합니다. 이 함수는 `CREATE OPERATOR CLASS` 중과 `ALTER OPERATOR FAMILY ADD` 중에 호출됩니다. 후자의 경우 `opclassoid`는 `InvalidOid`입니다. `List` 인수는 `amapi.h`에 정의된 `OpFamilyMember` 구조체의 목록입니다. `amadjustmembers`는 완전한 멤버 집합을 보고 있다고 가정할 수 없으므로, 이 함수가 수행하는 테스트는 보통 `amvalidate`가 수행하는 테스트의 부분 집합입니다. 예를 들어 지원 함수의 시그니처를 검사하는 것은 합리적이지만, 필요한 모든 지원 함수가 제공되는지 검사하는 것은 합리적이지 않습니다. 문제는 오류를 발생시켜 보고할 수 있습니다. `OpFamilyMember` 구조체의 의존성 관련 필드는 코어 코드가 초기화합니다. `CREATE OPERATOR CLASS`이면 opclass에 대한 하드 의존성을, `ALTER OPERATOR FAMILY ADD`이면 opfamily에 대한 소프트 의존성을 생성하도록 초기화합니다. 다른 동작이 더 적절하면 `amadjustmembers`가 이 필드를 조정할 수 있습니다. 예를 들어 GIN, GiST, SP-GiST는 항상 연산자 멤버가 opfamily에 대한 소프트 의존성을 갖도록 설정합니다. 이 인덱스 유형들에서는 연산자와 opclass 사이의 연결이 상대적으로 약하기 때문에 연산자 멤버를 자유롭게 추가하고 제거할 수 있게 하는 것이 합리적입니다. 선택적 지원 함수에도 보통 소프트 의존성을 부여하여 필요한 경우 제거할 수 있게 합니다.

물론 인덱스의 목적은 흔히 *한정자*(qualifier) 또는 *스캔 키*(scan key)라고 하는 인덱싱 가능한 `WHERE` 조건과 일치하는 튜플의 스캔을 지원하는 것입니다. 인덱스 스캔의 의미론은 아래의 [63.3절](index-scanning.md)에서 더 자세히 설명합니다. 인덱스 접근 메서드는 "일반" 인덱스 스캔, "비트맵" 인덱스 스캔 또는 둘 다를 지원할 수 있습니다. 인덱스 접근 메서드가 제공해야 하거나 제공할 수 있는 스캔 관련 함수는 다음과 같습니다.

```text
IndexScanDesc
ambeginscan (Relation indexRelation,
             int nkeys,
             int norderbys);
```

인덱스 스캔을 준비합니다. `nkeys`와 `norderbys` 매개변수는 스캔에 사용할 조건과 순서 연산자의 수를 나타냅니다. 이는 공간 할당에 유용할 수 있습니다. 스캔 키의 실제 값은 아직 제공되지 않는다는 점에 유의하세요. 결과는 palloc으로 할당한 구조체여야 합니다. 구현상의 이유로 인덱스 접근 메서드는 *반드시* `RelationGetIndexScan()`을 호출하여 이 구조체를 생성해야 합니다. 대부분의 경우 `ambeginscan`은 이 호출을 하고 필요에 따라 잠금을 획득하는 것 외에는 거의 하는 일이 없습니다. 인덱스 스캔 시작의 핵심적인 부분은 `amrescan`에 있습니다.

```text
void
amrescan (IndexScanDesc scan,
          ScanKey keys,
          int nkeys,
          ScanKey orderbys,
          int norderbys);
```

인덱스 스캔을 시작하거나 다시 시작하며, 새 스캔 키를 사용할 수도 있습니다. (이전에 전달한 키를 사용하여 다시 시작하려면 `keys`나 `orderbys`에 NULL을 전달합니다.) 키나 order-by 연산자의 수는 `ambeginscan`에 전달된 수보다 클 수 없다는 점에 유의하세요. 실제로 다시 시작 기능은 중첩 루프 조인이 새 외부(outer) 튜플을 선택하여 새 키 비교 값이 필요하지만 스캔 키 구조는 그대로인 경우에 사용됩니다.

```text
bool
amgettuple (IndexScanDesc scan,
            ScanDirection direction);
```

주어진 방향(인덱스에서 정방향 또는 역방향)으로 이동하면서 주어진 스캔의 다음 튜플을 가져옵니다. 튜플을 얻었으면 true를, 일치하는 튜플이 더 이상 없으면 false를 반환합니다. true인 경우 튜플 TID가 `scan` 구조체에 저장됩니다. "성공"은 스캔 키와 일치하는 항목이 인덱스에 있다는 뜻일 뿐, 튜플이 반드시 힙에 여전히 존재하거나 호출자의 스냅샷 테스트를 통과한다는 뜻은 아니라는 점에 유의하세요. 성공하면 `amgettuple`은 `scan->xs_recheck`도 true나 false로 설정해야 합니다. false는 인덱스 항목이 스캔 키와 일치함이 확실하다는 뜻입니다. true는 이것이 확실하지 않으므로, 힙 튜플을 가져온 뒤 스캔 키가 나타내는 조건을 힙 튜플에 대해 재검사해야 한다는 뜻입니다. 이 규정은 "손실" 인덱스 연산자를 지원합니다. 재검사는 스캔 조건에만 적용된다는 점에 유의하세요. `amgettuple` 호출자는 부분 인덱스 술어(있는 경우)를 결코 재검사하지 않습니다.

인덱스가 [인덱스 전용 스캔](indexes-index-only-scans.md)을 지원하면(즉 열 중 하나라도 `amcanreturn`이 true를 반환하면), 성공 시 AM은 `scan->xs_want_itup`도 검사해야 하며, 그 값이 true이면 인덱스 항목에 대해 원래 인덱싱된 데이터를 반환해야 합니다. `amcanreturn`이 false를 반환하는 열은 null로 반환할 수 있습니다. 데이터는 `scan->xs_itup`에 저장된 `IndexTuple` 포인터 형태(튜플 디스크립터는 `scan->xs_itupdesc`)로 반환하거나, `scan->xs_hitup`에 저장된 `HeapTuple` 포인터 형태(튜플 디스크립터는 `scan->xs_hitupdesc`)로 반환할 수 있습니다. (후자의 형식은 `IndexTuple`에 들어가지 않을 수도 있는 데이터를 재구성할 때 사용해야 합니다.) 어느 경우든 포인터가 참조하는 데이터의 관리는 접근 메서드의 책임입니다. 데이터는 적어도 그 스캔에 대한 다음 `amgettuple`, `amrescan`, `amendscan` 호출까지 유효하게 유지되어야 합니다.

`amgettuple` 함수는 접근 메서드가 "일반" 인덱스 스캔을 지원하는 경우에만 제공하면 됩니다. 지원하지 않으면 `IndexAmRoutine` 구조체의 `amgettuple` 필드를 NULL로 설정해야 합니다.

```text
int64
amgetbitmap (IndexScanDesc scan,
             TIDBitmap *tbm);
```

주어진 스캔의 모든 튜플을 가져와 호출자가 제공한 `TIDBitmap`에 추가합니다(즉 이미 비트맵에 있는 집합에 튜플 ID의 집합을 OR합니다). 가져온 튜플의 수를 반환합니다(예를 들어 일부 AM은 중복을 감지하지 않으므로 이는 근사값일 수 있습니다). 비트맵에 튜플 ID를 삽입하는 동안 `amgetbitmap`은 특정 튜플 ID에 대해 스캔 조건의 재검사가 필요함을 나타낼 수 있습니다. 이는 `amgettuple`의 `xs_recheck` 출력 매개변수와 비슷합니다. 참고로 현재 구현에서는 이 기능에 대한 지원이 비트맵 자체의 손실 저장에 대한 지원과 합쳐져 있으므로, 호출자는 재검사 가능한 튜플에 대해 스캔 조건과 부분 인덱스 술어(있는 경우)를 모두 재검사합니다. 하지만 항상 그렇지는 않을 수 있습니다. `amgetbitmap`과 `amgettuple`은 같은 인덱스 스캔에서 함께 사용할 수 없습니다. [63.3절](index-scanning.md)에서 설명하는 것처럼 `amgetbitmap`을 사용할 때는 다른 제한도 있습니다.

`amgetbitmap` 함수는 접근 메서드가 "비트맵" 인덱스 스캔을 지원하는 경우에만 제공하면 됩니다. 지원하지 않으면 `IndexAmRoutine` 구조체의 `amgetbitmap` 필드를 NULL로 설정해야 합니다.

```text
void
amendscan (IndexScanDesc scan);
```

스캔을 끝내고 리소스를 해제합니다. `scan` 구조체 자체는 해제하지 말아야 하지만, 접근 메서드가 내부적으로 획득한 잠금이나 핀은 해제해야 하며, `ambeginscan`과 다른 스캔 관련 함수가 할당한 다른 메모리도 해제해야 합니다.

```text
void
ammarkpos (IndexScanDesc scan);
```

현재 스캔 위치를 표시합니다. 접근 메서드는 스캔마다 기억된 스캔 위치를 하나만 지원하면 됩니다.

`ammarkpos` 함수는 접근 메서드가 순서 있는 스캔을 지원하는 경우에만 제공하면 됩니다. 지원하지 않으면 `IndexAmRoutine` 구조체의 `ammarkpos` 필드를 NULL로 설정할 수 있습니다.

```text
void
amrestrpos (IndexScanDesc scan);
```

스캔을 가장 최근에 표시한 위치로 복원합니다.

`amrestrpos` 함수는 접근 메서드가 순서 있는 스캔을 지원하는 경우에만 제공하면 됩니다. 지원하지 않으면 `IndexAmRoutine` 구조체의 `amrestrpos` 필드를 NULL로 설정할 수 있습니다.

일반 인덱스 스캔을 지원하는 것 외에, 일부 인덱스 유형은 여러 백엔드가 협력하여 인덱스 스캔을 수행할 수 있게 하는 *병렬 인덱스 스캔*을 지원하고자 할 수 있습니다. 인덱스 접근 메서드는 협력하는 각 프로세스가 일반적인 비병렬 인덱스 스캔이 수행할 튜플의 부분 집합을 반환하되, 그 부분 집합들의 합집합이 일반적인 비병렬 인덱스 스캔이 반환할 튜플의 집합과 같아지도록 구성해야 합니다. 또한 병렬 스캔이 반환하는 튜플에 전역적인 순서가 있을 필요는 없지만, 협력하는 각 백엔드 안에서 반환되는 튜플 부분 집합의 순서는 요청된 순서와 일치해야 합니다. 병렬 인덱스 스캔을 지원하기 위해 다음 함수를 구현할 수 있습니다.

```text
Size
amestimateparallelscan (Relation indexRelation,
                        int nkeys,
                        int norderbys);
```

접근 메서드가 병렬 스캔을 수행하는 데 필요한 동적 공유 메모리의 바이트 수를 추정하여 반환합니다. (이 수는 `ParallelIndexScanDescData`에 있는 AM 독립적 데이터에 필요한 공간을 대신하는 것이 아니라 그에 추가되는 것입니다.)

`nkeys`와 `norderbys` 매개변수는 스캔에 사용할 조건과 순서 연산자의 수를 나타냅니다. 같은 값이 `amrescan`에 전달됩니다. 스캔 키의 실제 값은 아직 제공되지 않는다는 점에 유의하세요.

병렬 스캔을 지원하지 않거나 필요한 추가 저장 공간의 바이트 수가 0인 접근 메서드는 이 함수를 구현할 필요가 없습니다.

```text
void
aminitparallelscan (void *target);
```

이 함수는 병렬 스캔을 시작할 때 동적 공유 메모리를 초기화하기 위해 호출됩니다. `target`은 적어도 앞서 `amestimateparallelscan`이 반환한 바이트 수만큼의 공간을 가리키며, 이 함수는 그만큼의 공간을 사용하여 원하는 데이터를 저장할 수 있습니다.

병렬 스캔을 지원하지 않는 접근 메서드나 필요한 공유 메모리 공간에 초기화가 필요 없는 경우에는 이 함수를 구현할 필요가 없습니다.

```text
void
amparallelrescan (IndexScanDesc scan);
```

이 함수가 구현되어 있으면 병렬 인덱스 스캔을 다시 시작해야 할 때 호출됩니다. 스캔이 처음부터 다시 시작되도록 `aminitparallelscan`이 설정한 공유 상태를 재설정해야 합니다.

```text
CompareType
amtranslatestrategy (StrategyNumber strategy, Oid opfamily, Oid opcintype);

StrategyNumber
amtranslatecmptype (CompareType cmptype, Oid opfamily, Oid opcintype);
```

이 함수들이 구현되어 있으면 플래너와 실행기가 고정된 `CompareType` 값과 접근 메서드가 사용하는 특정 전략 번호 사이를 변환하기 위해 호출합니다. 내장 btree 또는 hash 접근 메서드와 비슷한 기능을 구현하는 접근 메서드가 이 함수들을 구현할 수 있습니다. 이러한 변환을 구현하면 시스템은 접근 메서드 작업의 의미론을 알 수 있으며, 여러 곳에서 btree나 hash 인덱스 대신 사용할 수 있습니다. 접근 메서드의 기능이 그 내장 접근 메서드들과 비슷하지 않으면 이 함수들을 구현할 필요가 없습니다. 함수가 구현되어 있지 않으면 접근 메서드는 플래너와 실행기의 특정 결정에서 무시되지만, 그 외에는 완전히 기능합니다.
