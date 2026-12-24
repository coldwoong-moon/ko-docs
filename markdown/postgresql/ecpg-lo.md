<!-- 원문: https://www.postgresql.org/docs/19/ecpg-lo.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 34.12. 대형 객체 {#ECPG-LO}

ECPG는 대형 객체를 직접 지원하지 않지만, ECPG 애플리케이션은 `ECPGget_PGconn()` 함수를 호출하여 필요한 `PGconn` 객체를 얻고 libpq 대형 객체 함수를 통해 대형 객체를 조작할 수 있습니다. (하지만 `ECPGget_PGconn()` 함수를 사용하고 `PGconn` 객체를 직접 건드리는 것은 매우 신중하게 해야 하며, 이상적으로는 다른 ECPG 데이터베이스 접근 호출과 섞지 않아야 합니다.)

`ECPGget_PGconn()`에 대한 자세한 내용은 [34.11절](ecpg-library.md)을 참고하세요. 대형 객체 함수 인터페이스에 대한 정보는 [33장](largeobjects.md)을 참고하세요.

대형 객체 함수는 트랜잭션 블록 안에서 호출해야 하므로, 자동 커밋이 꺼져 있으면 `BEGIN` 명령을 명시적으로 실행해야 합니다.

[예제 34.2](#ECPG-LO-EXAMPLE)는 ECPG 애플리케이션에서 대형 객체를 생성하고, 쓰고, 읽는 방법을 보여 주는 예제 프로그램입니다.

<a id="ECPG-LO-EXAMPLE"></a>**예제 34.2. 대형 객체에 접근하는 ECPG 프로그램**

```text
#include <stdio.h>
#include <stdlib.h>
#include <libpq-fe.h>
#include <libpq/libpq-fs.h>

EXEC SQL WHENEVER SQLERROR STOP;

int
main(void)
{
    PGconn     *conn;
    Oid         loid;
    int         fd;
    char        buf[256];
    int         buflen = 256;
    char        buf2[256];
    int         rc;

    memset(buf, 1, buflen);

    EXEC SQL CONNECT TO testdb AS con1;
    EXEC SQL SELECT pg_catalog.set_config('search_path', '', false); EXEC SQL COMMIT;

    conn = ECPGget_PGconn("con1");
    printf("conn = %p\n", conn);

    /* create */
    loid = lo_create(conn, 0);
    if (loid &lt; 0)
        printf("lo_create() failed: %s", PQerrorMessage(conn));

    printf("loid = %d\n", loid);

    /* write test */
    fd = lo_open(conn, loid, INV_READ|INV_WRITE);
    if (fd &lt; 0)
        printf("lo_open() failed: %s", PQerrorMessage(conn));

    printf("fd = %d\n", fd);

    rc = lo_write(conn, fd, buf, buflen);
    if (rc &lt; 0)
        printf("lo_write() failed\n");

    rc = lo_close(conn, fd);
    if (rc &lt; 0)
        printf("lo_close() failed: %s", PQerrorMessage(conn));

    /* read test */
    fd = lo_open(conn, loid, INV_READ);
    if (fd &lt; 0)
        printf("lo_open() failed: %s", PQerrorMessage(conn));

    printf("fd = %d\n", fd);

    rc = lo_read(conn, fd, buf2, buflen);
    if (rc &lt; 0)
        printf("lo_read() failed\n");

    rc = lo_close(conn, fd);
    if (rc &lt; 0)
        printf("lo_close() failed: %s", PQerrorMessage(conn));

    /* check */
    rc = memcmp(buf, buf2, buflen);
    printf("memcmp() = %d\n", rc);

    /* cleanup */
    rc = lo_unlink(conn, loid);
    if (rc &lt; 0)
        printf("lo_unlink() failed: %s", PQerrorMessage(conn));

    EXEC SQL COMMIT;
    EXEC SQL DISCONNECT ALL;
    return 0;
}
```
