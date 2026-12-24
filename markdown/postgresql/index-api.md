<!-- 원문: https://www.postgresql.org/docs/19/index-api.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 63.1. 인덱스의 기본 API 구조 {#INDEX-API}

각 인덱스 접근 메서드는 [`pg_am`](catalog-pg-am.md) 시스템 카탈로그의 행으로 설명됩니다. `pg_am` 항목은 인덱스 접근 메서드의 이름과 *핸들러 함수*를 지정합니다. 이 항목은 [CREATE ACCESS METHOD](sql-create-access-method.md)와 [DROP ACCESS METHOD](sql-drop-access-method.md) SQL 명령을 사용하여 생성하고 삭제할 수 있습니다.

인덱스 접근 메서드 핸들러 함수는 `internal` 타입의 인수 하나를 받고 의사 타입 `index_am_handler`를 반환하도록 선언해야 합니다. 인수는 SQL 명령에서 핸들러 함수를 직접 호출하지 못하게 하는 역할만 하는 더미 값입니다. 함수의 결과는 코어 코드가 인덱스 접근 메서드를 사용하기 위해 알아야 하는 모든 것을 담은, 영구적으로 할당된 `IndexAmRoutine` 타입 구조체에 대한 포인터여야 합니다. (보통 이 구조체는 미리 초기화하고 `static const`로 표시할 수 있습니다. 그것이 불편하면 수명이 긴 컨텍스트에서 만드세요. 어느 경우든 한 프로세스 안에서 반복 호출하면 같은 포인터를 반환해야 합니다. 코어 코드는 구조체를 `const`로 취급하며 결코 해제하지 않습니다.) 접근 메서드의 *API 구조체*라고도 하는 `IndexAmRoutine` 구조체에는 다중 열 인덱스를 지원할 수 있는지와 같은, 접근 메서드의 여러 고정 프로퍼티를 지정하는 필드가 포함됩니다. 더 중요한 것은 인덱스에 접근하는 실제 작업을 모두 수행하는, 접근 메서드의 지원 함수에 대한 포인터가 들어 있다는 점입니다. 이 지원 함수는 일반 C 함수이며 SQL 수준에서는 보이지 않고 호출할 수도 없습니다. 지원 함수는 [63.2절](index-functions.md)에서 설명합니다.

`IndexAmRoutine` 구조체는 다음과 같이 정의됩니다.

