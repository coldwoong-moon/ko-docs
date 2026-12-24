<!-- 원문: https://www.postgresql.org/docs/19/glossary.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 부록 M. 용어집 {#GLOSSARY}

이 문서는 PostgreSQL과 일반적인 관계형 데이터베이스 시스템의 맥락에서 쓰이는 용어와 그 의미의 목록입니다.

<a id="GLOSSARY-ACID"></a>ACID
:   *원자성(Atomicity)*, *일관성(Consistency)*, *격리성(Isolation)*, *내구성(Durability)*. 데이터베이스 트랜잭션의 이 속성 집합은 동시 작업 중에도, 그리고 오류나 정전 등이 발생한 경우에도 유효성을 보장하기 위한 것입니다.

<a id="GLOSSARY-AGGREGATE"></a>집계 함수(aggregate function, 루틴)
:   개수 세기, 평균 내기, 더하기 등으로 여러 입력 값을 결합(*집계*)하여 하나의 출력 값을 내놓는 *함수*입니다.

    자세한 정보는 [9.22절](functions-aggregate.md)을 참고하세요.

    함께 보기: [윈도 함수(window function, 루틴)](#GLOSSARY-WINDOW-FUNCTION)

<a id="GLOSSARY-AM"></a>접근 메서드(access method)
:   PostgreSQL이 테이블과 인덱스의 데이터에 접근하기 위해 사용하는 인터페이스입니다. 이 추상화 덕분에 새로운 타입의 데이터 저장소에 대한 지원을 추가할 수 있습니다.

    자세한 정보는 [62장](https://www.postgresql.org/docs/19/tableam.html)과 [63장](https://www.postgresql.org/docs/19/indexam.html)을 참고하세요.

분석 함수(analytic function)
:   참고: [윈도 함수(window function, 루틴)](#GLOSSARY-WINDOW-FUNCTION)

<a id="GLOSSARY-ANALYZE"></a>분석(analyze, 작업)
:   *쿼리 플래너*가 *쿼리*를 실행하는 방법을 결정하는 데 도움이 되도록 *테이블*과 그 밖의 *릴레이션*의 데이터에서 통계를 수집하는 행위입니다.

    (이 용어를 [EXPLAIN](sql-explain.md) 명령의 `ANALYZE` 옵션과 혼동하지 마세요.)

    자세한 정보는 [ANALYZE](sql-analyze.md)를 참고하세요.

<a id="GLOSSARY-APPLICATION-TIME"></a>적용 시간(application time)
:   *시간 테이블*에서, (테이블 자체가 아니라) 테이블이 기술하는 엔터티가 언제 변경되었는지를 나타내는 시간 차원입니다.

    자세한 정보는 [5.7절](ddl-temporal-tables.md)을 참고하세요.

<a id="GLOSSARY-AIO"></a>비동기 I/O(asynchronous I/O)
:   비동기 I/O(AIO)는 I/O의 전체 기간 동안 차단되는 동기 I/O와 달리, 차단되지 않는 방식으로(비동기적으로) I/O를 수행하는 것을 말합니다.

    AIO에서는 I/O 작업을 시작하는 것과 그 작업의 결과를 기다리는 것이 분리되므로, 여러 I/O 작업을 동시에 시작할 수 있고 CPU를 많이 쓰는 작업을 I/O와 동시에 수행할 수도 있습니다. 동시성이 높아지는 대가는 복잡성의 증가입니다.

    함께 보기: [입력/출력(input/output)](#GLOSSARY-IO)

<a id="GLOSSARY-ATOMIC"></a>원자적(atomic)
:   *데이텀*과 관련해서는, 그 값을 더 작은 구성 요소로 나눌 수 없다는 사실을 말합니다.

    *데이터베이스 트랜잭션*과 관련해서는 *원자성*을 참고하세요.

<a id="GLOSSARY-ATOMICITY"></a>원자성(atomicity)
:   *트랜잭션*의 모든 작업이 하나의 단위로 완료되거나 아무것도 완료되지 않는다는 속성입니다. 또한 트랜잭션을 실행하는 동안 시스템 장애가 발생하면, 복구한 뒤에 부분적인 결과가 보이지 않습니다. 이는 ACID 속성 가운데 하나입니다.

<a id="GLOSSARY-ATTRIBUTE"></a>어트리뷰트(attribute)
:   *튜플* 안에서 볼 수 있는, 특정한 이름과 데이터 타입을 가진 요소입니다.

<a id="GLOSSARY-AUTOVACUUM"></a>autovacuum(프로세스)
:   *vacuum*과 *분석* 작업을 정기적으로 수행하는 백그라운드 프로세스의 집합입니다. 작업을 조율하며 (autovacuum이 비활성화되어 있지 않으면) 항상 존재하는 *보조 프로세스*를 *autovacuum 시작 프로세스(launcher)*라고 하고, 작업을 수행하는 프로세스를 *autovacuum 워커*라고 합니다.

    자세한 정보는 [24.1.6절](routine-vacuuming.md#AUTOVACUUM)을 참고하세요.

<a id="GLOSSARY-AUXILIARY-PROC"></a>보조 프로세스(auxiliary process)
:   *인스턴스* 안에서 그 인스턴스를 위한 특정 백그라운드 작업을 담당하는 프로세스입니다. 보조 프로세스는 *autovacuum 시작 프로세스*(autovacuum 워커는 제외), *백그라운드 라이터*, *체크포인터*, *로거*, *시작 프로세스(startup process)*, *WAL 아카이버*, *WAL 수신 프로세스*(*WAL 송신 프로세스*는 제외), *WAL 요약기*, *WAL 라이터*로 이루어집니다.

<a id="GLOSSARY-BACKEND"></a>백엔드(backend, 프로세스)
:   *클라이언트 세션*을 대신하여 동작하며 그 요청을 처리하는 *인스턴스*의 프로세스입니다.

    (이 용어를 비슷한 용어인 *백그라운드 워커*나 *백그라운드 라이터*와 혼동하지 마세요.)

<a id="GLOSSARY-BACKGROUND-WORKER"></a>백그라운드 워커(background worker, 프로세스)
:   시스템이나 사용자가 제공한 코드를 실행하는 *인스턴스* 안의 프로세스입니다. *논리적 복제*와 *병렬 쿼리* 같은 PostgreSQL의 여러 기능을 위한 인프라 역할을 합니다. 또한 *확장*이 사용자 정의 백그라운드 워커 프로세스를 추가할 수 있습니다.

    자세한 정보는 [46장](bgworker.md)을 참고하세요.

<a id="GLOSSARY-BACKGROUND-WRITER"></a>백그라운드 라이터(background writer, 프로세스)
:   더티 *데이터 페이지*를 *공유 메모리*에서 파일 시스템으로 쓰는 *보조 프로세스*입니다. 주기적으로 깨어나지만, 비용이 많이 드는 I/O 활동을 시간에 걸쳐 분산하여 다른 프로세스를 막을 수 있는 큰 I/O 급증이 생기지 않도록 짧은 시간 동안만 작업합니다.

    자세한 정보는 [19.4.5절](runtime-config-resource.md#RUNTIME-CONFIG-RESOURCE-BACKGROUND-WRITER)을 참고하세요.

<a id="GLOSSARY-BASEBACKUP"></a>베이스 백업(base backup)
:   모든 *데이터베이스 클러스터* 파일의 바이너리 사본입니다. [pg_basebackup](app-pgbasebackup.md) 도구로 생성합니다. WAL 파일과 함께 복구, 로그 전달, 스트리밍 복제의 시작점으로 사용할 수 있습니다.

<a id="GLOSSARY-BLOAT"></a>비대화(bloat)
:   사용되지 않는(빈) 공간이나 오래된 행 버전처럼, 데이터 페이지에서 현재 행 버전이 들어 있지 않은 공간입니다.

<a id="GLOSSARY-BOOTSTRAP-SUPERUSER"></a>부트스트랩 슈퍼유저(bootstrap superuser)
:   *데이터베이스 클러스터*에서 가장 먼저 초기화된 *사용자*입니다.

    이 사용자는 각 데이터베이스의 모든 시스템 카탈로그 테이블을 소유합니다. 또한 부여된 모든 권한이 비롯되는 역할이기도 합니다. 이런 이유로 이 역할은 삭제할 수 없습니다.

    이 역할은 일반적인 *데이터베이스 슈퍼유저*로도 동작하며, 이 역할의 슈퍼유저 상태는 제거할 수 없습니다.

<a id="GLOSSARY-BUFFER-ACCESS-STRATEGY"></a>버퍼 접근 전략(Buffer Access Strategy)
:   일부 작업은 많은 수의 *페이지*에 접근합니다. *버퍼 접근 전략*은 이런 작업이 *공유 버퍼*에서 너무 많은 페이지를 내보내지 않도록 하는 데 도움이 됩니다.

    버퍼 접근 전략은 제한된 수의 *공유 버퍼*에 대한 참조를 설정하고 이를 순환적으로 재사용합니다. 작업에 새 페이지가 필요하면 전략 링에 있는 버퍼 가운데 희생될 버퍼를 선택하며, 이때 그 페이지의 더티 데이터와, 경우에 따라 아직 플러시되지 않은 *WAL*까지 영구 저장소에 플러시해야 할 수 있습니다.

    버퍼 접근 전략은 큰 테이블의 순차 스캔, `VACUUM`, `COPY`, `CREATE TABLE AS SELECT`, `ALTER TABLE`, `CREATE DATABASE`, `CREATE INDEX`, `CLUSTER` 같은 다양한 작업에 사용됩니다.

<a id="GLOSSARY-CAST"></a>형 변환(cast)
:   *데이텀*을 현재 데이터 타입에서 다른 데이터 타입으로 변환하는 것입니다.

    자세한 정보는 [CREATE CAST](sql-createcast.md)를 참고하세요.

<a id="GLOSSARY-CATALOG"></a>카탈로그(catalog)
:   SQL 표준은 PostgreSQL 용어로 *데이터베이스*라고 부르는 것을 가리키는 데 이 용어를 사용합니다.

    (이 용어를 *시스템 카탈로그*와 혼동하지 마세요.)

    자세한 정보는 [22.1절](manage-ag-overview.md)을 참고하세요.

<a id="GLOSSARY-CHECK-CONSTRAINT"></a>검사 제약 조건(check constraint)
:   *릴레이션*에 정의되어 하나 이상의 *어트리뷰트*에 허용되는 값을 제한하는 *제약 조건*의 한 유형입니다. 검사 제약 조건은 릴레이션에서 같은 행의 어떤 어트리뷰트든 참조할 수 있지만, 같은 릴레이션의 다른 행이나 다른 릴레이션은 참조할 수 없습니다.

    자세한 정보는 [5.5절](ddl-constraints.md)을 참고하세요.

<a id="GLOSSARY-CHECKPOINT"></a>체크포인트(checkpoint)
:   *WAL* 시퀀스에서, 힙과 인덱스 데이터 파일이 그 체크포인트 이전에 수정된 *공유 메모리*의 모든 정보로 업데이트되었음이 보장되는 지점입니다. 그 지점을 표시하기 위해 *체크포인트 레코드*를 WAL에 기록하고 플러시합니다.

    체크포인트는 위에서 정의한 체크포인트에 도달하는 데 필요한 모든 동작을 수행하는 행위이기도 합니다. 이 과정은 지정된 시간이 지나거나 일정한 양의 레코드가 기록되는 것과 같은 미리 정의된 조건이 충족되면 시작됩니다. 또는 사용자가 `CHECKPOINT` 명령으로 호출할 수도 있습니다.

    자세한 정보는 [28.5절](wal-configuration.md)을 참고하세요.

<a id="GLOSSARY-CHECKPOINTER"></a>체크포인터(checkpointer, 프로세스)
:   *체크포인트* 실행을 담당하는 *보조 프로세스*입니다.

클래스(class, 옛 용어)
:   참고: [릴레이션(relation)](#GLOSSARY-RELATION)

<a id="GLOSSARY-CLIENT"></a>클라이언트(client, 프로세스)
:   *데이터베이스*와 상호 작용하기 위해 *인스턴스*에 *접속하여* *세션*을 수립하는 모든 프로세스이며, 원격일 수도 있습니다.

<a id="GLOSSARY-CLUSTER-OWNER"></a>클러스터 소유자(cluster owner)
:   *데이터 디렉터리*를 소유하며 그 권한으로 `postgres` 프로세스가 실행되는 운영 체제 사용자입니다. 새 *데이터베이스 클러스터*를 생성하기 전에 이 사용자가 존재해야 합니다.

    `root` 사용자가 있는 운영 체제에서, 그 사용자는 클러스터 소유자가 될 수 없습니다.

<a id="GLOSSARY-COLUMN"></a>열(column)
:   *테이블*이나 *뷰*에 있는 *어트리뷰트*입니다.

<a id="GLOSSARY-COMMIT"></a>커밋(commit)
:   *데이터베이스* 안에서 *트랜잭션*을 마무리하는 행위입니다. 이로써 트랜잭션이 다른 트랜잭션에 보이게 되고 *내구성*이 보장됩니다.

    자세한 정보는 [COMMIT](sql-commit.md)을 참고하세요.

<a id="GLOSSARY-CONCURRENCY"></a>동시성(concurrency)
:   여러 독립적인 작업이 *데이터베이스* 안에서 동시에 일어난다는 개념입니다. PostgreSQL에서 동시성은 *다중 버전 동시성 제어* 메커니즘으로 제어됩니다.

<a id="GLOSSARY-CONNECTION"></a>연결(connection)
:   클라이언트 프로세스와 *백엔드* 프로세스 사이에 보통 네트워크를 통해 수립되어 *세션*을 지원하는 통신 회선입니다. 이 용어는 때때로 세션의 동의어로 사용됩니다.

    자세한 정보는 [19.3절](runtime-config-connection.md)을 참고하세요.

<a id="GLOSSARY-CONSISTENCY"></a>일관성(consistency)
:   *데이터베이스*의 데이터가 항상 *무결성 제약 조건*을 준수한다는 속성입니다. 트랜잭션은 커밋하기 전에 일시적으로 일부 제약 조건을 위반하는 것이 허용될 수 있지만, 커밋할 때까지 그런 위반이 해결되지 않으면 그 트랜잭션은 자동으로 *롤백됩니다*. 이는 ACID 속성 가운데 하나입니다.

<a id="GLOSSARY-CONSTRAINT"></a>제약 조건(constraint)
:   *테이블* 안이나 *도메인*의 어트리뷰트에 허용되는 데이터 값에 대한 제한입니다.

    자세한 정보는 [5.5절](ddl-constraints.md)을 참고하세요.

<a id="GLOSSARY-CUMULATIVE-STATISTICS"></a>누적 통계 시스템(cumulative statistics system)
:   활성화되어 있으면 *인스턴스*의 활동에 관한 통계 정보를 누적하는 시스템입니다.

    자세한 정보는 [27.2절](monitoring-stats.md)을 참고하세요.

데이터 영역(data area)
:   참고: [데이터 디렉터리(data directory)](#GLOSSARY-DATA-DIRECTORY)

<a id="GLOSSARY-DATABASE"></a>데이터베이스(database)
:   이름이 있는 *지역 SQL 객체*의 모음입니다.

    자세한 정보는 [22.1절](manage-ag-overview.md)을 참고하세요.

<a id="GLOSSARY-DB-CLUSTER"></a>데이터베이스 클러스터(database cluster)
:   데이터베이스와 전역 SQL 객체, 그리고 이들의 공통 정적 및 동적 메타데이터의 모음입니다. 때때로 *클러스터*라고도 합니다. 데이터베이스 클러스터는 [initdb](app-initdb.md) 프로그램으로 생성합니다.

    PostgreSQL에서 *클러스터*라는 용어는 때때로 인스턴스를 가리키는 데에도 사용됩니다. (이 용어를 SQL 명령 `CLUSTER`와 혼동하지 마세요.)

    클러스터의 운영 체제 소유자인 *클러스터 소유자*와, 클러스터의 PostgreSQL 소유자인 *부트스트랩 슈퍼유저*도 참고하세요.

데이터베이스 서버(database server)
:   참고: [인스턴스(instance)](#GLOSSARY-INSTANCE)

<a id="GLOSSARY-DATABASE-SUPERUSER"></a>데이터베이스 슈퍼유저(database superuser)
:   *슈퍼유저 상태*([21.2절](role-attributes.md) 참고)를 가진 역할입니다.

    흔히 *슈퍼유저*라고 합니다.

<a id="GLOSSARY-DATA-DIRECTORY"></a>데이터 디렉터리(data directory)
:   *데이터베이스 클러스터*와 연관된 모든 데이터 파일과 하위 디렉터리(*테이블스페이스*와, 선택적으로 *WAL*은 제외)가 들어 있는, *서버* 파일 시스템의 기준 디렉터리입니다. 데이터 디렉터리를 가리키는 데 환경 변수 `PGDATA`를 흔히 사용합니다.

    *클러스터*의 저장 공간은 데이터 디렉터리와 추가 테이블스페이스로 구성됩니다.

    자세한 정보는 [66.1절](https://www.postgresql.org/docs/19/storage-file-layout.html)을 참고하세요.

<a id="GLOSSARY-DATA-PAGE"></a>데이터 페이지(data page)
:   릴레이션 데이터를 저장하는 데 사용하는 기본 구조입니다. 모든 페이지는 크기가 같습니다. 데이터 페이지는 보통 디스크의 특정 파일에 저장되며, *공유 버퍼*로 읽어 들여 그곳에서 수정할 수 있습니다. 수정되면 *더티* 상태가 되고, 디스크에 기록되면 깨끗해집니다. 처음에 메모리에만 존재하는 새 페이지도 기록될 때까지는 더티 상태입니다.

<a id="GLOSSARY-DATUM"></a>데이텀(datum)
:   SQL 데이터 타입의 값 하나에 대한 내부 표현입니다.

<a id="GLOSSARY-DELETE"></a>삭제(delete)
:   지정한 *테이블*이나 *릴레이션*에서 *행*을 제거하는 SQL 명령입니다.

    자세한 정보는 [DELETE](sql-delete.md)를 참고하세요.

<a id="GLOSSARY-DOMAIN"></a>도메인(domain)
:   다른 기반 데이터 타입을 바탕으로 하는 사용자 정의 데이터 타입입니다. 허용되는 값의 집합을 제한할 수 있다는 점을 제외하면 기반 타입과 똑같이 동작합니다.

    자세한 정보는 [8.18절](domains.md)을 참고하세요.

<a id="GLOSSARY-DURABILITY"></a>내구성(durability)
:   *트랜잭션*이 *커밋된* 뒤에는 시스템 장애나 충돌이 발생한 후에도 변경 사항이 유지된다는 보장입니다. 이는 ACID 속성 가운데 하나입니다.

에포크(epoch)
:   참고: [트랜잭션 ID(transaction ID)](#GLOSSARY-XID)

<a id="GLOSSARY-EXTENSION"></a>확장(extension)
:   추가 기능을 얻기 위해 *인스턴스*에 설치할 수 있는 소프트웨어 추가 패키지입니다.

    자세한 정보는 [36.17절](extend-extensions.md)을 참고하세요.

<a id="GLOSSARY-FILE-SEGMENT"></a>파일 세그먼트(file segment)
:   주어진 *릴레이션*의 데이터를 저장하는 물리적 파일입니다. 파일 세그먼트의 크기는 구성 값(보통 1기가바이트)으로 제한되므로, 릴레이션이 그 크기를 초과하면 여러 세그먼트로 나뉩니다.

    자세한 정보는 [66.1절](https://www.postgresql.org/docs/19/storage-file-layout.html)을 참고하세요.

    (이 용어를 비슷한 용어인 *WAL 세그먼트*와 혼동하지 마세요.)

<a id="GLOSSARY-FOREIGN-DATA-WRAPPER"></a>외부 데이터 래퍼(foreign data wrapper)
:   로컬 *데이터베이스*에 들어 있지 않은 데이터를 로컬 *테이블*에 있는 것처럼 보이도록 나타내는 수단입니다. 외부 데이터 래퍼를 사용하면 *외부 서버*와 *외부 테이블*을 정의할 수 있습니다.

    자세한 정보는 [CREATE FOREIGN DATA WRAPPER](sql-createforeigndatawrapper.md)를 참고하세요.

<a id="GLOSSARY-FOREIGN-KEY"></a>외래 키(foreign key)
:   *테이블*에 있는 하나 이상의 *열*에 정의되는 *제약 조건*의 한 유형으로, 그 *열*의 값이 다른(드물게는 같은) *테이블*에서 0개 또는 1개의 *행*을 식별하도록 요구합니다.

<a id="GLOSSARY-FOREIGN-SERVER"></a>외부 서버(foreign server)
:   모두 같은 *외부 데이터 래퍼*를 사용하고 그 밖의 구성 값을 공유하는 *외부 테이블*의 이름 있는 모음입니다.

    자세한 정보는 [CREATE SERVER](sql-createserver.md)를 참고하세요.

<a id="GLOSSARY-FOREIGN-TABLE"></a>외부 테이블(foreign table, 릴레이션)
:   일반 *테이블*과 비슷한 *행*과 *열*이 있는 것처럼 보이지만, 데이터에 대한 요청을 자신의 *외부 데이터 래퍼*를 통해 전달하는 *릴레이션*입니다. 외부 데이터 래퍼는 *외부 테이블*의 정의에 따라 구조화된 *결과 집합*을 반환합니다.

    자세한 정보는 [CREATE FOREIGN TABLE](sql-createforeigntable.md)을 참고하세요.

<a id="GLOSSARY-FORK"></a>포크(fork)
:   릴레이션이 저장되는 각각의 분할된 파일 집합입니다. *주 포크(main fork)*에는 실제 데이터가 있습니다. 메타데이터를 위한 두 개의 보조 포크인 *여유 공간 맵*과 *가시성 맵*도 있습니다. *로그를 남기지 않는 릴레이션*에는 *초기화 포크(init fork)*도 있습니다.

<a id="GLOSSARY-FSM"></a>여유 공간 맵(free space map, 포크)
:   테이블의 주 포크에 있는 각 데이터 페이지에 관한 메타데이터를 보관하는 저장 구조입니다. 각 페이지의 여유 공간 맵 항목은 이후의 튜플에 사용할 수 있는 여유 공간의 양을 저장하며, 주어진 크기의 새 튜플을 위한 사용 가능한 공간을 효율적으로 검색할 수 있도록 구조화되어 있습니다.

    자세한 정보는 [66.3절](https://www.postgresql.org/docs/19/storage-fsm.html)을 참고하세요.

<a id="GLOSSARY-FUNCTION"></a>함수(function, 루틴)
:   0개 이상의 인수를 받아 0개 이상의 출력 값을 반환하며, 하나의 트랜잭션 안에서 실행되도록 제한된 루틴 유형입니다. 함수는 예를 들어 `SELECT`를 통해 쿼리의 일부로 호출됩니다. 특정 함수는 *집합*을 반환할 수 있으며, 이런 함수를 *집합 반환 함수*라고 합니다.

    함수는 *트리거*가 호출하는 데에도 사용할 수 있습니다.

    자세한 정보는 [CREATE FUNCTION](sql-createfunction.md)을 참고하세요.

GMT
:   참고: [UTC](#GLOSSARY-UTC)

<a id="GLOSSARY-GRANT"></a>부여(grant)
:   *사용자*나 *역할*이 *데이터베이스* 안의 특정 객체에 접근할 수 있도록 허용하는 데 사용하는 SQL 명령입니다.

    자세한 정보는 [GRANT](sql-grant.md)를 참고하세요.

<a id="GLOSSARY-GUC"></a>GUC
:   Grand Unified Configuration의 줄임말에서 유래한, 서버 구성을 제어하는 하위 시스템입니다. 지금은 개별 구성 매개변수 자체를 가리키는 용어로 흔히 사용됩니다. 보통 사용자가 설정할 수 있는 매개변수를 의미하지만, 내부 매개변수나 빌드 시점 매개변수를 가리킬 수도 있습니다.

    구성 매개변수를 다루는 방법에 관한 정보는 [19.1절](config-setting.md)을 참고하세요.

<a id="GLOSSARY-HEAP"></a>힙(heap)
:   *릴레이션*의 *행* 어트리뷰트 값(즉 데이터)이 들어 있습니다. 힙은 릴레이션의 *주 포크*에 있는 하나 이상의 *파일 세그먼트* 안에 구현됩니다.

<a id="GLOSSARY-HOST"></a>호스트(host)
:   네트워크를 통해 다른 컴퓨터와 통신하는 컴퓨터입니다. 이 용어는 때때로 *서버*의 동의어로 사용됩니다. *클라이언트 프로세스*가 실행되는 컴퓨터를 가리키는 데에도 사용됩니다.

<a id="GLOSSARY-INDEX"></a>인덱스(index, 릴레이션)
:   *테이블*이나 *구체화된 뷰*에서 파생된 데이터가 들어 있는 *릴레이션*입니다. 그 내부 구조는 원본 데이터의 빠른 조회와 접근을 지원합니다.

    자세한 정보는 [CREATE INDEX](sql-createindex.md)를 참고하세요.

<a id="GLOSSARY-INCREMENTAL-BACKUP"></a>증분 백업(incremental backup)
:   모든 파일의 전체 내용이 들어 있는 것과 달리, 일부 파일에 대해서는 이전 백업 이후에 수정된 페이지만 들어 있을 수 있는 특별한 *베이스 백업*입니다. 베이스 백업과 마찬가지로 [pg_basebackup](app-pgbasebackup.md) 도구로 생성합니다.

    증분 백업을 복원할 때는 증분 백업을 베이스 백업과 결합하는 [pg_combinebackup](app-pgcombinebackup.md) 도구를 사용합니다. 그런 다음 복구가 *WAL*을 사용하여 *데이터베이스 클러스터*를 일관된 상태로 만들 수 있습니다.

    자세한 정보는 [25.3.3절](continuous-archiving.md#BACKUP-INCREMENTAL-BACKUP)을 참고하세요.

<a id="GLOSSARY-IO"></a>입력/출력(input/output)
:   입력/출력(I/O)은 프로그램과 주변 장치 사이의 통신을 말합니다. 데이터베이스 시스템의 맥락에서 I/O는 일반적으로 저장 장치나 네트워크와의 상호 작용을 가리키지만, 그것만을 가리키지는 않습니다.

    함께 보기: [비동기 I/O(asynchronous I/O)](#GLOSSARY-AIO)

<a id="GLOSSARY-INSERT"></a>삽입(insert)
:   *테이블*에 새 데이터를 추가하는 데 사용하는 SQL 명령입니다.

    자세한 정보는 [INSERT](sql-insert.md)를 참고하세요.

<a id="GLOSSARY-INSTANCE"></a>인스턴스(instance)
:   공통의 공유 메모리 영역을 사용하여 통신하는 *백엔드*와 *보조 프로세스*의 그룹입니다. 하나의 *postmaster 프로세스*가 인스턴스를 관리하며, 하나의 인스턴스는 정확히 하나의 *데이터베이스 클러스터*와 그 안의 모든 데이터베이스를 관리합니다. TCP 포트가 충돌하지 않는 한 같은 *서버*에서 여러 인스턴스를 실행할 수 있습니다.

    인스턴스는 파일과 공유 메모리에 대한 읽기 및 쓰기 접근, ACID 속성의 보장, *클라이언트 프로세스*에 대한 *연결*, 권한 확인, 충돌 복구, 복제 등 DBMS의 모든 핵심 기능을 처리합니다.

<a id="GLOSSARY-ISOLATION"></a>격리성(isolation)
:   트랜잭션이 커밋되기 전에는 그 효과가 *동시 트랜잭션*에 보이지 않는다는 속성입니다. 이는 ACID 속성 가운데 하나입니다.

    자세한 정보는 [13.2절](transaction-iso.md)을 참고하세요.

<a id="GLOSSARY-JOIN"></a>조인(join)
:   여러 *릴레이션*의 데이터를 결합하기 위해 *쿼리*에서 사용하는 작업이자 SQL 키워드입니다.

<a id="GLOSSARY-KEY"></a>키(key)
:   *테이블*이나 그 밖의 *릴레이션*에서, 그 릴레이션의 하나 이상의 *어트리뷰트*에 들어 있는 값으로 *행*을 식별하는 수단입니다.

<a id="GLOSSARY-LOCK"></a>잠금(lock)
:   프로세스가 리소스에 대한 동시 접근을 제한하거나 막을 수 있게 하는 메커니즘입니다.

<a id="GLOSSARY-LOG-FILE"></a>로그 파일(log file)
:   로그 파일에는 이벤트에 관한, 사람이 읽을 수 있는 텍스트 줄이 들어 있습니다. 예로는 로그인 실패, 오래 실행되는 쿼리 등이 있습니다.

    자세한 정보는 [24.3절](logfile-maintenance.md)을 참고하세요.

<a id="GLOSSARY-LOGGED"></a>로그를 남기는(logged)
:   *테이블*에 대한 변경 사항이 *WAL*로 보내지면 그 테이블은 *로그를 남기는* 것으로 간주됩니다. 기본적으로 모든 일반 테이블은 로그를 남깁니다. 생성할 때나 `ALTER TABLE` 명령을 통해 테이블을 *로그를 남기지 않도록(unlogged)* 지정할 수 있습니다.

<a id="GLOSSARY-LOGGER"></a>로거(logger, 프로세스)
:   활성화되어 있으면 데이터베이스 이벤트에 관한 정보를 현재 *로그 파일*에 쓰는 *보조 프로세스*입니다. 시간이나 크기에 따른 특정 기준에 도달하면 새 로그 파일이 생성됩니다. *syslogger*라고도 합니다.

    자세한 정보는 [19.8절](runtime-config-logging.md)을 참고하세요.

<a id="GLOSSARY-LOGICAL-REPLICATION-CLUSTER"></a>논리적 복제 클러스터(logical replication cluster)
:   발행자 인스턴스가 구독자 인스턴스로 변경 사항을 복제하는, 발행자와 구독자 인스턴스의 집합입니다.

<a id="GLOSSARY-LOG-RECORD"></a>로그 레코드(log record)
:   *WAL 레코드*의 옛 용어입니다.

<a id="GLOSSARY-LOG-SEQUENCE-NUMBER"></a>로그 시퀀스 번호(log sequence number, LSN)
:   *WAL* 안의 바이트 오프셋이며, 새로운 *WAL 레코드*마다 단조 증가합니다.

    자세한 정보는 [`pg_lsn`](datatype-pg-lsn.md)과 [28.6절](wal-internals.md)을 참고하세요.

LSN
:   참고: [로그 시퀀스 번호(log sequence number, LSN)](#GLOSSARY-LOG-SEQUENCE-NUMBER)

마스터(master, 서버)
:   참고: [주 서버(primary server)](#GLOSSARY-PRIMARY-SERVER)

<a id="GLOSSARY-MATERIALIZED"></a>구체화된(materialized)
:   어떤 정보를 그때그때 계산하지 않고, 미리 계산하여 나중에 사용할 수 있도록 저장해 두었다는 속성입니다.

    이 용어는 *구체화된 뷰*에서, 뷰의 쿼리에서 파생된 데이터가 그 데이터의 원본과 별도로 디스크에 저장된다는 의미로 사용됩니다.

    이 용어는 일부 다단계 쿼리와 관련하여, 주어진 단계를 실행한 결과 데이터가 (디스크로 넘칠 가능성을 두고) 메모리에 저장되어 다른 단계가 여러 번 읽을 수 있다는 의미로도 사용됩니다.

<a id="GLOSSARY-MATERIALIZED-VIEW"></a>구체화된 뷰(materialized view, 릴레이션)
:   (*뷰*와 똑같이) `SELECT` 문으로 정의되지만 *테이블*과 같은 방식으로 데이터를 저장하는 *릴레이션*입니다. `INSERT`, `UPDATE`, `DELETE`, `MERGE` 작업으로 수정할 수 없습니다.

    자세한 정보는 [CREATE MATERIALIZED VIEW](sql-creatematerializedview.md)를 참고하세요.

<a id="GLOSSARY-MERGE"></a>병합(merge)
:   소스 *릴레이션*의 데이터를 사용하여 지정한 *테이블*의 *행*을 조건부로 추가, 수정, 제거하는 데 사용하는 SQL 명령입니다.

    자세한 정보는 [MERGE](sql-merge.md)를 참고하세요.

<a id="GLOSSARY-MVCC"></a>다중 버전 동시성 제어(multi-version concurrency control, MVCC)
:   한 프로세스가 다른 프로세스를 지연시키지 않으면서 여러 *트랜잭션*이 같은 행을 읽고 쓸 수 있도록 설계된 메커니즘입니다. PostgreSQL에서 MVCC는 *튜플*이 수정될 때 그 사본(*버전*)을 만드는 방식으로 구현됩니다. 이전 버전을 볼 수 있는 트랜잭션이 종료된 뒤에는 그 이전 버전을 제거해야 합니다.

<a id="GLOSSARY-NULL"></a>null
:   관계형 데이터베이스 이론의 핵심 원리인 비존재의 개념입니다. 확정된 값이 없음을 나타냅니다.

최적화기(optimizer)
:   참고: [쿼리 플래너(query planner)](#GLOSSARY-PLANNER)

<a id="GLOSSARY-PARALLEL-QUERY"></a>병렬 쿼리(parallel query)
:   CPU가 여러 개인 서버에서 병렬 프로세스를 활용하기 위해 *쿼리* 실행의 일부를 처리하는 능력입니다.

<a id="GLOSSARY-PARTITION"></a>파티션(partition)
:   더 큰 집합의, 서로소인(겹치지 않는) 여러 부분 집합 가운데 하나입니다.

    *파티션된 테이블*과 관련해서는, 파티션된 테이블의 데이터 일부가 각각 들어 있는 테이블 가운데 하나를 말하며, 이때 파티션된 테이블을 *부모*라고 합니다. 파티션 자체도 테이블이므로 직접 쿼리할 수 있습니다. 동시에 파티션이 때로는 파티션된 테이블일 수도 있어 계층 구조를 만들 수 있습니다.

    *쿼리*의 *윈도 함수*와 관련해서는, 파티션은 *쿼리 결과 집합*에서 서로 이웃한 어떤 *행*을 함수가 고려할 수 있는지를 식별하는 사용자 정의 기준입니다.

<a id="GLOSSARY-PARTITIONED-TABLE"></a>파티션된 테이블(partitioned table, 릴레이션)
:   의미상으로는 *테이블*과 같지만 저장소가 여러 *파티션*에 걸쳐 분산되는 *릴레이션*입니다.

<a id="GLOSSARY-POSTMASTER"></a>postmaster(프로세스)
:   *인스턴스*의 가장 첫 번째 프로세스입니다. *보조 프로세스*를 시작하고 관리하며, 필요에 따라 *백엔드 프로세스*를 생성합니다.

    자세한 정보는 [18.3절](server-start.md)을 참고하세요.

<a id="GLOSSARY-PRIMARY-KEY"></a>기본 키(primary key)
:   *테이블*이나 그 밖의 *릴레이션*에 정의되는 *고유 제약 조건*의 특수한 경우로, *기본 키* 안의 모든 *어트리뷰트*가 *null* 값을 갖지 않는 것도 보장합니다. 이름에서 알 수 있듯이 테이블마다 기본 키는 하나만 있을 수 있지만, 마찬가지로 null이 가능한 어트리뷰트가 없는 고유 제약 조건을 여러 개 둘 수는 있습니다.

<a id="GLOSSARY-PRIMARY-SERVER"></a>주 서버(primary server)
:   둘 이상의 *데이터베이스*가 *복제*를 통해 연결되어 있을 때, 신뢰할 수 있는 정보의 원천으로 간주되는 *서버*를 *주 서버*라고 하며 *마스터*라고도 합니다.

<a id="GLOSSARY-PROCEDURE"></a>프로시저(procedure, 루틴)
:   루틴의 한 유형입니다. 프로시저의 특징은 값을 반환하지 않으며, `COMMIT`과 `ROLLBACK` 같은 트랜잭션 문을 실행할 수 있다는 점입니다. `CALL` 명령을 통해 호출합니다.

    자세한 정보는 [CREATE PROCEDURE](sql-createprocedure.md)를 참고하세요.

<a id="GLOSSARY-QUERY"></a>쿼리(query)
:   클라이언트가 *백엔드*에 보내는 요청으로, 보통 결과를 반환하거나 데이터베이스의 데이터를 수정하기 위한 것입니다.

<a id="GLOSSARY-PLANNER"></a>쿼리 플래너(query planner)
:   *쿼리*를 실행하는 가장 효율적인 방법을 결정(*계획*)하는 일을 전담하는 PostgreSQL의 부분입니다. *쿼리 최적화기*, *최적화기* 또는 간단히 *플래너*라고도 합니다.

레코드(record)
:   참고: [튜플(tuple)](#GLOSSARY-TUPLE)

재활용(recycling)
:   참고: [WAL 파일(WAL file)](#GLOSSARY-WAL-FILE)

<a id="GLOSSARY-REFERENTIAL-INTEGRITY"></a>참조 무결성(referential integrity)
:   한 *릴레이션*의 데이터가 다른 *릴레이션*에 일치하는 데이터를 가져야 하도록 *외래 키*로 제한하는 수단입니다.

<a id="GLOSSARY-RELATION"></a>릴레이션(relation)
:   수학적으로 *릴레이션*은 *튜플*의 집합입니다. 이것이 "관계형 데이터베이스(relational database)"라는 용어에서 의도하는 의미입니다.

    PostgreSQL에서 "릴레이션"은 일반적으로 이름과, 특정 순서로 정의된 어트리뷰트 목록이 있는 *SQL 객체*를 의미합니다. *테이블*, *시퀀스*, *뷰*, *외부 테이블*, *구체화된 뷰*, 복합 타입, *인덱스*는 모두 릴레이션입니다. 이런 의미의 릴레이션은 튜플 집합의 컨테이너 또는 디스크립터입니다.

    *클래스*는 같은 뜻의 옛 용어입니다. 시스템 카탈로그 [`pg_class`](https://www.postgresql.org/docs/19/catalog-pg-class.html)에는 각 PostgreSQL 릴레이션에 대한 항목이 있습니다.

<a id="GLOSSARY-REPLICA"></a>복제본(replica, 서버)
:   *주* 데이터베이스와 짝을 이루어 주 데이터베이스 데이터의 일부 또는 전부의 사본을 유지하는 *데이터베이스*입니다. 이렇게 하는 가장 중요한 이유는 그 데이터에 더 많이 접근할 수 있게 하고, *주 서버*를 사용할 수 없게 되는 경우에도 데이터의 가용성을 유지하는 것입니다.

<a id="GLOSSARY-REPLICATION"></a>복제(replication)
:   한 *서버*의 데이터를 *복제본*이라고 부르는 다른 서버에 재현하는 행위입니다. 한 서버의 모든 파일 변경을 그대로 복사하는 *물리적 복제*의 형태를 취하거나, 정의된 데이터 변경의 부분 집합을 더 높은 수준의 표현으로 전달하는 *논리적 복제*의 형태를 취할 수 있습니다.

<a id="GLOSSARY-RESTARTPOINT"></a>재시작 지점(restartpoint)
:   *복제본*에서 수행되는 *체크포인트*의 변형입니다.

    자세한 정보는 [28.5절](wal-configuration.md)을 참고하세요.

<a id="GLOSSARY-RESULT-SET"></a>결과 집합(result set)
:   SQL 명령이 완료되었을 때 *백엔드 프로세스*에서 *클라이언트*로 전송되는 *릴레이션*입니다. 보통은 `SELECT`이지만, `RETURNING` 절을 지정했다면 `INSERT`, `UPDATE`, `DELETE`, `MERGE` 명령일 수도 있습니다.

    결과 집합이 릴레이션이라는 사실은 한 쿼리를 다른 쿼리의 정의에 사용하여 *서브쿼리*가 되게 할 수 있다는 의미입니다.

<a id="GLOSSARY-REVOKE"></a>취소(revoke)
:   이름을 지정한 *역할* 목록이, 이름을 지정한 *데이터베이스* 객체 집합에 접근하지 못하게 하는 명령입니다.

    자세한 정보는 [REVOKE](sql-revoke.md)를 참고하세요.

<a id="GLOSSARY-ROLE"></a>역할(role)
:   *인스턴스*에 대한 접근 권한의 모음입니다. 역할 자체도 다른 역할에 부여할 수 있는 권한입니다. 이는 편의를 위해서, 또는 여러 *사용자*에게 같은 권한이 필요할 때 빠짐이 없도록 하기 위해 자주 사용됩니다.

    자세한 정보는 [CREATE ROLE](sql-createrole.md)을 참고하세요.

<a id="GLOSSARY-ROLLBACK"></a>롤백(rollback)
:   *트랜잭션*이 시작된 이후에 수행된 모든 작업을 되돌리는 명령입니다.

    자세한 정보는 [ROLLBACK](sql-rollback.md)을 참고하세요.

<a id="GLOSSARY-ROUTINE"></a>루틴(routine)
:   데이터베이스 시스템에 저장되어 호출하여 실행할 수 있는 정의된 명령의 집합입니다. 루틴은 다양한 프로그래밍 언어로 작성할 수 있습니다. 루틴은 *함수*(집합 반환 함수와 *트리거 함수* 포함), *집계 함수*, *프로시저*일 수 있습니다.

    많은 루틴이 이미 PostgreSQL 자체에 정의되어 있지만, 사용자 정의 루틴을 추가할 수도 있습니다.

행(row)
:   참고: [튜플(tuple)](#GLOSSARY-TUPLE)

<a id="GLOSSARY-SAVEPOINT"></a>세이브포인트(savepoint)
:   *트랜잭션*의 일련의 단계에 있는 특별한 표시입니다. 이 시점 이후의 데이터 수정은 세이브포인트 시점으로 되돌릴 수 있습니다.

    자세한 정보는 [SAVEPOINT](sql-savepoint.md)를 참고하세요.

<a id="GLOSSARY-SCHEMA"></a>스키마(schema)
:   스키마는 *SQL 객체*의 네임스페이스이며, 이 객체들은 모두 같은 *데이터베이스*에 있습니다. 각 SQL 객체는 정확히 하나의 스키마에 있어야 합니다.

    시스템이 정의한 모든 SQL 객체는 `pg_catalog` 스키마에 있습니다.

    더 일반적으로 *스키마*라는 용어는 주어진 *데이터베이스*나 그 부분 집합에 대한 모든 데이터 기술(*테이블* 정의, *제약 조건*, 주석 등)을 의미하는 데 사용됩니다.

    자세한 정보는 [5.11절](ddl-schemas.md)을 참고하세요.

세그먼트(segment)
:   참고: [파일 세그먼트(file segment)](#GLOSSARY-FILE-SEGMENT)

<a id="GLOSSARY-SELECT"></a>선택(select)
:   *데이터베이스*에 데이터를 요청하는 데 사용하는 SQL 명령입니다. 일반적으로 `SELECT` 명령은 *데이터베이스*를 어떤 식으로든 수정하지 않을 것으로 기대되지만, 쿼리 안에서 호출된 *함수*에 데이터를 수정하는 부작용이 있을 수는 있습니다.

    자세한 정보는 [SELECT](sql-select.md)를 참고하세요.

<a id="GLOSSARY-SEQUENCE"></a>시퀀스(sequence, 릴레이션)
:   값을 생성하는 데 사용하는 릴레이션의 한 유형입니다. 보통 생성되는 값은 반복되지 않는 순차적인 숫자입니다. 대리 *기본 키* 값을 생성하는 데 흔히 사용됩니다.

<a id="GLOSSARY-SERVER"></a>서버(server)
:   PostgreSQL *인스턴스*가 실행되는 컴퓨터입니다. *서버*라는 용어는 실제 하드웨어, 컨테이너 또는 *가상 머신*을 나타냅니다.

    이 용어는 때때로 인스턴스나 호스트를 가리키는 데 사용됩니다.

<a id="GLOSSARY-SESSION"></a>세션(session)
:   클라이언트와 백엔드가 *연결*을 통해 통신하며 상호 작용할 수 있게 하는 상태입니다.

<a id="GLOSSARY-SHARED-MEMORY"></a>공유 메모리(shared memory)
:   한 *인스턴스*에 속한 프로세스들이 공통으로 사용하는 RAM입니다. *데이터베이스* 파일의 일부를 미러링하고, *WAL 레코드*를 위한 임시 영역을 제공하며, 추가적인 공통 정보를 저장합니다. 공유 메모리는 단일 데이터베이스가 아니라 인스턴스 전체에 속한다는 점에 유의하세요.

    공유 메모리에서 가장 큰 부분은 *공유 버퍼*라고 하며, 페이지로 구성된 데이터 파일의 일부를 미러링하는 데 사용됩니다. 페이지가 수정되면 파일 시스템에 다시 기록될 때까지 더티 페이지라고 합니다.

    자세한 정보는 [19.4.1절](runtime-config-resource.md#RUNTIME-CONFIG-RESOURCE-MEMORY)을 참고하세요.

<a id="GLOSSARY-SQL-OBJECT"></a>SQL 객체(SQL object)
:   `CREATE` 명령으로 생성할 수 있는 모든 객체입니다. 대부분의 객체는 하나의 데이터베이스에 한정되며, 흔히 *지역 객체*라고 합니다.

    *릴레이션*(모든 유형), *루틴*(모든 유형), 데이터 타입 등 대부분의 지역 객체는 자신이 들어 있는 데이터베이스의 특정 *스키마*에 있습니다. 같은 스키마에 있는 같은 유형의 객체 이름은 고유하도록 강제됩니다.

    스키마에 있지 않은 지역 객체도 있습니다. 예로는 *확장*, *데이터 타입 형 변환*, *외부 데이터 래퍼*가 있습니다. 같은 유형인 이런 객체의 이름은 데이터베이스 안에서 고유하도록 강제됩니다.

    *역할*, *테이블스페이스*, 복제 출처, 논리적 복제의 구독, 데이터베이스 자체 등 다른 객체 유형은 완전히 특정 데이터베이스 밖에 존재하므로 지역 SQL 객체가 아닙니다. 이런 객체를 *전역 객체*라고 합니다. 이런 객체의 이름은 전체 데이터베이스 클러스터 안에서 고유하도록 강제됩니다.

    자세한 정보는 [22.1절](manage-ag-overview.md)을 참고하세요.

<a id="GLOSSARY-SQL-STANDARD"></a>SQL 표준
:   SQL 언어를 정의하는 일련의 문서입니다.

대기 서버(standby server)
:   참고: [복제본(replica, 서버)](#GLOSSARY-REPLICA)

<a id="GLOSSARY-STARTUP-PROCESS"></a>시작 프로세스(startup process)
:   충돌 복구 중에, 그리고 *물리적 복제본*에서 WAL을 재생하는 *보조 프로세스*입니다.

    (이 이름은 역사적인 것입니다. 시작 프로세스는 복제가 구현되기 전에 이름이 붙었으며, 이름은 충돌 후 서버 시작과 관련된 작업을 가리킵니다.)

<a id="GLOSSARY-SUPERUSER"></a>슈퍼유저(superuser)
:   이 문서에서는 *데이터베이스 슈퍼유저*의 동의어로 사용합니다.

<a id="GLOSSARY-SYSTEM-CATALOG"></a>시스템 카탈로그(system catalog)
:   인스턴스의 모든 *SQL 객체*의 구조를 기술하는 *테이블*의 모음입니다. 시스템 카탈로그는 `pg_catalog` 스키마에 있습니다. 이 테이블들에는 내부 표현으로 된 데이터가 들어 있으며, 보통 사용자가 살펴보기에 유용하다고 여기지 않습니다. 마찬가지로 `pg_catalog` 스키마에 있는, 더 사용자 친화적인 여러 *뷰*가 그 정보의 일부에 더 편리하게 접근할 수 있게 해 줍니다. 또한 `information_schema` 스키마([35장](information-schema.md) 참고)에는 *SQL 표준*이 요구하는 대로 같은 정보의 일부와 추가 정보를 노출하는 테이블과 뷰가 있습니다.

    자세한 정보는 [5.11절](ddl-schemas.md)을 참고하세요.

<a id="GLOSSARY-SYSTEM-TIME"></a>시스템 시간(system time)
:   *시간 테이블*에서, (테이블이 기술하는 엔터티가 아니라) 테이블 자체가 언제 변경되었는지를 나타내는 시간 차원입니다. 감사, 규정 준수, 디버깅에 자주 사용됩니다.

    자세한 정보는 [5.7절](ddl-temporal-tables.md)을 참고하세요.

<a id="GLOSSARY-TABLE"></a>테이블(table)
:   공통된 데이터 구조(같은 수의 *어트리뷰트*가 같은 순서로 있고, 위치마다 이름과 타입이 같음)를 가진 *튜플*의 모음입니다. 테이블은 PostgreSQL에서 가장 일반적인 형태의 *릴레이션*입니다.

    자세한 정보는 [CREATE TABLE](sql-createtable.md)을 참고하세요.

<a id="GLOSSARY-TABLESPACE"></a>테이블스페이스(tablespace)
:   서버 파일 시스템에 있는 이름 붙은 위치입니다. *시스템 카탈로그*에 있는 정의 외에 저장소가 필요한 모든 *SQL 객체*는 하나의 테이블스페이스에 속해야 합니다. 처음에 데이터베이스 클러스터에는 모든 SQL 객체의 기본값으로 사용되는 `pg_default`라는, 사용 가능한 단일 테이블스페이스가 들어 있습니다.

    자세한 정보는 [22.6절](manage-ag-tablespaces.md)을 참고하세요.

<a id="GLOSSARY-TEMPORAL-TABLE"></a>시간 테이블(temporal table)
:   *적용 시간*이나 *시스템 시간*(또는 둘 다)을 추적하는 *테이블*입니다. *임시 테이블*과 혼동하지 마세요.

    자세한 정보는 [5.7절](ddl-temporal-tables.md)을 참고하세요.

<a id="GLOSSARY-TEMPORARY-TABLE"></a>임시 테이블(temporary table)
:   생성할 때 지정한 대로 *세션* 또는 *트랜잭션*의 수명 동안 존재하는 *테이블*입니다. 그 안의 데이터는 다른 세션에 보이지 않으며 *로그를 남기지* 않습니다. 임시 테이블은 다단계 작업의 중간 데이터를 저장하는 데 자주 사용됩니다.

    자세한 정보는 [CREATE TABLE](sql-createtable.md)을 참고하세요.

<a id="GLOSSARY-TOAST"></a>TOAST
:   테이블 행의 큰 어트리뷰트를 분할하여 *TOAST 테이블*이라고 하는 보조 테이블에 저장하는 메커니즘입니다. 큰 어트리뷰트가 있는 각 릴레이션에는 자체 TOAST 테이블이 있습니다.

    자세한 정보는 [66.2절](https://www.postgresql.org/docs/19/storage-toast.html)을 참고하세요.

<a id="GLOSSARY-TRANSACTION"></a>트랜잭션(transaction)
:   하나의 *원자적* 명령으로 동작해야 하는 명령의 조합입니다. 이 명령들은 하나의 단위로 모두 성공하거나 모두 실패하며, 그 효과는 트랜잭션이 완료될 때까지, 그리고 격리 수준에 따라서는 그 이후까지도 다른 *세션*에 보이지 않습니다.

    자세한 정보는 [13.2절](transaction-iso.md)을 참고하세요.

<a id="GLOSSARY-XID"></a>트랜잭션 ID(transaction ID)
:   각 트랜잭션이 처음으로 데이터베이스 수정을 일으킬 때 받는, 순차적으로 할당되는 고유한 숫자 식별자입니다. 흔히 *xid*로 줄여 씁니다. 디스크에 저장될 때 xid의 너비는 32비트에 불과하므로 쓰기 트랜잭션 ID를 약 40억 개만 생성할 수 있습니다. 시스템이 그보다 오래 실행될 수 있도록 역시 너비가 32비트인 *에포크*를 사용합니다. 카운터가 최대 xid 값에 도달하면 `3`부터 다시 시작하고(그보다 작은 값은 예약되어 있음) 에포크 값이 1 증가합니다. 일부 맥락에서는 에포크와 xid 값을 합쳐 하나의 64비트 값으로 간주합니다. 자세한 내용은 [67.1절](https://www.postgresql.org/docs/19/transaction-id.html)을 참고하세요.

    자세한 정보는 [8.19절](datatype-oid.md)을 참고하세요.

<a id="GLOSSARY-TPS"></a>초당 트랜잭션 수(transactions per second, TPS)
:   측정한 실행 동안 활성 상태인 모든 세션을 합산하여, 초당 실행된 평균 트랜잭션 수입니다. 이는 인스턴스의 성능 특성을 나타내는 척도로 사용됩니다.

<a id="GLOSSARY-TRIGGER"></a>트리거(trigger)
:   *릴레이션*에 특정 작업(`INSERT`, `UPDATE`, `DELETE`, `TRUNCATE`)이 적용될 때마다 실행되도록 정의할 수 있는 *함수*입니다. 트리거는 자신을 호출한 문과 같은 *트랜잭션* 안에서 실행되며, 함수가 실패하면 호출한 문도 실패합니다.

    자세한 정보는 [CREATE TRIGGER](sql-createtrigger.md)를 참고하세요.

<a id="GLOSSARY-TUPLE"></a>튜플(tuple)
:   고정된 순서로 있는 *어트리뷰트*의 모음입니다. 그 순서는 튜플이 들어 있는 *테이블*(또는 그 밖의 *릴레이션*)에 의해 정의될 수 있으며, 이 경우 튜플을 흔히 *행*이라고 합니다. 결과 집합의 구조에 의해 정의될 수도 있으며, 이 경우에는 때때로 *레코드*라고 합니다.

<a id="GLOSSARY-UNIQUE-CONSTRAINT"></a>고유 제약 조건(unique constraint)
:   *릴레이션*에 정의되어, 각 값이나 값의 조합이 릴레이션에 한 번만 나타날 수 있도록 하나의 열이나 열의 조합에 허용되는 값을 제한하는 *제약 조건*의 한 유형입니다. 즉 릴레이션의 다른 어떤 행에도 그 값과 같은 값이 들어 있지 않습니다.

    *null 값*은 서로 같은 것으로 간주되지 않으므로, null 값이 있는 여러 행은 고유 제약 조건을 위반하지 않고 존재할 수 있습니다.

<a id="GLOSSARY-UNLOGGED"></a>로그를 남기지 않는(unlogged)
:   특정 *릴레이션*에 대한 변경 사항이 *WAL*에 반영되지 않는다는 속성입니다. 이로 인해 이런 릴레이션에서는 복제와 충돌 복구가 비활성화됩니다.

    로그를 남기지 않는 테이블의 주된 용도는 프로세스 사이에 공유해야 하는 일시적인 작업 데이터를 저장하는 것입니다.

    *임시 테이블*은 항상 로그를 남기지 않습니다.

<a id="GLOSSARY-UPDATE"></a>업데이트(update)
:   지정한 *테이블*에 이미 존재할 수 있는 *행*을 수정하는 데 사용하는 SQL 명령입니다. 행을 생성하거나 제거할 수는 없습니다.

    자세한 정보는 [UPDATE](sql-update.md)를 참고하세요.

<a id="GLOSSARY-USER"></a>사용자(user)
:   *로그인 권한*([21.2절](role-attributes.md) 참고)이 있는 *역할*입니다.

<a id="GLOSSARY-USER-MAPPING"></a>사용자 매핑(user mapping)
:   로컬 *데이터베이스*의 로그인 자격 증명을 *외부 데이터 래퍼*로 정의된 원격 데이터 시스템의 자격 증명으로 변환하는 것입니다.

    자세한 정보는 [CREATE USER MAPPING](sql-createusermapping.md)을 참고하세요.

<a id="GLOSSARY-UTC"></a>UTC
:   협정 세계시(Universal Coordinated Time)이며, 경도의 본초 자오선에서 통용되는 시간에 근사하는 기본 전역 시간 기준입니다. 흔히 GMT(그리니치 표준시, Greenwich Mean Time)라고 하지만 이는 정확하지 않습니다.

<a id="GLOSSARY-VACUUM"></a>vacuum
:   테이블이나 구체화된 뷰에서 오래된 *튜플 버전*을 제거하는 과정과, PostgreSQL의 *MVCC* 구현에 필요한 밀접하게 관련된 그 밖의 처리입니다. `VACUUM` 명령을 사용하여 시작할 수 있지만, *autovacuum* 프로세스를 통해 자동으로 처리할 수도 있습니다.

    자세한 정보는 [24.1절](routine-vacuuming.md)을 참고하세요.

<a id="GLOSSARY-VIEW"></a>뷰(view)
:   `SELECT` 문으로 정의되지만 자체 저장소가 없는 *릴레이션*입니다. 쿼리가 뷰를 참조할 때마다, 마치 사용자가 뷰의 이름 대신 서브쿼리를 입력한 것처럼 뷰의 정의가 쿼리에 대입됩니다.

    자세한 정보는 [CREATE VIEW](sql-createview.md)를 참고하세요.

<a id="GLOSSARY-VM"></a>가시성 맵(visibility map, 포크)
:   테이블의 주 포크에 있는 각 데이터 페이지에 관한 메타데이터를 보관하는 저장 구조입니다. 각 페이지의 가시성 맵 항목은 두 개의 비트를 저장합니다. 첫 번째 비트(`all-visible`)는 페이지의 모든 튜플이 모든 트랜잭션에 보인다는 것을 나타냅니다. 두 번째 비트(`all-frozen`)는 페이지의 모든 튜플이 동결된 것으로 표시되어 있음을 나타냅니다.

WAL
:   참고: [미리 쓰기 로그(write-ahead log)](#GLOSSARY-WAL)

<a id="GLOSSARY-WAL-ARCHIVER"></a>WAL 아카이버(WAL archiver, 프로세스)
:   활성화되어 있으면 백업을 만들거나 *복제본*을 최신 상태로 유지하기 위해 *WAL 파일*의 사본을 저장하는 *보조 프로세스*입니다.

    자세한 정보는 [25.3절](continuous-archiving.md)을 참고하세요.

<a id="GLOSSARY-WAL-FILE"></a>WAL 파일(WAL file)
:   *WAL 세그먼트* 또는 *WAL 세그먼트 파일*이라고도 합니다. *WAL*을 위한 저장 공간을 제공하는, 순차적으로 번호가 매겨진 각각의 파일입니다. 파일은 모두 미리 정의된 같은 크기이며 순차적으로 기록되고, 여러 동시 세션에서 발생하는 변경 사항이 발생하는 대로 섞여 기록됩니다. 시스템이 충돌하면 파일을 순서대로 읽고 각 변경 사항을 재생하여 시스템을 충돌 이전의 상태로 복원합니다.

    각 WAL 파일은 *체크포인트*가 그 안의 모든 변경 사항을 해당 데이터 파일에 쓴 뒤에 해제할 수 있습니다. 파일은 삭제하거나, 나중에 사용되도록 이름을 변경하여 해제할 수 있으며, 후자를 *재활용*이라고 합니다.

    자세한 정보는 [28.6절](wal-internals.md)을 참고하세요.

<a id="GLOSSARY-WAL-RECORD"></a>WAL 레코드(WAL record)
:   개별 데이터 변경에 대한 저수준 설명입니다. 시스템 장애로 데이터 변경이 손실되는 경우에 그 변경을 다시 실행(*재생*)할 수 있을 만큼 충분한 정보가 들어 있습니다. WAL 레코드는 출력할 수 없는 바이너리 형식을 사용합니다.

    자세한 정보는 [28.6절](wal-internals.md)을 참고하세요.

<a id="GLOSSARY-WAL-RECEIVER"></a>WAL 수신 프로세스(WAL receiver, 프로세스)
:   *복제본*에서 실행되며, *시작 프로세스*가 재생할 수 있도록 *주 서버*에서 WAL을 받는 *보조 프로세스*입니다.

    자세한 정보는 [26.2절](warm-standby.md)을 참고하세요.

WAL 세그먼트(WAL segment)
:   참고: [WAL 파일(WAL file)](#GLOSSARY-WAL-FILE)

<a id="GLOSSARY-WAL-SENDER"></a>WAL 송신 프로세스(WAL sender, 프로세스)
:   네트워크를 통해 WAL을 스트리밍하는 특별한 *백엔드 프로세스*입니다. 수신 측은 *복제본*의 *WAL 수신 프로세스*, [pg_receivewal](app-pgreceivewal.md), 또는 복제 프로토콜을 사용하는 그 밖의 모든 클라이언트 프로그램일 수 있습니다.

<a id="GLOSSARY-WAL-SUMMARIZER"></a>WAL 요약기(WAL summarizer, 프로세스)
:   *증분 백업*을 위해 WAL 데이터를 요약하는 *보조 프로세스*입니다.

    자세한 정보는 [19.5.7절](runtime-config-wal.md#RUNTIME-CONFIG-WAL-SUMMARIZATION)을 참고하세요.

<a id="GLOSSARY-WAL-WRITER"></a>WAL 라이터(WAL writer, 프로세스)
:   *공유 메모리*의 *WAL 레코드*를 *WAL 파일*에 쓰는 *보조 프로세스*입니다.

    자세한 정보는 [19.5절](runtime-config-wal.md)을 참고하세요.

<a id="GLOSSARY-WINDOW-FUNCTION"></a>윈도 함수(window function, 루틴)
:   쿼리 *결과 집합*의 *파티션*에 적용되는, *쿼리*에서 사용하는 *함수*의 한 유형입니다. 함수의 결과는 같은 파티션이나 프레임의 *행*에 있는 값을 바탕으로 합니다.

    모든 *집계 함수*를 윈도 함수로 사용할 수 있지만, 윈도 함수는 예를 들어 파티션의 각 행에 순위를 매기는 데에도 사용할 수 있습니다. *분석 함수*라고도 합니다.

    자세한 정보는 [3.5절](tutorial-window.md)을 참고하세요.

<a id="GLOSSARY-WAL"></a>미리 쓰기 로그(write-ahead log)
:   사용자와 시스템이 호출한 작업이 일어남에 따라 *데이터베이스 클러스터*의 변경 사항을 추적하는 저널입니다. *WAL 파일*에 순차적으로 기록된 수많은 개별 *WAL 레코드*로 이루어집니다.
