<!-- 원문: https://www.postgresql.org/docs/19/tableam.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 62장. 테이블 접근 메서드 인터페이스 정의 {#TABLEAM}

이 장에서는 코어 PostgreSQL 시스템과 테이블의 저장을 관리하는 *테이블 접근 메서드* 사이의 인터페이스를 설명합니다. 코어 시스템은 여기에 명시된 것 외에는 이 접근 메서드들에 대해 아는 것이 거의 없으므로, 추가 코드를 작성하여 완전히 새로운 접근 메서드 유형을 개발할 수 있습니다.

각 테이블 접근 메서드는 [`pg_am`](catalog-pg-am.md) 시스템 카탈로그의 행 하나로 설명됩니다. `pg_am` 항목은 테이블 접근 메서드의 이름과 *핸들러 함수*를 지정합니다. 이 항목은 [CREATE ACCESS METHOD](sql-create-access-method.md)와 [DROP ACCESS METHOD](sql-drop-access-method.md) SQL 명령을 사용하여 만들고 삭제할 수 있습니다.

테이블 접근 메서드 핸들러 함수는 `internal` 타입의 인수 하나를 받고 의사 타입 `table_am_handler`를 반환하도록 선언해야 합니다. 이 인수는 핸들러 함수가 SQL 명령에서 직접 호출되는 것을 막는 역할만 하는 더미 값입니다.

확장 SQL 스크립트 파일에서 테이블 접근 메서드 핸들러를 만드는 방법은 다음과 같습니다.

```sql
CREATE OR REPLACE FUNCTION my_tableam_handler(internal)
  RETURNS table_am_handler AS 'my_extension', 'my_tableam_handler'
  LANGUAGE C STRICT;

CREATE ACCESS METHOD myam TYPE TABLE HANDLER my_tableam_handler;
```

함수의 결과는 `TableAmRoutine` 타입 구조체에 대한 포인터여야 하며, 이 구조체에는 코어 코드가 테이블 접근 메서드를 사용하기 위해 알아야 하는 모든 것이 들어 있습니다. 반환 값의 수명은 서버 수명과 같아야 하며, 이는 일반적으로 전역 범위에서 `static const` 변수로 정의하여 달성합니다.

테이블 접근 메서드 핸들러가 있는 소스 파일은 다음과 같은 모습일 수 있습니다.

```text
#include "postgres.h"

#include "access/tableam.h"
#include "fmgr.h"

PG_MODULE_MAGIC;

static const TableAmRoutine my_tableam_methods = {
    .type = T_TableAmRoutine,

    /* Methods of TableAmRoutine omitted from example, add them here. */
};

PG_FUNCTION_INFO_V1(my_tableam_handler);

Datum
my_tableam_handler(PG_FUNCTION_ARGS)
{
    PG_RETURN_POINTER(&my_tableam_methods);
}
```

접근 메서드의 *API 구조체*라고도 하는 `TableAmRoutine` 구조체는 콜백을 사용하여 접근 메서드의 동작을 정의합니다. 이 콜백들은 일반 C 함수에 대한 포인터이며 SQL 수준에서는 보이지 않고 호출할 수도 없습니다. 모든 콜백과 그 동작은 `TableAmRoutine` 구조체에 정의되어 있습니다(구조체 안의 주석이 콜백에 대한 요구 사항을 정의합니다). 대부분의 콜백에는 래퍼 함수가 있으며, 이 함수들은 테이블 접근 메서드의 (구현자가 아니라) 사용자의 관점에서 문서화되어 있습니다. 자세한 내용은 [`src/include/access/tableam.h`](https://git.postgresql.org/gitweb/?p=postgresql.git;a=blob;f=src/include/access/tableam.h;hb=HEAD) 파일을 참고하세요.

접근 메서드를 구현하려면 구현자는 일반적으로 AM 고유 유형의 튜플 테이블 슬롯([`src/include/executor/tuptable.h`](https://git.postgresql.org/gitweb/?p=postgresql.git;a=blob;f=src/include/executor/tuptable.h;hb=HEAD) 참고)을 구현해야 합니다. 이 슬롯을 사용하면 접근 메서드 외부의 코드가 AM의 튜플에 대한 참조를 보유하고 튜플의 열에 접근할 수 있습니다.

현재 AM이 실제로 데이터를 저장하는 방식에는 제약이 거의 없습니다. 예를 들어 postgres의 공유 버퍼 캐시를 사용할 수 있지만 필수는 아닙니다. 공유 버퍼 캐시를 사용하는 경우에는 [66.6절](storage-page-layout.md)에 설명된 PostgreSQL의 표준 페이지 레이아웃을 사용하는 것이 합리적일 것입니다.

테이블 접근 메서드 API의 꽤 큰 제약 하나는, 현재 AM이 수정이나 인덱스를 지원하려면 각 튜플에 블록 번호와 항목 번호로 구성된 튜플 식별자(TID)가 있어야 한다는 것입니다([66.6절](storage-page-layout.md)도 참고하세요). TID의 하위 부분이 예를 들어 `heap`에서와 같은 의미를 가져야 하는 것은 아니지만, 비트맵 스캔 지원(선택 사항입니다)을 원하면 블록 번호가 지역성을 제공해야 합니다.

충돌 안전성을 위해 AM은 postgres의 [WAL](wal.md)이나 사용자 정의 구현을 사용할 수 있습니다. WAL을 선택하면 [범용 WAL 레코드](generic-wal.md)를 사용하거나 [사용자 정의 WAL 리소스 관리자](custom-rmgr.md)를 구현할 수 있습니다.

단일 트랜잭션 안에서 서로 다른 테이블 접근 메서드에 접근할 수 있는 방식으로 트랜잭션 지원을 구현하려면, `src/backend/access/transam/xlog.c`의 메커니즘과 긴밀하게 통합해야 할 가능성이 높습니다.

새 `table access method`의 개발자는 구현의 세부 사항에 대해 `src/backend/access/heap/heapam_handler.c`에 있는 기존 `heap` 구현을 참고할 수 있습니다.
