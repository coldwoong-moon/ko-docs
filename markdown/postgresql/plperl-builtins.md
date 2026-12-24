<!-- 원문: https://www.postgresql.org/docs/19/plperl-builtins.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 43.3. 내장 함수 {#PLPERL-BUILTINS}

## 43.3.1. PL/Perl에서 데이터베이스 접근하기 {#PLPERL-DATABASE}

Perl 함수에서 데이터베이스 자체에 접근하는 것은 다음 함수를 통해 할 수 있습니다.

`spi_exec_query(query [, limit])`
:   `spi_exec_query`는 SQL 명령을 실행하고 전체 행 집합을 해시 참조의 배열에 대한 참조로 반환합니다. `limit`를 0보다 큰 값으로 지정하면, 쿼리에 `LIMIT` 절이 포함된 것과 거의 같이 `spi_exec_query`는 최대 `limit`개의 행을 가져옵니다. `limit`를 생략하거나 0으로 지정하면 행 제한이 없습니다.

    *이 명령은 결과 집합이 비교적 작다는 것을 알 때만 사용해야 합니다.* 다음은 선택적인 최대 행 개수를 지정한 쿼리(`SELECT` 명령)의 예입니다.

    ```text
    $rv = spi_exec_query('SELECT * FROM my_table', 5);
    ```

    이는 `my_table` 테이블에서 최대 5개의 행을 반환합니다. `my_table`에 `my_column` 열이 있으면 다음과 같이 결과의 `$i` 행에서 그 값을 얻을 수 있습니다.

    ```text
    $foo = $rv->{rows}[$i]->{my_column};
    ```

    `SELECT` 쿼리에서 반환된 총 행 개수는 다음과 같이 접근할 수 있습니다.

    ```text
    $nrows = $rv->{processed}
    ```

    다음은 다른 명령 유형을 사용하는 예입니다.

    ```text
    $query = "INSERT INTO my_table VALUES (1, 'test')";
    $rv = spi_exec_query($query);
    ```

    그러면 다음과 같이 명령 상태(예: `SPI_OK_INSERT`)에 접근할 수 있습니다.

    ```text
    $res = $rv->{status};
    ```

    영향을 받은 행의 개수를 얻으려면 다음과 같이 합니다.

    ```text
    $nrows = $rv->{processed};
    ```

    다음은 완전한 예입니다.

    ```sql
    CREATE TABLE test (
        i int,
        v varchar
    );

    INSERT INTO test (i, v) VALUES (1, 'first line');
    INSERT INTO test (i, v) VALUES (2, 'second line');
    INSERT INTO test (i, v) VALUES (3, 'third line');
    INSERT INTO test (i, v) VALUES (4, 'immortal');

    CREATE OR REPLACE FUNCTION test_munge() RETURNS SETOF test AS $$
        my $rv = spi_exec_query('SELECT i, v FROM test;');
        my $status = $rv->{status};
        my $nrows = $rv->{processed};
        foreach my $rn (0 .. $nrows - 1) {
            my $row = $rv->{rows}[$rn];
            $row->{i} += 200 if defined($row->{i});
            $row->{v} =~ tr/A-Za-z/a-zA-Z/ if (defined($row->{v}));
            return_next($row);
        }
        return undef;
    $$ LANGUAGE plperl;

    SELECT * FROM test_munge();
    ```