```text
typedef struct IndexAmRoutine
{
    NodeTag     type;

    /*
     * Total number of strategies (operators) by which we can traverse/search
     * this AM.  Zero if AM does not have a fixed set of strategy assignments.
     */
    uint16      amstrategies;
    /* total number of support functions that this AM uses */
    uint16      amsupport;
    /* opclass options support function number or 0 */
    uint16      amoptsprocnum;
    /* does AM support ORDER BY indexed column's value? */
    bool        amcanorder;
    /* does AM support ORDER BY result of an operator on indexed column? */
    bool        amcanorderbyop;
    /* does AM support hashing using API consistent with the hash AM? */
    bool        amcanhash;
    /* do operators within an opfamily have consistent equality semantics? */
    bool        amconsistentequality;
    /* do operators within an opfamily have consistent ordering semantics? */
    bool        amconsistentordering;
    /* does AM support backward scanning? */
    bool        amcanbackward;
    /* does AM support UNIQUE indexes? */
    bool        amcanunique;
    /* does AM support multi-column indexes? */
    bool        amcanmulticol;
    /* does AM require scans to have a constraint on the first index column? */
    bool        amoptionalkey;
    /* does AM handle ScalarArrayOpExpr quals? */
    bool        amsearcharray;
    /* does AM handle IS NULL/IS NOT NULL quals? */
    bool        amsearchnulls;
    /* can index storage data type differ from column data type? */
    bool        amstorage;
    /* can an index of this type be clustered on? */
    bool        amclusterable;
    /* does AM handle predicate locks? */
    bool        ampredlocks;
    /* does AM support parallel scan? */
    bool        amcanparallel;
    /* does AM support parallel build? */
    bool        amcanbuildparallel;
    /* does AM support columns included with clause INCLUDE? */
    bool        amcaninclude;
    /* does AM use maintenance_work_mem? */
    bool        amusemaintenanceworkmem;
    /* does AM summarize tuples, with at least all tuples in the block
     * summarized in one summary */
    bool        amsummarizing;
    /* OR of parallel vacuum flags */
    uint8       amparallelvacuumoptions;
    /* type of data stored in index, or InvalidOid if variable */
    Oid         amkeytype;

    /* interface functions */
    ambuild_function ambuild;
    ambuildempty_function ambuildempty;
    aminsert_function aminsert;
    aminsertcleanup_function aminsertcleanup;   /* can be NULL */
    ambulkdelete_function ambulkdelete;
    amvacuumcleanup_function amvacuumcleanup;
    amcanreturn_function amcanreturn;   /* can be NULL */
    amcostestimate_function amcostestimate;
    amgettreeheight_function amgettreeheight;   /* can be NULL */
    amoptions_function amoptions;
    amproperty_function amproperty;     /* can be NULL */
    ambuildphasename_function ambuildphasename;   /* can be NULL */
    amvalidate_function amvalidate;
    amadjustmembers_function amadjustmembers; /* can be NULL */
    ambeginscan_function ambeginscan;
    amrescan_function amrescan;
    amgettuple_function amgettuple;     /* can be NULL */
    amgetbitmap_function amgetbitmap;   /* can be NULL */
    amendscan_function amendscan;
    ammarkpos_function ammarkpos;       /* can be NULL */
    amrestrpos_function amrestrpos;     /* can be NULL */

    /* interface functions to support parallel index scans */
    amestimateparallelscan_function amestimateparallelscan;    /* can be NULL */
    aminitparallelscan_function aminitparallelscan;    /* can be NULL */
    amparallelrescan_function amparallelrescan;    /* can be NULL */

    /* interface functions to support planning */
    amtranslate_strategy_function amtranslatestrategy;  /* can be NULL */
    amtranslate_cmptype_function amtranslatecmptype;    /* can be NULL */
} IndexAmRoutine;
```

인덱스 접근 메서드가 유용하려면 [`pg_opfamily`](catalog-pg-opfamily.md), [`pg_opclass`](catalog-pg-opclass.md), [`pg_amop`](catalog-pg-amop.md), [`pg_amproc`](catalog-pg-amproc.md)에 정의된 하나 이상의 *연산자 패밀리*와 *연산자 클래스*도 있어야 합니다. 플래너는 이 항목들을 통해 이 접근 메서드의 인덱스에 어떤 종류의 쿼리 조건을 사용할 수 있는지 판단합니다. 연산자 패밀리와 클래스는 [36.16절](xindex.md)에서 설명하며, 이는 이 장을 읽기 전에 알아야 하는 내용입니다.

개별 인덱스는 인덱스를 물리적 릴레이션으로 설명하는 [`pg_class`](catalog-pg-class.md) 항목과, 인덱스의 논리적 내용, 즉 인덱스가 가진 인덱스 열의 집합과 연결된 연산자 클래스가 나타내는 그 열의 의미론을 보여 주는 [`pg_index`](catalog-pg-index.md) 항목으로 정의됩니다. 인덱스 열(키 값)은 기반 테이블의 단순 열이거나 테이블 행에 대한 표현식일 수 있습니다. 인덱스 접근 메서드는 보통 인덱스 키 값이 어디에서 오는지에는 관심이 없지만(항상 미리 계산된 키 값을 전달받습니다), `pg_index`에 있는 연산자 클래스 정보에는 매우 관심이 있습니다. 이 두 카탈로그 항목은 모두 인덱스에 대한 모든 작업에 전달되는 `Relation` 자료 구조의 일부로 접근할 수 있습니다.

