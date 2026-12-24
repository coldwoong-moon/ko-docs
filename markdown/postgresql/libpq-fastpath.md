<!-- 원문: https://www.postgresql.org/docs/19/libpq-fastpath.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 32.8. Fast-Path 인터페이스 {#LIBPQ-FASTPATH}

PostgreSQL은 서버에 간단한 함수 호출을 보내는 fast-path 인터페이스를 제공합니다.

!!! warning "Warning"

    이 인터페이스는 안전하지 않으므로 사용하면 안 됩니다. `result_is_int`를 `0`으로 설정하면, `PQfn`은 버퍼에 요청한 바이트 수를 담을 충분한 공간이 있는지와 관계없이 `result_buf`의 끝을 넘어 데이터를 쓸 수 있습니다. 게다가 함수 호출을 정의하는 준비된 문을 설정하면 비슷한 성능과 더 뛰어난 기능을 얻을 수 있으므로, 이 인터페이스는 구식입니다. 그런 다음 매개변수와 결과를 바이너리로 전송하면서 그 문을 실행하면 fast-path 함수 호출을 대신할 수 있습니다.

`PQfn` 함수는 fast-path 인터페이스를 통해 서버 함수의 실행을 요청합니다.

```text
PGresult *PQfn(PGconn *conn,
               int fnid,
               int *result_buf,
               int *result_len,
               int result_is_int,
               const PQArgBlock *args,
               int nargs);

typedef struct
{
    int len;
    int isint;
    union
    {
        int *ptr;
        int integer;
    } u;
} PQArgBlock;
```

`fnid` 인수는 실행할 함수의 OID입니다. `args`와 `nargs`는 함수에 전달할 매개변수를 정의합니다. 이들은 선언된 함수 인수 목록과 일치해야 합니다. 매개변수 구조체의 `isint` 필드가 참이면, `u.integer` 값은 지정된 길이의 정수(2바이트 또는 4바이트여야 합니다)로 서버에 전송되며 적절한 바이트 스왑이 일어납니다. `isint`가 거짓이면 `*u.ptr`에 있는 지정된 수의 바이트가 처리 없이 전송됩니다. 데이터는 함수의 인수 데이터 타입을 바이너리로 전송할 때 서버가 기대하는 형식이어야 합니다. (`u.ptr`이 `int *` 타입으로 선언된 것은 역사적인 것이며, `void *`로 간주하는 편이 낫습니다.) `result_buf`는 함수의 반환 값을 넣을 버퍼를 가리킵니다. 호출자는 반환 값을 저장할 충분한 공간을 할당해 두어야 합니다. (확인하지 않습니다!) 실제 결과 길이는 `result_len`이 가리키는 정수에 바이트 단위로 반환됩니다. 2바이트나 4바이트 정수 결과를 기대하면 `result_is_int`를 1로 설정하고, 그렇지 않으면 0으로 설정하세요. `result_is_int`를 1로 설정하면 libpq는 필요한 경우 값을 바이트 스왑하여 클라이언트 머신에 맞는 올바른 `int` 값으로 전달합니다. 허용되는 두 결과 크기 모두 `*result_buf`에 4바이트 정수가 전달된다는 점에 유의하세요. `result_is_int`가 0이면 서버가 보낸 바이너리 형식의 바이트 문자열이 수정 없이 반환됩니다. (이 경우 `result_buf`를 `void *` 타입으로 간주하는 편이 낫습니다.)

`PQfn`은 항상 유효한 `PGresult` 포인터를 반환하며, 상태는 성공이면 `PGRES_COMMAND_OK`이고 문제가 발생했으면 `PGRES_FATAL_ERROR`입니다. 결과를 사용하기 전에 결과 상태를 확인해야 합니다. 더 이상 필요하지 않을 때 [`PQclear`](https://www.postgresql.org/docs/19/libpq-exec.html#LIBPQ-PQCLEAR)로 `PGresult`를 해제하는 것은 호출자의 책임입니다.

함수에 NULL 인수를 전달하려면 그 매개변수 구조체의 `len` 필드를 `-1`로 설정하세요. 그러면 `isint`와 `u` 필드는 의미가 없습니다.

함수가 NULL을 반환하면 `*result_len`은 `-1`로 설정되고 `*result_buf`는 수정되지 않습니다.

이 인터페이스를 사용할 때는 집합 값 결과를 처리할 수 없다는 점에 유의하세요. 또한 함수는 집계, 윈도우 함수, 프로시저가 아니라 일반 함수여야 합니다.
