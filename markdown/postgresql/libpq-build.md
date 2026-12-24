<!-- 원문: https://www.postgresql.org/docs/19/libpq-build.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 32.22. libpq 프로그램 빌드하기 {#LIBPQ-BUILD}

libpq를 사용하는 프로그램을 빌드(즉 컴파일하고 링크)하려면 다음을 모두 수행해야 합니다.

-   `libpq-fe.h` 헤더 파일을 포함합니다.

    ```text
    #include <libpq-fe.h>
    ```

    이를 하지 않으면 보통 컴파일러에서 다음과 비슷한 오류 메시지가 나옵니다.

    ```text
    foo.c: In function `main':
    foo.c:34: `PGconn' undeclared (first use in this function)
    foo.c:35: `PGresult' undeclared (first use in this function)
    foo.c:54: `CONNECTION_BAD' undeclared (first use in this function)
    foo.c:68: `PGRES_COMMAND_OK' undeclared (first use in this function)
    foo.c:95: `PGRES_TUPLES_OK' undeclared (first use in this function)
    ```

-   컴파일러에 `-Idirectory` 옵션을 제공하여 PostgreSQL 헤더 파일이 설치된 디렉터리를 컴파일러에 알려 줍니다. (컴파일러가 기본적으로 해당 디렉터리를 찾아보는 경우도 있으며, 이때는 이 옵션을 생략할 수 있습니다.) 예를 들어 컴파일 명령줄은 다음과 같을 수 있습니다.

    ```text
    cc -c -I/usr/local/pgsql/include testprog.c
    ```

    makefile을 사용하는 경우 `CPPFLAGS` 변수에 옵션을 추가합니다.

    ```text
    CPPFLAGS += -I/usr/local/pgsql/include
    ```

    프로그램을 다른 사용자가 컴파일할 가능성이 조금이라도 있으면 디렉터리 위치를 이렇게 하드코딩하면 안 됩니다. 대신 `pg_config` 유틸리티를 실행하여 로컬 시스템에서 헤더 파일이 어디에 있는지 알아낼 수 있습니다.

    ```bash
    $ pg_config --includedir
    /usr/local/include
    ```

    `pkg-config`가 설치되어 있으면 대신 다음을 실행할 수 있습니다.

    ```bash
    $ pkg-config --cflags libpq
    -I/usr/local/include
    ```

    이 출력에는 경로 앞에 `-I`가 이미 포함되어 있다는 점에 유의하세요.

    컴파일러에 올바른 옵션을 지정하지 않으면 다음과 같은 오류 메시지가 나옵니다.

    ```text
    testlibpq.c:8:22: libpq-fe.h: No such file or directory
    ```

-   최종 프로그램을 링크할 때는 libpq 라이브러리를 가져오도록 `-lpq` 옵션을 지정하고, libpq 라이브러리가 있는 디렉터리를 컴파일러에 알려 주도록 `-Ldirectory` 옵션을 지정합니다. (이번에도 컴파일러는 기본적으로 일부 디렉터리를 검색합니다.) 이식성을 최대한 높이려면 `-L` 옵션을 `-lpq` 옵션 앞에 두세요. 예를 들면 다음과 같습니다.

    ```text
    cc -o testprog testprog1.o testprog2.o -L/usr/local/pgsql/lib -lpq
    ```

    라이브러리 디렉터리도 `pg_config`를 사용하여 알아낼 수 있습니다.

    ```bash
    $ pg_config --libdir
    /usr/local/pgsql/lib
    ```

    또는 이번에도 `pkg-config`를 사용합니다.

    ```bash
    $ pkg-config --libs libpq
    -L/usr/local/pgsql/lib -lpq
    ```

    이것도 경로만이 아니라 전체 옵션을 출력한다는 점에 유의하세요.

    이 부분의 문제를 가리키는 오류 메시지는 다음과 같을 수 있습니다.

    ```text
    testlibpq.o: In function `main':
    testlibpq.o(.text+0x60): undefined reference to `PQsetdbLogin'
    testlibpq.o(.text+0x71): undefined reference to `PQstatus'
    testlibpq.o(.text+0xa4): undefined reference to `PQerrorMessage'
    ```

    이는 `-lpq`를 빠뜨렸다는 뜻입니다.

    ```text
    /usr/bin/ld: cannot find -lpq
    ```

    이는 `-L` 옵션을 빠뜨렸거나 올바른 디렉터리를 지정하지 않았다는 뜻입니다.