`IndexAmRoutine`의 일부 플래그 필드에는 명백하지 않은 함의가 있습니다. `amcanunique`의 요구 사항은 [63.5절](index-unique-checks.md)에서 설명합니다. `amcanmulticol` 플래그는 접근 메서드가 다중 키 열 인덱스를 지원함을 나타내고, `amoptionalkey`는 첫 번째 인덱스 열에 대해 인덱싱 가능한 제한 절이 주어지지 않은 스캔을 허용함을 나타냅니다. `amcanmulticol`이 false이면 `amoptionalkey`는 본질적으로 접근 메서드가 제한 절 없는 전체 인덱스 스캔을 지원하는지를 나타냅니다. 여러 인덱스 열을 지원하는 접근 메서드는 첫 번째 이후의 열 중 일부 또는 전부에 대한 제한이 생략된 스캔을 *반드시* 지원해야 합니다. 하지만 첫 번째 인덱스 열에는 어떤 제한이 나타나도록 요구할 수 있으며, `amoptionalkey`를 false로 설정하여 이를 알립니다. 인덱스 AM이 `amoptionalkey`를 false로 설정할 수 있는 한 가지 이유는 null 값을 인덱싱하지 않는 경우입니다. 대부분의 인덱싱 가능한 연산자는 strict이므로 null 입력에 대해 true를 반환할 수 없습니다. 그래서 언뜻 보면 null 값에 대한 인덱스 항목을 저장하지 않는 것이 매력적입니다. 어차피 인덱스 스캔이 그 항목을 반환할 일이 없기 때문입니다. 하지만 인덱스 스캔에 주어진 인덱스 열에 대한 제한 절이 없으면 이 논리는 성립하지 않습니다. 실제로 이는 `amoptionalkey`가 true인 인덱스는 null을 인덱싱해야 함을 의미합니다. 플래너가 스캔 키가 전혀 없이 그러한 인덱스를 사용하기로 결정할 수 있기 때문입니다. 관련된 제한으로, 여러 인덱스 열을 지원하는 인덱스 접근 메서드는 첫 번째 이후의 열에 있는 null 값의 인덱싱을 *반드시* 지원해야 합니다. 플래너가 그 열들을 제한하지 않는 쿼리에 인덱스를 사용할 수 있다고 간주하기 때문입니다. 예를 들어 (a,b)에 대한 인덱스와 `WHERE a = 4`가 있는 쿼리를 생각해 보세요. 시스템은 `a = 4`인 행을 스캔하는 데 인덱스를 사용할 수 있다고 간주하는데, 인덱스가 `b`가 null인 행을 생략한다면 이는 잘못된 것입니다. 하지만 첫 번째 인덱싱된 열이 null인 행은 생략해도 괜찮습니다. null을 인덱싱하는 인덱스 접근 메서드는 `amsearchnulls`를 설정하여 `IS NULL`과 `IS NOT NULL` 절을 검색 조건으로 지원함을 나타낼 수도 있습니다.

`amcaninclude` 플래그는 접근 메서드가 "포함된" 열을 지원하는지, 즉 키 열 외에 추가 열을 (처리하지 않고) 저장할 수 있는지를 나타냅니다. 앞 문단의 요구 사항은 키 열에만 적용됩니다. 특히 `amcanmulticol`=`false`와 `amcaninclude`=`true`의 조합은 합리적입니다. 이는 키 열은 하나만 있을 수 있지만 포함된 열도 있을 수 있음을 의미합니다. 또한 `amoptionalkey`와 관계없이 포함된 열은 null일 수 있어야 합니다.

`amsummarizing` 플래그는 접근 메서드가 적어도 블록 단위의 요약 세분성으로 인덱싱된 튜플을 요약하는지를 나타냅니다. (BRIN처럼) 개별 튜플이 아니라 블록 범위를 가리키는 접근 메서드는 HOT 최적화가 계속되도록 허용할 수 있습니다. 이는 인덱스 술어에서 참조하는 어트리뷰트에는 적용되지 않습니다. 그러한 어트리뷰트를 갱신하면 항상 HOT이 비활성화됩니다.