`spi_query(command)`
`spi_fetchrow(cursor)`
`spi_cursor_close(cursor)`
:   `spi_query`와 `spi_fetchrow`는 행 집합이 클 수 있거나 행이 도착하는 대로 반환하고 싶은 경우에 한 쌍으로 함께 동작합니다. `spi_fetchrow`는 `spi_query`와 함께할 때*만* 동작합니다. 다음 예는 둘을 함께 사용하는 방법을 보여 줍니다.

    ```text
    CREATE TYPE foo_type AS (the_num INTEGER, the_text TEXT);

    CREATE OR REPLACE FUNCTION lotsa_md5 (INTEGER) RETURNS SETOF foo_type AS $$
        use Digest::MD5 qw(md5_hex);
        my $file = '/usr/share/dict/words';
        my $t = localtime;
        elog(NOTICE, "opening file $file at $t" );
        open my $fh, '<', $file # ooh, it's a file access!
            or elog(ERROR, "cannot open $file for reading: $!");
        my @words = <$fh>;
        close $fh;
        $t = localtime;
        elog(NOTICE, "closed file $file at $t");
        chomp(@words);
        my $row;
        my $sth = spi_query("SELECT * FROM generate_series(1,$_[0]) AS b(a)");
        while (defined ($row = spi_fetchrow($sth))) {
            return_next({
                the_num => $row->{a},
                the_text => md5_hex($words[rand @words])
            });
        }
        return;
    $$ LANGUAGE plperlu;

    SELECT * FROM lotsa_md5(500);
    ```

    보통 `spi_fetchrow`는 더 이상 읽을 행이 없음을 나타내는 `undef`를 반환할 때까지 반복해야 합니다. `spi_query`가 반환한 커서는 `spi_fetchrow`가 `undef`를 반환하면 자동으로 해제됩니다. 모든 행을 읽고 싶지 않으면 대신 `spi_cursor_close`를 호출하여 커서를 해제하세요. 그렇게 하지 않으면 메모리 누수가 발생합니다.

`spi_prepare(command, argument types)`
`spi_query_prepared(plan, arguments)`
`spi_exec_prepared(plan [, attributes], arguments)`
`spi_freeplan(plan)`
:   `spi_prepare`, `spi_query_prepared`, `spi_exec_prepared`, `spi_freeplan`은 같은 기능을 준비된 쿼리에 대해 구현합니다. `spi_prepare`는 번호가 매겨진 인수 자리 표시자($1, $2 등)가 있는 쿼리 문자열과 인수 타입의 문자열 리스트를 받습니다.

    ```text
    $plan = spi_prepare('SELECT * FROM test WHERE id > $1 AND name = $2',
                                                         'INTEGER', 'TEXT');
    ```

    `spi_prepare` 호출로 쿼리 플랜을 준비하면 문자열 쿼리 대신 플랜을 사용할 수 있습니다. 이 플랜은 `spi_exec_query`가 반환하는 것과 같은 결과를 내는 `spi_exec_prepared`에서 사용하거나, `spi_query`와 똑같이 커서를 반환하는 `spi_query_prepared`에서 사용할 수 있으며, 이 커서는 나중에 `spi_fetchrow`에 전달할 수 있습니다. `spi_exec_prepared`의 선택적인 두 번째 매개변수는 속성의 해시 참조입니다. 현재 지원되는 유일한 속성은 쿼리에서 반환되는 행의 최대 개수를 설정하는 `limit`입니다. `limit`를 생략하거나 0으로 지정하면 행 제한이 없습니다.

    준비된 쿼리의 장점은 하나의 준비된 플랜을 둘 이상의 쿼리 실행에 사용할 수 있다는 것입니다. 플랜이 더 이상 필요하지 않으면 `spi_freeplan`으로 해제할 수 있습니다.

    ```text
    CREATE OR REPLACE FUNCTION init() RETURNS VOID AS $$
            $_SHARED{my_plan} = spi_prepare('SELECT (now() + $1)::date AS now',
                                            'INTERVAL');
    $$ LANGUAGE plperl;

    CREATE OR REPLACE FUNCTION add_time( INTERVAL ) RETURNS TEXT AS $$
            return spi_exec_prepared(
                    $_SHARED{my_plan},
                    $_[0]
            )->{rows}->[0]->{now};
    $$ LANGUAGE plperl;

    CREATE OR REPLACE FUNCTION done() RETURNS VOID AS $$
            spi_freeplan( $_SHARED{my_plan});
            undef $_SHARED{my_plan};
    $$ LANGUAGE plperl;

    SELECT init();
    SELECT add_time('1 day'), add_time('2 days'), add_time('3 days');
    SELECT done();

      add_time  |  add_time  |  add_time
    ------------+------------+------------
     2005-12-10 | 2005-12-11 | 2005-12-12
    ```

    `spi_prepare`의 매개변수 첨자는 $1, $2, $3 등으로 정의되므로, 찾기 어려운 버그로 쉽게 이어질 수 있는 큰따옴표로 쿼리 문자열을 선언하는 것을 피해야 한다는 점에 유의하세요.

    또 다른 예는 `spi_exec_prepared`에서 선택적 매개변수를 사용하는 방법을 보여 줍니다.

    ```text
    CREATE TABLE hosts AS SELECT id, ('192.168.1.'||id)::inet AS address
                          FROM generate_series(1,3) AS id;

    CREATE OR REPLACE FUNCTION init_hosts_query() RETURNS VOID AS $$
            $_SHARED{plan} = spi_prepare('SELECT * FROM hosts
                                          WHERE address << $1', 'inet');
    $$ LANGUAGE plperl;

    CREATE OR REPLACE FUNCTION query_hosts(inet) RETURNS SETOF hosts AS $$
            return spi_exec_prepared(
                    $_SHARED{plan},
                    {limit => 2},
                    $_[0]
            )->{rows};
    $$ LANGUAGE plperl;

    CREATE OR REPLACE FUNCTION release_hosts_query() RETURNS VOID AS $$
            spi_freeplan($_SHARED{plan});
            undef $_SHARED{plan};
    $$ LANGUAGE plperl;

    SELECT init_hosts_query();
    SELECT query_hosts('192.168.1.0/30');
    SELECT release_hosts_query();

        query_hosts
    -----------------
     (1,192.168.1.1)
     (2,192.168.1.2)
    (2 rows)
    ```

