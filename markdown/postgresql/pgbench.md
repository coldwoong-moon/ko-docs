<!-- 원문: https://www.postgresql.org/docs/19/pgbench.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# pgbench {#PGBENCH}

pgbench: PostgreSQL에서 벤치마크 테스트를 실행합니다

## 개요

```text
pgbench -i [option]... [dbname]
```

```text
pgbench [option]... [dbname]
```

## 설명

pgbench는 PostgreSQL에서 벤치마크 테스트를 실행하기 위한 간단한 프로그램입니다. 같은 SQL 명령 시퀀스를 반복해서, 경우에 따라 여러 동시 데이터베이스 세션에서 실행한 다음, 평균 트랜잭션 속도(초당 트랜잭션 수)를 계산합니다. 기본적으로 pgbench는 TPC-B를 느슨하게 바탕으로 한 시나리오를 테스트하며, 트랜잭션마다 `SELECT`, `UPDATE`, `INSERT` 명령 다섯 개가 포함됩니다. 하지만 자신만의 트랜잭션 스크립트 파일을 작성하여 다른 경우를 테스트하기도 쉽습니다.

pgbench의 일반적인 출력은 다음과 같습니다.

```text
transaction type: <builtin: TPC-B (sort of)>
scaling factor: 10
query mode: simple
number of clients: 10
number of threads: 1
maximum number of tries: 1
number of transactions per client: 1000
number of transactions actually processed: 10000/10000
number of failed transactions: 0 (0.000%)
latency average = 11.013 ms
latency stddev = 7.351 ms
initial connection time = 45.758 ms
tps = 896.967014 (without initial connection time)
```

