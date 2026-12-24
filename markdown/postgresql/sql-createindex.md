<!-- 원문: https://www.postgresql.org/docs/19/sql-createindex.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# CREATE INDEX {#SQL-CREATEINDEX}

CREATE INDEX: 새 인덱스를 정의합니다

## 개요

```text
CREATE [ UNIQUE ] INDEX [ CONCURRENTLY ] [ [ IF NOT EXISTS ] name ] ON [ ONLY ] table_name [ USING method ]
    ( { column_name | ( expression ) } [ COLLATE collation ] [ opclass [ ( opclass_parameter = value [, ... ] ) ] ] [ ASC | DESC ] [ NULLS { FIRST | LAST } ] [, ...] )
    [ INCLUDE ( column_name [, ...] ) ]
    [ NULLS [ NOT ] DISTINCT ]
    [ WITH ( storage_parameter [= value] [, ... ] ) ]
    [ TABLESPACE tablespace_name ]
    [ WHERE predicate ]
```

## 설명

`CREATE INDEX`는 테이블이나 구체화된 뷰일 수 있는 지정한 릴레이션의 지정한 열에 인덱스를 만듭니다. 인덱스는 주로 데이터베이스 성능을 향상시키는 데 사용됩니다(부적절하게 사용하면 성능이 느려질 수 있습니다).

인덱스의 키 필드는 열 이름으로 지정하거나, 괄호 안에 쓴 표현식으로 지정합니다. 인덱스 메서드가 다중 열 인덱스를 지원하면 여러 필드를 지정할 수 있습니다.

인덱스 필드는 테이블 행의 하나 이상의 열 값에서 계산되는 표현식일 수 있습니다. 이 기능을 사용하면 기본 데이터의 어떤 변환을 기반으로 데이터에 빠르게 접근할 수 있습니다. 예를 들어 `upper(col)`에 계산된 인덱스가 있으면 `WHERE upper(col) = 'JIM'` 절이 인덱스를 사용할 수 있습니다.

PostgreSQL은 B-tree, 해시, GiST, SP-GiST, GIN, BRIN 인덱스 메서드를 제공합니다. 사용자가 자체 인덱스 메서드를 정의할 수도 있지만 상당히 복잡합니다.

`WHERE` 절이 있으면 *부분 인덱스*가 만들어집니다. 부분 인덱스는 테이블의 일부, 보통 테이블의 나머지 부분보다 인덱싱하기에 더 유용한 부분에 대한 항목만 들어 있는 인덱스입니다. 예를 들어 청구된 주문과 청구되지 않은 주문이 모두 들어 있는 테이블이 있고, 청구되지 않은 주문이 전체 테이블의 작은 부분을 차지하지만 자주 사용되는 부분이라면, 그 부분에만 인덱스를 만들어 성능을 향상시킬 수 있습니다. 또 다른 가능한 활용은 `UNIQUE`와 함께 `WHERE`를 사용하여 테이블의 부분 집합에 고유성을 강제하는 것입니다. 자세한 설명은 [11.8절](indexes-partial.md)을 참고하세요.

`WHERE` 절에 사용하는 표현식은 기반 테이블의 열만 참조할 수 있지만, 인덱싱되는 열뿐만 아니라 모든 열을 사용할 수 있습니다. 현재 `WHERE`에서는 서브쿼리와 집계 표현식도 금지됩니다. 표현식인 인덱스 필드에도 같은 제한이 적용됩니다.

인덱스 정의에 사용하는 모든 함수와 연산자는 "불변"이어야 합니다. 즉, 그 결과는 인수에만 의존해야 하며 외부 영향(예: 다른 테이블의 내용이나 현재 시간)에 의존해서는 안 됩니다. 이 제한은 인덱스의 동작이 잘 정의되도록 보장합니다. 인덱스 표현식이나 `WHERE` 절에 사용자 정의 함수를 사용하려면 함수를 만들 때 불변으로 표시해야 한다는 점을 기억하세요.

## 매개변수

`UNIQUE`
:   인덱스를 만들 때(데이터가 이미 존재하는 경우)와 데이터를 추가할 때마다 시스템이 테이블에 중복 값이 있는지 확인하게 합니다. 중복 항목이 생기게 되는 데이터를 삽입하거나 갱신하려고 하면 오류가 발생합니다.

    파티션된 테이블에 고유 인덱스를 적용할 때는 추가 제한이 적용됩니다. [CREATE TABLE](sql-createtable.md)을 참고하세요.