`spi_commit()`
`spi_rollback()`
:   현재 트랜잭션을 커밋하거나 롤백합니다. 이는 최상위 수준에서 호출한 프로시저나 익명 코드 블록(`DO` 명령)에서만 호출할 수 있습니다. (`spi_exec_query` 등을 통해 SQL 명령 `COMMIT`이나 `ROLLBACK`을 실행할 수는 없다는 점에 유의하세요. 반드시 이 함수를 사용해야 합니다.) 트랜잭션이 끝나면 새 트랜잭션이 자동으로 시작되므로 이를 위한 별도의 함수는 없습니다.

    다음은 예제입니다.

    ```sql
    CREATE PROCEDURE transaction_test1()
    LANGUAGE plperl
    AS $$
    foreach my $i (0..9) {
        spi_exec_query("INSERT INTO test1 (a) VALUES ($i)");
        if ($i % 2 == 0) {
            spi_commit();
        } else {
            spi_rollback();
        }
    }
    $$;

    CALL transaction_test1();
    ```

## 43.3.2. PL/Perl의 유틸리티 함수 {#PLPERL-UTILITY-FUNCTIONS}

`elog(level, msg)`
:   로그 메시지나 오류 메시지를 내보냅니다. 가능한 수준은 `DEBUG`, `LOG`, `INFO`, `NOTICE`, `WARNING`, `ERROR`입니다. `ERROR`는 오류 상황을 발생시킵니다. 둘러싸고 있는 Perl 코드가 이를 잡지 않으면 오류는 호출한 쿼리로 전파되어 현재 트랜잭션이나 서브트랜잭션이 중단됩니다. 이는 사실상 Perl `die` 명령과 같습니다. 다른 수준은 우선순위 수준이 서로 다른 메시지를 생성할 뿐입니다. 특정 우선순위의 메시지를 클라이언트에 보고할지, 서버 로그에 쓸지, 또는 둘 다 할지는 [log_min_messages](runtime-config-logging.md#GUC-LOG-MIN-MESSAGES)와 [client_min_messages](runtime-config-client.md#GUC-CLIENT-MIN-MESSAGES) 구성 변수로 제어합니다. 자세한 내용은 [19장](runtime-config.md)을 참고하세요.

`quote_literal(string)`
:   주어진 문자열을 SQL 문 문자열에서 문자열 리터럴로 사용할 수 있도록 적절히 따옴표 처리하여 반환합니다. 포함된 작은따옴표와 백슬래시는 적절히 두 번 겹쳐 씁니다. `quote_literal`은 undef 입력에 대해 undef를 반환한다는 점에 유의하세요. 인수가 undef일 수 있으면 `quote_nullable`이 더 적합한 경우가 많습니다.

`quote_nullable(string)`
:   주어진 문자열을 SQL 문 문자열에서 문자열 리터럴로 사용할 수 있도록 적절히 따옴표 처리하여 반환합니다. 인수가 undef이면 따옴표 없는 문자열 "NULL"을 반환합니다. 포함된 작은따옴표와 백슬래시는 적절히 두 번 겹쳐 씁니다.

`quote_ident(string)`
:   주어진 문자열을 SQL 문 문자열에서 식별자로 사용할 수 있도록 적절히 따옴표 처리하여 반환합니다. 따옴표는 필요한 경우에만(즉 문자열에 식별자가 아닌 문자가 들어 있거나 대소문자가 변환될 경우에만) 추가됩니다. 포함된 따옴표는 적절히 두 번 겹쳐 씁니다.

`decode_bytea(string)`
:   `bytea`로 인코딩되어 있어야 하는 주어진 문자열의 내용이 나타내는, 이스케이프되지 않은 바이너리 데이터를 반환합니다.

`encode_bytea(string)`
:   주어진 문자열의 바이너리 데이터 내용을 `bytea`로 인코딩한 형식을 반환합니다.

`encode_array_literal(array)`
`encode_array_literal(array, delimiter)`
:   참조된 배열의 내용을 배열 리터럴 형식([8.15.2절](arrays.md#ARRAYS-INPUT) 참고)의 문자열로 반환합니다. 배열에 대한 참조가 아니면 인수 값을 변경하지 않고 반환합니다. 구분자를 지정하지 않거나 undef이면 배열 리터럴의 요소 사이에 사용하는 구분자는 기본적으로 "`, `"입니다.

`encode_typed_literal(value, typename)`
:   Perl 변수를 두 번째 인수로 전달한 데이터 타입의 값으로 변환하고 이 값의 문자열 표현을 반환합니다. 중첩된 배열과 복합 타입의 값을 올바르게 처리합니다.

`encode_array_constructor(array)`
:   참조된 배열의 내용을 배열 생성자 형식([4.2.12절](sql-expressions.md#SQL-SYNTAX-ARRAY-CONSTRUCTORS) 참고)의 문자열로 반환합니다. 개별 값은 `quote_nullable`을 사용하여 따옴표 처리합니다. 배열에 대한 참조가 아니면 `quote_nullable`을 사용하여 따옴표 처리한 인수 값을 반환합니다.

`looks_like_number(string)`
:   주어진 문자열의 내용이 Perl에 따라 숫자처럼 보이면 참 값을, 그렇지 않으면 거짓을 반환합니다. 인수가 undef이면 undef를 반환합니다. 앞뒤의 공백은 무시됩니다. `Inf`와 `Infinity`는 숫자로 간주됩니다.

`is_array_ref(argument)`
:   주어진 인수를 배열 참조로 취급할 수 있으면, 즉 인수의 ref가 `ARRAY`이거나 `PostgreSQL::InServer::ARRAY`이면 참 값을 반환합니다. 그렇지 않으면 거짓을 반환합니다.