처음 일곱 줄은 가장 중요한 매개변수 설정 일부를 보고합니다. 여섯 번째 줄은 직렬화 오류나 교착 상태 오류가 있는 트랜잭션의 최대 시도 횟수를 보고합니다(자세한 정보는 [실패와 직렬화/교착 상태 재시도](#FAILURES-AND-RETRIES) 참고). 여덟 번째 줄은 완료된 트랜잭션 수와 의도한 트랜잭션 수(후자는 단순히 클라이언트 수와 클라이언트당 트랜잭션 수의 곱)를 보고합니다. 완료 전에 실행이 실패했거나 일부 SQL 명령이 실패하지 않은 한 이 둘은 같습니다. (`-T` 모드에서는 실제 트랜잭션 수만 출력됩니다.) 다음 줄은 실패한 트랜잭션 수를 보고합니다(자세한 정보는 [실패와 직렬화/교착 상태 재시도](#FAILURES-AND-RETRIES) 참고). 마지막 줄은 초당 트랜잭션 수를 보고합니다.

기본 TPC-B 유사 트랜잭션 테스트를 실행하려면 특정 테이블을 미리 설정해야 합니다. 이 테이블을 만들고 채우려면 `-i`(초기화) 옵션으로 pgbench를 호출해야 합니다. (사용자 정의 스크립트를 테스트할 때는 이 단계가 필요하지 않지만, 대신 테스트에 필요한 설정을 해야 합니다.) 초기화는 다음과 같습니다.

```text
pgbench -i [ other-options ] dbname
```

여기서 `dbname`은 테스트할, 이미 만들어진 데이터베이스의 이름입니다. (데이터베이스 서버에 연결하는 방법을 지정하기 위해 `-h`, `-p`, `-U` 옵션도 필요할 수 있습니다.)

!!! caution "Caution"

    `pgbench -i`는 네 개의 테이블 `pgbench_accounts`, `pgbench_branches`, `pgbench_history`, `pgbench_tellers`를 만들며, 이 이름을 가진 기존 테이블을 모두 삭제합니다. 이 이름을 가진 테이블이 있으면 반드시 다른 데이터베이스를 사용하도록 매우 주의하세요!

기본 "스케일 팩터" 1에서 테이블에는 처음에 다음과 같은 수의 행이 들어 있습니다.

```text
table                   # of rows
---------------------------------
pgbench_branches        1
pgbench_tellers         10
pgbench_accounts        100000
pgbench_history         0
```

`-s`(스케일 팩터) 옵션을 사용하여 행 수를 늘릴 수 있습니다(대부분의 목적에서는 아마도 늘려야 합니다). 이 시점에 `-F`(fillfactor) 옵션을 사용할 수도 있습니다.

필요한 설정을 마치면 `-i`를 포함하지 않는 명령, 즉 다음 명령으로 벤치마크를 실행할 수 있습니다.

```text
pgbench [ options ] dbname
```

거의 모든 경우에 유용한 테스트를 하려면 몇 가지 옵션이 필요합니다. 가장 중요한 옵션은 `-c`(클라이언트 수), `-t`(트랜잭션 수), `-T`(시간 제한), `-f`(사용자 정의 스크립트 파일 지정)입니다. 전체 목록은 아래를 참고하세요.

## 옵션

다음은 세 개의 하위 절로 나뉩니다. 데이터베이스를 초기화할 때와 벤치마크를 실행할 때 서로 다른 옵션이 사용되지만, 일부 옵션은 두 경우 모두에 유용합니다.

### 초기화 옵션 {#PGBENCH-INIT-OPTIONS}

pgbench는 다음 명령줄 초기화 인수를 받습니다.

<a id="PGBENCH-OPTION-DBNAME"></a>`[-d] dbname`
`[--dbname=]dbname`
:   테스트할 데이터베이스의 이름을 지정합니다. 지정하지 않으면 환경 변수 `PGDATABASE`가 사용됩니다. 그것도 설정되어 있지 않으면 연결에 지정한 사용자 이름이 사용됩니다.

<a id="PGBENCH-OPTION-INITIALIZE"></a>`-i`
`--initialize`
:   초기화 모드를 호출하는 데 필요합니다.

<a id="PGBENCH-OPTION-INIT-STEPS"></a>`-I init_steps`
`--init-steps=init_steps`
:   일반 초기화 단계 가운데 선택한 단계만 수행합니다. `init_steps`는 수행할 초기화 단계를 단계마다 문자 하나씩 사용하여 지정합니다. 각 단계는 지정한 순서대로 호출됩니다. 기본값은 `dtgvp`입니다. 사용할 수 있는 단계는 다음과 같습니다.

    <a id="PGBENCH-OPTION-INIT-STEPS-D"></a>`d`(삭제, Drop)
    :   기존 pgbench 테이블을 모두 삭제합니다.

    <a id="PGBENCH-OPTION-INIT-STEPS-T"></a>`t`(테이블 생성, create Tables)
    :   표준 pgbench 시나리오에서 사용하는 테이블, 즉 `pgbench_accounts`, `pgbench_branches`, `pgbench_history`, `pgbench_tellers`를 만듭니다.

    <a id="PGBENCH-OPTION-INIT-STEPS-G"></a>`g` 또는 `G`(데이터 생성, Generate data, 클라이언트 쪽 또는 서버 쪽)
    :   데이터를 생성하여 표준 테이블에 로드하며, 이미 있는 데이터를 대체합니다.

        `g`(클라이언트 쪽 데이터 생성)를 사용하면 데이터가 `pgbench` 클라이언트에서 생성된 다음 서버로 전송됩니다. 이는 `COPY`를 통해 클라이언트/서버 대역폭을 광범위하게 사용합니다. `pgbench`는 PostgreSQL 버전 14 이상에서 이후의 `VACUUM` 속도를 높이기 위해 `FREEZE` 옵션을 사용하여 일반(파티션이 아닌) 테이블에 데이터를 로드합니다. `g`를 사용하면 모든 테이블의 데이터를 생성하는 동안 100,000행마다 메시지 하나가 로그로 출력됩니다.

        `G`(서버 쪽 데이터 생성)를 사용하면 `pgbench` 클라이언트에서는 작은 쿼리만 전송되고 데이터는 실제로 서버에서 생성됩니다. 이 변형에는 상당한 대역폭이 필요하지 않지만 서버가 더 많은 작업을 합니다. `G`를 사용하면 데이터를 생성하는 동안 진행 상황 메시지가 로그로 출력되지 않습니다.

        기본 초기화 동작은 클라이언트 쪽 데이터 생성을 사용합니다(`g`와 동등합니다).

    <a id="PGBENCH-OPTION-INIT-STEPS-V"></a>`v`(Vacuum)
    :   표준 테이블에 `VACUUM`을 호출합니다.

    <a id="PGBENCH-OPTION-INIT-STEPS-P"></a>`p`(기본 키 생성, create Primary keys)
    :   표준 테이블에 기본 키 인덱스를 만듭니다.

    <a id="PGBENCH-OPTION-INIT-STEPS-F"></a>`f`(외래 키 생성, create Foreign keys)
    :   표준 테이블 사이에 외래 키 제약을 만듭니다. (이 단계는 기본적으로 수행되지 않는다는 점에 유의하세요.)

<a id="PGBENCH-OPTION-FILLFACTOR"></a>`-F fillfactor`
`--fillfactor=fillfactor`
:   지정한 fillfactor로 `pgbench_accounts`, `pgbench_tellers`, `pgbench_branches` 테이블을 만듭니다. 기본값은 100입니다.

<a id="PGBENCH-OPTION-NO-VACUUM-INIT"></a>`-n`
`--no-vacuum`
:   초기화 중에 vacuum을 수행하지 않습니다. (이 옵션은 `-I`에 지정했더라도 `v` 초기화 단계를 억제합니다.)

<a id="PGBENCH-OPTION-QUIET"></a>`-q`
`--quiet`
:   로깅을 조용한 모드로 전환하여 5초마다 진행 상황 메시지를 하나만 생성합니다. 기본 로깅은 100,000행마다 메시지 하나를 출력하므로, (특히 좋은 하드웨어에서는) 초당 많은 줄을 출력하는 경우가 많습니다.

    `-I`에 `G`를 지정하면 이 설정은 아무 효과가 없습니다.

<a id="PGBENCH-OPTION-SCALE-INIT"></a>`-s scale_factor`
`--scale=scale_factor`
:   생성되는 행 수에 스케일 팩터를 곱합니다. 예를 들어 `-s 100`은 `pgbench_accounts` 테이블에 10,000,000개의 행을 만듭니다. 기본값은 1입니다. 스케일이 20,000 이상이면 계정 식별자를 담는 데 사용하는 열(`aid` 열)이 계정 식별자의 범위를 담을 만큼 충분히 크도록 더 큰 정수(`bigint`)를 사용하는 것으로 전환됩니다.

<a id="PGBENCH-OPTION-FOREIGN-KEYS"></a>`--foreign-keys`
:   표준 테이블 사이에 외래 키 제약을 만듭니다. (이 옵션은 초기화 단계 시퀀스에 `f` 단계가 아직 없으면 이를 추가합니다.)

<a id="PGBENCH-OPTION-INDEX-TABLESPACE"></a>`--index-tablespace=index_tablespace`
:   기본 테이블스페이스가 아니라 지정한 테이블스페이스에 인덱스를 만듭니다.

<a id="PGBENCH-OPTION-PARTITION-METHOD"></a>`--partition-method=NAME`
:   `NAME` 방법으로 파티션된 `pgbench_accounts` 테이블을 만듭니다. 예상되는 값은 `range`나 `hash`입니다. 이 옵션을 사용하려면 `--partitions`를 0이 아닌 값으로 설정해야 합니다. 지정하지 않으면 기본값은 `range`입니다.

<a id="PGBENCH-OPTION-PARTITIONS"></a>`--partitions=NUM`
:   스케일이 적용된 계정 수에 대해 크기가 거의 같은 `NUM`개의 파티션으로 파티션된 `pgbench_accounts` 테이블을 만듭니다. 기본값은 `0`이며 파티셔닝을 하지 않음을 의미합니다.

<a id="PGBENCH-OPTION-TABLESPACE"></a>`--tablespace=tablespace`
:   기본 테이블스페이스가 아니라 지정한 테이블스페이스에 테이블을 만듭니다.

<a id="PGBENCH-OPTION-UNLOGGED-TABLES"></a>`--unlogged-tables`
:   모든 테이블을 영구 테이블이 아니라 로그를 남기지 않는 테이블로 만듭니다.

### 벤치마킹 옵션 {#PGBENCH-RUN-OPTIONS}

pgbench는 다음 명령줄 벤치마킹 인수를 받습니다.

<a id="PGBENCH-OPTION-BUILTIN"></a>`-b scriptname[@weight]`
`--builtin`=`scriptname[@weight]`
:   지정한 내장 스크립트를 실행할 스크립트 목록에 추가합니다. 사용할 수 있는 내장 스크립트는 `tpcb-like`, `simple-update`, `select-only`입니다. 내장 이름의 모호하지 않은 접두사도 받아들입니다. 특수한 이름 `list`를 사용하면 내장 스크립트의 목록을 표시하고 즉시 종료합니다.

    선택적으로 `@` 뒤에 정수 가중치를 써서 다른 스크립트와 비교하여 이 스크립트를 선택할 확률을 조정할 수 있습니다. 기본 가중치는 1입니다. 자세한 내용은 아래를 참고하세요.

<a id="PGBENCH-OPTION-CLIENT"></a>`-c clients`
`--client=clients`
:   시뮬레이션할 클라이언트의 수, 즉 동시 데이터베이스 세션의 수입니다. 기본값은 1입니다.

<a id="PGBENCH-OPTION-CONNECT"></a>`-C`
`--connect`
:   클라이언트 세션마다 한 번만 연결하는 대신 트랜잭션마다 새 연결을 맺습니다. 연결 오버헤드를 측정하는 데 유용합니다.

<a id="PGBENCH-OPTION-DEFINE"></a>`-D varname=value`
`--define=varname=value`
:   사용자 정의 스크립트에서 사용할 변수를 정의합니다(아래 참고). `-D` 옵션을 여러 번 사용할 수 있습니다.

<a id="PGBENCH-OPTION-FILE"></a>`-f filename[@weight]`
`--file=filename[@weight]`
:   `filename`에서 읽은 트랜잭션 스크립트를 실행할 스크립트 목록에 추가합니다.

    선택적으로 `@` 뒤에 정수 가중치를 써서 다른 스크립트와 비교하여 이 스크립트를 선택할 확률을 조정할 수 있습니다. 기본 가중치는 1입니다. (`@` 문자가 포함된 스크립트 파일 이름을 사용하려면 모호하지 않도록 가중치를 덧붙이세요. 예를 들면 `filen@me@1`과 같습니다.) 자세한 내용은 아래를 참고하세요.

<a id="PGBENCH-OPTION-JOBS"></a>`-j threads`
`--jobs=threads`
:   pgbench 안의 작업자 스레드 수입니다. CPU가 여러 개인 머신에서는 스레드를 두 개 이상 사용하는 것이 도움이 될 수 있습니다. 클라이언트는 사용할 수 있는 스레드에 최대한 고르게 분배됩니다. 기본값은 1입니다.

<a id="PGBENCH-OPTION-LOG"></a>`-l`
`--log`
:   각 트랜잭션에 관한 정보를 로그 파일에 씁니다. 자세한 내용은 아래를 참고하세요.

<a id="PGBENCH-OPTION-LATENCY-LIMIT"></a>`-L limit`
`--latency-limit=limit`
:   `limit`밀리초보다 오래 걸리는 트랜잭션은 *늦음(late)*으로 따로 집계되고 보고됩니다.

    속도 제한을 사용하는 경우(`--rate=...`), 일정보다 `limit`ms 넘게 뒤처져 지연 시간 제한을 지킬 가망이 없는 트랜잭션은 서버로 전혀 전송되지 않습니다. 이러한 트랜잭션은 *건너뜀(skipped)*으로 따로 집계되고 보고됩니다.

    `--max-tries` 옵션을 사용하는 경우, 직렬화 이상 현상이나 교착 상태로 실패한 트랜잭션은 모든 시도의 총시간이 `limit`ms보다 크면 재시도되지 않습니다. 시도 횟수는 제한하지 않고 시도 시간만 제한하려면 `--max-tries=0`을 사용하세요. 기본적으로 `--max-tries` 옵션은 1로 설정되며 직렬화/교착 상태 오류가 있는 트랜잭션은 재시도되지 않습니다. 이러한 트랜잭션의 재시도에 관한 자세한 정보는 [실패와 직렬화/교착 상태 재시도](#FAILURES-AND-RETRIES)를 참고하세요.

<a id="PGBENCH-OPTION-PROTOCOL"></a>`-M querymode`
`--protocol=querymode`
:   서버에 쿼리를 제출하는 데 사용할 프로토콜입니다.

    -   `simple`: 단순 쿼리 프로토콜을 사용합니다.

    -   `extended`: 확장 쿼리 프로토콜을 사용합니다.

    -   `prepared`: 준비된 문과 함께 확장 쿼리 프로토콜을 사용합니다.

    `prepared` 모드에서는 pgbench가 두 번째 쿼리 반복부터 구문 분석 결과를 재사용하므로 다른 모드보다 더 빠르게 실행됩니다.

    기본값은 단순 쿼리 프로토콜입니다. (자세한 정보는 [54장](https://www.postgresql.org/docs/19/protocol.html)을 참고하세요.)

<a id="PGBENCH-OPTION-NO-VACUUM-RUN"></a>`-n`
`--no-vacuum`
:   테스트를 실행하기 전에 vacuum을 수행하지 않습니다. 표준 테이블 `pgbench_accounts`, `pgbench_branches`, `pgbench_history`, `pgbench_tellers`를 포함하지 않는 사용자 정의 테스트 시나리오를 실행하는 경우 이 옵션이 *필요합니다*.

<a id="PGBENCH-OPTION-SKIP-SOME-UPDATES"></a>`-N`
`--skip-some-updates`
:   내장 simple-update 스크립트를 실행합니다. `-b simple-update`의 축약형입니다.

<a id="PGBENCH-OPTION-PROGRESS"></a>`-P sec`
`--progress=sec`
:   `sec`초마다 진행 상황 보고를 표시합니다. 보고에는 실행 시작 이후의 시간, 마지막 보고 이후의 TPS, 마지막 보고 이후의 트랜잭션 지연 시간 평균과 표준 편차, 실패한 트랜잭션 수가 포함됩니다. 속도 제한(`-R`)을 사용하면 지연 시간은 실제 트랜잭션 시작 시각이 아니라 트랜잭션의 예정된 시작 시각을 기준으로 계산되므로 평균 일정 지연 시간도 포함됩니다. `--max-tries`를 사용하여 직렬화/교착 상태 오류 후 트랜잭션 재시도를 활성화하면, 보고에는 재시도된 트랜잭션의 수와 모든 재시도의 합이 포함됩니다.

<a id="PGBENCH-OPTION-REPORT-LATENCIES"></a>`-r`
`--report-per-command`
:   벤치마크가 끝난 후 각 명령에 대해 다음 통계를 보고합니다. 문별 평균 지연 시간(클라이언트 관점에서의 실행 시간), 실패 횟수, 이 명령에서 직렬화 오류나 교착 상태 오류 후 재시도한 횟수입니다. 보고는 `--max-tries` 옵션이 1이 아닌 경우에만 재시도 통계를 표시합니다.

<a id="PGBENCH-OPTION-RATE"></a>`-R rate`
`--rate=rate`
:   가능한 한 빠르게 실행하는 대신(기본값) 지정한 속도를 목표로 트랜잭션을 실행합니다. 속도는 초당 트랜잭션 수로 지정합니다. 목표 속도가 가능한 최대 속도보다 높으면 속도 제한은 결과에 영향을 주지 않습니다.

    푸아송 분포를 따르는 일정 시간선에 따라 트랜잭션을 시작하여 속도를 목표에 맞춥니다. 예상 시작 시각 일정은 이전 트랜잭션이 언제 끝났는지가 아니라 클라이언트가 처음 시작한 시각을 바탕으로 앞으로 나아갑니다. 이 접근 방식에서는 트랜잭션이 원래 예정된 종료 시각을 지나더라도 이후 트랜잭션이 다시 따라잡을 수 있습니다.

    속도 제한이 활성 상태이면 실행이 끝날 때 보고되는 트랜잭션 지연 시간은 예정된 시작 시각에서 계산되므로, 각 트랜잭션이 이전 트랜잭션이 끝나기를 기다려야 했던 시간이 포함됩니다. 이 대기 시간을 일정 지연 시간이라고 하며, 그 평균과 최댓값도 따로 보고됩니다. 실제 트랜잭션 시작 시각을 기준으로 한 트랜잭션 지연 시간, 즉 데이터베이스에서 트랜잭션을 실행하는 데 걸린 시간은 보고된 지연 시간에서 일정 지연 시간을 빼서 계산할 수 있습니다.

    `--latency-limit`을 `--rate`와 함께 사용하면, 지연 시간은 예정된 시작 시각에서 계산되므로 트랜잭션이 너무 많이 뒤처져 이전 트랜잭션이 끝날 때 이미 지연 시간 제한을 넘은 상태일 수 있습니다. 그러한 트랜잭션은 서버로 전송되지 않고 완전히 건너뛰며 따로 집계됩니다.

    일정 지연 시간이 높으면 선택한 클라이언트 수와 스레드 수로는 시스템이 지정한 속도로 트랜잭션을 처리할 수 없음을 나타냅니다. 평균 트랜잭션 실행 시간이 각 트랜잭션 사이의 예정된 간격보다 길면 이어지는 각 트랜잭션이 점점 더 뒤처지고, 테스트 실행이 길어질수록 일정 지연 시간이 계속 늘어납니다. 그런 일이 발생하면 지정한 트랜잭션 속도를 줄여야 합니다.

<a id="PGBENCH-OPTION-SCALE-RUN"></a>`-s scale_factor`
`--scale=scale_factor`
:   지정한 스케일 팩터를 pgbench의 출력에 보고합니다. 내장 테스트에서는 이 옵션이 필요하지 않습니다. `pgbench_branches` 테이블의 행 수를 세어 올바른 스케일 팩터를 감지하기 때문입니다. 하지만 사용자 정의 벤치마크만 테스트할 때는(`-f` 옵션) 이 옵션을 사용하지 않으면 스케일 팩터가 1로 보고됩니다.

<a id="PGBENCH-OPTION-SELECT-ONLY"></a>`-S`
`--select-only`
:   내장 select-only 스크립트를 실행합니다. `-b select-only`의 축약형입니다.

<a id="PGBENCH-OPTION-TRANSACTIONS"></a>`-t transactions`
`--transactions=transactions`
:   각 클라이언트가 실행하는 트랜잭션의 수입니다. 기본값은 10입니다.

<a id="PGBENCH-OPTION-TIME"></a>`-T seconds`
`--time=seconds`
:   클라이언트마다 고정된 수의 트랜잭션을 실행하는 대신 이 시간(초) 동안 테스트를 실행합니다. `-t`와 `-T`는 함께 사용할 수 없습니다.

<a id="PGBENCH-OPTION-VACUUM-ALL"></a>`-v`
`--vacuum-all`
:   테스트를 실행하기 전에 네 개의 표준 테이블을 모두 vacuum합니다. `-n`과 `-v` 가운데 어느 것도 사용하지 않으면 pgbench는 `pgbench_tellers`와 `pgbench_branches` 테이블을 vacuum하고 `pgbench_history`를 비웁니다.

<a id="PGBENCH-OPTION-AGGREGATE-INTERVAL"></a>`--aggregate-interval=seconds`
:   집계 간격의 길이(초)입니다. `-l` 옵션과 함께만 사용할 수 있습니다. 이 옵션을 사용하면 아래에 설명된 대로 로그에 간격별 요약 데이터가 들어갑니다.

<a id="PGBENCH-OPTION-CONTINUE-ON-ERROR"></a>`--continue-on-error`
:   직렬화나 교착 상태가 아닌 다른 오류로 SQL 문이 실패하더라도 클라이언트가 계속 실행될 수 있게 합니다. 기본적으로 클라이언트는 그러한 오류 후 중단되지만, 이 옵션을 활성화하면 대신 다음 트랜잭션으로 진행합니다. 오류로 인해 연결이 실패하면 이 옵션을 사용하더라도 클라이언트가 여전히 중단된다는 점에 유의하세요. 자세한 정보는 [실패와 직렬화/교착 상태 재시도](#FAILURES-AND-RETRIES)를 참고하세요.

    이 옵션은 사용자 정의 스크립트가 고유 제약 위반과 같은 오류를 발생시킬 수 있지만 개별 문의 실패에도 벤치마크를 계속하고 싶을 때 유용합니다. 실패한 트랜잭션은 따로 보고되지만 실제로 처리된 트랜잭션으로 집계되지 않습니다. 실패한 트랜잭션에 소요된 시간은 여전히 벤치마크 기간의 일부로 남으므로, 그러한 실패로 인해 보고되는 TPS가 낮아질 수 있습니다.

<a id="PGBENCH-OPTION-EXIT-ON-ABORT"></a>`--exit-on-abort`
:   어떤 오류로 클라이언트가 중단되면 즉시 종료합니다. 이 옵션이 없으면 클라이언트 하나가 중단되더라도 다른 클라이언트는 `-t`나 `-T` 옵션으로 지정한 대로 실행을 계속할 수 있으며, 이 경우 pgbench는 불완전한 결과를 출력합니다.

    직렬화 실패나 교착 상태 실패는 클라이언트를 중단시키지 않으므로 이 옵션의 영향을 받지 않는다는 점에 유의하세요. 자세한 정보는 [실패와 직렬화/교착 상태 재시도](#FAILURES-AND-RETRIES)를 참고하세요.

<a id="PGBENCH-OPTION-FAILURES-DETAILED"></a>`--failures-detailed`
:   트랜잭션별 로그와 집계 로그, 그리고 주 보고와 스크립트별 보고에서 실패를 다음 유형별로 묶어 보고합니다.

    -   직렬화 실패

    -   교착 상태 실패

    -   기타 실패

    자세한 정보는 [실패와 직렬화/교착 상태 재시도](#FAILURES-AND-RETRIES)를 참고하세요.

<a id="PGBENCH-OPTION-LOG-PREFIX"></a>`--log-prefix=prefix`
:   `--log`로 만드는 로그 파일의 파일 이름 접두사를 설정합니다. 기본값은 `pgbench_log`입니다.

<a id="PGBENCH-OPTION-MAX-TRIES"></a>`--max-tries=number_of_tries`
:   직렬화/교착 상태 오류가 있는 트랜잭션의 재시도를 활성화하고 이러한 시도의 최대 횟수를 설정합니다. 이 옵션은 모든 트랜잭션 시도의 총시간을 제한하는 `--latency-limit` 옵션과 결합할 수 있습니다. 또한 `--latency-limit`이나 `--time` 없이는 시도 횟수를 무제한으로(`--max-tries=0`) 사용할 수 없습니다. 기본값은 1이며 직렬화/교착 상태 오류가 있는 트랜잭션은 재시도되지 않습니다. 이러한 트랜잭션의 재시도에 관한 자세한 정보는 [실패와 직렬화/교착 상태 재시도](#FAILURES-AND-RETRIES)를 참고하세요.

<a id="PGBENCH-OPTION-PROGRESS-TIMESTAMP"></a>`--progress-timestamp`
:   진행 상황을 표시할 때(`-P` 옵션) 실행 시작 이후의 초 수 대신 타임스탬프(유닉스 에포크)를 사용합니다. 단위는 초이며 점 뒤에 밀리초 정밀도가 붙습니다. 이는 다양한 도구가 생성한 로그를 비교하는 데 도움이 됩니다.

<a id="PGBENCH-OPTION-RANDOM-SEED"></a>`--random-seed=seed`
:   난수 생성기 시드를 설정합니다. 시스템 난수 생성기에 시드를 제공하며, 그러면 난수 생성기는 스레드마다 하나씩 초기 생성기 상태의 시퀀스를 생성합니다. `seed`의 값은 `time`(기본값이며 시드가 현재 시각을 바탕으로 함), `rand`(강력한 난수 소스를 사용하며 사용할 수 있는 것이 없으면 실패함), 또는 부호 없는 10진 정수 값일 수 있습니다. 난수 생성기는 pgbench 스크립트에서 명시적으로(`random...` 함수) 호출되거나 암시적으로(예를 들어 `--rate` 옵션은 트랜잭션 일정을 잡는 데 난수 생성기를 사용함) 호출됩니다. 명시적으로 설정하면 시드에 사용된 값이 터미널에 표시됩니다. `seed`에 허용되는 모든 값은 환경 변수 `PGBENCH_RANDOM_SEED`를 통해 제공할 수도 있습니다. 제공한 시드가 가능한 모든 사용에 영향을 주도록 하려면 이 옵션을 맨 앞에 두거나 환경 변수를 사용하세요.

    시드를 명시적으로 설정하면 난수에 관한 한 `pgbench` 실행을 정확하게 재현할 수 있습니다. 난수 상태는 스레드별로 관리되므로, 스레드마다 클라이언트가 하나이고 외부 의존성이나 데이터 의존성이 없으면 똑같은 호출에 대해 정확히 같은 `pgbench` 실행이 이루어집니다. 통계적 관점에서 실행을 정확하게 재현하는 것은 좋지 않은 생각입니다. 성능의 변동성을 숨기거나, 예를 들어 이전 실행과 같은 페이지에 접근하여 성능을 부당하게 향상시킬 수 있기 때문입니다. 하지만 오류로 이어지는 까다로운 사례를 다시 실행하는 것과 같이 디버깅에는 큰 도움이 될 수도 있습니다. 현명하게 사용하세요.

<a id="PGBENCH-OPTION-SAMPLING-RATE"></a>`--sampling-rate=rate`
:   로그에 데이터를 쓸 때 생성되는 로그의 양을 줄이기 위해 사용하는 샘플링 비율입니다. 이 옵션을 지정하면 지정한 비율의 트랜잭션만 로그에 기록됩니다. 1.0은 모든 트랜잭션이 기록됨을, 0.05는 트랜잭션의 5%만 기록됨을 의미합니다.

    로그 파일을 처리할 때 샘플링 비율을 고려해야 한다는 것을 기억하세요. 예를 들어 TPS 값을 계산할 때는 그에 맞게 숫자를 곱해야 합니다(예: 샘플링 비율이 0.01이면 실제 TPS의 1/100만 얻게 됩니다).

<a id="PGBENCH-OPTION-SHOW-SCRIPT"></a>`--show-script=scriptname`
:   내장 스크립트 `scriptname`의 실제 코드를 표준 오류에 표시하고 즉시 종료합니다.

<a id="PGBENCH-OPTION-VERBOSE-ERRORS"></a>`--verbose-errors`
:   모든 오류와 실패(재시도하지 않는 오류)에 관한 메시지를 출력하며, 직렬화/교착 상태 실패의 경우 어떤 재시도 제한을 초과했는지와 얼마나 초과했는지도 포함합니다. (이 경우 출력이 크게 늘어날 수 있다는 점에 유의하세요.) 자세한 정보는 [실패와 직렬화/교착 상태 재시도](#FAILURES-AND-RETRIES)를 참고하세요.

### 공통 옵션 {#PGBENCH-COMMON-OPTIONS}

pgbench는 연결 매개변수와 기타 공통 설정을 위한 다음 공통 명령줄 인수도 받습니다.

<a id="PGBENCH-OPTION-DEBUG"></a>`--debug`
:   디버깅 출력을 출력합니다.

<a id="PGBENCH-OPTION-HOST"></a>`-h hostname`
`--host=hostname`
:   데이터베이스 서버의 호스트 이름

<a id="PGBENCH-OPTION-PORT"></a>`-p port`
`--port=port`
:   데이터베이스 서버의 포트 번호

<a id="PGBENCH-OPTION-USERNAME"></a>`-U login`
`--username=login`
:   연결할 사용자 이름

<a id="PGBENCH-OPTION-VERSION"></a>`-V`
`--version`
:   pgbench 버전을 출력하고 종료합니다.

<a id="PGBENCH-OPTION-HELP"></a>`-?`
`--help`
:   pgbench 명령줄 인수에 관한 도움말을 표시하고 종료합니다.

## 종료 상태

실행에 성공하면 상태 0으로 종료합니다. 종료 상태 1은 잘못된 명령줄 옵션과 같은 정적 문제나 결코 발생하지 않아야 하는 내부 오류를 나타냅니다. 초기 연결 실패와 같이 벤치마크를 시작할 때 발생하는 초기 오류도 상태 1로 종료합니다. 데이터베이스 오류나 스크립트의 문제와 같이 실행 중에 발생하는 오류는 종료 상태 2가 됩니다. 후자의 경우 `--exit-on-abort` 옵션을 지정하지 않으면 pgbench는 부분 결과를 출력합니다.

## 환경

<a id="PGBENCH-ENVIRONMENT-PGDATABASE"></a>`PGDATABASE`
`PGHOST`
`PGPORT`
`PGUSER`
:   기본 연결 매개변수입니다.

이 유틸리티는 대부분의 다른 PostgreSQL 유틸리티와 마찬가지로 libpq가 지원하는 환경 변수를 사용합니다([32.15절](https://www.postgresql.org/docs/19/libpq-envars.html) 참고).

환경 변수 `PG_COLOR`는 진단 메시지에 색을 사용할지 여부를 지정합니다. 가능한 값은 `always`, `auto`, `never`입니다.

## 참고

### pgbench에서 실제로 수행되는 "트랜잭션"은 무엇인가? {#TRANSACTIONS-AND-SCRIPTS}

pgbench는 지정한 목록에서 무작위로 선택한 테스트 스크립트를 실행합니다. 스크립트에는 `-b`로 지정한 내장 스크립트와 `-f`로 지정한 사용자 제공 스크립트가 포함될 수 있습니다. 각 스크립트에는 `@` 뒤에 상대적 가중치를 지정하여 선택 확률을 변경할 수 있습니다. 기본 가중치는 `1`입니다. 가중치가 `0`인 스크립트는 무시됩니다.

기본 내장 트랜잭션 스크립트(`-b tpcb-like`로도 호출됨)는 무작위로 선택한 `aid`, `tid`, `bid`, `delta`에 대해 트랜잭션마다 일곱 개의 명령을 실행합니다. 이 시나리오는 TPC-B 벤치마크에서 영감을 받았지만 실제로 TPC-B는 아니므로 이런 이름이 붙었습니다.

1.  `BEGIN;`

2.  `UPDATE pgbench_accounts SET abalance = abalance + :delta WHERE aid = :aid;`

3.  `SELECT abalance FROM pgbench_accounts WHERE aid = :aid;`

4.  `UPDATE pgbench_tellers SET tbalance = tbalance + :delta WHERE tid = :tid;`

5.  `UPDATE pgbench_branches SET bbalance = bbalance + :delta WHERE bid = :bid;`

6.  `INSERT INTO pgbench_history (tid, bid, aid, delta, mtime) VALUES (:tid, :bid, :aid, :delta, CURRENT_TIMESTAMP);`

7.  `END;`

`simple-update` 내장 스크립트(`-N`으로도 지정)를 선택하면 4단계와 5단계가 트랜잭션에 포함되지 않습니다. 이렇게 하면 이 테이블들에 대한 업데이트 경합을 피할 수 있지만, 테스트 사례가 TPC-B와 더욱 달라집니다.

`select-only` 내장 스크립트(`-S`로도 지정)를 선택하면 `SELECT`만 실행됩니다.

### 사용자 정의 스크립트

pgbench는 (위에서 설명한) 기본 트랜잭션 스크립트를 파일에서 읽은 트랜잭션 스크립트(`-f` 옵션)로 대체하여 사용자 정의 벤치마크 시나리오를 실행하는 것을 지원합니다. 이 경우 "트랜잭션" 하나는 스크립트 파일을 한 번 실행하는 것으로 집계됩니다.

스크립트 파일에는 세미콜론으로 끝나는 SQL 명령이 하나 이상 들어갑니다. 빈 줄과 `--`로 시작하는 줄은 무시됩니다. 스크립트 파일에는 아래에 설명된 대로 pgbench 자체가 해석하는 "메타 명령"도 들어갈 수 있습니다.

!!! note "Note"

    PostgreSQL 9.6 이전에는 스크립트 파일의 SQL 명령이 줄바꿈으로 끝났으므로 여러 줄에 걸쳐 이어질 수 없었습니다. 이제 연속된 SQL 명령을 구분하려면 세미콜론이 *필수*입니다(단, SQL 명령 뒤에 메타 명령이 오면 세미콜론이 필요하지 않습니다). pgbench의 이전 버전과 새 버전 모두에서 동작하는 스크립트 파일을 만들어야 하면, 각 SQL 명령을 세미콜론으로 끝나는 한 줄에 쓰세요.

    pgbench 스크립트에는 불완전한 SQL 트랜잭션 블록이 없다고 가정합니다. 실행 시점에 클라이언트가 마지막 트랜잭션 블록을 완료하지 않고 스크립트의 끝에 도달하면 클라이언트가 중단됩니다.

스크립트 파일에는 간단한 변수 치환 기능이 있습니다. 변수 이름은 문자(라틴 문자가 아닌 문자 포함), 숫자, 밑줄로 구성되어야 하며 첫 번째 문자는 숫자가 아니어야 합니다. 변수는 위에서 설명한 명령줄 `-D` 옵션이나 아래에서 설명하는 메타 명령으로 설정할 수 있습니다. `-D` 명령줄 옵션으로 미리 설정한 변수 외에도 자동으로 미리 설정되는 몇 가지 변수가 있으며 [표 309](#PGBENCH-AUTOMATIC-VARIABLES)에 나와 있습니다. `-D`를 사용하여 이 변수에 지정한 값은 자동 사전 설정보다 우선합니다. 일단 설정되면 `:variablename`을 써서 변수의 값을 SQL 명령에 삽입할 수 있습니다. 둘 이상의 클라이언트 세션을 실행할 때 각 세션에는 자체 변수 집합이 있습니다. pgbench는 하나의 문에서 변수를 최대 255번 사용하는 것을 지원합니다.

<a id="PGBENCH-AUTOMATIC-VARIABLES"></a>**표 309. pgbench 자동 변수**

| 변수 | 설명 |
| --- | --- |
| `client_id` | 클라이언트 세션을 식별하는 고유 번호(0부터 시작) |
| `default_seed` | 해시 함수와 의사 난수 순열 함수에서 기본적으로 사용하는 시드 |
| `random_seed` | 난수 생성기 시드(`-D`로 덮어쓰지 않은 경우) |
| `scale` | 현재 스케일 팩터 |

스크립트 파일 메타 명령은 백슬래시(`\`)로 시작하며 보통 줄 끝까지 이어지지만, 백슬래시와 줄바꿈을 써서 추가 줄로 이어 갈 수 있습니다. 메타 명령의 인수는 공백으로 구분합니다. 다음 메타 명령이 지원됩니다.

<a id="PGBENCH-METACOMMAND-GSET"></a>`\gset [prefix]`
`\aset [prefix]`
:   이 명령들은 SQL 쿼리를 끝내는 데 사용할 수 있으며, 종료 세미콜론(`;`)을 대신합니다.

    `\gset` 명령을 사용하면 앞의 SQL 쿼리는 행 하나를 반환할 것으로 예상되며, 그 열은 열 이름을 따서 명명된 변수에 저장되고 `prefix`를 제공한 경우 접두사로 붙습니다. 쿼리가 행을 반환하지 않거나 여러 행을 반환하면 오류가 발생합니다.

    `\aset` 명령을 사용하면 (`\;`로 구분된) 결합된 모든 SQL 쿼리의 열이 열 이름을 따서 명명된 변수에 저장되고 `prefix`를 제공한 경우 접두사로 붙습니다. 쿼리가 행을 반환하지 않으면 할당이 이루어지지 않습니다. 쿼리가 반환할 수 없는 값으로 변수를 미리 초기화한 다음 값이 변경되는지 확인하면 이를 감지할 수 있습니다. 쿼리가 둘 이상의 행을 반환하면 마지막 값이 유지됩니다.

    명령에 쿼리 결과가 필요한 시점에 결과를 아직 사용할 수 없으므로 `\gset`과 `\aset`은 파이프라인 모드에서 사용할 수 없습니다.

    다음 예는 첫 번째 쿼리의 최종 계정 잔액을 변수 `abalance`에 넣고, 세 번째 쿼리의 정수로 변수 `p_two`와 `p_three`를 채웁니다. 두 번째 쿼리의 결과는 버려집니다. 마지막으로 결합된 두 쿼리의 결과는 변수 `four`와 `five`에 저장됩니다.

    ```sql
    UPDATE pgbench_accounts
      SET abalance = abalance + :delta
      WHERE aid = :aid
      RETURNING abalance \gset
    -- compound of two queries
    SELECT 1 \;
    SELECT 2 AS two, 3 AS three \gset p_
    SELECT 4 AS four \; SELECT 5 AS five \aset
    ```

<a id="PGBENCH-METACOMMAND-IF-ELSE"></a>`\if expression`
`\elif expression`
`\else`
`\endif`
:   이 명령 그룹은 `psql`의 [`\if expression`](app-psql.md#PSQL-METACOMMAND-IF)과 비슷하게 중첩할 수 있는 조건 블록을 구현합니다. 조건 표현식은 `\set`의 표현식과 동일하며, 0이 아닌 값은 참으로 해석됩니다.

<a id="PGBENCH-METACOMMAND-SET"></a>`\set varname expression`
:   변수 `varname`을 `expression`에서 계산한 값으로 설정합니다. 표현식에는 `NULL` 상수, 불리언 상수 `TRUE`와 `FALSE`, `5432`와 같은 정수 상수, `3.14159`와 같은 double 상수, 변수 참조 `:variablename`, 일반적인 SQL 우선순위와 결합성을 따르는 [연산자](#PGBENCH-BUILTIN-OPERATORS), [함수 호출](#PGBENCH-BUILTIN-FUNCTIONS), SQL [`CASE` 일반 조건 표현식](functions-conditional.md#FUNCTIONS-CASE), 괄호가 들어갈 수 있습니다.

    함수와 대부분의 연산자는 `NULL` 입력에 대해 `NULL`을 반환합니다.

    조건을 판단할 때 0이 아닌 숫자 값은 `TRUE`이고, 숫자 값 0과 `NULL`은 `FALSE`입니다.

    너무 크거나 작은 정수 상수와 double 상수, 그리고 정수 산술 연산자(`+`, `-`, `*`, `/`)는 오버플로 시 오류를 발생시킵니다.

    `CASE`에 마지막 `ELSE` 절을 제공하지 않으면 기본값은 `NULL`입니다.

    예를 들면 다음과 같습니다.

    ```text
    \set ntellers 10 * :scale
    \set aid (1021 * random(1, 100000 * :scale)) % \
               (100000 * :scale) + 1
    \set divx CASE WHEN :x <> 0 THEN :y/:x ELSE NULL END
    ```

<a id="PGBENCH-METACOMMAND-SLEEP"></a>`\sleep number [ us | ms | s ]`
:   스크립트 실행을 지정한 기간 동안 마이크로초(`us`), 밀리초(`ms`), 초(`s`) 단위로 대기시킵니다. 단위를 생략하면 초가 기본값입니다. `number`는 정수 상수이거나 정수 값을 가진 변수에 대한 `:variablename` 참조일 수 있습니다.

    예를 들면 다음과 같습니다.

    ```text
    \sleep 10 ms
    ```

<a id="PGBENCH-METACOMMAND-SETSHELL"></a>`\setshell varname command [ argument ... ]`
:   변수 `varname`을 지정한 `argument`로 실행한 셸 명령 `command`의 결과로 설정합니다. 명령은 표준 출력을 통해 정수 값을 반환해야 합니다.

    `command`와 각 `argument`는 텍스트 상수이거나 변수에 대한 `:variablename` 참조일 수 있습니다. 콜론으로 시작하는 `argument`를 사용하려면 `argument`의 시작 부분에 콜론을 하나 더 쓰세요.

    예를 들면 다음과 같습니다.

    ```text
    \setshell variable_to_be_assigned command literal_argument :variable ::literal_starting_with_colon
    ```

<a id="PGBENCH-METACOMMAND-SHELL"></a>`\shell command [ argument ... ]`
:   `\setshell`과 같지만 명령의 결과가 버려집니다.

    예를 들면 다음과 같습니다.

    ```text
    \shell command literal_argument :variable ::literal_starting_with_colon
    ```

<a id="PGBENCH-METACOMMAND-PIPELINE"></a>`\startpipeline`
`\syncpipeline`
`\endpipeline`
:   이 명령 그룹은 SQL 문의 파이프라이닝을 구현합니다. 파이프라인은 `\startpipeline`으로 시작하고 `\endpipeline`으로 끝나야 합니다. 그 사이에는 `\syncpipeline` 명령이 몇 개든 있을 수 있으며, 이 명령은 진행 중인 파이프라인을 끝내거나 전송 버퍼를 비우지 않고 [동기화 메시지](https://www.postgresql.org/docs/19/protocol-flow.html#PROTOCOL-FLOW-EXT-QUERY)를 보냅니다. 파이프라인 모드에서는 이전 문의 결과를 기다리지 않고 문을 서버로 전송합니다. 자세한 내용은 [32.5절](https://www.postgresql.org/docs/19/libpq-pipeline-mode.html)을 참고하세요. 파이프라인 모드를 사용하려면 확장 쿼리 프로토콜을 사용해야 합니다.

### 내장 연산자 {#PGBENCH-BUILTIN-OPERATORS}

[표 310](#PGBENCH-OPERATORS)에 나와 있는 산술, 비트, 비교, 논리 연산자는 pgbench에 내장되어 있으며 [`\set`](#PGBENCH-METACOMMAND-SET)에 나타나는 표현식에서 사용할 수 있습니다. 연산자는 우선순위가 높아지는 순서로 나열되어 있습니다. 별도로 언급한 경우를 제외하고, 숫자 입력 두 개를 받는 연산자는 입력 가운데 하나라도 double이면 double 값을 생성하고, 그렇지 않으면 정수 결과를 생성합니다.

<a id="PGBENCH-OPERATORS"></a>**표 310. pgbench 연산자**

| 연산자<br>설명<br>예 |
| --- |
| `boolean OR boolean` → `boolean`<br>논리 OR<br>`5 or 0` → `TRUE` |
| `boolean AND boolean` → `boolean`<br>논리 AND<br>`3 and 0` → `FALSE` |
| `NOT boolean` → `boolean`<br>논리 NOT<br>`not false` → `TRUE` |
| `boolean IS [NOT] (NULL|TRUE|FALSE)` → `boolean`<br>불리언 값 테스트<br>`1 is null` → `FALSE` |
| `value ISNULL|NOTNULL` → `boolean`<br>널 여부 테스트<br>`1 notnull` → `TRUE` |
| `number = number` → `boolean`<br>같음<br>`5 = 4` → `FALSE` |
| `number <> number` → `boolean`<br>같지 않음<br>`5 <> 4` → `TRUE` |
| `number != number` → `boolean`<br>같지 않음<br>`5 != 5` → `FALSE` |
| `number < number` → `boolean`<br>작음<br>`5 < 4` → `FALSE` |
| `number <= number` → `boolean`<br>작거나 같음<br>`5 <= 4` → `FALSE` |
| `number > number` → `boolean`<br>큼<br>`5 > 4` → `TRUE` |
| `number >= number` → `boolean`<br>크거나 같음<br>`5 >= 4` → `TRUE` |
| `integer | integer` → `integer`<br>비트 OR<br>`1 | 2` → `3` |
| `integer # integer` → `integer`<br>비트 XOR<br>`1 # 3` → `2` |
| `integer & integer` → `integer`<br>비트 AND<br>`1 & 3` → `1` |
| `~ integer` → `integer`<br>비트 NOT<br>`~ 1` → `-2` |
| `integer << integer` → `integer`<br>비트 왼쪽 시프트<br>`1 << 2` → `4` |
| `integer >> integer` → `integer`<br>비트 오른쪽 시프트<br>`8 >> 2` → `2` |
| `number + number` → `number`<br>덧셈<br>`5 + 4` → `9` |
| `number - number` → `number`<br>뺄셈<br>`3 - 2.0` → `1.0` |
| `number * number` → `number`<br>곱셈<br>`5 * 4` → `20` |
| `number / number` → `number`<br>나눗셈(두 입력이 모두 정수이면 결과를 0 방향으로 버림)<br>`5 / 3` → `1` |
| `integer % integer` → `integer`<br>모듈로(나머지)<br>`3 % 2` → `1` |
| `- number` → `number`<br>부호 반전<br>`- 2.0` → `-2.0` |

### 내장 함수 {#PGBENCH-BUILTIN-FUNCTIONS}

[표 311](#PGBENCH-FUNCTIONS)에 나와 있는 함수는 pgbench에 내장되어 있으며 [`\set`](#PGBENCH-METACOMMAND-SET)에 나타나는 표현식에서 사용할 수 있습니다.

<a id="PGBENCH-FUNCTIONS"></a>**표 311. pgbench 함수**

| 함수<br>설명<br>예 |
| --- |
| `abs` ( `number` ) → 입력과 같은 타입<br>절댓값<br>`abs(-17)` → `17` |
| `debug` ( `number` ) → 입력과 같은 타입<br>인수를 표준 오류에 출력하고 그 인수를 반환합니다.<br>`debug(5432.1)` → `5432.1` |
| `double ( number )` → `double`<br>double로 캐스트합니다.<br>`double(5432)` → `5432.0` |
| `exp ( number )` → `double`<br>지수(`e`를 주어진 거듭제곱으로 올림)<br>`exp(1.0)` → `2.718281828459045` |
| `greatest` ( `number` [, `...` ] ) → 인수 가운데 하나라도 double이면 `double`, 그렇지 않으면 `integer`<br>인수 가운데 가장 큰 값을 선택합니다.<br>`greatest(5, 4, 3, 2)` → `5` |
| `hash ( value [, seed ] )` → `integer`<br>`hash_murmur2`의 별칭입니다.<br>`hash(10, 5432)` → `-5817877081768721676` |
| `hash_fnv1a ( value [, seed ] )` → `integer`<br>[FNV-1a 해시](https://en.wikipedia.org/wiki/Fowler%E2%80%93Noll%E2%80%93Vo_hash_function)를 계산합니다.<br>`hash_fnv1a(10, 5432)` → `-7793829335365542153` |
| `hash_murmur2 ( value [, seed ] )` → `integer`<br>[MurmurHash2 해시](https://en.wikipedia.org/wiki/MurmurHash)를 계산합니다.<br>`hash_murmur2(10, 5432)` → `-5817877081768721676` |
| `int ( number )` → `integer`<br>정수로 캐스트합니다.<br>`int(5.4 + 3.8)` → `9` |
| `least` ( `number` [, `...` ] ) → 인수 가운데 하나라도 double이면 `double`, 그렇지 않으면 `integer`<br>인수 가운데 가장 작은 값을 선택합니다.<br>`least(5, 4, 3, 2.1)` → `2.1` |
| `ln ( number )` → `double`<br>자연로그<br>`ln(2.718281828459045)` → `1.0` |
| `mod ( integer, integer )` → `integer`<br>모듈로(나머지)<br>`mod(54, 32)` → `22` |
| `permute ( i, size [, seed ] )` → `integer`<br>`[0, size)` 범위에서 `i`의 순열 적용 값입니다. 이는 `seed`로 매개변수화된, 정수 `0...size-1`의 의사 난수 순열에서 `i`(`size`로 나눈 나머지)의 새 위치입니다. 아래를 참고하세요.<br>`permute(0, 4)` → `an integer between 0 and 3` |
| `pi ()` → `double`<br>π의 근삿값<br>`pi()` → `3.14159265358979323846` |
| `pow ( x, y )` → `double`<br>`power ( x, y )` → `double`<br>`x`의 `y` 거듭제곱<br>`pow(2.0, 10)` → `1024.0` |
| `random ( lb, ub )` → `integer`<br>`[lb, ub]`에서 균등 분포를 따르는 임의의 정수를 계산합니다.<br>`random(1, 10)` → `an integer between 1 and 10` |
| `random_exponential ( lb, ub, parameter )` → `integer`<br>`[lb, ub]`에서 지수 분포를 따르는 임의의 정수를 계산합니다. 아래를 참고하세요.<br>`random_exponential(1, 10, 3.0)` → `an integer between 1 and 10` |
| `random_gaussian ( lb, ub, parameter )` → `integer`<br>`[lb, ub]`에서 가우스 분포를 따르는 임의의 정수를 계산합니다. 아래를 참고하세요.<br>`random_gaussian(1, 10, 2.5)` → `an integer between 1 and 10` |
| `random_zipfian ( lb, ub, parameter )` → `integer`<br>`[lb, ub]`에서 지프 분포를 따르는 임의의 정수를 계산합니다. 아래를 참고하세요.<br>`random_zipfian(1, 10, 1.5)` → `an integer between 1 and 10` |
| `sqrt ( number )` → `double`<br>제곱근<br>`sqrt(2.0)` → `1.414213562` |

`random` 함수는 균등 분포를 사용하여 값을 생성합니다. 즉 지정한 범위 안에서 모든 값이 같은 확률로 추출됩니다. `random_exponential`, `random_gaussian`, `random_zipfian` 함수에는 분포의 정확한 모양을 결정하는 추가 double 매개변수가 필요합니다.

-   지수 분포의 경우 `parameter`는 빠르게 감소하는 지수 분포를 `parameter`에서 자른 다음 경계 사이의 정수에 투영하는 방식으로 분포를 제어합니다. 정확히 말하면 다음과 같을 때

    ```text
    f(x) = exp(-parameter * (x - min) / (max - min + 1)) / (1 - exp(-parameter))
    ```

    `min`과 `max` 사이(양 끝 포함)의 값 `i`는 `f(i) - f(i + 1)`의 확률로 추출됩니다.

    직관적으로 `parameter`가 클수록 `min`에 가까운 값에 더 자주 접근하고 `max`에 가까운 값에 덜 자주 접근합니다. `parameter`가 0에 가까울수록 접근 분포가 더 평평해집니다(더 균등해집니다). 이 분포를 대략 근사하면, 범위에서 `min`에 가까운 가장 빈번한 1%의 값이 `parameter`%의 비율로 추출됩니다. `parameter` 값은 반드시 양수여야 합니다.

-   가우스 분포의 경우 구간은 왼쪽은 `-parameter`에서, 오른쪽은 `+parameter`에서 잘린 표준 정규 분포(고전적인 종 모양의 가우스 곡선)에 매핑됩니다. 구간의 가운데에 있는 값이 추출될 가능성이 더 높습니다. 정확히 말하면 `PHI(x)`가 표준 정규 분포의 누적 분포 함수이고, 평균 `mu`가 `(max + min) / 2.0`으로 정의되며, 다음과 같을 때

    ```text
    f(x) = PHI(2.0 * parameter * (x - mu) / (max - min + 1)) /
           (2.0 * PHI(parameter) - 1)
    ```

    `min`과 `max` 사이(양 끝 포함)의 값 `i`는 `f(i + 0.5) - f(i - 0.5)`의 확률로 추출됩니다. 직관적으로 `parameter`가 클수록 구간의 가운데에 가까운 값이 더 자주 추출되고 `min`과 `max` 경계에 가까운 값이 덜 자주 추출됩니다. 약 67%의 값이 가운데 `1.0 / parameter`, 즉 평균을 중심으로 상대적으로 `0.5 / parameter` 범위에서 추출되고, 95%의 값이 가운데 `2.0 / parameter`, 즉 평균을 중심으로 상대적으로 `1.0 / parameter` 범위에서 추출됩니다. 예를 들어 `parameter`가 4.0이면 67%의 값이 구간의 가운데 4분의 1(1.0 / 4.0)에서(즉 `3.0 / 8.0`에서 `5.0 / 8.0`까지) 추출되고, 95%의 값이 구간의 가운데 절반(`2.0 / 4.0`)에서(2사분위와 3사분위) 추출됩니다. 허용되는 최소 `parameter` 값은 2.0입니다.

-   `random_zipfian`은 유계 지프 분포를 생성합니다. `parameter`는 분포가 얼마나 치우쳐 있는지 정의합니다. `parameter`가 클수록 구간의 시작 부분에 가까운 값이 더 자주 추출됩니다. 이 분포에서는 범위가 1부터 시작한다고 가정할 때 `k`를 추출할 확률과 `k+1`을 추출할 확률의 비율이 `((k+1)/k)**parameter`입니다. 예를 들어 `random_zipfian(1, ..., 2.5)`는 값 `1`을 `2`보다 약 `(2/1)**2.5 = 5.66`배 더 자주 생성하고, 후자는 다시 `3`보다 `(3/2)**2.5 = 2.76`배 더 자주 생성하며, 이후도 마찬가지입니다.

    pgbench의 구현은 "Non-Uniform Random Variate Generation", Luc Devroye, p. 550-551, Springer 1986을 바탕으로 합니다. 그 알고리즘의 제한 때문에 `parameter` 값은 [1.001, 1000] 범위로 제한됩니다.

!!! note "Note"

    행을 균등하지 않게 선택하는 벤치마크를 설계할 때는, 선택된 행이 시퀀스에서 나온 ID나 물리적 행 순서와 같은 다른 데이터와 상관관계가 있을 수 있으며, 이 때문에 성능 측정이 왜곡될 수 있다는 점에 주의하세요.

    이를 피하기 위해 `permute` 함수나 비슷한 효과가 있는 다른 추가 단계를 사용하여, 선택된 행을 섞고 그러한 상관관계를 제거하는 것이 좋을 수 있습니다.

해시 함수 `hash`, `hash_murmur2`, `hash_fnv1a`는 입력값과 선택적 시드 매개변수를 받습니다. 시드를 제공하지 않으면 `:default_seed`의 값이 사용되며, 이 값은 명령줄 `-D` 옵션으로 설정하지 않는 한 무작위로 초기화됩니다.

`permute`는 입력값, 크기, 선택적 시드 매개변수를 받습니다. `[0, size)` 범위에 있는 정수의 의사 난수 순열을 생성하고, 순열이 적용된 값에서 입력값의 인덱스를 반환합니다. 선택되는 순열은 시드로 매개변수화되며, 시드를 지정하지 않으면 기본값은 `:default_seed`입니다. 해시 함수와 달리 `permute`는 출력값에 충돌이나 빈 곳이 없도록 보장합니다. 구간 밖의 입력값은 크기로 나눈 나머지로 해석됩니다. 크기가 양수가 아니면 함수가 오류를 발생시킵니다. `permute`는 `random_zipfian`이나 `random_exponential`과 같은 균등하지 않은 난수 함수의 분포를 흩어지게 하여, 더 자주 추출되는 값이 자명한 상관관계를 갖지 않도록 하는 데 사용할 수 있습니다. 예를 들어 다음 pgbench 스크립트는 소수의 계정이 과도한 부하를 생성하는 소셜 미디어와 블로그 플랫폼에서 일반적인, 실제로 있을 법한 워크로드를 시뮬레이션합니다.

```text
\set size 1000000
\set r random_zipfian(1, :size, 1.07)
\set k 1 + permute(:r, :size)
```

경우에 따라 서로 상관관계가 없는 별개의 분포가 여러 개 필요하며, 이때 선택적 시드 매개변수가 유용합니다.

```text
\set k1 1 + permute(:r, :size, :default_seed + 123)
\set k2 1 + permute(:r, :size, :default_seed + 321)
```

`hash`로도 비슷한 동작을 근사할 수 있습니다.

```text
\set size 1000000
\set r random_zipfian(1, 100 * :size, 1.07)
\set k 1 + abs(hash(:r)) % :size
```

하지만 `hash`는 충돌을 생성하므로, 일부 값에는 도달할 수 없고 다른 값은 원래 분포에서 예상되는 것보다 더 빈번하게 나타납니다.

예를 들어 내장 TPC-B 유사 트랜잭션의 전체 정의는 다음과 같습니다.

```text
\set aid random(1, 100000 * :scale)
\set bid random(1, 1 * :scale)
\set tid random(1, 10 * :scale)
\set delta random(-5000, 5000)
BEGIN;
UPDATE pgbench_accounts SET abalance = abalance + :delta WHERE aid = :aid;
SELECT abalance FROM pgbench_accounts WHERE aid = :aid;
UPDATE pgbench_tellers SET tbalance = tbalance + :delta WHERE tid = :tid;
UPDATE pgbench_branches SET bbalance = bbalance + :delta WHERE bid = :bid;
INSERT INTO pgbench_history (tid, bid, aid, delta, mtime) VALUES (:tid, :bid, :aid, :delta, CURRENT_TIMESTAMP);
END;
```

이 스크립트를 사용하면 트랜잭션을 반복할 때마다 무작위로 선택된 서로 다른 행을 참조할 수 있습니다. (이 예는 각 클라이언트 세션에 자체 변수가 있는 것이 왜 중요한지도 보여 줍니다. 그렇지 않으면 서로 다른 행을 독립적으로 건드리지 않게 됩니다.)

### 트랜잭션별 로깅

`-l` 옵션을 사용하면(`--aggregate-interval` 옵션은 사용하지 않은 경우) pgbench는 각 트랜잭션에 관한 정보를 로그 파일에 씁니다. 로그 파일의 이름은 `prefix.nnn`이며, `prefix`의 기본값은 `pgbench_log`이고 `nnn`은 pgbench 프로세스의 PID입니다. 접두사는 `--log-prefix` 옵션을 사용하여 변경할 수 있습니다. `-j` 옵션이 2 이상이어서 작업자 스레드가 여러 개이면 각 스레드에 자체 로그 파일이 있습니다. 첫 번째 작업자는 표준적인 단일 작업자의 경우와 같은 로그 파일 이름을 사용합니다. 다른 작업자를 위한 추가 로그 파일의 이름은 `prefix.nnn.mmm`이며, `mmm`은 1부터 시작하는 각 작업자의 순차 번호입니다.

로그 파일의 각 줄은 트랜잭션 하나를 설명합니다. 다음과 같은 공백으로 구분된 필드가 들어 있습니다.

`client_id`
:   트랜잭션을 실행한 클라이언트 세션을 식별합니다

`transaction_no`
:   해당 세션이 실행한 트랜잭션의 수를 셉니다

`time`
:   트랜잭션의 경과 시간(마이크로초)

`script_no`
:   트랜잭션에 사용된 스크립트 파일을 식별합니다(`-f`나 `-b`로 여러 스크립트를 지정한 경우 유용)

`time_epoch`
:   유닉스 에포크 타임스탬프로 나타낸 트랜잭션의 완료 시각

`time_us`
:   트랜잭션 완료 시각의 소수 초 부분(마이크로초)

`schedule_lag`
:   트랜잭션 시작 지연, 즉 트랜잭션의 예정된 시작 시각과 실제로 시작한 시각의 차이(마이크로초)(`--rate`를 지정한 경우에만 표시됨)

`retries`
:   트랜잭션 중에 직렬화 오류나 교착 상태 오류 후 재시도한 횟수(`--max-tries`가 1이 아닌 경우에만 표시됨)

`--rate`와 `--latency-limit`을 모두 사용하면 건너뛴 트랜잭션의 `time`이 `skipped`로 보고됩니다. 트랜잭션이 실패로 끝나면 `time`이 `failed`로 보고됩니다. `--failures-detailed` 옵션을 사용하면 실패한 트랜잭션의 `time`이 실패 유형에 따라 `serialization`, `deadlock`, `other`로 보고됩니다(자세한 정보는 [실패와 직렬화/교착 상태 재시도](#FAILURES-AND-RETRIES) 참고).

다음은 클라이언트 하나로 실행하여 생성된 로그 파일의 일부입니다.

```text
0 199 2241 0 1175850568 995598
0 200 2465 0 1175850568 998079
0 201 2513 0 1175850569 608
0 202 2038 0 1175850569 2663
```

다음은 `--rate=100`과 `--latency-limit=5`를 사용한 또 다른 예입니다(추가된 `schedule_lag` 열에 유의하세요).

```text
0 81 4621 0 1412881037 912698 3005
0 82 6173 0 1412881037 914578 4304
0 83 skipped 0 1412881037 914578 5217
0 83 skipped 0 1412881037 914578 5099
0 83 4722 0 1412881037 916203 3108
0 84 4142 0 1412881037 918023 2333
0 85 2465 0 1412881037 919759 740
```

이 예에서 트랜잭션 82는 지연 시간(6.173ms)이 5ms 제한을 넘었으므로 늦었습니다. 다음 두 트랜잭션은 시작하기도 전에 이미 늦었으므로 건너뛰었습니다.

다음 예는 최대 시도 횟수를 10으로 설정했을 때 실패와 재시도가 있는 로그 파일의 일부를 보여 줍니다(추가된 `retries` 열에 유의하세요).

```text
3 0 47423 0 1499414498 34501 3
3 1 8333 0 1499414498 42848 0
3 2 8358 0 1499414498 51219 0
4 0 72345 0 1499414498 59433 6
1 3 41718 0 1499414498 67879 4
1 4 8416 0 1499414498 76311 0
3 3 33235 0 1499414498 84469 3
0 0 failed 0 1499414498 84905 9
2 0 failed 0 1499414498 86248 9
3 4 8307 0 1499414498 92788 0
```

`--failures-detailed` 옵션을 사용하면 실패 유형이 다음과 같이 `time`에 보고됩니다.

```text
3 0 47423 0 1499414498 34501 3
3 1 8333 0 1499414498 42848 0
3 2 8358 0 1499414498 51219 0
4 0 72345 0 1499414498 59433 6
1 3 41718 0 1499414498 67879 4
1 4 8416 0 1499414498 76311 0
3 3 33235 0 1499414498 84469 3
0 0 serialization 0 1499414498 84905 9
2 0 serialization 0 1499414498 86248 9
3 4 8307 0 1499414498 92788 0
```

많은 트랜잭션을 처리할 수 있는 하드웨어에서 긴 테스트를 실행하면 로그 파일이 매우 커질 수 있습니다. `--sampling-rate` 옵션을 사용하여 트랜잭션의 무작위 표본만 로그에 기록할 수 있습니다.

### 집계 로깅

`--aggregate-interval` 옵션을 사용하면 로그 파일에 다른 형식이 사용됩니다. 각 로그 줄은 집계 간격 하나를 설명합니다. 다음과 같은 공백으로 구분된 필드가 들어 있습니다.

`interval_start`
:   유닉스 에포크 타임스탬프로 나타낸 간격의 시작 시각

`num_transactions`
:   간격 안의 트랜잭션 수

`sum_latency`
:   트랜잭션 지연 시간의 합

`sum_latency_2`
:   트랜잭션 지연 시간의 제곱의 합

`min_latency`
:   최소 트랜잭션 지연 시간

`max_latency`
:   최대 트랜잭션 지연 시간

`sum_lag`
:   트랜잭션 시작 지연의 합(`--rate`를 지정하지 않으면 0)

`sum_lag_2`
:   트랜잭션 시작 지연의 제곱의 합(`--rate`를 지정하지 않으면 0)

`min_lag`
:   최소 트랜잭션 시작 지연(`--rate`를 지정하지 않으면 0)

`max_lag`
:   최대 트랜잭션 시작 지연(`--rate`를 지정하지 않으면 0)

`skipped`
:   너무 늦게 시작했을 것이기 때문에 건너뛴 트랜잭션의 수(`--rate`와 `--latency-limit`을 지정하지 않으면 0)

`retried`
:   재시도된 트랜잭션의 수(`--max-tries`가 1이면 0)

`retries`
:   직렬화 오류나 교착 상태 오류 후 재시도한 횟수(`--max-tries`가 1이면 0)

`serialization_failures`
:   직렬화 오류가 발생하고 이후 재시도되지 않은 트랜잭션의 수(`--failures-detailed`를 지정하지 않으면 0)

`deadlock_failures`
:   교착 상태 오류가 발생하고 이후 재시도되지 않은 트랜잭션의 수(`--failures-detailed`를 지정하지 않으면 0)

`other_sql_failures`
:   SQL 오류가 발생한 트랜잭션의 수(`--failures-detailed`와 `--continue-on-error`를 모두 지정하지 않으면 0)

다음은 이 옵션으로 생성한 출력의 예입니다.

```text
pgbench --aggregate-interval=10 --time=20 --client=10 --log --rate=1000 --latency-limit=10 --failures-detailed --max-tries=10 test

1650260552 5178 26171317 177284491527 1136 44462 2647617 7321113867 0 9866 64 7564 28340 4148 0 0
1650260562 4808 25573984 220121792172 1171 62083 3037380 9666800914 0 9998 598 7392 26621 4527 0 0
```

일반(집계하지 않은) 로그 형식은 각 트랜잭션에 어떤 스크립트가 사용되었는지 보여 주지만, 집계 형식은 그렇지 않다는 점에 유의하세요. 따라서 스크립트별 데이터가 필요하면 직접 데이터를 집계해야 합니다.

### 문별 보고

`-r` 옵션을 사용하면 pgbench는 각 문에 대해 다음 통계를 수집합니다.

-   `latency`: 각 문에 대한 트랜잭션 경과 시간입니다. pgbench는 그 문이 성공적으로 실행된 모든 경우의 평균값을 보고합니다.

-   이 문의 실패 횟수입니다. 자세한 정보는 [실패와 직렬화/교착 상태 재시도](#FAILURES-AND-RETRIES)를 참고하세요.

-   이 문에서 직렬화 오류나 교착 상태 오류 후 재시도한 횟수입니다. 자세한 정보는 [실패와 직렬화/교착 상태 재시도](#FAILURES-AND-RETRIES)를 참고하세요.

보고는 `--max-tries` 옵션이 1이 아닌 경우에만 재시도 통계를 표시합니다.

모든 값은 모든 클라이언트가 실행한 각 문에 대해 계산되며 벤치마크가 끝난 후 보고됩니다.

기본 스크립트의 경우 출력은 다음과 비슷합니다.

```text
starting vacuum...end.
transaction type: <builtin: TPC-B (sort of)>
scaling factor: 1
query mode: simple
number of clients: 10
number of threads: 1
maximum number of tries: 1
number of transactions per client: 1000
number of transactions actually processed: 10000/10000
number of failed transactions: 0 (0.000%)
number of transactions above the 50.0 ms latency limit: 1311/10000 (13.110 %)
latency average = 28.488 ms
latency stddev = 21.009 ms
initial connection time = 69.068 ms
tps = 346.224794 (without initial connection time)
statement latencies in milliseconds and failures:
   0.012  0  \set aid random(1, 100000 * :scale)
   0.002  0  \set bid random(1, 1 * :scale)
   0.002  0  \set tid random(1, 10 * :scale)
   0.002  0  \set delta random(-5000, 5000)
   0.319  0  BEGIN;
   0.834  0  UPDATE pgbench_accounts SET abalance = abalance + :delta WHERE aid = :aid;
   0.641  0  SELECT abalance FROM pgbench_accounts WHERE aid = :aid;
  11.126  0  UPDATE pgbench_tellers SET tbalance = tbalance + :delta WHERE tid = :tid;
  12.961  0  UPDATE pgbench_branches SET bbalance = bbalance + :delta WHERE bid = :bid;
   0.634  0  INSERT INTO pgbench_history (tid, bid, aid, delta, mtime) VALUES (:tid, :bid, :aid, :delta, CURRENT_TIMESTAMP);
   1.957  0  END;
```

다음은 기본 트랜잭션 격리 수준으로 serializable을 사용한 기본 스크립트 출력의 또 다른 예입니다(`PGOPTIONS='-c default_transaction_isolation=serializable' pgbench ...`).

```text
starting vacuum...end.
transaction type: <builtin: TPC-B (sort of)>
scaling factor: 1
query mode: simple
number of clients: 10
number of threads: 1
maximum number of tries: 10
number of transactions per client: 1000
number of transactions actually processed: 6317/10000
number of failed transactions: 3683 (36.830%)
number of transactions retried: 7667 (76.670%)
total number of retries: 45339
number of transactions above the 50.0 ms latency limit: 106/6317 (1.678 %)
latency average = 17.016 ms
latency stddev = 13.283 ms
initial connection time = 45.017 ms
tps = 186.792667 (without initial connection time)
statement latencies in milliseconds, failures and retries:
  0.006     0      0  \set aid random(1, 100000 * :scale)
  0.001     0      0  \set bid random(1, 1 * :scale)
  0.001     0      0  \set tid random(1, 10 * :scale)
  0.001     0      0  \set delta random(-5000, 5000)
  0.385     0      0  BEGIN;
  0.773     0      1  UPDATE pgbench_accounts SET abalance = abalance + :delta WHERE aid = :aid;
  0.624     0      0  SELECT abalance FROM pgbench_accounts WHERE aid = :aid;
  1.098   320   3762  UPDATE pgbench_tellers SET tbalance = tbalance + :delta WHERE tid = :tid;
  0.582  3363  41576  UPDATE pgbench_branches SET bbalance = bbalance + :delta WHERE bid = :bid;
  0.465     0      0  INSERT INTO pgbench_history (tid, bid, aid, delta, mtime) VALUES (:tid, :bid, :aid, :delta, CURRENT_TIMESTAMP);
  1.933     0      0  END;
```

여러 스크립트 파일을 지정하면 모든 통계가 각 스크립트 파일마다 따로 보고됩니다.

문별 지연 시간 계산에 필요한 추가 시간 측정 정보를 수집하면 약간의 오버헤드가 추가된다는 점에 유의하세요. 이 때문에 평균 실행 속도가 느려지고 계산된 TPS가 낮아집니다. 느려지는 정도는 플랫폼과 하드웨어에 따라 크게 다릅니다. 지연 시간 보고를 활성화한 경우와 활성화하지 않은 경우의 평균 TPS 값을 비교하는 것은 시간 측정 오버헤드가 큰지 측정하는 좋은 방법입니다.

### 실패와 직렬화/교착 상태 재시도 {#FAILURES-AND-RETRIES}

pgbench를 실행할 때 세 가지 주요 유형의 오류가 있습니다.

-   주 프로그램의 오류. 가장 심각하며 항상 해당 오류 메시지와 함께 pgbench가 즉시 종료됩니다. 다음이 포함됩니다.

    -   pgbench 시작 시의 오류(예: 잘못된 옵션 값)

    -   초기화 모드의 오류(예: 내장 스크립트용 테이블을 만드는 쿼리가 실패함)

    -   스레드를 시작하기 전의 오류(예: 데이터베이스 서버에 연결할 수 없음, 메타 명령의 구문 오류, 스레드 생성 실패)

    -   pgbench 내부 오류(결코 발생하지 않아야 하는 오류).

-   스레드가 클라이언트를 관리할 때의 오류(예: 클라이언트가 데이터베이스 서버에 대한 연결을 시작할 수 없음 / 클라이언트를 데이터베이스 서버에 연결하는 소켓이 유효하지 않게 됨). 그러한 경우 이 스레드의 모든 클라이언트가 중지되고 다른 스레드는 계속 작업합니다. 하지만 `--exit-on-abort`를 지정하면 이 경우 모든 스레드가 즉시 중지됩니다.

-   직접적인 클라이언트 오류. pgbench 내부 오류(결코 발생하지 않아야 하는 오류)의 경우나 `--exit-on-abort`를 지정한 경우에는 해당 오류 메시지와 함께 pgbench가 즉시 종료됩니다. 그렇지 않으면 최악의 경우에도 실패한 클라이언트가 중단될 뿐이며 다른 클라이언트는 실행을 계속합니다(하지만 일부 클라이언트 오류는 클라이언트를 중단하지 않고 처리되어 따로 보고됩니다. 아래를 참고하세요). 이 절의 이후 부분에서는 논의하는 오류가 직접적인 클라이언트 오류일 뿐이며 pgbench 내부 오류가 아니라고 가정합니다.

심각한 오류가 발생하면 클라이언트의 실행이 중단됩니다. 예를 들어 데이터베이스 서버와의 연결이 끊어졌거나, 마지막 트랜잭션을 완료하지 않고 스크립트의 끝에 도달한 경우입니다. 메타 명령이 실패하거나, `--continue-on-error`를 지정하지 않은 상태에서 직렬화 오류나 교착 상태 오류가 아닌 이유로 SQL 명령이 실패해도 클라이언트가 중단됩니다. `--continue-on-error`를 사용하면 클라이언트는 그러한 SQL 오류에서 중단되지 않고 대신 다음 트랜잭션으로 진행합니다. 이러한 경우는 출력에 `other failures`로 보고됩니다. 하지만 메타 명령에서 오류가 발생하면 이 옵션을 지정하더라도 클라이언트가 여전히 중단됩니다.

직렬화 오류나 교착 상태 오류로 SQL 명령이 실패하면 `--continue-on-error`를 사용하는지와 관계없이 클라이언트가 중단되지 않습니다. 대신 현재 트랜잭션이 롤백되며, 여기에는 클라이언트 변수를 이 트랜잭션을 실행하기 전의 상태로 설정하는 것도 포함됩니다(하나의 트랜잭션 스크립트에는 트랜잭션이 하나만 들어 있다고 가정합니다. 자세한 정보는 [pgbench에서 실제로 수행되는 "트랜잭션"은 무엇인가?](#TRANSACTIONS-AND-SCRIPTS)를 참고하세요). 직렬화 오류나 교착 상태 오류가 있는 트랜잭션은 롤백 후 성공적으로 완료되거나, 최대 시도 횟수(`--max-tries` 옵션으로 지정) / 최대 재시도 시간(`--latency-limit` 옵션으로 지정) / 벤치마크의 끝(`--time` 옵션으로 지정)에 도달할 때까지 반복됩니다. 마지막 시도가 실패하면 이 트랜잭션은 실패한 것으로 보고되지만, 클라이언트는 중단되지 않고 계속 작업합니다.

!!! note "Note"

    `--max-tries` 옵션의 기본값은 1이므로, 이 옵션을 지정하지 않으면 직렬화 오류나 교착 상태 오류 후 트랜잭션이 결코 재시도되지 않습니다. 최대 시도 시간만 제한하려면 무제한 시도 횟수(`--max-tries=0`)와 `--latency-limit` 옵션을 사용하세요. `--time` 옵션을 사용하여 무제한 시도 횟수에서 벤치마크 기간을 제한할 수도 있습니다.

    여러 트랜잭션이 들어 있는 스크립트를 반복할 때 주의하세요. 스크립트는 항상 전체가 재시도되므로 성공한 트랜잭션이 여러 번 수행될 수 있습니다.

    셸 명령이 있는 트랜잭션을 반복할 때 주의하세요. SQL 명령의 결과와 달리 셸 명령의 결과는 `\setshell` 명령의 변수 값을 제외하고 롤백되지 않습니다.

성공한 트랜잭션의 지연 시간에는 롤백과 재시도를 포함한 트랜잭션 실행의 전체 시간이 포함됩니다. 주 보고에서 `--progress`, `--rate`, `--latency-limit` 가운데 어느 것도 지정하지 않으면 `latency average`는 전체 벤치마크 기간을 성공한 트랜잭션과 실패한 트랜잭션을 모두 합한 수로 나누어 계산하므로 실패한 트랜잭션이 포함됩니다. 그렇지 않으면 주 보고에 표시되는 `latency average`와 `latency stddev`는 성공한 트랜잭션에 대해서만 측정됩니다. 스크립트별 보고와 명령별 보고를 포함한 상세 지연 시간 통계도 실패한 트랜잭션이나 명령이 아니라 성공한 트랜잭션과 명령에 대해서만 측정됩니다.

주 보고에는 실패한 트랜잭션의 수가 들어 있습니다. `--max-tries` 옵션이 1이 아니면 주 보고에는 재시도와 관련된 통계, 즉 재시도된 트랜잭션의 총수와 재시도의 총횟수도 들어 있습니다. 스크립트별 보고는 주 보고의 이러한 필드를 모두 상속받습니다. 문별 보고는 `--max-tries` 옵션이 1이 아닌 경우에만 재시도 통계를 표시합니다.

트랜잭션별 로그와 집계 로그, 그리고 주 보고와 스크립트별 보고에서 실패를 기본 유형별로 묶으려면 `--failures-detailed` 옵션을 사용하세요. 직렬화/교착 상태 실패의 경우 어떤 재시도 제한을 초과했는지와 얼마나 초과했는지를 포함하여 모든 오류와 실패(재시도하지 않는 오류)를 유형별로 구분하려면 `--verbose-errors` 옵션을 사용하세요.

### 테이블 접근 방법

pgbench 테이블의 [테이블 접근 방법](https://www.postgresql.org/docs/19/tableam.html)을 지정할 수 있습니다. 환경 변수 `PGOPTIONS`는 명령줄을 통해 PostgreSQL에 전달되는 데이터베이스 구성 옵션을 지정합니다([19.1.4절](config-setting.md#CONFIG-SETTING-SHELL) 참고). 예를 들어 pgbench가 만드는 테이블에 대한 `wuzza`라는 가상의 기본 테이블 접근 방법은 다음과 같이 지정할 수 있습니다.

```text
PGOPTIONS='-c default_table_access_method=wuzza'
```

### 모범 사례

pgbench를 사용하여 완전히 무의미한 숫자를 만들어 내기는 매우 쉽습니다. 다음은 유용한 결과를 얻는 데 도움이 되는 몇 가지 지침입니다.

우선 몇 초 동안만 실행되는 테스트는 *절대* 믿지 마세요. `-t`나 `-T` 옵션을 사용하여 실행이 적어도 몇 분은 지속되게 해서 잡음이 평균으로 상쇄되게 하세요. 경우에 따라 재현할 수 있는 숫자를 얻는 데 몇 시간이 필요할 수 있습니다. 숫자를 재현할 수 있는지 알아보기 위해 테스트를 몇 번 실행해 보는 것이 좋습니다.

기본 TPC-B 유사 테스트 시나리오의 경우 초기화 스케일 팩터(`-s`)는 적어도 테스트하려는 최대 클라이언트 수(`-c`)만큼 커야 합니다. 그렇지 않으면 주로 업데이트 경합을 측정하게 됩니다. `pgbench_branches` 테이블에는 `-s`개의 행만 있고 모든 트랜잭션이 그 가운데 하나를 업데이트하려고 하므로, `-c` 값이 `-s`보다 크면 의심할 여지 없이 많은 트랜잭션이 다른 트랜잭션을 기다리며 차단됩니다.

기본 테스트 시나리오는 테이블을 초기화한 지 얼마나 되었는지에도 상당히 민감합니다. 테이블에 죽은 행과 죽은 공간이 쌓이면 결과가 달라집니다. 결과를 이해하려면 총 업데이트 수와 vacuum이 언제 일어나는지 추적해야 합니다. autovacuum이 활성화되어 있으면 측정된 성능이 예측할 수 없게 변할 수 있습니다.

pgbench의 한 가지 한계는 많은 수의 클라이언트 세션을 테스트하려고 할 때 pgbench 자체가 병목이 될 수 있다는 것입니다. 이는 데이터베이스 서버와 다른 머신에서 pgbench를 실행하여 완화할 수 있지만, 이때 네트워크 지연 시간이 짧은 것이 필수적입니다. 여러 클라이언트 머신에서 같은 데이터베이스 서버에 대해 여러 pgbench 인스턴스를 동시에 실행하는 것이 유용할 수도 있습니다.

### 보안

신뢰할 수 없는 사용자가 [안전한 스키마 사용 패턴](ddl-schemas.md#DDL-SCHEMAS-PATTERNS)을 채택하지 않은 데이터베이스에 접근할 수 있으면 그 데이터베이스에서 pgbench를 실행하지 마세요. pgbench는 한정되지 않은 이름을 사용하며 검색 경로를 조작하지 않습니다.