`CONCURRENTLY`
:   이 옵션을 사용하면 PostgreSQL은 테이블에 대한 동시 삽입, 갱신, 삭제를 막는 잠금을 얻지 않고 인덱스를 만듭니다. 반면 표준 인덱스 생성은 완료될 때까지 테이블에 대한 쓰기를 차단합니다(읽기는 차단하지 않음). 이 옵션을 사용할 때 알아 두어야 할 몇 가지 주의 사항이 있습니다. 아래의 [동시에 인덱스 만들기](#SQL-CREATEINDEX-CONCURRENTLY)를 참고하세요.

    임시 테이블의 경우 다른 세션이 접근할 수 없고 비동시 인덱스 생성이 더 저렴하므로 `CREATE INDEX`는 항상 비동시적입니다.

`IF NOT EXISTS`
:   같은 이름의 릴레이션이 이미 존재해도 오류를 발생시키지 않습니다. 이 경우 알림이 발생합니다. 기존 인덱스가 만들어졌을 인덱스와 비슷하다는 보장은 없다는 점에 유의하세요. `IF NOT EXISTS`를 지정하면 인덱스 이름이 필요합니다.

`INCLUDE`
:   선택적 `INCLUDE` 절은 인덱스에 *키가 아닌* 열로 포함할 열의 목록을 지정합니다. 키가 아닌 열은 인덱스 스캔 검색 조건에 사용할 수 없으며, 인덱스가 강제하는 고유성 제약 조건이나 배제 제약 조건의 목적상 무시됩니다. 하지만 인덱스 전용 스캔은 인덱스 항목에서 직접 사용할 수 있으므로 인덱스의 테이블을 방문하지 않고도 키가 아닌 열의 내용을 반환할 수 있습니다. 따라서 키가 아닌 열을 추가하면 그러지 않으면 인덱스 전용 스캔을 사용할 수 없는 쿼리에 인덱스 전용 스캔을 사용할 수 있게 됩니다.

    인덱스에 키가 아닌 열, 특히 폭이 넓은 열을 추가하는 것은 신중하게 하는 것이 좋습니다. 인덱스 튜플이 인덱스 타입에 허용된 최대 크기를 초과하면 데이터 삽입이 실패합니다. 어떤 경우든 키가 아닌 열은 인덱스 테이블의 데이터를 중복하여 인덱스의 크기를 부풀리므로 검색이 느려질 수 있습니다. 또한 키가 아닌 열이 있는 인덱스에는 B-tree 중복 제거가 절대 사용되지 않습니다.

    `INCLUDE` 절에 나열된 열에는 적절한 연산자 클래스가 필요하지 않습니다. 이 절에는 주어진 접근 메서드에 대해 연산자 클래스가 정의되지 않은 데이터 타입의 열을 포함할 수 있습니다.

    표현식은 인덱스 전용 스캔에 사용할 수 없으므로 포함된 열로 지원되지 않습니다.

    현재 B-tree, GiST, SP-GiST 인덱스 접근 메서드가 이 기능을 지원합니다. 이 인덱스들에서 `INCLUDE` 절에 나열된 열의 값은 힙 튜플에 대응하는 리프 튜플에 포함되지만, 트리 탐색에 사용되는 상위 수준 인덱스 항목에는 포함되지 않습니다.

`name`
:   만들 인덱스의 이름입니다. 여기에는 스키마 이름을 포함할 수 없으며, 인덱스는 항상 부모 테이블과 같은 스키마에 만들어집니다. 인덱스의 이름은 그 스키마에 있는 다른 모든 릴레이션(테이블, 시퀀스, 인덱스, 뷰, 구체화된 뷰, 외부 테이블)의 이름과 달라야 합니다. 이름을 생략하면 PostgreSQL이 부모 테이블의 이름과 인덱싱되는 열 이름을 기반으로 적합한 이름을 선택합니다.

`ONLY`
:   테이블이 파티션되어 있으면 파티션에 인덱스를 만들기 위해 재귀하지 않음을 나타냅니다. 기본값은 재귀하는 것입니다.

`table_name`
:   인덱싱할 테이블의 이름(스키마로 한정할 수 있음)입니다.

`method`
:   사용할 인덱스 메서드의 이름입니다. 선택할 수 있는 것은 `btree`, `hash`, `gist`, `spgist`, `gin`, `brin`이나 [bloom](bloom.md)과 같이 사용자가 설치한 접근 메서드입니다. 기본 메서드는 `btree`입니다.

`column_name`
:   테이블의 열 이름입니다.

`expression`
:   테이블의 하나 이상의 열을 기반으로 하는 표현식입니다. 표현식은 보통 구문에 표시된 것처럼 괄호로 둘러싸서 써야 합니다. 하지만 표현식이 함수 호출 형식이면 괄호를 생략할 수 있습니다.

`collation`
:   인덱스에 사용할 콜레이션의 이름입니다. 기본적으로 인덱스는 인덱싱할 열에 선언된 콜레이션이나 인덱싱할 표현식의 결과 콜레이션을 사용합니다. 기본값이 아닌 콜레이션을 사용하는 인덱스는 기본값이 아닌 콜레이션을 사용하는 표현식이 관련된 쿼리에 유용할 수 있습니다.

`opclass`
:   연산자 클래스의 이름입니다. 자세한 내용은 아래를 참고하세요.

`opclass_parameter`
:   연산자 클래스 매개변수의 이름입니다. 자세한 내용은 아래를 참고하세요.

`ASC`
:   오름차순 정렬을 지정합니다(기본값).

`DESC`
:   내림차순 정렬을 지정합니다.

`NULLS FIRST`
:   null이 null이 아닌 값보다 앞에 정렬되도록 지정합니다. `DESC`를 지정하면 이것이 기본값입니다.

`NULLS LAST`
:   null이 null이 아닌 값보다 뒤에 정렬되도록 지정합니다. `DESC`를 지정하지 않으면 이것이 기본값입니다.

`NULLS DISTINCT`
`NULLS NOT DISTINCT`
:   고유 인덱스에서 null 값을 서로 다른(같지 않은) 것으로 간주할지 지정합니다. 기본값은 서로 다른 것으로 간주하는 것이므로, 고유 인덱스의 한 열에 null 값이 여러 개 들어 있을 수 있습니다.

`storage_parameter`
:   인덱스 메서드별 저장소 매개변수의 이름입니다. 자세한 내용은 아래의 [인덱스 저장소 매개변수](#SQL-CREATEINDEX-STORAGE-PARAMETERS)를 참고하세요.

`tablespace_name`
:   인덱스를 만들 테이블스페이스입니다. 지정하지 않으면 [default_tablespace](runtime-config-client.md#GUC-DEFAULT-TABLESPACE)를 참조하고, 임시 테이블의 인덱스이면 [temp_tablespaces](runtime-config-client.md#GUC-TEMP-TABLESPACES)를 참조합니다.

`predicate`
:   부분 인덱스의 제약 조건 표현식입니다.

### 인덱스 저장소 매개변수 {#SQL-CREATEINDEX-STORAGE-PARAMETERS}

선택적 `WITH` 절은 인덱스의 *저장소 매개변수*를 지정합니다. 각 인덱스 메서드에는 허용되는 고유한 저장소 매개변수 집합이 있습니다.

B-tree, 해시, GiST, SP-GiST 인덱스 메서드는 모두 다음 매개변수를 받습니다.

<a id="INDEX-RELOPTION-FILLFACTOR"></a>`fillfactor` (`integer`)
:   인덱스 메서드가 인덱스 페이지를 얼마나 가득 채우려고 시도할지 제어합니다. B-tree의 경우 리프 페이지는 처음 인덱스를 만들 때와 인덱스를 오른쪽으로 확장할 때(새로운 가장 큰 키 값을 추가할 때) 이 백분율까지 채워집니다. 이후 페이지가 완전히 가득 차면 분할되어 디스크상의 인덱스 구조가 단편화됩니다. B-tree는 기본 fillfactor로 90을 사용하지만 10에서 100까지의 모든 정수 값을 선택할 수 있습니다.

    많은 삽입이나 갱신이 예상되는 테이블의 B-tree 인덱스는 (테이블에 대량으로 로드한 다음) `CREATE INDEX` 시점에 fillfactor를 낮게 설정하면 이점을 얻을 수 있습니다. 50~90 범위의 값은 B-tree 인덱스의 초기 수명 동안 페이지 분할의 *비율*을 유용하게 "고르게" 할 수 있습니다(이처럼 fillfactor를 낮추면 페이지 분할의 절대적인 수가 줄어들 수도 있지만, 이 효과는 워크로드에 크게 좌우됩니다). [65.1.4.2절](https://www.postgresql.org/docs/19/btree.html#BTREE-DELETION)에서 설명하는 B-tree 상향식 인덱스 삭제 기법은 "추가" 튜플 버전을 저장하기 위해 페이지에 어느 정도의 "추가" 공간이 있어야 하므로 fillfactor의 영향을 받을 수 있습니다(영향은 보통 크지 않습니다).

    그 밖의 특정한 경우에는 공간 활용도를 최대화하기 위해 `CREATE INDEX` 시점에 fillfactor를 100으로 높이는 것이 유용할 수 있습니다. 테이블이 정적(즉, 삽입이나 갱신의 영향을 절대 받지 않음)이라고 완전히 확신할 때만 이를 고려해야 합니다. 그러지 않으면 fillfactor를 100으로 설정하는 것은 성능을 *해칠* 위험이 있습니다. 몇 번의 갱신이나 삽입만으로도 페이지 분할이 갑자기 쏟아지게 됩니다.

    다른 인덱스 메서드는 fillfactor를 서로 다르지만 대체로 비슷한 방식으로 사용합니다. 기본 fillfactor는 메서드마다 다릅니다.

B-tree 인덱스는 추가로 다음 매개변수를 받습니다.

<a id="INDEX-RELOPTION-DEDUPLICATE-ITEMS"></a>`deduplicate_items` (`boolean`)
:   [65.1.4.3절](https://www.postgresql.org/docs/19/btree.html#BTREE-DEDUPLICATION)에서 설명하는 B-tree 중복 제거 기법의 사용을 제어합니다. 최적화를 활성화하거나 비활성화하려면 `ON`이나 `OFF`로 설정하세요. ([19.1절](config-setting.md)에 설명된 대로 `ON`과 `OFF`의 다른 표기가 허용됩니다.) 기본값은 `ON`입니다.

    !!! note "Note"

        `ALTER INDEX`로 `deduplicate_items`를 끄면 이후의 삽입이 중복 제거를 일으키지 않게 되지만, 그 자체로 기존 포스팅 목록 튜플이 표준 튜플 표현을 사용하게 되지는 않습니다.

GiST 인덱스는 추가로 다음 매개변수를 받습니다.

<a id="INDEX-RELOPTION-BUFFERING"></a>`buffering` (`enum`)
:   [65.2.4.1절](https://www.postgresql.org/docs/19/gist.html#GIST-BUFFERING-BUILD)에서 설명하는 버퍼링된 생성 기법을 사용하여 인덱스를 만들지 제어합니다. `OFF`이면 버퍼링이 비활성화되고, `ON`이면 활성화되며, `AUTO`이면 처음에는 비활성화되지만 인덱스 크기가 [effective_cache_size](runtime-config-query.md#GUC-EFFECTIVE-CACHE-SIZE)에 도달하면 실행 중에 켜집니다. 기본값은 `AUTO`입니다. 정렬된 생성이 가능하면 `buffering=ON`을 지정하지 않는 한 버퍼링된 생성 대신 이를 사용한다는 점에 유의하세요.

GIN 인덱스는 다음 매개변수를 받습니다.

<a id="INDEX-RELOPTION-FASTUPDATE"></a>`fastupdate` (`boolean`)
:   [65.4.4.1절](https://www.postgresql.org/docs/19/gin.html#GIN-FAST-UPDATE)에서 설명하는 빠른 갱신 기법의 사용을 제어합니다. `ON`은 빠른 갱신을 활성화하고 `OFF`는 비활성화합니다. 기본값은 `ON`입니다.

    !!! note "Note"

        `ALTER INDEX`로 `fastupdate`를 끄면 이후의 삽입이 보류 중인 인덱스 항목 목록에 들어가지 않게 되지만, 그 자체로 기존 항목을 비우지는 않습니다. 보류 목록을 비우려면 나중에 테이블을 `VACUUM`하거나 `gin_clean_pending_list` 함수를 호출하는 것이 좋습니다.

<a id="INDEX-RELOPTION-GIN-PENDING-LIST-LIMIT"></a>`gin_pending_list_limit` (`integer`)
:   이 인덱스에 대해 [gin_pending_list_limit](runtime-config-client.md#GUC-GIN-PENDING-LIST-LIMIT)의 전역 설정을 재정의합니다. 이 값은 킬로바이트 단위로 지정합니다.

BRIN 인덱스는 다음 매개변수를 받습니다.

<a id="INDEX-RELOPTION-PAGES-PER-RANGE"></a>`pages_per_range` (`integer`)
:   BRIN 인덱스의 각 항목에 대해 하나의 블록 범위를 이루는 테이블 블록의 수를 정의합니다(자세한 내용은 [65.5.1절](https://www.postgresql.org/docs/19/brin.html#BRIN-INTRO) 참고). 기본값은 `128`입니다.

<a id="INDEX-RELOPTION-AUTOSUMMARIZE"></a>`autosummarize` (`boolean`)
:   다음 페이지 범위에서 삽입이 감지될 때마다 이전 페이지 범위에 대한 요약 실행을 큐에 넣을지 정의합니다(자세한 내용은 [65.5.1.1절](https://www.postgresql.org/docs/19/brin.html#BRIN-OPERATION) 참고). 기본값은 `off`입니다.

### 동시에 인덱스 만들기 {#SQL-CREATEINDEX-CONCURRENTLY}

인덱스를 만들면 데이터베이스의 정상적인 작동에 방해가 될 수 있습니다. 보통 PostgreSQL은 인덱싱할 테이블을 쓰기로부터 잠그고 테이블을 한 번 스캔하여 전체 인덱스 생성을 수행합니다. 다른 트랜잭션은 여전히 테이블을 읽을 수 있지만, 테이블의 행을 삽입, 갱신, 삭제하려고 하면 인덱스 생성이 끝날 때까지 차단됩니다. 시스템이 실제 운영 데이터베이스이면 심각한 영향을 줄 수 있습니다. 매우 큰 테이블은 인덱싱하는 데 여러 시간이 걸릴 수 있으며, 더 작은 테이블에서도 인덱스 생성은 운영 시스템에서 받아들일 수 없을 만큼 오랫동안 쓰기를 차단할 수 있습니다.

PostgreSQL은 쓰기를 차단하지 않고 인덱스를 만드는 것을 지원합니다. 이 방법은 `CREATE INDEX`의 `CONCURRENTLY` 옵션을 지정하여 호출합니다. 이 옵션을 사용하면 PostgreSQL은 테이블을 두 번 스캔해야 하며, 또한 인덱스를 수정하거나 사용할 가능성이 있는 모든 기존 트랜잭션이 종료되기를 기다려야 합니다. 따라서 이 방법은 표준 인덱스 생성보다 전체적으로 더 많은 작업이 필요하고 완료하는 데 훨씬 오래 걸립니다. 하지만 인덱스를 만드는 동안 정상적인 작업을 계속할 수 있으므로, 이 방법은 운영 환경에서 새 인덱스를 추가할 때 유용합니다. 물론 인덱스 생성으로 인한 추가 CPU 및 I/O 부하 때문에 다른 작업이 느려질 수 있습니다.

동시 인덱스 생성에서는 실제로 한 트랜잭션에서 인덱스가 "유효하지 않은" 인덱스로 시스템 카탈로그에 입력되고, 이어서 두 개의 트랜잭션에서 두 번의 테이블 스캔이 일어납니다. 각 테이블 스캔 전에 인덱스 생성은 테이블을 수정한 기존 트랜잭션이 종료되기를 기다려야 합니다. 두 번째 스캔 후에 인덱스 생성은 두 번째 스캔보다 앞선 스냅숏([13장](mvcc.md) 참고)을 가진 모든 트랜잭션이 종료되기를 기다려야 합니다. 관련된 인덱스가 부분 인덱스이거나 단순한 열 참조가 아닌 열을 가지고 있으면, 다른 테이블에 대한 동시 인덱스 생성의 모든 단계에서 사용하는 트랜잭션도 여기에 포함됩니다. 그런 다음 마침내 인덱스를 "유효"하고 사용할 준비가 된 것으로 표시할 수 있으며, `CREATE INDEX` 명령이 종료됩니다. 하지만 그때도 인덱스를 쿼리에 즉시 사용하지 못할 수 있습니다. 최악의 경우 인덱스 생성이 시작되기 전의 트랜잭션이 존재하는 한 인덱스를 사용할 수 없습니다.

테이블을 스캔하는 동안 교착 상태나 고유 인덱스의 고유성 위반과 같은 문제가 발생하면 `CREATE INDEX` 명령은 실패하지만 "유효하지 않은" 인덱스를 남깁니다. 이 인덱스는 불완전할 수 있으므로 쿼리 목적으로는 무시되지만 여전히 갱신 오버헤드를 소비합니다. psql `\d` 명령은 그러한 인덱스를 `INVALID`로 보고합니다.

```text
postgres=# \d tab
       Table "public.tab"
 Column |  Type   | Collation | Nullable | Default
--------+---------+-----------+----------+---------
 col    | integer |           |          |
Indexes:
    "idx" btree (col) INVALID
```

이런 경우 권장되는 복구 방법은 인덱스를 삭제하고 `CREATE INDEX CONCURRENTLY`를 다시 수행하는 것입니다. (또 다른 가능성은 `REINDEX INDEX CONCURRENTLY`로 인덱스를 다시 만드는 것입니다.)

고유 인덱스를 동시에 만들 때의 또 다른 주의 사항은 두 번째 테이블 스캔이 시작될 때 고유성 제약 조건이 이미 다른 트랜잭션에 강제되고 있다는 점입니다. 이는 인덱스를 사용할 수 있게 되기 전에, 또는 인덱스 생성이 결국 실패하는 경우에도 다른 쿼리에서 제약 조건 위반이 보고될 수 있음을 의미합니다. 또한 두 번째 스캔에서 실패가 발생하면 "유효하지 않은" 인덱스는 이후에도 계속 고유성 제약 조건을 강제합니다.

표현식 인덱스와 부분 인덱스의 동시 생성이 지원됩니다. 이 표현식을 평가할 때 발생하는 오류는 고유 제약 조건 위반에 대해 위에서 설명한 것과 비슷한 동작을 일으킬 수 있습니다.

일반 인덱스 생성은 같은 테이블에서 다른 일반 인덱스 생성이 동시에 일어나는 것을 허용하지만, 동시 인덱스 생성은 한 테이블에서 한 번에 하나만 일어날 수 있습니다. 어느 경우든 인덱스를 만드는 동안에는 테이블의 스키마 수정이 허용되지 않습니다. 또 다른 차이는 일반 `CREATE INDEX` 명령은 트랜잭션 블록 안에서 수행할 수 있지만 `CREATE INDEX CONCURRENTLY`는 그럴 수 없다는 것입니다.

파티션된 테이블의 인덱스에 대한 동시 생성은 현재 지원되지 않습니다. 하지만 파티션된 테이블에 대한 쓰기가 차단되는 시간을 줄이기 위해, 각 파티션에 개별적으로 인덱스를 동시에 만든 다음 마지막으로 파티션된 인덱스를 비동시적으로 만들 수 있습니다. 이 경우 파티션된 인덱스를 만드는 것은 메타데이터만 다루는 작업입니다.

## 참고

인덱스를 사용할 수 있는 경우, 사용되지 않는 경우, 그리고 어떤 특정 상황에서 유용할 수 있는지에 관한 정보는 [11장](indexes.md)을 참고하세요.

현재 B-tree, GiST, GIN, BRIN 인덱스 메서드만 다중 키 열 인덱스를 지원합니다. 키 열이 여러 개일 수 있는지는 인덱스에 `INCLUDE` 열을 추가할 수 있는지와 무관합니다. 인덱스는 `INCLUDE` 열을 포함하여 최대 32개의 열을 가질 수 있습니다. (이 한도는 PostgreSQL을 빌드할 때 변경할 수 있습니다.) 현재 B-tree만 고유 인덱스를 지원합니다.

인덱스의 각 열에 선택적 매개변수와 함께 *연산자 클래스*를 지정할 수 있습니다. 연산자 클래스는 그 열에 대해 인덱스가 사용할 연산자를 식별합니다. 예를 들어 4바이트 정수에 대한 B-tree 인덱스는 `int4_ops` 클래스를 사용합니다. 이 연산자 클래스에는 4바이트 정수용 비교 함수가 포함되어 있습니다. 실제로는 보통 열 데이터 타입의 기본 연산자 클래스로 충분합니다. 연산자 클래스가 있는 주된 이유는 일부 데이터 타입에 의미 있는 순서가 둘 이상 있을 수 있기 때문입니다. 예를 들어 복소수 데이터 타입을 절댓값이나 실수부로 정렬하고 싶을 수 있습니다. 데이터 타입에 두 개의 연산자 클래스를 정의한 다음 인덱스를 만들 때 적절한 클래스를 선택하면 이렇게 할 수 있습니다. 연산자 클래스에 관한 자세한 정보는 [11.10절](indexes-opclass.md)과 [36.16절](xindex.md)에 있습니다.

파티션된 테이블에 `CREATE INDEX`를 호출하면, 기본 동작은 모든 파티션이 일치하는 인덱스를 갖도록 모든 파티션으로 재귀하는 것입니다. 먼저 각 파티션을 검사하여 동등한 인덱스가 이미 존재하는지 확인하고, 존재하면 그 인덱스가 만들어지는 인덱스에 파티션 인덱스로 연결되고 만들어지는 인덱스가 부모 인덱스가 됩니다. 일치하는 인덱스가 존재하지 않으면 새 인덱스가 만들어지고 자동으로 연결됩니다. 각 파티션에 있는 새 인덱스의 이름은 명령에 인덱스 이름을 지정하지 않은 것처럼 결정됩니다. `ONLY` 옵션을 지정하면 재귀하지 않으며 인덱스는 유효하지 않다고 표시됩니다. (모든 파티션이 일치하는 인덱스를 얻으면 `ALTER INDEX ... ATTACH PARTITION`이 인덱스를 유효하다고 표시합니다.) 하지만 `ONLY`를 지정했는지에 관계없이, 이후에 `CREATE TABLE ... PARTITION OF`를 사용하여 만들어지는 모든 파티션은 자동으로 일치하는 인덱스를 갖는다는 점에 유의하세요.

순서가 있는 스캔을 지원하는 인덱스 메서드(현재 B-tree만 해당)의 경우, 선택적 절 `ASC`, `DESC`, `NULLS FIRST`, `NULLS LAST`를 지정하여 인덱스의 정렬 순서를 수정할 수 있습니다. 순서가 있는 인덱스는 앞으로든 뒤로든 스캔할 수 있으므로 단일 열 `DESC` 인덱스를 만드는 것은 보통 유용하지 않습니다. 그 정렬 순서는 이미 일반 인덱스로 사용할 수 있기 때문입니다. 이 옵션의 가치는 `SELECT ... ORDER BY x ASC, y DESC`와 같이 혼합 정렬 쿼리가 요청하는 정렬 순서와 일치하는 다중 열 인덱스를 만들 수 있다는 것입니다. `NULLS` 옵션은 정렬 단계를 피하기 위해 인덱스에 의존하는 쿼리에서 기본값인 "null을 높게 정렬" 대신 "null을 낮게 정렬" 동작을 지원해야 할 때 유용합니다.

시스템은 테이블의 모든 열에 대한 통계를 정기적으로 수집합니다. 새로 만든 표현식이 아닌 인덱스는 이 통계를 즉시 사용하여 인덱스의 유용성을 결정할 수 있습니다. 새 표현식 인덱스의 경우, 이 인덱스에 대한 통계를 생성하려면 [`ANALYZE`](sql-analyze.md)를 실행하거나 [autovacuum 데몬](routine-vacuuming.md#AUTOVACUUM)이 테이블을 분석하기를 기다려야 합니다.

`CREATE INDEX`가 실행되는 동안 [search_path](runtime-config-client.md#GUC-SEARCH-PATH)는 일시적으로 `pg_catalog, pg_temp`로 변경됩니다.

대부분의 인덱스 메서드에서 인덱스를 만드는 속도는 [maintenance_work_mem](runtime-config-resource.md#GUC-MAINTENANCE-WORK-MEM)의 설정에 따라 달라집니다. 값이 클수록 인덱스 생성에 필요한 시간이 줄어듭니다. 단, 실제로 사용할 수 있는 메모리 양보다 크게 설정하면 시스템이 스와핑에 빠지므로 그렇게 하지 않아야 합니다.

PostgreSQL은 테이블 행을 더 빠르게 처리하기 위해 여러 CPU를 활용하여 인덱스를 만들 수 있습니다. 이 기능을 *병렬 인덱스 생성*이라고 합니다. 병렬로 인덱스를 만드는 것을 지원하는 인덱스 메서드(현재 B-tree, GIN, BRIN)의 경우 `maintenance_work_mem`은 시작된 워커 프로세스의 수에 관계없이 각 인덱스 생성 작업 전체가 사용할 수 있는 최대 메모리 양을 지정합니다. 일반적으로 비용 모델이 워커 프로세스를 요청해야 하는지, 요청한다면 몇 개를 요청해야 하는지 자동으로 결정합니다.

동등한 직렬 인덱스 생성에는 이점이 거의 또는 전혀 없는 경우에도 병렬 인덱스 생성은 `maintenance_work_mem`을 늘리면 이점을 얻을 수 있습니다. 병렬 워커는 전체 `maintenance_work_mem` 예산에서 적어도 `32MB`의 몫을 가져야 하므로 `maintenance_work_mem`이 요청되는 워커 프로세스의 수에 영향을 줄 수 있다는 점에 유의하세요. 리더 프로세스를 위한 `32MB` 몫도 남아 있어야 합니다. [max_parallel_maintenance_workers](runtime-config-resource.md#GUC-MAX-PARALLEL-MAINTENANCE-WORKERS)를 늘리면 더 많은 워커를 사용할 수 있으며, 인덱스 생성이 이미 I/O에 묶여 있지 않은 한 인덱스 생성에 필요한 시간이 줄어듭니다. 물론 그러지 않으면 유휴 상태일 충분한 CPU 용량도 있어야 합니다.

[`ALTER TABLE`](sql-altertable.md)로 `parallel_workers` 값을 설정하면 테이블에 대한 `CREATE INDEX`가 요청하는 병렬 워커 프로세스의 수를 직접 제어합니다. 이렇게 하면 비용 모델을 완전히 우회하고, `maintenance_work_mem`이 요청되는 병렬 워커의 수에 영향을 주지 않게 됩니다. `ALTER TABLE`로 `parallel_workers`를 0으로 설정하면 모든 경우에 테이블에 대한 병렬 인덱스 생성이 비활성화됩니다.

!!! tip "Tip"

    인덱스 생성을 튜닝하는 과정에서 `parallel_workers`를 설정했으면 나중에 재설정하는 것이 좋습니다. `parallel_workers`는 *모든* 병렬 테이블 스캔에 영향을 주므로, 이렇게 하면 쿼리 플랜이 의도치 않게 변경되는 것을 피할 수 있습니다.

`CONCURRENTLY` 옵션을 사용하는 `CREATE INDEX`는 특별한 제한 없이 병렬 생성을 지원하지만, 실제로는 첫 번째 테이블 스캔만 병렬로 수행됩니다.

인덱스를 제거하려면 [`DROP INDEX`](sql-dropindex.md)를 사용하세요.

오래 실행되는 모든 트랜잭션과 마찬가지로, 테이블에 대한 `CREATE INDEX`는 다른 테이블에 대한 동시 `VACUUM`이 제거할 수 있는 튜플에 영향을 줄 수 있습니다.

PostgreSQL의 이전 릴리스에는 R-tree 인덱스 메서드도 있었습니다. 이 메서드는 GiST 메서드에 비해 큰 장점이 없어서 제거되었습니다. 이전 데이터베이스를 GiST로 쉽게 변환할 수 있도록, `USING rtree`를 지정하면 `CREATE INDEX`는 이를 `USING gist`로 해석합니다.

`CREATE INDEX`를 실행하는 각 백엔드는 `pg_stat_progress_create_index` 뷰에 진행 상황을 보고합니다. 자세한 내용은 [27.4.4절](progress-reporting.md#CREATE-INDEX-PROGRESS-REPORTING)을 참고하세요.

## 예제

테이블 `films`의 열 `title`에 고유 B-tree 인덱스를 만들려면 다음과 같이 합니다.

```sql
CREATE UNIQUE INDEX title_idx ON films (title);
```

테이블 `films`의 열 `title`에 `director`와 `rating` 열을 포함하는 고유 B-tree 인덱스를 만들려면 다음과 같이 합니다.

```sql
CREATE UNIQUE INDEX title_idx ON films (title) INCLUDE (director, rating);
```

중복 제거를 비활성화한 B-Tree 인덱스를 만들려면 다음과 같이 합니다.

```sql
CREATE INDEX title_idx ON films (title) WITH (deduplicate_items = off);
```

표현식 `lower(title)`에 인덱스를 만들어 대소문자를 구분하지 않는 효율적인 검색을 가능하게 하려면 다음과 같이 합니다.

```sql
CREATE INDEX ON films ((lower(title)));
```

(이 예제에서는 인덱스 이름을 생략하기로 했으므로 시스템이 이름을 선택하며, 일반적으로 `films_lower_idx`입니다.)

기본값이 아닌 콜레이션으로 인덱스를 만들려면 다음과 같이 합니다.

```sql
CREATE INDEX title_idx_german ON films (title COLLATE "de_DE");
```

null의 정렬 순서가 기본값이 아닌 인덱스를 만들려면 다음과 같이 합니다.

```sql
CREATE INDEX title_idx_nulls_low ON films (title NULLS FIRST);
```

채우기 비율이 기본값이 아닌 인덱스를 만들려면 다음과 같이 합니다.

```sql
CREATE UNIQUE INDEX title_idx ON films (title) WITH (fillfactor = 70);
```

빠른 갱신을 비활성화한 GIN 인덱스를 만들려면 다음과 같이 합니다.

```sql
CREATE INDEX gin_idx ON documents_table USING GIN (locations) WITH (fastupdate = off);
```

테이블 `films`의 열 `code`에 인덱스를 만들고 인덱스를 테이블스페이스 `indexspace`에 두려면 다음과 같이 합니다.

```sql
CREATE INDEX code_idx ON films (code) TABLESPACE indexspace;
```

변환 함수의 결과에 상자 연산자를 효율적으로 사용할 수 있도록 점 속성에 GiST 인덱스를 만들려면 다음과 같이 합니다.

```sql
CREATE INDEX pointloc
    ON points USING gist (box(location,location));
SELECT * FROM points
    WHERE box(location,location) && '(0,0),(1,1)'::box;
```

테이블에 대한 쓰기를 차단하지 않고 인덱스를 만들려면 다음과 같이 합니다.

```sql
CREATE INDEX CONCURRENTLY sales_quantity_index ON sales_table (quantity);
```

## 호환성

`CREATE INDEX`는 PostgreSQL 언어 확장입니다. SQL 표준에는 인덱스에 관한 규정이 없습니다.

## 함께 보기

-   [ALTER INDEX](sql-alterindex.md)
-   [DROP INDEX](sql-dropindex.md)
-   [REINDEX](sql-reindex.md)
-   [27.4.4절](progress-reporting.md#CREATE-INDEX-PROGRESS-REPORTING)
