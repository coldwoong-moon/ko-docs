<!-- 원문: https://www.postgresql.org/docs/19/lo-interfaces.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 33.3. 클라이언트 인터페이스 {#LO-INTERFACES}

이 절에서는 PostgreSQL의 libpq 클라이언트 인터페이스 라이브러리가 대용량 객체에 접근하기 위해 제공하는 기능을 설명합니다. PostgreSQL 대용량 객체 인터페이스는 Unix 파일 시스템 인터페이스를 본떠 만들었으며, `open`, `read`, `write`, `lseek` 등에 대응하는 함수가 있습니다.

대용량 객체 파일 디스크립터는 트랜잭션이 지속되는 동안에만 유효하므로, 이 함수를 사용하는 모든 대용량 객체 조작은 *반드시* SQL 트랜잭션 블록 안에서 이루어져야 합니다. `INV_WRITE` 모드의 `lo_open`을 비롯한 쓰기 작업은 읽기 전용 트랜잭션에서 허용되지 않습니다.

이 함수 중 하나를 실행하는 동안 오류가 발생하면, 함수는 그렇지 않은 경우에는 나올 수 없는 값(일반적으로 0 또는 -1)을 반환합니다. 오류를 설명하는 메시지는 연결 객체에 저장되며 [`PQerrorMessage`](libpq-status.md#LIBPQ-PQERRORMESSAGE)로 가져올 수 있습니다.

이 함수를 사용하는 클라이언트 애플리케이션은 헤더 파일 `libpq/libpq-fs.h`를 포함하고 libpq 라이브러리와 링크해야 합니다.

libpq 연결이 파이프라인 모드에 있는 동안에는 클라이언트 애플리케이션이 이 함수를 사용할 수 없습니다.

## 33.3.1. 대용량 객체 생성하기 {#LO-CREATE}

다음 함수는

```text
Oid lo_create(PGconn *conn, Oid lobjId);
```

새 대용량 객체를 생성합니다. 할당할 OID는 `lobjId`로 지정할 수 있습니다. 그렇게 하면 그 OID가 이미 어떤 대용량 객체에 사용 중인 경우 실패합니다. `lobjId`가 `InvalidOid`(0)이면 `lo_create`는 사용되지 않는 OID를 할당합니다. 반환 값은 새 대용량 객체에 할당된 OID이며, 실패하면 `InvalidOid`(0)입니다.

예를 들면 다음과 같습니다.

```text
inv_oid = lo_create(conn, desired_oid);
```

더 오래된 다음 함수도

```text
Oid lo_creat(PGconn *conn, int mode);
```

새 대용량 객체를 생성하며, 항상 사용되지 않는 OID를 할당합니다. 반환 값은 새 대용량 객체에 할당된 OID이며, 실패하면 `InvalidOid`(0)입니다.

PostgreSQL 릴리스 8.1 이상에서는 `mode`가 무시되므로, `lo_creat`는 두 번째 인수가 0인 `lo_create`와 정확히 동등합니다. 하지만 8.1보다 오래된 서버로 작업해야 하는 경우가 아니라면 `lo_creat`를 사용할 이유는 거의 없습니다. 그러한 오래된 서버로 작업하려면 `lo_create`가 아니라 `lo_creat`를 사용해야 하며, `mode`를 `INV_READ`, `INV_WRITE` 또는 `INV_READ | INV_WRITE` 중 하나로 설정해야 합니다. (이 기호 상수는 헤더 파일 `libpq/libpq-fs.h`에 정의되어 있습니다.)

예를 들면 다음과 같습니다.

```text
inv_oid = lo_creat(conn, INV_READ|INV_WRITE);
```

## 33.3.2. 대용량 객체 가져오기 {#LO-IMPORT}

운영 체제 파일을 대용량 객체로 가져오려면 다음을 호출합니다.

```text
Oid lo_import(PGconn *conn, const char *filename);
```

`filename`은 대용량 객체로 가져올 파일의 운영 체제 이름을 지정합니다. 반환 값은 새 대용량 객체에 할당된 OID이며, 실패하면 `InvalidOid`(0)입니다. 파일은 서버가 아니라 클라이언트 인터페이스 라이브러리가 읽는다는 점에 유의하세요. 따라서 파일은 클라이언트 파일 시스템에 존재해야 하고 클라이언트 애플리케이션이 읽을 수 있어야 합니다.

다음 함수는

```text
Oid lo_import_with_oid(PGconn *conn, const char *filename, Oid lobjId);
```

마찬가지로 새 대용량 객체를 가져옵니다. 할당할 OID는 `lobjId`로 지정할 수 있습니다. 그렇게 하면 그 OID가 이미 어떤 대용량 객체에 사용 중인 경우 실패합니다. `lobjId`가 `InvalidOid`(0)이면 `lo_import_with_oid`는 사용되지 않는 OID를 할당합니다(이는 `lo_import`와 같은 동작입니다). 반환 값은 새 대용량 객체에 할당된 OID이며, 실패하면 `InvalidOid`(0)입니다.

`lo_import_with_oid`는 PostgreSQL 8.4에 새로 추가되었으며, 8.1에 새로 추가된 `lo_create`를 내부적으로 사용합니다. 이 함수를 8.0 이전 버전을 대상으로 실행하면 실패하고 `InvalidOid`를 반환합니다.

## 33.3.3. 대용량 객체 내보내기 {#LO-EXPORT}

대용량 객체를 운영 체제 파일로 내보내려면 다음을 호출합니다.

```text
int lo_export(PGconn *conn, Oid lobjId, const char *filename);
```

`lobjId` 인수는 내보낼 대용량 객체의 OID를 지정하고, `filename` 인수는 파일의 운영 체제 이름을 지정합니다. 파일은 서버가 아니라 클라이언트 인터페이스 라이브러리가 쓴다는 점에 유의하세요. 성공하면 1을, 실패하면 -1을 반환합니다.

## 33.3.4. 기존 대용량 객체 열기 {#LO-OPEN}

읽거나 쓰기 위해 기존 대용량 객체를 열려면 다음을 호출합니다.

```text
int lo_open(PGconn *conn, Oid lobjId, int mode);
```

`lobjId` 인수는 열 대용량 객체의 OID를 지정합니다. `mode` 비트는 객체를 읽기용(`INV_READ`)으로 열지, 쓰기용(`INV_WRITE`)으로 열지, 또는 둘 다로 열지를 제어합니다. (이 기호 상수는 헤더 파일 `libpq/libpq-fs.h`에 정의되어 있습니다.) `lo_open`은 나중에 `lo_read`, `lo_write`, `lo_lseek`, `lo_lseek64`, `lo_tell`, `lo_tell64`, `lo_truncate`, `lo_truncate64`, `lo_close`에서 사용할 (음수가 아닌) 대용량 객체 디스크립터를 반환합니다. 디스크립터는 현재 트랜잭션이 지속되는 동안에만 유효합니다. 실패하면 -1이 반환됩니다.

현재 서버는 `INV_WRITE` 모드와 `INV_READ | INV_WRITE` 모드를 구별하지 않습니다. 어느 경우든 디스크립터에서 읽을 수 있습니다. 하지만 이 모드들과 `INV_READ`만 사용하는 것 사이에는 상당한 차이가 있습니다. `INV_READ`를 사용하면 디스크립터에 쓸 수 없으며, 디스크립터에서 읽은 데이터는 이 트랜잭션이나 다른 트랜잭션이 나중에 쓴 내용과 관계없이 `lo_open`을 실행할 때 활성 상태였던 트랜잭션 스냅샷 시점의 대용량 객체 내용을 반영합니다. `INV_WRITE`로 연 디스크립터에서 읽으면 현재 트랜잭션이 쓴 내용뿐 아니라 커밋된 다른 트랜잭션이 쓴 모든 내용을 반영하는 데이터가 반환됩니다. 이는 일반 SQL `SELECT` 명령에 대한 `REPEATABLE READ` 트랜잭션 모드와 `READ COMMITTED` 트랜잭션 모드의 동작 차이와 비슷합니다.

대용량 객체에 대한 `SELECT` 권한이 없거나, `INV_WRITE`를 지정했는데 `UPDATE` 권한이 없으면 `lo_open`이 실패합니다. (PostgreSQL 11 이전에는 이 권한 검사를 디스크립터를 사용하는 첫 번째 실제 읽기 또는 쓰기 호출에서 수행했습니다.) 이 권한 검사는 [lo_compat_privileges](runtime-config-compatible.md#GUC-LO-COMPAT-PRIVILEGES) 런타임 매개변수로 비활성화할 수 있습니다.

예를 들면 다음과 같습니다.

```text
inv_fd = lo_open(conn, inv_oid, INV_READ|INV_WRITE);
```

## 33.3.5. 대용량 객체에 데이터 쓰기 {#LO-WRITE}

다음 함수는

```text
int lo_write(PGconn *conn, int fd, const char *buf, size_t len);
```

`buf`(크기가 `len`이어야 합니다)에 있는 `len`바이트를 대용량 객체 디스크립터 `fd`에 씁니다. `fd` 인수는 이전의 `lo_open`이 반환한 것이어야 합니다. 실제로 쓴 바이트 수가 반환됩니다(현재 구현에서는 오류가 없는 한 항상 `len`과 같습니다). 오류가 발생하면 반환 값은 -1입니다.

`len` 매개변수는 `size_t`로 선언되어 있지만, 이 함수는 `INT_MAX`보다 큰 길이 값을 거부합니다. 실제로는 어차피 최대 몇 메가바이트의 청크로 데이터를 전송하는 것이 가장 좋습니다.

## 33.3.6. 대용량 객체에서 데이터 읽기 {#LO-READ}

다음 함수는

```text
int lo_read(PGconn *conn, int fd, char *buf, size_t len);
```

대용량 객체 디스크립터 `fd`에서 최대 `len`바이트를 `buf`(크기가 `len`이어야 합니다)로 읽어 들입니다. `fd` 인수는 이전의 `lo_open`이 반환한 것이어야 합니다. 실제로 읽은 바이트 수가 반환됩니다. 먼저 대용량 객체의 끝에 도달하면 이 값은 `len`보다 작습니다. 오류가 발생하면 반환 값은 -1입니다.

`len` 매개변수는 `size_t`로 선언되어 있지만, 이 함수는 `INT_MAX`보다 큰 길이 값을 거부합니다. 실제로는 어차피 최대 몇 메가바이트의 청크로 데이터를 전송하는 것이 가장 좋습니다.

## 33.3.7. 대용량 객체에서 위치 이동하기 {#LO-SEEK}

대용량 객체 디스크립터와 연관된 현재 읽기 또는 쓰기 위치를 변경하려면 다음을 호출합니다.

```text
int lo_lseek(PGconn *conn, int fd, int offset, int whence);
```

이 함수는 `fd`로 식별되는 대용량 객체 디스크립터의 현재 위치 포인터를 `offset`으로 지정한 새 위치로 이동합니다. `whence`의 유효한 값은 `SEEK_SET`(객체 시작에서 이동), `SEEK_CUR`(현재 위치에서 이동), `SEEK_END`(객체 끝에서 이동)입니다. 반환 값은 새 위치 포인터이며, 오류가 발생하면 -1입니다.

크기가 2GB를 초과할 수 있는 대용량 객체를 다룰 때는 대신 다음을 사용합니다.

```text
int64_t lo_lseek64(PGconn *conn, int fd, int64_t offset, int whence);
```

이 함수의 동작은 `lo_lseek`와 같지만, 2GB보다 큰 `offset`을 받거나 2GB보다 큰 결과를 전달할 수 있습니다. 새 위치 포인터가 2GB보다 커지는 경우 `lo_lseek`는 실패한다는 점에 유의하세요.

`lo_lseek64`는 PostgreSQL 9.3에 새로 추가되었습니다. 이 함수를 더 오래된 서버 버전을 대상으로 실행하면 실패하고 -1을 반환합니다.

## 33.3.8. 대용량 객체의 현재 위치 얻기 {#LO-TELL}

대용량 객체 디스크립터의 현재 읽기 또는 쓰기 위치를 얻으려면 다음을 호출합니다.

```text
int lo_tell(PGconn *conn, int fd);
```

오류가 있으면 반환 값은 -1입니다.

크기가 2GB를 초과할 수 있는 대용량 객체를 다룰 때는 대신 다음을 사용합니다.

```text
int64_t lo_tell64(PGconn *conn, int fd);
```

이 함수의 동작은 `lo_tell`과 같지만, 2GB보다 큰 결과를 전달할 수 있습니다. 현재 읽기/쓰기 위치가 2GB보다 크면 `lo_tell`은 실패한다는 점에 유의하세요.

`lo_tell64`는 PostgreSQL 9.3에 새로 추가되었습니다. 이 함수를 더 오래된 서버 버전을 대상으로 실행하면 실패하고 -1을 반환합니다.

## 33.3.9. 대용량 객체 자르기 {#LO-TRUNCATE}

대용량 객체를 주어진 길이로 자르려면 다음을 호출합니다.

```text
int lo_truncate(PGconn *conn, int fd, size_t len);
```

이 함수는 대용량 객체 디스크립터 `fd`를 길이 `len`으로 자릅니다. `fd` 인수는 이전의 `lo_open`이 반환한 것이어야 합니다. `len`이 대용량 객체의 현재 길이보다 크면 대용량 객체는 널 바이트('\\0')로 지정한 길이까지 확장됩니다. 성공하면 `lo_truncate`는 0을 반환합니다. 오류가 발생하면 반환 값은 -1입니다.

디스크립터 `fd`와 연관된 읽기/쓰기 위치는 변경되지 않습니다.

`len` 매개변수는 `size_t`로 선언되어 있지만, `lo_truncate`는 `INT_MAX`보다 큰 길이 값을 거부합니다.

크기가 2GB를 초과할 수 있는 대용량 객체를 다룰 때는 대신 다음을 사용합니다.

```text
int lo_truncate64(PGconn *conn, int fd, int64_t len);
```

이 함수의 동작은 `lo_truncate`와 같지만, 2GB를 초과하는 `len` 값을 받을 수 있습니다.

`lo_truncate`는 PostgreSQL 8.3에 새로 추가되었습니다. 이 함수를 더 오래된 서버 버전을 대상으로 실행하면 실패하고 -1을 반환합니다.

`lo_truncate64`는 PostgreSQL 9.3에 새로 추가되었습니다. 이 함수를 더 오래된 서버 버전을 대상으로 실행하면 실패하고 -1을 반환합니다.

## 33.3.10. 대용량 객체 디스크립터 닫기 {#LO-CLOSE}

대용량 객체 디스크립터는 다음을 호출하여 닫을 수 있습니다.

```text
int lo_close(PGconn *conn, int fd);
```

여기서 `fd`는 `lo_open`이 반환한 대용량 객체 디스크립터입니다. 성공하면 `lo_close`는 0을 반환합니다. 오류가 발생하면 반환 값은 -1입니다.

트랜잭션이 끝날 때 열린 채로 남아 있는 대용량 객체 디스크립터는 모두 자동으로 닫힙니다.

## 33.3.11. 대용량 객체 제거하기 {#LO-UNLINK}

데이터베이스에서 대용량 객체를 제거하려면 다음을 호출합니다.

```text
int lo_unlink(PGconn *conn, Oid lobjId);
```

`lobjId` 인수는 제거할 대용량 객체의 OID를 지정합니다. 성공하면 1을, 실패하면 -1을 반환합니다.
