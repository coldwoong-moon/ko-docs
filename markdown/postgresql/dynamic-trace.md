<!-- 원문: https://www.postgresql.org/docs/19/dynamic-trace.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 27.5. 동적 추적 {#DYNAMIC-TRACE}

PostgreSQL은 데이터베이스 서버의 동적 추적을 지원하는 기능을 제공합니다. 이를 통해 코드의 특정 지점에서 외부 유틸리티를 호출하여 실행을 추적할 수 있습니다.

소스 코드에는 이미 여러 프로브 또는 추적 지점이 삽입되어 있습니다. 이 프로브는 데이터베이스 개발자와 관리자가 사용하도록 만들어졌습니다. 기본적으로 프로브는 PostgreSQL에 컴파일되지 않으므로, 프로브를 사용할 수 있게 하려면 사용자가 configure 스크립트에 명시적으로 지시해야 합니다.

현재 [DTrace](https://en.wikipedia.org/wiki/DTrace) 유틸리티가 지원되며, 이 글을 쓰는 시점에 Solaris, macOS, FreeBSD, NetBSD, Oracle Linux에서 사용할 수 있습니다. Linux용 [SystemTap](https://sourceware.org/systemtap/) 프로젝트는 DTrace에 해당하는 기능을 제공하며 역시 사용할 수 있습니다. `src/include/utils/probes.h`의 매크로 정의를 변경하면 이론적으로 다른 동적 추적 유틸리티도 지원할 수 있습니다.

## 27.5.1. 동적 추적을 위한 컴파일 {#COMPILING-FOR-TRACE}

기본적으로 프로브를 사용할 수 없으므로, PostgreSQL에서 프로브를 사용할 수 있게 하려면 configure 스크립트에 명시적으로 지시해야 합니다. DTrace 지원을 포함하려면 configure에 `--enable-dtrace`를 지정합니다. 자세한 정보는 [17.3.3.6절](install-make.md#CONFIGURE-OPTIONS-DEVEL)을 참고하세요.

## 27.5.2. 내장 프로브 {#TRACE-POINTS}

[표 27.54](#DTRACE-PROBE-POINT-TABLE)에 표시된 대로 소스 코드에서 여러 표준 프로브가 제공됩니다. [표 27.55](#TYPEDEFS-TABLE)에는 프로브에 사용되는 타입이 표시되어 있습니다. PostgreSQL의 관찰 가능성을 높이기 위해 프로브를 더 추가할 수도 있습니다.

<a id="DTRACE-PROBE-POINT-TABLE"></a>**표 27.54. 내장 DTrace 프로브**

| 이름 | 매개변수 | 설명 |
| --- | --- | --- |
| `transaction-start` | `(LocalTransactionId)` | 새 트랜잭션이 시작될 때 발생하는 프로브입니다. arg0은 트랜잭션 ID입니다. |
| `transaction-commit` | `(LocalTransactionId)` | 트랜잭션이 성공적으로 완료될 때 발생하는 프로브입니다. arg0은 트랜잭션 ID입니다. |
| `transaction-abort` | `(LocalTransactionId)` | 트랜잭션이 실패로 완료될 때 발생하는 프로브입니다. arg0은 트랜잭션 ID입니다. |
| `query-start` | `(const char *)` | 쿼리 처리가 시작될 때 발생하는 프로브입니다. arg0은 쿼리 문자열입니다. |
| `query-done` | `(const char *)` | 쿼리 처리가 완료될 때 발생하는 프로브입니다. arg0은 쿼리 문자열입니다. |
| `query-parse-start` | `(const char *)` | 쿼리 구문 분석이 시작될 때 발생하는 프로브입니다. arg0은 쿼리 문자열입니다. |
| `query-parse-done` | `(const char *)` | 쿼리 구문 분석이 완료될 때 발생하는 프로브입니다. arg0은 쿼리 문자열입니다. |
| `query-rewrite-start` | `(const char *)` | 쿼리 재작성이 시작될 때 발생하는 프로브입니다. arg0은 쿼리 문자열입니다. |
| `query-rewrite-done` | `(const char *)` | 쿼리 재작성이 완료될 때 발생하는 프로브입니다. arg0은 쿼리 문자열입니다. |
| `query-plan-start` | `()` | 쿼리 플랜 생성이 시작될 때 발생하는 프로브입니다. |
| `query-plan-done` | `()` | 쿼리 플랜 생성이 완료될 때 발생하는 프로브입니다. |
| `query-execute-start` | `()` | 쿼리 실행이 시작될 때 발생하는 프로브입니다. |
| `query-execute-done` | `()` | 쿼리 실행이 완료될 때 발생하는 프로브입니다. |
| `statement-status` | `(const char *)` | 서버 프로세스가 `pg_stat_activity.status`를 업데이트할 때마다 발생하는 프로브입니다. arg0은 새 상태 문자열입니다. |
| `checkpoint-start` | `(int)` | 체크포인트가 시작될 때 발생하는 프로브입니다. arg0에는 종료, 즉시, 강제 같은 여러 체크포인트 유형을 구별하는 데 사용되는 비트 플래그가 들어 있습니다. |
| `checkpoint-done` | `(int, int, int, int, int)` | 체크포인트가 완료될 때 발생하는 프로브입니다. (다음에 나열된 프로브는 체크포인트 처리 중에 순서대로 발생합니다.) arg0은 기록된 버퍼의 수입니다. arg1은 총 버퍼 수입니다. arg2, arg3, arg4에는 각각 추가, 제거, 재활용된 WAL 파일의 수가 들어 있습니다. |
| `clog-checkpoint-start` | `(bool)` | 체크포인트의 CLOG 부분이 시작될 때 발생하는 프로브입니다. arg0은 일반 체크포인트이면 true이고 종료 체크포인트이면 false입니다. |
| `clog-checkpoint-done` | `(bool)` | 체크포인트의 CLOG 부분이 완료될 때 발생하는 프로브입니다. arg0의 의미는 `clog-checkpoint-start`와 같습니다. |
| `subtrans-checkpoint-start` | `(bool)` | 체크포인트의 SUBTRANS 부분이 시작될 때 발생하는 프로브입니다. arg0은 일반 체크포인트이면 true이고 종료 체크포인트이면 false입니다. |
| `subtrans-checkpoint-done` | `(bool)` | 체크포인트의 SUBTRANS 부분이 완료될 때 발생하는 프로브입니다. arg0의 의미는 `subtrans-checkpoint-start`와 같습니다. |
| `multixact-checkpoint-start` | `(bool)` | 체크포인트의 MultiXact 부분이 시작될 때 발생하는 프로브입니다. arg0은 일반 체크포인트이면 true이고 종료 체크포인트이면 false입니다. |
| `multixact-checkpoint-done` | `(bool)` | 체크포인트의 MultiXact 부분이 완료될 때 발생하는 프로브입니다. arg0의 의미는 `multixact-checkpoint-start`와 같습니다. |
| `buffer-checkpoint-start` | `(int)` | 체크포인트의 버퍼 쓰기 부분이 시작될 때 발생하는 프로브입니다. arg0에는 종료, 즉시, 강제 같은 여러 체크포인트 유형을 구별하는 데 사용되는 비트 플래그가 들어 있습니다. |
| `buffer-sync-start` | `(int, int)` | 체크포인트 중에 (어떤 버퍼를 써야 하는지 식별한 후) 더티 버퍼를 쓰기 시작할 때 발생하는 프로브입니다. arg0은 총 버퍼 수입니다. arg1은 현재 더티 상태이고 써야 하는 버퍼의 수입니다. |
| `buffer-sync-written` | `(int)` | 체크포인트 중에 각 버퍼를 쓴 후 발생하는 프로브입니다. arg0은 버퍼의 ID 번호입니다. |
| `buffer-sync-done` | `(int, int, int)` | 모든 더티 버퍼를 썼을 때 발생하는 프로브입니다. arg0은 총 버퍼 수입니다. arg1은 체크포인트 프로세스가 실제로 쓴 버퍼의 수입니다. arg2는 쓸 것으로 예상된 수(`buffer-sync-start`의 arg1)입니다. 차이가 있으면 체크포인트 중에 다른 프로세스가 버퍼를 플러시했음을 나타냅니다. |
| `buffer-checkpoint-sync-start` | `()` | 더티 버퍼를 커널에 쓴 후, fsync 요청을 실행하기 시작하기 전에 발생하는 프로브입니다. |
| `buffer-checkpoint-done` | `()` | 버퍼를 디스크에 동기화하는 작업이 완료될 때 발생하는 프로브입니다. |
| `twophase-checkpoint-start` | `()` | 체크포인트의 2단계 부분이 시작될 때 발생하는 프로브입니다. |
| `twophase-checkpoint-done` | `()` | 체크포인트의 2단계 부분이 완료될 때 발생하는 프로브입니다. |
| `buffer-extend-start` | `(ForkNumber, BlockNumber, Oid, Oid, Oid, int, unsigned int)` | 릴레이션 확장이 시작될 때 발생하는 프로브입니다. arg0에는 확장할 포크가 들어 있습니다. arg1, arg2, arg3에는 릴레이션을 식별하는 테이블스페이스, 데이터베이스, 릴레이션 OID가 들어 있습니다. arg4는 로컬 버퍼의 경우 임시 릴레이션을 만든 백엔드의 ID이고, 공유 버퍼의 경우 `INVALID_PROC_NUMBER`(-1)입니다. arg5는 호출자가 확장하려는 블록의 수입니다. |
| `buffer-extend-done` | `(ForkNumber, BlockNumber, Oid, Oid, Oid, int, unsigned int, BlockNumber)` | 릴레이션 확장이 완료될 때 발생하는 프로브입니다. arg0에는 확장할 포크가 들어 있습니다. arg1, arg2, arg3에는 릴레이션을 식별하는 테이블스페이스, 데이터베이스, 릴레이션 OID가 들어 있습니다. arg4는 로컬 버퍼의 경우 임시 릴레이션을 만든 백엔드의 ID이고, 공유 버퍼의 경우 `INVALID_PROC_NUMBER`(-1)입니다. arg5는 릴레이션이 확장된 블록의 수이며, 리소스 제약 때문에 `buffer-extend-start`의 수보다 적을 수 있습니다. arg6에는 첫 번째 새 블록의 BlockNumber가 들어 있습니다. |
| `buffer-read-start` | `(ForkNumber, BlockNumber, Oid, Oid, Oid, int)` | 버퍼 읽기가 시작될 때 발생하는 프로브입니다. arg0과 arg1에는 페이지의 포크와 블록 번호가 들어 있습니다. arg2, arg3, arg4에는 릴레이션을 식별하는 테이블스페이스, 데이터베이스, 릴레이션 OID가 들어 있습니다. arg5는 로컬 버퍼의 경우 임시 릴레이션을 만든 백엔드의 ID이고, 공유 버퍼의 경우 `INVALID_PROC_NUMBER`(-1)입니다. |
| `buffer-read-done` | `(ForkNumber, BlockNumber, Oid, Oid, Oid, int, bool)` | 버퍼 읽기가 완료될 때 발생하는 프로브입니다. arg0과 arg1에는 페이지의 포크와 블록 번호가 들어 있습니다. arg2, arg3, arg4에는 릴레이션을 식별하는 테이블스페이스, 데이터베이스, 릴레이션 OID가 들어 있습니다. arg5는 로컬 버퍼의 경우 임시 릴레이션을 만든 백엔드의 ID이고, 공유 버퍼의 경우 `INVALID_PROC_NUMBER`(-1)입니다. arg6은 버퍼를 풀에서 찾았으면 true이고 그렇지 않으면 false입니다. |
| `buffer-flush-start` | `(ForkNumber, BlockNumber, Oid, Oid, Oid)` | 공유 버퍼에 대한 쓰기 요청을 실행하기 전에 발생하는 프로브입니다. arg0과 arg1에는 페이지의 포크와 블록 번호가 들어 있습니다. arg2, arg3, arg4에는 릴레이션을 식별하는 테이블스페이스, 데이터베이스, 릴레이션 OID가 들어 있습니다. |
| `buffer-flush-done` | `(ForkNumber, BlockNumber, Oid, Oid, Oid)` | 쓰기 요청이 완료될 때 발생하는 프로브입니다. (이는 데이터를 커널에 전달하는 시간만 반영한다는 점에 유의하세요. 일반적으로 아직 실제로 디스크에 기록된 것은 아닙니다.) 인수는 `buffer-flush-start`와 같습니다. |
| `wal-buffer-write-dirty-start` | `()` | 사용할 수 있는 WAL 버퍼 공간이 더 이상 없어 서버 프로세스가 더티 WAL 버퍼를 쓰기 시작할 때 발생하는 프로브입니다. (이런 일이 자주 일어나면 [wal_buffers](runtime-config-wal.md#GUC-WAL-BUFFERS)가 너무 작다는 뜻입니다.) |
| `wal-buffer-write-dirty-done` | `()` | 더티 WAL 버퍼 쓰기가 완료될 때 발생하는 프로브입니다. |
| `wal-insert` | `(unsigned char, unsigned char)` | WAL 레코드가 삽입될 때 발생하는 프로브입니다. arg0은 레코드의 리소스 관리자(rmid)입니다. arg1에는 정보 플래그가 들어 있습니다. |
| `wal-switch` | `()` | WAL 세그먼트 전환이 요청될 때 발생하는 프로브입니다. |
| `smgr-md-read-start` | `(ForkNumber, BlockNumber, Oid, Oid, Oid, int)` | 릴레이션에서 블록을 읽기 시작할 때 발생하는 프로브입니다. arg0과 arg1에는 페이지의 포크와 블록 번호가 들어 있습니다. arg2, arg3, arg4에는 릴레이션을 식별하는 테이블스페이스, 데이터베이스, 릴레이션 OID가 들어 있습니다. arg5는 로컬 버퍼의 경우 임시 릴레이션을 만든 백엔드의 ID이고, 공유 버퍼의 경우 `INVALID_PROC_NUMBER`(-1)입니다. |
| `smgr-md-read-done` | `(ForkNumber, BlockNumber, Oid, Oid, Oid, int, int, int)` | 블록 읽기가 완료될 때 발생하는 프로브입니다. arg0과 arg1에는 페이지의 포크와 블록 번호가 들어 있습니다. arg2, arg3, arg4에는 릴레이션을 식별하는 테이블스페이스, 데이터베이스, 릴레이션 OID가 들어 있습니다. arg5는 로컬 버퍼의 경우 임시 릴레이션을 만든 백엔드의 ID이고, 공유 버퍼의 경우 `INVALID_PROC_NUMBER`(-1)입니다. arg6은 실제로 읽은 바이트 수이고 arg7은 요청한 바이트 수입니다(둘이 다르면 짧은 읽기를 나타냅니다). |
| `smgr-md-write-start` | `(ForkNumber, BlockNumber, Oid, Oid, Oid, int)` | 릴레이션에 블록을 쓰기 시작할 때 발생하는 프로브입니다. arg0과 arg1에는 페이지의 포크와 블록 번호가 들어 있습니다. arg2, arg3, arg4에는 릴레이션을 식별하는 테이블스페이스, 데이터베이스, 릴레이션 OID가 들어 있습니다. arg5는 로컬 버퍼의 경우 임시 릴레이션을 만든 백엔드의 ID이고, 공유 버퍼의 경우 `INVALID_PROC_NUMBER`(-1)입니다. |
| `smgr-md-write-done` | `(ForkNumber, BlockNumber, Oid, Oid, Oid, int, int, int)` | 블록 쓰기가 완료될 때 발생하는 프로브입니다. arg0과 arg1에는 페이지의 포크와 블록 번호가 들어 있습니다. arg2, arg3, arg4에는 릴레이션을 식별하는 테이블스페이스, 데이터베이스, 릴레이션 OID가 들어 있습니다. arg5는 로컬 버퍼의 경우 임시 릴레이션을 만든 백엔드의 ID이고, 공유 버퍼의 경우 `INVALID_PROC_NUMBER`(-1)입니다. arg6은 실제로 쓴 바이트 수이고 arg7은 요청한 바이트 수입니다(둘이 다르면 짧은 쓰기를 나타냅니다). |
| `sort-start` | `(int, bool, int, int, bool, int)` | 정렬 작업이 시작될 때 발생하는 프로브입니다. arg0은 힙, 인덱스, datum 정렬 중 어느 것인지 나타냅니다. arg1은 고유 값을 강제하면 true입니다. arg2는 키 열의 수입니다. arg3은 허용되는 작업 메모리의 킬로바이트 수입니다. arg4는 정렬 결과에 임의 접근이 필요하면 true입니다. arg5는 `0`이면 직렬, `1`이면 병렬 워커, `2`이면 병렬 리더를 나타냅니다. |
| `sort-done` | `(bool, long)` | 정렬이 완료될 때 발생하는 프로브입니다. arg0은 외부 정렬이면 true이고 내부 정렬이면 false입니다. arg1은 외부 정렬에 사용된 디스크 블록의 수 또는 내부 정렬에 사용된 메모리의 킬로바이트 수입니다. |
| `lwlock-acquire` | `(char *, LWLockMode)` | LWLock을 획득했을 때 발생하는 프로브입니다. arg0은 LWLock의 트랜치입니다. arg1은 요청한 잠금 모드로, 배타적 또는 공유입니다. |
| `lwlock-release` | `(char *)` | LWLock을 해제했을 때 발생하는 프로브입니다(하지만 놓아준 대기자가 아직 깨어나지 않았다는 점에 유의하세요). arg0은 LWLock의 트랜치입니다. |
| `lwlock-wait-start` | `(char *, LWLockMode)` | LWLock을 즉시 사용할 수 없어 서버 프로세스가 잠금을 사용할 수 있게 될 때까지 기다리기 시작했을 때 발생하는 프로브입니다. arg0은 LWLock의 트랜치입니다. arg1은 요청한 잠금 모드로, 배타적 또는 공유입니다. |
| `lwlock-wait-done` | `(char *, LWLockMode)` | 서버 프로세스가 LWLock 대기에서 풀려났을 때 발생하는 프로브입니다(아직 실제로 잠금을 가지고 있지는 않습니다). arg0은 LWLock의 트랜치입니다. arg1은 요청한 잠금 모드로, 배타적 또는 공유입니다. |
| `lwlock-condacquire` | `(char *, LWLockMode)` | 호출자가 기다리지 않도록 지정했을 때 LWLock을 성공적으로 획득하면 발생하는 프로브입니다. arg0은 LWLock의 트랜치입니다. arg1은 요청한 잠금 모드로, 배타적 또는 공유입니다. |
| `lwlock-condacquire-fail` | `(char *, LWLockMode)` | 호출자가 기다리지 않도록 지정했을 때 LWLock을 획득하지 못하면 발생하는 프로브입니다. arg0은 LWLock의 트랜치입니다. arg1은 요청한 잠금 모드로, 배타적 또는 공유입니다. |
| `lock-wait-start` | `(unsigned int, unsigned int, unsigned int, unsigned int, unsigned int, LOCKMODE)` | 잠금을 사용할 수 없어 무거운 잠금(lmgr 잠금) 요청이 기다리기 시작했을 때 발생하는 프로브입니다. arg0부터 arg3까지는 잠그려는 객체를 식별하는 태그 필드입니다. arg4는 잠그려는 객체의 유형을 나타냅니다. arg5는 요청하는 잠금 유형을 나타냅니다. |
| `lock-wait-done` | `(unsigned int, unsigned int, unsigned int, unsigned int, unsigned int, LOCKMODE)` | 무거운 잠금(lmgr 잠금) 요청이 대기를 끝냈을 때(즉, 잠금을 획득했을 때) 발생하는 프로브입니다. 인수는 `lock-wait-start`와 같습니다. |
| `deadlock-found` | `()` | 교착 상태 감지기가 교착 상태를 발견했을 때 발생하는 프로브입니다. |

<a id="TYPEDEFS-TABLE"></a>**표 27.55. 프로브 매개변수에 사용되는 정의된 타입**

| 타입 | 정의 |
| --- | --- |
| `LocalTransactionId` | `unsigned int` |
| `LWLockMode` | `int` |
| `LOCKMODE` | `int` |
| `BlockNumber` | `unsigned int` |
| `Oid` | `unsigned int` |
| `ForkNumber` | `int` |
| `bool` | `unsigned char` |

## 27.5.3. 프로브 사용하기 {#USING-TRACE-POINTS}

아래 예는 성능 테스트 전후에 `pg_stat_database`의 스냅숏을 만드는 것의 대안으로, 시스템의 트랜잭션 수를 분석하는 DTrace 스크립트를 보여 줍니다.

```text
#!/usr/sbin/dtrace -qs

postgresql$1:::transaction-start
{
      @start["Start"] = count();
      self->ts  = timestamp;
}

postgresql$1:::transaction-abort
{
      @abort["Abort"] = count();
}

postgresql$1:::transaction-commit
/self->ts/
{
      @commit["Commit"] = count();
      @time["Total time (ns)"] = sum(timestamp - self->ts);
      self->ts=0;
}
```

실행하면 예제 D 스크립트는 다음과 같은 출력을 제공합니다.

```bash
# ./txn_count.d `pgrep -n postgres` or ./txn_count.d <PID>
^C

Start                                          71
Commit                                         70
Total time (ns)                        2312105013
```

!!! note "Note"

    기반 추적 지점은 호환되지만, SystemTap은 추적 스크립트에 DTrace와 다른 표기법을 사용합니다. 한 가지 주목할 점은, 이 글을 쓰는 시점에 SystemTap 스크립트는 하이픈 대신 이중 밑줄을 사용하여 프로브 이름을 참조해야 한다는 것입니다. 이는 향후 SystemTap 릴리스에서 수정될 것으로 예상됩니다.

DTrace 스크립트는 신중하게 작성하고 디버깅해야 하며, 그렇지 않으면 수집한 추적 정보가 의미 없을 수 있다는 점을 기억해야 합니다. 문제가 발견되는 대부분의 경우 잘못된 것은 기반 시스템이 아니라 계측입니다. 동적 추적을 사용하여 찾은 정보에 대해 논의할 때는, 사용한 스크립트도 확인하고 논의할 수 있도록 반드시 함께 첨부하세요.

## 27.5.4. 새 프로브 정의하기 {#DEFINING-TRACE-POINTS}

새 프로브는 개발자가 원하는 코드 안의 어디에나 정의할 수 있지만, 다시 컴파일해야 합니다. 새 프로브를 삽입하는 단계는 다음과 같습니다.

1.  프로브 이름과 프로브를 통해 사용할 수 있게 할 데이터를 결정합니다

2.  프로브 정의를 `src/backend/utils/probes.d`에 추가합니다

3.  프로브 지점이 들어 있는 모듈에 `pg_trace.h`가 아직 없으면 포함하고, 소스 코드의 원하는 위치에 `TRACE_POSTGRESQL` 프로브 매크로를 삽입합니다

4.  다시 컴파일하고 새 프로브를 사용할 수 있는지 확인합니다

**예를 들면 다음과 같습니다.** 다음은 트랜잭션 ID로 모든 새 트랜잭션을 추적하는 프로브를 추가하는 방법의 예입니다.

1.  프로브의 이름을 `transaction-start`로 하고 `LocalTransactionId` 타입의 매개변수가 필요하다고 결정합니다

2.  프로브 정의를 `src/backend/utils/probes.d`에 추가합니다.

    ```text
    probe transaction__start(LocalTransactionId);
    ```

    프로브 이름에 이중 밑줄을 사용한다는 점에 유의하세요. 프로브를 사용하는 DTrace 스크립트에서는 이중 밑줄을 하이픈으로 바꿔야 하므로, 사용자를 위해 문서화할 이름은 `transaction-start`입니다.

3.  컴파일 시점에 `transaction__start`는 `TRACE_POSTGRESQL_TRANSACTION_START`라는 매크로로 변환되며(여기서는 밑줄이 하나라는 점에 주목하세요), `pg_trace.h`를 포함하면 사용할 수 있습니다. 소스 코드의 적절한 위치에 매크로 호출을 추가합니다. 이 경우 다음과 같습니다.

    ```text
    TRACE_POSTGRESQL_TRANSACTION_START(vxid.localTransactionId);
    ```

4.  다시 컴파일하고 새 바이너리를 실행한 후, 다음 DTrace 명령을 실행하여 새로 추가한 프로브를 사용할 수 있는지 확인합니다. 다음과 비슷한 출력이 표시되어야 합니다.

    ```bash
    # dtrace -ln transaction-start
       ID    PROVIDER          MODULE           FUNCTION NAME
    18705 postgresql49878     postgres     StartTransactionCommand transaction-start
    18755 postgresql49877     postgres     StartTransactionCommand transaction-start
    18805 postgresql49876     postgres     StartTransactionCommand transaction-start
    18855 postgresql49875     postgres     StartTransactionCommand transaction-start
    18986 postgresql49873     postgres     StartTransactionCommand transaction-start
    ```

C 코드에 추적 매크로를 추가할 때 주의해야 할 점이 몇 가지 있습니다.

-   프로브의 매개변수에 지정한 데이터 타입이 매크로에 사용된 변수의 데이터 타입과 일치하도록 주의해야 합니다. 그렇지 않으면 컴파일 오류가 발생합니다.

-   대부분의 플랫폼에서 PostgreSQL을 `--enable-dtrace`로 빌드하면, *추적을 하고 있지 않더라도* 제어가 매크로를 통과할 때마다 추적 매크로의 인수가 평가됩니다. 로컬 변수 몇 개의 값을 보고할 뿐이라면 보통 걱정할 필요가 없습니다. 하지만 인수에 비용이 많이 드는 함수 호출을 넣지 않도록 주의하세요. 그렇게 해야 한다면 추적이 실제로 활성화되어 있는지 확인하는 검사로 매크로를 보호하는 것을 고려하세요.

    ```text
    if (TRACE_POSTGRESQL_TRANSACTION_START_ENABLED())
        TRACE_POSTGRESQL_TRANSACTION_START(some_function(...));
    ```

    각 추적 매크로에는 대응하는 `ENABLED` 매크로가 있습니다.
