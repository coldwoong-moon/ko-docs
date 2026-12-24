<!-- 원문: https://www.postgresql.org/docs/19/amcheck.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# F.1. amcheck: 테이블과 인덱스의 일관성을 검증하는 도구 {#AMCHECK}

`amcheck` 모듈은 릴레이션 구조의 논리적 일관성을 검증할 수 있는 함수를 제공합니다.

B-Tree 검사 함수는 특정 릴레이션의 표현 구조에 있는 다양한 *불변 조건*을 검증합니다. 인덱스 스캔과 그 밖의 중요한 작업을 뒷받침하는 접근 메서드 함수의 정확성은 이 불변 조건이 항상 성립한다는 점에 의존합니다. 예를 들어 특정 함수는 무엇보다도 모든 B-Tree 페이지의 항목이 "논리적" 순서로 있는지 검증합니다(예를 들어 `text`에 대한 B-Tree 인덱스의 경우 인덱스 튜플은 콜레이션에 따른 어휘 순서로 있어야 합니다). 그 특정 불변 조건이 어떤 이유로 성립하지 않으면, 영향을 받은 페이지에 대한 이진 검색이 인덱스 스캔을 잘못 안내하여 SQL 쿼리가 잘못된 답을 내놓을 것으로 예상할 수 있습니다. 구조가 유효해 보이면 오류가 발생하지 않습니다. 이 검사 함수들이 실행되는 동안 [search_path](runtime-config-client.md#GUC-SEARCH-PATH)는 일시적으로 `pg_catalog, pg_temp`로 변경됩니다.

검증은 인덱스 스캔 자체가 사용하는 것과 같은 프로시저를 사용하여 수행되며, 이는 사용자 정의 연산자 클래스 코드일 수 있습니다. 예를 들어 B-Tree 인덱스 검증은 하나 이상의 B-Tree 지원 함수 1 루틴으로 수행하는 비교에 의존합니다. 연산자 클래스 지원 함수에 관한 자세한 내용은 [36.16.3절](xindex.md#XINDEX-SUPPORT)을 참고하세요.

오류를 발생시켜 손상을 보고하는 B-Tree 검사 함수와 달리, 힙 검사 함수 `verify_heapam`은 테이블을 검사하고 감지된 손상마다 한 행씩 행 집합을 반환하려고 시도합니다. 그렇기는 하지만 `verify_heapam`이 의존하는 기능 자체가 손상되어 있으면, 함수가 계속하지 못하고 대신 오류를 발생시킬 수 있습니다.

`amcheck` 함수를 실행할 권한을 슈퍼유저가 아닌 사용자에게 부여할 수 있지만, 그런 권한을 부여하기 전에 데이터 보안과 개인 정보 보호 문제를 신중하게 고려해야 합니다. 이 함수들이 생성하는 손상 보고는 손상된 데이터의 내용보다는 그 데이터의 구조와 발견된 손상의 성격에 초점을 맞추지만, 이 함수를 실행할 권한을 얻은 공격자는, 특히 손상을 유발할 수도 있는 공격자라면, 그런 메시지에서 데이터 자체에 관한 무언가를 추론할 수 있을지도 모릅니다.

## F.1.1. 함수 {#AMCHECK-FUNCTIONS}

`bt_index_check(index regclass, heapallindexed boolean, checkunique boolean) returns void`
:   `bt_index_check`는 대상인 B-Tree 인덱스가 다양한 불변 조건을 지키는지 테스트합니다. 사용 예는 다음과 같습니다.

    ```text
    test=# SELECT bt_index_check(index => c.oid, heapallindexed => i.indisunique),
                   c.relname,
                   c.relpages
    FROM pg_index i
    JOIN pg_opclass op ON i.indclass[0] = op.oid
    JOIN pg_am am ON op.opcmethod = am.oid
    JOIN pg_class c ON i.indexrelid = c.oid
    JOIN pg_namespace n ON c.relnamespace = n.oid
    WHERE am.amname = 'btree' AND n.nspname = 'pg_catalog'
    -- Don't check temp tables, which may be from another session:
    AND c.relpersistence != 't'
    -- Function may throw an error when this is omitted:
    AND c.relkind = 'i' AND i.indisready AND i.indisvalid
    ORDER BY c.relpages DESC LIMIT 10;
     bt_index_check |             relname             | relpages
    ----------------+---------------------------------+----------
                    | pg_depend_reference_index       |       43
                    | pg_depend_depender_index        |       40
                    | pg_proc_proname_args_nsp_index  |       31
                    | pg_description_o_c_o_index      |       21
                    | pg_attribute_relid_attnam_index |       14
                    | pg_proc_oid_index               |       10
                    | pg_attribute_relid_attnum_index |        9
                    | pg_amproc_fam_proc_index        |        5
                    | pg_amop_opr_fam_index           |        5
                    | pg_amop_fam_strat_index         |        5
    (10 rows)
    ```

    이 예는 데이터베이스 "test"에서 가장 큰 카탈로그 인덱스 10개를 검증하는 세션을 보여 줍니다. 고유 인덱스인 부분 집합에 대해서는 힙 튜플이 인덱스 튜플로 존재하는지에 대한 검증을 요청합니다. 오류가 발생하지 않았으므로 테스트한 모든 인덱스는 논리적으로 일관된 것으로 보입니다. 물론 이 쿼리는 검증이 지원되는 데이터베이스의 모든 인덱스에 대해 `bt_index_check`를 호출하도록 쉽게 변경할 수 있습니다.

    `bt_index_check`는 대상 인덱스와 그 인덱스가 속한 힙 릴레이션에 대해 `AccessShareLock`을 획득합니다. 이 잠금 모드는 단순한 `SELECT` 문이 릴레이션에 대해 획득하는 것과 같은 잠금 모드입니다. `bt_index_check`는 자식/부모 관계에 걸친 불변 조건은 검증하지 않지만, `heapallindexed`가 `true`이면 모든 힙 튜플이 인덱스 안에 인덱스 튜플로 존재하는지 검증합니다. `checkunique`가 `true`이면 `bt_index_check`는 고유 인덱스의 중복 항목 가운데 둘 이상이 보이지 않는지 검사합니다. 운영 중인 프로덕션 환경에서 일상적이고 가벼운 손상 테스트가 필요한 경우, `bt_index_check`를 사용하는 것이 검증의 철저함과 애플리케이션 성능 및 가용성에 대한 영향 제한 사이에서 가장 좋은 절충안을 제공하는 경우가 많습니다.

`bt_index_parent_check(index regclass, heapallindexed boolean, rootdescend boolean, checkunique boolean) returns void`
:   `bt_index_parent_check`는 대상인 B-Tree 인덱스가 다양한 불변 조건을 지키는지 테스트합니다. 선택적으로 `heapallindexed` 인수가 `true`이면, 함수는 인덱스 안에서 발견되어야 하는 모든 힙 튜플의 존재를 검증합니다. `checkunique`가 `true`이면 `bt_index_parent_check`는 고유 인덱스의 중복 항목 가운데 둘 이상이 보이지 않는지 검사합니다. 선택적 `rootdescend` 인수가 `true`이면, 각 튜플에 대해 루트 페이지부터 새로운 검색을 수행하여 리프 수준의 튜플을 다시 찾는 방식으로 검증합니다. `bt_index_parent_check`가 수행할 수 있는 검사는 `bt_index_check`가 수행할 수 있는 검사의 상위 집합입니다. `bt_index_parent_check`는 `bt_index_check`의 더 철저한 변형으로 생각할 수 있습니다. `bt_index_check`와 달리 `bt_index_parent_check`는 인덱스 구조에 누락된 다운링크가 없는지 검사하는 것을 포함하여 부모/자식 관계에 걸친 불변 조건도 검사합니다. `bt_index_parent_check`는 논리적 불일치나 그 밖의 문제를 발견하면 오류를 발생시키는 일반적인 관례를 따릅니다.

    `bt_index_parent_check`에는 대상 인덱스에 대한 `ShareLock`이 필요합니다(힙 릴레이션에 대해서도 `ShareLock`을 획득합니다). 이 잠금은 `INSERT`, `UPDATE`, `DELETE` 명령에 의한 동시 데이터 수정을 막습니다. 또한 이 잠금은 기반 릴레이션이 `VACUUM`과 그 밖의 모든 유틸리티 명령에 의해 동시에 처리되는 것도 막습니다. 함수는 전체 트랜잭션 동안이 아니라 실행되는 동안에만 잠금을 유지한다는 점에 유의하세요.

    `bt_index_parent_check`의 추가 검증은 다양한 병적인 사례를 감지할 가능성이 더 높습니다. 이런 사례에는 검사하는 인덱스가 사용하는 잘못 구현된 B-Tree 연산자 클래스나, 가정이지만 기반 B-Tree 인덱스 접근 메서드 코드의 발견되지 않은 버그가 관련되어 있을 수 있습니다. `bt_index_check`와 달리 `bt_index_parent_check`는 핫 스탠바이 모드가 활성화되어 있을 때(즉 읽기 전용 물리적 복제본에서) 사용할 수 없다는 점에 유의하세요.

`gin_index_check(index regclass) returns void`
:   `gin_index_check`는 대상 GIN 인덱스의 부모-자식 튜플 관계가 일관되는지(튜플 조정이 필요한 부모 튜플이 없는지), 그리고 페이지 그래프가 균형 트리 불변 조건을 지키는지(내부 페이지가 리프 페이지만 또는 내부 페이지만 참조하는지) 테스트합니다.

!!! tip "Tip"

    `bt_index_check`와 `bt_index_parent_check`는 모두 `DEBUG1`과 `DEBUG2` 심각도 수준에서 검증 과정에 관한 로그 메시지를 출력합니다. 이 메시지는 PostgreSQL 개발자가 관심을 가질 만한 검증 과정에 관한 상세 정보를 제공합니다. 고급 사용자에게도 이 정보가 도움이 될 수 있습니다. 검증이 실제로 불일치를 감지했을 때 추가 맥락을 제공하기 때문입니다. 다음과 같이 실행하세요.

    ```sql
    SET client_min_messages = DEBUG1;
    ```

    검증 쿼리를 실행하기 전에 대화형 psql 세션에서 이렇게 하면, 다루기 쉬운 상세 수준으로 검증 진행 상황에 관한 메시지가 표시됩니다.

`verify_heapam(relation regclass, on_error_stop boolean, check_toast boolean, skip text, startblock bigint, endblock bigint, blkno OUT bigint, offnum OUT integer, attnum OUT integer, msg OUT text) returns setof record`
:   테이블, 시퀀스, 구체화된 뷰의 구조적 손상과 논리적 손상을 검사합니다. 구조적 손상은 릴레이션의 페이지에 유효하지 않은 형식의 데이터가 들어 있는 경우이고, 논리적 손상은 페이지가 구조적으로는 유효하지만 데이터베이스 클러스터의 나머지 부분과 일관되지 않는 경우입니다.

    다음 선택적 인수가 인식됩니다.

    `on_error_stop`
    :   true이면 손상이 하나라도 발견된 첫 번째 블록의 끝에서 손상 검사를 중지합니다.

        기본값은 false입니다.

    `check_toast`
    :   true이면 TOAST된 값을 대상 릴레이션의 TOAST 테이블과 대조하여 검사합니다.

        이 옵션은 느린 것으로 알려져 있습니다. 또한 TOAST 테이블이나 그 인덱스가 손상되어 있으면, TOAST 값과 대조하여 검사하는 것이 서버를 크래시시킬 가능성이 있습니다. 다만 많은 경우에는 오류만 발생합니다.

        기본값은 false입니다.

    `skip`
    :   `none`이 아니면 손상 검사가 지정한 대로 all-visible 또는 all-frozen으로 표시된 블록을 건너뜁니다. 유효한 옵션은 `all-visible`, `all-frozen`, `none`입니다.

        기본값은 `none`입니다.

    `startblock`
    :   지정하면 손상 검사가 이전 블록을 모두 건너뛰고 지정한 블록에서 시작합니다. 대상 테이블의 블록 범위를 벗어난 `startblock`을 지정하면 오류입니다.

        기본적으로 검사는 첫 번째 블록에서 시작합니다.

    `endblock`
    :   지정하면 손상 검사가 나머지 블록을 모두 건너뛰고 지정한 블록에서 끝납니다. 대상 테이블의 블록 범위를 벗어난 `endblock`을 지정하면 오류입니다.

        기본적으로 모든 블록을 검사합니다.

    감지된 손상마다 `verify_heapam`은 다음 열이 있는 행을 반환합니다.

    `blkno`
    :   손상된 페이지가 들어 있는 블록의 번호입니다.

    `offnum`
    :   손상된 튜플의 OffsetNumber입니다.

    `attnum`
    :   손상이 튜플 전체가 아니라 특정 열에 한정된 경우, 튜플에서 손상된 열의 어트리뷰트 번호입니다.

    `msg`
    :   감지된 문제를 설명하는 메시지입니다.

## F.1.2. 선택적 `heapallindexed` 검증 {#AMCHECK-OPTIONAL-HEAPALLINDEXED-VERIFICATION}

B-Tree 검증 함수의 `heapallindexed` 인수가 `true`이면, 대상 인덱스 릴레이션과 연관된 테이블에 대해 추가 검증 단계가 수행됩니다. 이는 "더미" `CREATE INDEX CONCURRENTLY` 작업으로 이루어지며, 메모리에 있는 임시 요약 구조(필요할 때 기본적인 첫 번째 검증 단계 중에 만들어집니다)와 대조하여 가상의 새 인덱스 튜플이 모두 존재하는지 검사합니다. 요약 구조는 대상 인덱스 안에서 발견된 모든 튜플의 "지문"을 만듭니다. `heapallindexed` 검증의 바탕이 되는 상위 원리는, 기존의 대상 인덱스와 동등한 새 인덱스에는 기존 구조에서 찾을 수 있는 항목만 있어야 한다는 것입니다.

추가적인 `heapallindexed` 단계는 상당한 오버헤드를 더합니다. 검증에는 보통 몇 배 더 오랜 시간이 걸립니다. 하지만 `heapallindexed` 검증을 수행할 때 획득하는 릴레이션 수준 잠금에는 변화가 없습니다.

요약 구조의 크기는 `maintenance_work_mem`으로 제한됩니다. 인덱스에 표현되어야 하는 각 힙 튜플에 대해 불일치를 감지하지 못할 확률이 2%를 넘지 않도록 보장하려면 튜플당 약 2바이트의 메모리가 필요합니다. 튜플당 사용할 수 있는 메모리가 줄어들수록 불일치를 놓칠 확률이 서서히 증가합니다. 이 접근 방식은 문제를 감지할 확률을 약간만 줄이면서 검증의 오버헤드를 크게 제한하며, 검증을 일상적인 유지 관리 작업으로 취급하는 설치에서 특히 그렇습니다. 누락되거나 잘못된 형식의 튜플 하나하나는 새로 검증을 시도할 때마다 감지될 새로운 기회를 갖습니다.

## F.1.3. `amcheck`를 효과적으로 사용하기 {#AMCHECK-USING-AMCHECK-EFFECTIVELY}

`amcheck`는 [데이터 체크섬](checksums.md)이 잡아내지 못하는 다양한 유형의 장애 모드를 감지하는 데 효과적일 수 있습니다. 여기에는 다음이 포함됩니다.

-   잘못된 연산자 클래스 구현으로 인한 구조적 불일치.

    여기에는 운영 체제 콜레이션의 비교 규칙이 변경되어 발생하는 문제가 포함됩니다. `text`와 같이 콜레이션을 적용할 수 있는 타입의 데이텀 비교는 불변이어야 하며(B-Tree 인덱스 스캔에 사용되는 모든 비교가 불변이어야 하는 것과 마찬가지입니다), 이는 운영 체제 콜레이션 규칙이 절대 변경되어서는 안 된다는 의미입니다. 드물기는 하지만 운영 체제 콜레이션 규칙의 업데이트가 이런 문제를 일으킬 수 있습니다. 더 흔하게는 주 서버와 대기 서버 사이의 콜레이션 순서 불일치가 관련되며, 이는 사용 중인 *주* 운영 체제 버전이 일치하지 않기 때문일 수 있습니다. 이런 불일치는 일반적으로 대기 서버에서만 발생하므로, 일반적으로 대기 서버에서만 감지할 수 있습니다.

    이런 문제가 발생하더라도 영향을 받은 콜레이션으로 정렬된 개별 인덱스 모두에 영향을 주지는 않을 수 있습니다. 동작이 일치하지 않더라도 *인덱싱된* 값들이 우연히 같은 절대적 순서를 가질 수 있기 때문입니다. PostgreSQL이 운영 체제 로케일과 콜레이션을 사용하는 방식에 관한 자세한 내용은 [23.1절](locale.md)과 [23.2절](collation.md)을 참고하세요.

-   인덱스와 인덱싱된 힙 릴레이션 사이의 구조적 불일치(`heapallindexed` 검증을 수행하는 경우).

    정상 작동 중에는 인덱스를 힙 릴레이션과 교차 검사하지 않습니다. 힙 손상의 증상은 알아차리기 어려울 수 있습니다.

-   기반이 되는 PostgreSQL 접근 메서드 코드, 정렬 코드, 트랜잭션 관리 코드에 있을 수 있는 가상의 발견되지 않은 버그로 인한 손상.

    인덱스의 구조적 무결성에 대한 자동 검증은 논리적 불일치를 일으킬 가능성이 있는 새로운 또는 제안된 PostgreSQL 기능을 전반적으로 테스트하는 데 역할을 합니다. 테이블 구조와 관련 가시성 및 트랜잭션 상태 정보의 검증도 비슷한 역할을 합니다. 한 가지 분명한 테스트 전략은 표준 회귀 테스트를 실행할 때 `amcheck` 함수를 지속적으로 호출하는 것입니다. 테스트 실행에 관한 자세한 내용은 [31.1절](regress-run.md)을 참고하세요.

-   데이터 체크섬이 비활성화되어 있을 때의 파일 시스템 또는 스토리지 하위 시스템 결함.

    블록에 접근할 때 공유 버퍼 적중만 있는 경우, `amcheck`는 검증 시점에 어떤 공유 메모리 버퍼에 표현된 대로의 페이지를 검사한다는 점에 유의하세요. 따라서 `amcheck`가 반드시 검증 시점에 파일 시스템에서 읽은 데이터를 검사하는 것은 아닙니다. 체크섬이 활성화되어 있으면, 손상된 블록을 버퍼로 읽어 들일 때 체크섬 실패로 `amcheck`가 오류를 발생시킬 수 있다는 점에 유의하세요.

-   결함이 있는 RAM이나 더 넓은 메모리 하위 시스템으로 인한 손상.

    PostgreSQL은 정정 가능한 메모리 오류를 막아 주지 않으며, 업계 표준 오류 정정 코드(ECC)나 그보다 나은 보호를 사용하는 RAM으로 운영한다고 가정합니다. 하지만 ECC 메모리는 보통 단일 비트 오류에만 영향을 받지 않으며, 메모리 손상을 일으키는 장애에 대해 *절대적인* 보호를 제공한다고 가정해서는 안 됩니다.

    `heapallindexed` 검증을 수행하면 엄격한 이진 동등성을 테스트하고 힙 안의 인덱싱된 어트리뷰트를 테스트하므로, 일반적으로 단일 비트 오류를 감지할 가능성이 크게 높아집니다.

구조적 손상은 결함이 있는 스토리지 하드웨어나, 관련 없는 소프트웨어가 릴레이션 파일을 덮어쓰거나 수정하는 것 때문에 발생할 수 있습니다. 이런 종류의 손상은 [데이터 페이지 체크섬](checksums.md)으로도 감지할 수 있습니다.

형식이 올바르고 내부적으로 일관되며 자체 내부 체크섬에 비추어 올바른 릴레이션 페이지에도 여전히 논리적 손상이 있을 수 있습니다. 따라서 이런 종류의 손상은 체크섬으로 감지할 수 없습니다. 예로는 toast 테이블에 해당 항목이 없는 주 테이블의 TOAST된 값과, 데이터베이스나 클러스터에서 가장 오래된 유효한 트랜잭션 ID보다 오래된 트랜잭션 ID를 가진 주 테이블의 튜플이 있습니다.

프로덕션 시스템에서는 PostgreSQL 서버 소프트웨어의 버그, 결함이 있거나 잘못 고안된 백업 및 복원 도구, 사용자 오류를 비롯한 논리적 손상의 여러 원인이 관찰되었습니다.

손상된 릴레이션은 운영 중인 프로덕션 환경에서 가장 우려되는데, 이는 바로 위험도가 높은 활동이 가장 환영받지 못하는 환경입니다. 이러한 이유로 `verify_heapam`은 지나친 위험 없이 손상을 진단하도록 설계되었습니다. 심하게 손상된 시스템에서는 호출하는 쿼리를 실행하는 것조차 안전하지 않을 수 있으므로, 백엔드 크래시의 모든 원인을 막을 수는 없습니다. [카탈로그 테이블](https://www.postgresql.org/docs/19/catalogs-overview.html)에 대한 접근이 수행되며, 카탈로그 자체가 손상되어 있으면 문제가 될 수 있습니다.

일반적으로 `amcheck`는 손상의 존재만 증명할 수 있으며, 손상이 없음을 증명할 수는 없습니다.

## F.1.4. 손상 복구하기 {#AMCHECK-REPAIRING-CORRUPTION}

`amcheck`가 발생시킨 손상에 관한 오류는 절대로 거짓 양성이어서는 안 됩니다. `amcheck`는 정의상 절대로 일어나서는 안 되는 조건이 발생했을 때 오류를 발생시키므로, `amcheck` 오류를 신중하게 분석해야 하는 경우가 많습니다.

`amcheck`가 감지하는 문제를 복구하는 일반적인 방법은 없습니다. 불변 조건 위반의 근본 원인에 대한 설명을 찾아야 합니다. [pageinspect](https://www.postgresql.org/docs/19/pageinspect.html)는 `amcheck`가 감지하는 손상을 진단하는 데 유용한 역할을 할 수 있습니다. `REINDEX`는 손상을 복구하는 데 효과적이지 않을 수 있습니다.
