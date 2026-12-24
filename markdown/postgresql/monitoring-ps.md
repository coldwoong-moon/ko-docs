<!-- 원문: https://www.postgresql.org/docs/19/monitoring-ps.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 27.1. 표준 Unix 도구 {#MONITORING-PS}

대부분의 Unix 플랫폼에서 PostgreSQL은 개별 서버 프로세스를 쉽게 식별할 수 있도록 `ps`가 보고하는 명령 제목을 수정합니다. 표시 예는 다음과 같습니다.

```bash
$ ps auxww | grep ^postgres
postgres  15551  0.0  0.1  57536  7132 pts/0    S    18:02   0:00 postgres -i
postgres  15554  0.0  0.0  57536  1184 ?        Ss   18:02   0:00 postgres: background writer
postgres  15555  0.0  0.0  57536   916 ?        Ss   18:02   0:00 postgres: checkpointer
postgres  15556  0.0  0.0  57536   916 ?        Ss   18:02   0:00 postgres: walwriter
postgres  15557  0.0  0.0  58504  2244 ?        Ss   18:02   0:00 postgres: autovacuum launcher
postgres  15582  0.0  0.0  58772  3080 ?        Ss   18:04   0:00 postgres: joe runbug 127.0.0.1 idle
postgres  15606  0.0  0.0  58772  3052 ?        Ss   18:07   0:00 postgres: tgl regression [local] SELECT waiting
postgres  15610  0.0  0.0  58772  3056 ?        Ss   18:07   0:00 postgres: tgl regression [local] idle in transaction
```

(`ps`를 호출하는 적절한 방법은 플랫폼마다 다르며, 표시되는 세부 정보도 다릅니다. 이 예는 최근 Linux 시스템에서 나온 것입니다.) 여기에 나열된 첫 번째 프로세스는 주 서버 프로세스입니다. 표시된 명령 인수는 프로세스를 시작할 때 사용한 것과 같습니다. 다음 네 프로세스는 주 프로세스가 자동으로 시작한 백그라운드 워커 프로세스입니다. (시스템이 autovacuum을 실행하지 않도록 설정했다면 "autovacuum launcher" 프로세스는 나타나지 않습니다.) 나머지 각 프로세스는 클라이언트 연결 하나를 처리하는 서버 프로세스입니다. 이런 각 프로세스는 명령줄 표시를 다음 형식으로 설정합니다.

```text
postgres: user database host activity
```

사용자, 데이터베이스, (클라이언트) 호스트 항목은 클라이언트 연결이 유지되는 동안 그대로이지만, 활동 표시는 바뀝니다. 활동은 `idle`(즉, 클라이언트 명령을 기다리는 중), `idle in transaction`(`BEGIN` 블록 안에서 클라이언트를 기다리는 중) 또는 `SELECT` 같은 명령 유형 이름일 수 있습니다. 또한 서버 프로세스가 현재 다른 세션이 보유한 잠금을 기다리고 있으면 `waiting`이 추가됩니다. 위의 예에서 프로세스 15606이 프로세스 15610이 트랜잭션을 완료하여 어떤 잠금을 해제하기를 기다리고 있음을 추론할 수 있습니다. (다른 활성 세션이 없으므로 프로세스 15610이 차단하는 쪽일 수밖에 없습니다. 더 복잡한 경우에는 [`pg_locks`](https://www.postgresql.org/docs/19/view-pg-locks.html) 시스템 뷰를 살펴보고 누가 누구를 차단하고 있는지 알아내야 합니다.)

[cluster_name](runtime-config-logging.md#GUC-CLUSTER-NAME)을 구성했다면 클러스터 이름도 `ps` 출력에 표시됩니다.

```bash
$ psql -c 'SHOW cluster_name'
 cluster_name
--------------
 server1
(1 row)

$ ps aux|grep server1
postgres   27093  0.0  0.0  30096  2752 ?        Ss   11:34   0:00 postgres: server1: background writer
...
```

[update_process_title](runtime-config-logging.md#GUC-UPDATE-PROCESS-TITLE)을 껐다면 활동 표시가 업데이트되지 않으며, 프로세스 제목은 새 프로세스가 시작될 때 한 번만 설정됩니다. 일부 플랫폼에서는 이렇게 하면 명령당 오버헤드가 측정 가능한 만큼 절약되지만, 다른 플랫폼에서는 미미합니다.

!!! tip "Tip"

    Solaris에서는 특별한 처리가 필요합니다. `/bin/ps`가 아니라 `/usr/ucb/ps`를 사용해야 합니다. 또한 `w` 플래그를 하나가 아니라 두 개 사용해야 합니다. 그리고 `postgres` 명령을 처음 호출할 때의 `ps` 상태 표시가 각 서버 프로세스가 제공하는 것보다 짧아야 합니다. 세 가지를 모두 하지 않으면 각 서버 프로세스의 `ps` 출력은 원래의 `postgres` 명령줄이 됩니다.
