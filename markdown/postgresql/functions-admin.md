<!-- 원문: https://www.postgresql.org/docs/19/functions-admin.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 9.29. 시스템 관리 함수 {#FUNCTIONS-ADMIN}

이 절에서 설명하는 함수는 PostgreSQL 설치를 제어하고 모니터링하는 데 사용합니다.

## 9.29.1. 구성 설정 함수 {#FUNCTIONS-ADMIN-SET}

[표 9.96](#FUNCTIONS-ADMIN-SET-TABLE)에 런타임 구성 매개변수를 쿼리하고 변경하는 데 사용할 수 있는 함수가 나와 있습니다.

<a id="FUNCTIONS-ADMIN-SET-TABLE"></a>**표 9.96. 구성 설정 함수**

| 함수<br>설명<br>예 |
| --- |
| `current_setting ( setting_name text [, missing_ok boolean ] )` → `text`<br>설정 `setting_name`의 현재 값을 반환합니다. 그런 설정이 없으면, `missing_ok`를 제공했고 `true`인 경우(이 경우 NULL이 반환됨)를 제외하고 `current_setting`은 오류를 발생시킵니다. 이 함수는 SQL 명령 [SHOW](sql-show.md)에 해당합니다.<br>`current_setting('datestyle')` → `ISO, MDY` |
| `set_config ( setting_name text, new_value text, is_local boolean )` → `text`<br>매개변수 `setting_name`을 `new_value`로 설정하고 그 값을 반환합니다. `is_local`이 `true`이면 새 값은 현재 트랜잭션 동안에만 적용됩니다. 새 값을 현재 세션의 나머지 동안 적용하려면 대신 `false`를 사용하세요. 이 함수는 SQL 명령 [SET](sql-set.md)에 해당합니다.<br>`set_config`는 `new_value`에 NULL 값을 받아들이지만, 설정은 null일 수 없으므로 설정을 기본값으로 재설정하라는 요청으로 해석됩니다.<br>`set_config('log_statement_stats', 'off', false)` → `off` |

## 9.29.2. 서버 시그널 함수 {#FUNCTIONS-ADMIN-SIGNAL}

[표 9.97](#FUNCTIONS-ADMIN-SIGNAL-TABLE)에 나온 함수는 다른 서버 프로세스에 제어 시그널을 보냅니다. 이 함수들의 사용은 기본적으로 슈퍼유저로 제한되지만, 언급된 예외를 제외하고 `GRANT`를 사용하여 다른 사용자에게 접근 권한을 부여할 수 있습니다.

이 함수들은 각각 시그널을 성공적으로 보냈으면 `true`를, 시그널을 보내지 못했으면 `false`를 반환합니다.

<a id="FUNCTIONS-ADMIN-SIGNAL-TABLE"></a>**표 9.97. 서버 시그널 함수**

| 함수<br>설명 |
| --- |
| `pg_cancel_backend ( pid integer )` → `boolean`<br>지정한 프로세스 ID의 백엔드 프로세스를 가진 세션의 현재 쿼리를 취소합니다. 호출하는 역할이 취소 대상 백엔드 역할의 멤버이거나 호출하는 역할에 `pg_signal_backend`의 권한이 있을 때도 허용되지만, 슈퍼유저 백엔드는 슈퍼유저만 취소할 수 있습니다. 예외로 `pg_signal_autovacuum_worker`의 권한이 있는 역할은 다른 경우에는 슈퍼유저 백엔드로 간주되는 autovacuum 워커 프로세스를 취소할 수 있습니다. |
| `pg_log_backend_memory_contexts ( pid integer )` → `boolean`<br>지정한 프로세스 ID를 가진 백엔드의 메모리 컨텍스트를 로그에 기록하도록 요청합니다. 이 함수는 logger를 제외한 백엔드와 보조 프로세스에 요청을 보낼 수 있습니다. 이 메모리 컨텍스트는 `LOG` 메시지 수준으로 기록됩니다. 설정된 로그 구성(자세한 정보는 [19.8절](runtime-config-logging.md) 참고)에 따라 서버 로그에 나타나지만, [client_min_messages](runtime-config-client.md#GUC-CLIENT-MIN-MESSAGES)에 관계없이 클라이언트로 전송되지는 않습니다. |
| `pg_reload_conf ()` → `boolean`<br>PostgreSQL 서버의 모든 프로세스가 구성 파일을 다시 불러오게 합니다. (이는 postmaster 프로세스에 SIGHUP 시그널을 보내 시작되며, postmaster는 다시 각 자식에게 SIGHUP을 보냅니다.) 다시 불러오기 전에 [`pg_file_settings`](https://www.postgresql.org/docs/19/view-pg-file-settings.html), [`pg_hba_file_rules`](https://www.postgresql.org/docs/19/view-pg-hba-file-rules.html), [`pg_ident_file_mappings`](https://www.postgresql.org/docs/19/view-pg-ident-file-mappings.html) 뷰를 사용하여 구성 파일에 오류가 있을 수 있는지 확인할 수 있습니다. |
| `pg_rotate_logfile ()` → `boolean`<br>로그 파일 관리자에 즉시 새 출력 파일로 전환하도록 시그널을 보냅니다. 이는 내장 로그 수집기가 실행 중일 때만 작동합니다. 그러지 않으면 로그 파일 관리자 하위 프로세스가 없기 때문입니다. |
| `pg_terminate_backend ( pid integer, timeout bigint DEFAULT 0 )` → `boolean`<br>지정한 프로세스 ID의 백엔드 프로세스를 가진 세션을 종료합니다. 호출하는 역할이 종료 대상 백엔드 역할의 멤버이거나 호출하는 역할에 `pg_signal_backend`의 권한이 있을 때도 허용되지만, 슈퍼유저 백엔드는 슈퍼유저만 종료할 수 있습니다. 예외로 `pg_signal_autovacuum_worker`의 권한이 있는 역할은 다른 경우에는 슈퍼유저 백엔드로 간주되는 autovacuum 워커 프로세스를 종료할 수 있습니다.<br>`timeout`을 지정하지 않거나 0이면, 이 함수는 프로세스가 실제로 종료되는지에 관계없이 `true`를 반환하며 시그널을 성공적으로 보냈다는 것만 나타냅니다. `timeout`을 (밀리초 단위로) 지정했고 0보다 크면, 함수는 프로세스가 실제로 종료되거나 주어진 시간이 지날 때까지 기다립니다. 프로세스가 종료되면 함수는 `true`를 반환합니다. 시간이 초과되면 경고를 내보내고 `false`를 반환합니다. |

`pg_cancel_backend`와 `pg_terminate_backend`는 프로세스 ID로 식별되는 백엔드 프로세스에 시그널(각각 SIGINT와 SIGTERM)을 보냅니다. 활성 백엔드의 프로세스 ID는 `pg_stat_activity` 뷰의 `pid` 열에서 찾거나, (Unix에서는 ps를, Windows에서는 작업 관리자를 사용하여) 서버의 `postgres` 프로세스를 나열하여 찾을 수 있습니다. 활성 백엔드의 역할은 `pg_stat_activity` 뷰의 `usename` 열에서 찾을 수 있습니다.

`pg_log_backend_memory_contexts`를 사용하여 백엔드 프로세스의 메모리 컨텍스트를 로그에 기록할 수 있습니다. 예를 들면 다음과 같습니다.

```text
postgres=# SELECT pg_log_backend_memory_contexts(pg_backend_pid());
 pg_log_backend_memory_contexts
--------------------------------
 t
(1 row)
```

각 메모리 컨텍스트마다 메시지 하나가 기록됩니다. 예를 들면 다음과 같습니다.

```text
LOG:  logging memory contexts of PID 10377
STATEMENT:  SELECT pg_log_backend_memory_contexts(pg_backend_pid());
LOG:  level: 1; TopMemoryContext: 80800 total in 6 blocks; 14432 free (5 chunks); 66368 used
LOG:  level: 2; pgstat TabStatusArray lookup hash table: 8192 total in 1 blocks; 1408 free (0 chunks); 6784 used
LOG:  level: 2; TopTransactionContext: 8192 total in 1 blocks; 7720 free (1 chunks); 472 used
LOG:  level: 2; RowDescriptionContext: 8192 total in 1 blocks; 6880 free (0 chunks); 1312 used
LOG:  level: 2; MessageContext: 16384 total in 2 blocks; 5152 free (0 chunks); 11232 used
LOG:  level: 2; Operator class cache: 8192 total in 1 blocks; 512 free (0 chunks); 7680 used
LOG:  level: 2; smgr relation table: 16384 total in 2 blocks; 4544 free (3 chunks); 11840 used
LOG:  level: 2; TransactionAbortContext: 32768 total in 1 blocks; 32504 free (0 chunks); 264 used
...
LOG:  level: 2; ErrorContext: 8192 total in 1 blocks; 7928 free (3 chunks); 264 used
LOG:  Grand total: 1651920 bytes in 201 blocks; 622360 free (88 chunks); 1029560 used
```

같은 부모 아래에 자식 컨텍스트가 100개보다 많으면 처음 100개의 자식 컨텍스트가 나머지 컨텍스트의 요약과 함께 기록됩니다. 이 함수를 자주 호출하면 많은 수의 로그 메시지가 생성될 수 있으므로 상당한 오버헤드가 발생할 수 있다는 점에 유의하세요.

## 9.29.3. 백업 제어 함수 {#FUNCTIONS-ADMIN-BACKUP}

[표 9.98](#FUNCTIONS-ADMIN-BACKUP-TABLE)에 나온 함수는 온라인 백업을 만드는 데 도움을 줍니다. 이 함수들은 (`pg_backup_start`, `pg_backup_stop`, `pg_wal_lsn_diff`를 제외하고) 복구 중에는 실행할 수 없습니다.

이 함수들의 올바른 사용법에 관한 자세한 내용은 [25.3절](continuous-archiving.md)을 참고하세요.

<a id="FUNCTIONS-ADMIN-BACKUP-TABLE"></a>**표 9.98. 백업 제어 함수**

| 함수<br>설명 |
| --- |
| `pg_create_restore_point ( name text )` → `pg_lsn`<br>나중에 복구 대상으로 사용할 수 있는 이름 있는 표시 레코드를 미리 쓰기 로그에 만들고, 해당 미리 쓰기 로그 위치를 반환합니다. 그러면 주어진 이름을 [recovery_target_name](runtime-config-wal.md#GUC-RECOVERY-TARGET-NAME)과 함께 사용하여 복구를 진행할 지점을 지정할 수 있습니다. 복구는 이름이 복구 대상과 일치하는 첫 번째 지점에서 멈추므로 같은 이름으로 여러 복원 지점을 만들지 마세요.<br>이 함수는 기본적으로 슈퍼유저로 제한되지만, 다른 사용자에게 함수를 실행할 수 있도록 EXECUTE를 부여할 수 있습니다. |
| `pg_current_wal_flush_lsn ()` → `pg_lsn`<br>현재 미리 쓰기 로그 플러시 위치를 반환합니다(아래 참고 사항 참고). |
| `pg_current_wal_insert_lsn ()` → `pg_lsn`<br>현재 미리 쓰기 로그 삽입 위치를 반환합니다(아래 참고 사항 참고). |
| `pg_current_wal_lsn ()` → `pg_lsn`<br>현재 미리 쓰기 로그 쓰기 위치를 반환합니다(아래 참고 사항 참고). |
| `pg_backup_start ( label text [, fast boolean ] )` → `pg_lsn`<br>서버가 온라인 백업을 시작하도록 준비합니다. 유일한 필수 매개변수는 백업에 대한 임의의 사용자 정의 레이블입니다. (일반적으로 백업 덤프 파일을 저장할 이름입니다.) 선택적인 두 번째 매개변수를 `true`로 주면 `pg_backup_start`를 가능한 한 빨리 실행하도록 지정합니다. 이렇게 하면 빠른 체크포인트가 강제되어 I/O 작업이 급증하고 동시에 실행 중인 쿼리가 느려집니다.<br>이 함수는 기본적으로 슈퍼유저로 제한되지만, 다른 사용자에게 함수를 실행할 수 있도록 EXECUTE를 부여할 수 있습니다. |
| `pg_backup_stop ( [wait_for_archive boolean ] )` → `record ( lsn pg_lsn, labelfile text, spcmapfile text )`<br>온라인 백업 수행을 마칩니다. 백업 레이블 파일과 테이블스페이스 맵 파일의 원하는 내용이 함수 결과의 일부로 반환되며, 이를 백업 영역의 파일에 기록해야 합니다. 이 파일들을 활성 데이터 디렉터리에 기록해서는 안 됩니다(그렇게 하면 충돌이 발생했을 때 PostgreSQL이 다시 시작하지 못합니다).<br>`boolean` 타입의 선택적 매개변수가 있습니다. 거짓이면 함수는 WAL이 보관되기를 기다리지 않고 백업이 완료된 직후 반환합니다. 이 동작은 WAL 보관을 독립적으로 모니터링하는 백업 소프트웨어에서만 유용합니다. 그러지 않으면 백업을 일관되게 만드는 데 필요한 WAL이 누락되어 백업이 쓸모없어질 수 있습니다. 기본적으로 또는 이 매개변수가 참일 때, 보관이 활성화되어 있으면 `pg_backup_stop`은 WAL이 보관되기를 기다립니다. (대기 서버에서는 `archive_mode` = `always`일 때만 기다린다는 의미입니다. 주 서버의 쓰기 활동이 적으면 즉시 세그먼트를 전환하도록 주 서버에서 `pg_switch_wal`을 실행하는 것이 유용할 수 있습니다.)<br>주 서버에서 실행하면 이 함수는 미리 쓰기 로그 보관 영역에 백업 기록 파일도 만듭니다. 기록 파일에는 `pg_backup_start`에 준 레이블, 백업의 시작 및 끝 미리 쓰기 로그 위치, 백업의 시작 및 끝 시간이 포함됩니다. 끝 위치를 기록한 뒤 현재 미리 쓰기 로그 삽입 지점은 자동으로 다음 미리 쓰기 로그 파일로 진행하므로, 끝 미리 쓰기 로그 파일을 즉시 보관하여 백업을 완료할 수 있습니다.<br>함수의 결과는 단일 레코드입니다. `lsn` 열에는 백업의 끝 미리 쓰기 로그 위치가 들어 있습니다(역시 무시할 수 있습니다). 두 번째 열은 백업 레이블 파일의 내용을, 세 번째 열은 테이블스페이스 맵 파일의 내용을 반환합니다. 이들은 백업의 일부로 저장해야 하며 복원 과정의 일부로 필요합니다.<br>이 함수는 기본적으로 슈퍼유저로 제한되지만, 다른 사용자에게 함수를 실행할 수 있도록 EXECUTE를 부여할 수 있습니다. |
| `pg_switch_wal ()` → `pg_lsn`<br>서버가 새 미리 쓰기 로그 파일로 전환하도록 강제하여 현재 파일을 보관할 수 있게 합니다(지속적 보관을 사용한다고 가정). 결과는 방금 완료된 미리 쓰기 로그 파일 안의 끝 미리 쓰기 로그 위치에 1을 더한 값입니다. 마지막 미리 쓰기 로그 전환 이후 미리 쓰기 로그 활동이 없었으면 `pg_switch_wal`은 아무 일도 하지 않고 현재 사용 중인 미리 쓰기 로그 파일의 시작 위치를 반환합니다.<br>이 함수는 기본적으로 슈퍼유저로 제한되지만, 다른 사용자에게 함수를 실행할 수 있도록 EXECUTE를 부여할 수 있습니다. |
| `pg_walfile_name ( lsn pg_lsn )` → `text`<br>미리 쓰기 로그 위치를 그 위치가 들어 있는 WAL 파일의 이름으로 변환합니다. |
| `pg_walfile_name_offset ( lsn pg_lsn )` → `record ( file_name text, file_offset integer )`<br>미리 쓰기 로그 위치를 WAL 파일 이름과 그 파일 안의 바이트 오프셋으로 변환합니다. |
| `pg_split_walfile_name ( file_name text )` → `record ( segment_number numeric, timeline_id bigint )`<br>WAL 파일 이름에서 시퀀스 번호와 타임라인 ID를 추출합니다. |
| `pg_wal_lsn_diff ( lsn1 pg_lsn, lsn2 pg_lsn )` → `numeric`<br>두 미리 쓰기 로그 위치 사이의 바이트 단위 차이(`lsn1` - `lsn2`)를 계산합니다. `pg_stat_replication`이나 [표 9.98](#FUNCTIONS-ADMIN-BACKUP-TABLE)에 나온 일부 함수와 함께 사용하여 복제 지연을 구할 수 있습니다. |

`pg_current_wal_lsn`은 현재 미리 쓰기 로그 쓰기 위치를 위의 함수들이 사용하는 것과 같은 형식으로 표시합니다. 마찬가지로 `pg_current_wal_insert_lsn`은 현재 미리 쓰기 로그 삽입 위치를 표시하고, `pg_current_wal_flush_lsn`은 현재 미리 쓰기 로그 플러시 위치를 표시합니다. 삽입 위치는 어느 순간이든 미리 쓰기 로그의 "논리적" 끝이고, 쓰기 위치는 서버의 내부 버퍼에서 실제로 기록된 것의 끝이며, 플러시 위치는 지속성 있는 저장소에 기록된 것으로 알려진 마지막 위치입니다. 쓰기 위치는 서버 외부에서 검사할 수 있는 것의 끝이며, 일부만 완료된 미리 쓰기 로그 파일을 보관하는 데 관심이 있다면 보통 이것이 원하는 위치입니다. 삽입 위치와 플러시 위치는 주로 서버 디버깅 목적으로 제공됩니다. 이들은 모두 읽기 전용 작업이며 슈퍼유저 권한이 필요하지 않습니다.

`pg_walfile_name_offset`을 사용하여 `pg_lsn` 값에서 해당 미리 쓰기 로그 파일 이름과 바이트 오프셋을 추출할 수 있습니다. 예를 들면 다음과 같습니다.

```text
postgres=# SELECT * FROM pg_walfile_name_offset((pg_backup_stop()).lsn);
        file_name         | file_offset
--------------------------+-------------
 00000001000000000000000D |     4039624
(1 row)
```

마찬가지로 `pg_walfile_name`은 미리 쓰기 로그 파일 이름만 추출합니다.

`pg_split_walfile_name`은 파일 오프셋과 WAL 파일 이름에서 LSN을 계산하는 데 유용합니다. 예를 들면 다음과 같습니다.

```text
postgres=# \set file_name '000000010000000100C000AB'
postgres=# \set offset 256
postgres=# SELECT '0/0'::pg_lsn + pd.segment_number * ps.setting::int + :offset AS lsn
  FROM pg_split_walfile_name(:'file_name') pd,
       pg_show_all_settings() ps
  WHERE ps.name = 'wal_segment_size';
      lsn
---------------
 C001/AB000100
(1 row)
```

## 9.29.4. 복구 제어 함수 {#FUNCTIONS-RECOVERY-CONTROL}

[표 9.99](#FUNCTIONS-RECOVERY-INFO-TABLE)에 나온 함수는 대기 서버의 현재 상태에 관한 정보를 제공합니다. 이 함수들은 복구 중과 정상 실행 중에 모두 실행할 수 있습니다.

<a id="FUNCTIONS-RECOVERY-INFO-TABLE"></a>**표 9.99. 복구 정보 함수**

| 함수<br>설명 |
| --- |
| `pg_is_in_recovery ()` → `boolean`<br>복구가 아직 진행 중이면 참을 반환합니다. |
| `pg_last_wal_receive_lsn ()` → `pg_lsn`<br>스트리밍 복제로 수신하여 디스크에 동기화한 마지막 미리 쓰기 로그 위치를 반환합니다. 스트리밍 복제가 진행 중인 동안 이 값은 단조 증가합니다. 복구가 완료되었으면 복구 중에 수신하여 디스크에 동기화한 마지막 WAL 레코드의 위치로 고정됩니다. 스트리밍 복제가 비활성화되어 있거나 아직 시작되지 않았으면 함수는 `NULL`을 반환합니다. |
| `pg_last_wal_replay_lsn ()` → `pg_lsn`<br>복구 중에 재생된 마지막 미리 쓰기 로그 위치를 반환합니다. 복구가 아직 진행 중이면 이 값은 단조 증가합니다. 복구가 완료되었으면 복구 중에 적용된 마지막 WAL 레코드의 위치로 고정됩니다. 서버가 복구 없이 정상적으로 시작되었으면 함수는 `NULL`을 반환합니다. |
| `pg_last_xact_replay_timestamp ()` → `timestamp with time zone`<br>복구 중에 재생된 마지막 트랜잭션의 타임스탬프를 반환합니다. 이는 주 서버에서 그 트랜잭션의 커밋 또는 중단 WAL 레코드가 생성된 시간입니다. 복구 중에 재생된 트랜잭션이 없으면 함수는 `NULL`을 반환합니다. 그러지 않고 복구가 아직 진행 중이면 이 값은 단조 증가합니다. 복구가 완료되었으면 복구 중에 적용된 마지막 트랜잭션의 시간으로 고정됩니다. 서버가 복구 없이 정상적으로 시작되었으면 함수는 `NULL`을 반환합니다. |
| `pg_get_wal_resource_managers ()` → `setof record ( rm_id integer, rm_name text, rm_builtin boolean )`<br>현재 시스템에 로드된 WAL 리소스 관리자를 반환합니다. `rm_builtin` 열은 내장 리소스 관리자인지 확장이 로드한 사용자 정의 리소스 관리자인지를 나타냅니다. |

[표 9.100](#FUNCTIONS-RECOVERY-CONTROL-TABLE)에 나온 함수는 복구의 진행을 제어합니다. 이 함수들은 복구 중에만 실행할 수 있습니다.

<a id="FUNCTIONS-RECOVERY-CONTROL-TABLE"></a>**표 9.100. 복구 제어 함수**

| 함수<br>설명 |
| --- |
| `pg_is_wal_replay_paused ()` → `boolean`<br>복구 일시 중지가 요청되었으면 참을 반환합니다. |
| `pg_get_wal_replay_pause_state ()` → `text`<br>복구 일시 중지 상태를 반환합니다. 반환 값은 일시 중지가 요청되지 않았으면 `not paused`, 일시 중지가 요청되었지만 복구가 아직 일시 중지되지 않았으면 `pause requested`, 복구가 실제로 일시 중지되었으면 `paused`입니다. |
| `pg_promote ( wait boolean DEFAULT true, wait_seconds integer DEFAULT 60 )` → `boolean`<br>대기 서버를 주 서버 상태로 승격합니다. `wait`를 `true`(기본값)로 설정하면 함수는 승격이 완료되거나 `wait_seconds`초가 지날 때까지 기다리며, 승격에 성공하면 `true`를, 그러지 않으면 `false`를 반환합니다. `wait`를 `false`로 설정하면 함수는 승격을 시작하기 위해 postmaster에 `SIGUSR1` 시그널을 보낸 직후 `true`를 반환합니다.<br>이 함수는 기본적으로 슈퍼유저로 제한되지만, 다른 사용자에게 함수를 실행할 수 있도록 EXECUTE를 부여할 수 있습니다. |
| `pg_wal_replay_pause ()` → `void`<br>복구를 일시 중지하도록 요청합니다. 요청했다고 해서 복구가 곧바로 멈추는 것은 아닙니다. 복구가 실제로 일시 중지되었다는 보장을 원한다면 `pg_get_wal_replay_pause_state()`가 반환하는 복구 일시 중지 상태를 확인해야 합니다. `pg_is_wal_replay_paused()`는 요청이 있었는지를 반환한다는 점에 유의하세요. 복구가 일시 중지된 동안에는 더 이상 데이터베이스 변경 사항이 적용되지 않습니다. 핫 스탠바이가 활성 상태이면 모든 새 쿼리는 데이터베이스의 일관된 같은 스냅숏을 보며, 복구를 재개할 때까지 쿼리 충돌이 더 발생하지 않습니다.<br>이 함수는 기본적으로 슈퍼유저로 제한되지만, 다른 사용자에게 함수를 실행할 수 있도록 EXECUTE를 부여할 수 있습니다. |
| `pg_wal_replay_resume ()` → `void`<br>복구가 일시 중지되었으면 다시 시작합니다.<br>이 함수는 기본적으로 슈퍼유저로 제한되지만, 다른 사용자에게 함수를 실행할 수 있도록 EXECUTE를 부여할 수 있습니다. |

`pg_wal_replay_pause`와 `pg_wal_replay_resume`은 승격이 진행 중인 동안 실행할 수 없습니다. 복구가 일시 중지된 동안 승격이 시작되면 일시 중지 상태가 끝나고 승격이 계속됩니다.

스트리밍 복제가 비활성화되어 있으면 일시 중지 상태가 문제 없이 무기한 계속될 수 있습니다. 스트리밍 복제가 진행 중이면 WAL 레코드를 계속 수신하므로, 일시 중지 기간, WAL 생성 속도, 사용 가능한 디스크 공간에 따라 결국 사용 가능한 디스크 공간이 가득 차게 됩니다.

## 9.29.5. 스냅숏 동기화 함수 {#FUNCTIONS-SNAPSHOT-SYNCHRONIZATION}

PostgreSQL은 데이터베이스 세션들이 스냅숏을 동기화할 수 있게 합니다. *스냅숏*은 그 스냅숏을 사용하는 트랜잭션에 어떤 데이터가 보이는지 결정합니다. 동기화된 스냅숏은 둘 이상의 세션이 데이터베이스에서 동일한 내용을 보아야 할 때 필요합니다. 두 세션이 단순히 독립적으로 트랜잭션을 시작하면, 두 `START TRANSACTION` 명령의 실행 사이에 제3의 트랜잭션이 커밋되어 한 세션은 그 트랜잭션의 효과를 보고 다른 세션은 보지 못할 가능성이 항상 있습니다.

이 문제를 해결하기 위해 PostgreSQL은 트랜잭션이 사용 중인 스냅숏을 *내보낼* 수 있게 합니다. 내보낸 트랜잭션이 열려 있는 동안 다른 트랜잭션은 그 스냅숏을 *가져올* 수 있으며, 그러면 첫 번째 트랜잭션이 보는 것과 정확히 같은 데이터베이스의 모습을 본다는 보장을 받습니다. 하지만 커밋되지 않은 트랜잭션의 변경 사항이 보통 그렇듯이, 이 트랜잭션들 가운데 하나가 만든 데이터베이스 변경 사항은 다른 트랜잭션에 보이지 않는다는 점에 유의하세요. 따라서 트랜잭션들은 기존 데이터에 대해서는 동기화되지만 자신이 만드는 변경 사항에 대해서는 정상적으로 작동합니다.

스냅숏은 [표 9.101](#FUNCTIONS-SNAPSHOT-SYNCHRONIZATION-TABLE)에 나온 `pg_export_snapshot` 함수로 내보내고 [SET TRANSACTION](sql-set-transaction.md) 명령으로 가져옵니다.

<a id="FUNCTIONS-SNAPSHOT-SYNCHRONIZATION-TABLE"></a>**표 9.101. 스냅숏 동기화 함수**

| 함수<br>설명 |
| --- |
| `pg_export_snapshot ()` → `text`<br>트랜잭션의 현재 스냅숏을 저장하고 스냅숏을 식별하는 `text` 문자열을 반환합니다. 이 문자열을 스냅숏을 가져오려는 클라이언트에 (데이터베이스 외부에서) 전달해야 합니다. 스냅숏은 그것을 내보낸 트랜잭션이 끝날 때까지만 가져올 수 있습니다.<br>트랜잭션은 필요하면 둘 이상의 스냅숏을 내보낼 수 있습니다. 이렇게 하는 것은 `READ COMMITTED` 트랜잭션에서만 유용하다는 점에 유의하세요. `REPEATABLE READ` 이상의 격리 수준에서는 트랜잭션이 수명 내내 같은 스냅숏을 사용하기 때문입니다. 트랜잭션이 스냅숏을 하나라도 내보내면 [PREPARE TRANSACTION](sql-prepare-transaction.md)으로 준비할 수 없습니다. |
| `pg_log_standby_snapshot ()` → `pg_lsn`<br>bgwriter나 checkpointer가 기록하기를 기다리지 않고 실행 중인 트랜잭션의 스냅숏을 찍어 WAL에 기록합니다. 논리 슬롯을 만들 때 그런 레코드가 대기 서버에서 재생될 때까지 기다려야 하므로, 이는 대기 서버에서의 논리 디코딩에 유용합니다. |

## 9.29.6. 복제 관리 함수 {#FUNCTIONS-REPLICATION}

[표 9.102](#FUNCTIONS-REPLICATION-TABLE)에 나온 함수는 복제 기능을 제어하고 상호 작용하기 위한 것입니다. 기반이 되는 기능에 관한 정보는 [26.2.5절](warm-standby.md#STREAMING-REPLICATION), [26.2.6절](warm-standby.md#STREAMING-REPLICATION-SLOTS), [48장](https://www.postgresql.org/docs/19/replication-origins.html)을 참고하세요. 복제 원본 함수는 기본적으로 슈퍼유저만 사용할 수 있지만 `GRANT` 명령을 사용하여 다른 사용자에게 허용할 수 있습니다. 복제 슬롯 함수의 사용은 슈퍼유저와 `REPLICATION` 권한이 있는 사용자로 제한됩니다.

이 함수들 가운데 다수는 복제 프로토콜에 동등한 명령이 있습니다. [54.4절](https://www.postgresql.org/docs/19/protocol-replication.html)을 참고하세요.

[9.29.3절](#FUNCTIONS-ADMIN-BACKUP), [9.29.4절](#FUNCTIONS-RECOVERY-CONTROL), [9.29.5절](#FUNCTIONS-SNAPSHOT-SYNCHRONIZATION)에서 설명하는 함수도 복제와 관련이 있습니다.

<a id="FUNCTIONS-REPLICATION-TABLE"></a>**표 9.102. 복제 관리 함수**

| 함수<br>설명 |
| --- |
| `pg_create_physical_replication_slot ( slot_name name [, immediately_reserve boolean, temporary boolean ] )` → `record ( slot_name name, lsn pg_lsn )`<br>이름이 `slot_name`인 새 물리 복제 슬롯을 만듭니다. 이름은 `pg_conflict_detection`일 수 없습니다. 충돌 감지 슬롯용으로 예약되어 있기 때문입니다. 선택적인 두 번째 매개변수가 `true`이면 이 복제 슬롯의 LSN을 즉시 예약하도록 지정합니다. 그러지 않으면 스트리밍 복제 클라이언트가 처음 연결할 때 LSN이 예약됩니다. 물리 슬롯에서 변경 사항을 스트리밍하는 것은 스트리밍 복제 프로토콜로만 가능합니다. [54.4절](https://www.postgresql.org/docs/19/protocol-replication.html)을 참고하세요. 선택적인 세 번째 매개변수 `temporary`를 참으로 설정하면 슬롯을 디스크에 영구적으로 저장하지 않고 현재 세션에서만 사용하도록 지정합니다. 임시 슬롯은 오류가 발생해도 해제됩니다. 이 함수는 복제 프로토콜 명령 `CREATE_REPLICATION_SLOT ... PHYSICAL`에 해당합니다. |
| `pg_drop_replication_slot ( slot_name name )` → `void`<br>이름이 `slot_name`인 물리 또는 논리 복제 슬롯을 삭제합니다. 복제 프로토콜 명령 `DROP_REPLICATION_SLOT`과 같습니다. |
| <a id="PG-CREATE-LOGICAL-REPLICATION-SLOT"></a><br>`pg_create_logical_replication_slot ( slot_name name, plugin name [, temporary boolean, twophase boolean, failover boolean ] )` → `record ( slot_name name, lsn pg_lsn )`<br>출력 플러그인 `plugin`을 사용하여 이름이 `slot_name`인 새 논리(디코딩) 복제 슬롯을 만듭니다. 이름은 `pg_conflict_detection`일 수 없습니다. 충돌 감지 슬롯용으로 예약되어 있기 때문입니다. 선택적인 세 번째 매개변수 `temporary`를 참으로 설정하면 슬롯을 디스크에 영구적으로 저장하지 않고 현재 세션에서만 사용하도록 지정합니다. 임시 슬롯은 오류가 발생해도 해제됩니다. 선택적인 네 번째 매개변수 `twophase`를 참으로 설정하면 이 슬롯에 준비된 트랜잭션의 디코딩을 활성화하도록 지정합니다. 선택적인 다섯 번째 매개변수 `failover`를 참으로 설정하면 장애 조치 후 논리 복제를 재개할 수 있도록 이 슬롯을 대기 서버에 동기화할 수 있게 지정합니다. 이 함수 호출은 복제 프로토콜 명령 `CREATE_REPLICATION_SLOT ... LOGICAL`과 효과가 같습니다. |
| `pg_copy_physical_replication_slot ( src_slot_name name, dst_slot_name name [, temporary boolean ] )` → `record ( slot_name name, lsn pg_lsn )`<br>이름이 `src_slot_name`인 기존 물리 복제 슬롯을 이름이 `dst_slot_name`인 물리 복제 슬롯으로 복사합니다. 새 슬롯 이름은 `pg_conflict_detection`일 수 없습니다. 충돌 감지용으로 예약되어 있기 때문입니다. 복사된 물리 슬롯은 원본 슬롯과 같은 LSN부터 WAL을 예약하기 시작합니다. `temporary`는 선택 사항입니다. `temporary`를 생략하면 원본 슬롯과 같은 값을 사용합니다. 무효화된 슬롯은 복사할 수 없습니다. |
| `pg_copy_logical_replication_slot ( src_slot_name name, dst_slot_name name [, temporary boolean [, plugin name ]] )` → `record ( slot_name name, lsn pg_lsn )`<br>이름이 `src_slot_name`인 기존 논리 복제 슬롯을 이름이 `dst_slot_name`인 논리 복제 슬롯으로 복사하며, 선택적으로 출력 플러그인과 지속성을 바꿉니다. 새 슬롯 이름은 `pg_conflict_detection`일 수 없습니다. 충돌 감지용으로 예약되어 있기 때문입니다. 복사된 논리 슬롯은 원본 논리 슬롯과 같은 LSN에서 시작합니다. `temporary`와 `plugin`은 모두 선택 사항이며, 생략하면 원본 슬롯의 값을 사용합니다. 원본 논리 슬롯의 `failover` 옵션은 복사되지 않고 기본적으로 `false`로 설정됩니다. 이는 슬롯이 동기화되고 있는 대기 서버로 장애 조치한 뒤 논리 복제를 계속할 수 없게 되는 위험을 피하기 위한 것입니다. 무효화된 슬롯은 복사할 수 없습니다. |
| <a id="PG-LOGICAL-SLOT-GET-CHANGES"></a><br>`pg_logical_slot_get_changes ( slot_name name, upto_lsn pg_lsn, upto_nchanges integer, VARIADIC options text[] )` → `setof record ( lsn pg_lsn, xid xid, data text )`<br>마지막으로 변경 사항을 소비한 지점부터 시작하여 슬롯 `slot_name`의 변경 사항을 반환합니다. `upto_lsn`과 `upto_nchanges`가 NULL이면 논리 디코딩은 WAL의 끝까지 계속됩니다. `upto_lsn`이 NULL이 아니면 지정한 LSN 이전에 커밋된 트랜잭션만 디코딩에 포함됩니다. `upto_nchanges`가 NULL이 아니면 디코딩이 생성한 행의 수가 지정한 값을 초과할 때 디코딩이 멈춥니다. 하지만 이 제한은 각각의 새 트랜잭션 커밋을 디코딩할 때 생성된 행을 추가한 뒤에만 검사하므로, 실제로 반환되는 행의 수는 더 많을 수 있다는 점에 유의하세요. 지정한 슬롯이 논리 장애 조치 슬롯이면 [`synchronized_standby_slots`](runtime-config-replication.md#GUC-SYNCHRONIZED-STANDBY-SLOTS)에 지정된 모든 물리 슬롯이 WAL 수신을 확인할 때까지 함수가 반환되지 않습니다. |
| <a id="PG-LOGICAL-SLOT-PEEK-CHANGES"></a><br>`pg_logical_slot_peek_changes ( slot_name name, upto_lsn pg_lsn, upto_nchanges integer, VARIADIC options text[] )` → `setof record ( lsn pg_lsn, xid xid, data text )`<br>변경 사항이 소비되지 않는다는 점을 제외하면 `pg_logical_slot_get_changes()` 함수와 똑같이 동작합니다. 즉, 이후 호출에서 다시 반환됩니다. |
| <a id="PG-LOGICAL-SLOT-GET-BINARY-CHANGES"></a><br>`pg_logical_slot_get_binary_changes ( slot_name name, upto_lsn pg_lsn, upto_nchanges integer, VARIADIC options text[] )` → `setof record ( lsn pg_lsn, xid xid, data bytea )`<br>변경 사항이 `bytea`로 반환된다는 점을 제외하면 `pg_logical_slot_get_changes()` 함수와 똑같이 동작합니다. |
| <a id="PG-LOGICAL-SLOT-PEEK-BINARY-CHANGES"></a><br>`pg_logical_slot_peek_binary_changes ( slot_name name, upto_lsn pg_lsn, upto_nchanges integer, VARIADIC options text[] )` → `setof record ( lsn pg_lsn, xid xid, data bytea )`<br>변경 사항이 `bytea`로 반환된다는 점을 제외하면 `pg_logical_slot_peek_changes()` 함수와 똑같이 동작합니다. |
| <a id="PG-REPLICATION-SLOT-ADVANCE"></a><br>`pg_replication_slot_advance ( slot_name name, upto_lsn pg_lsn )` → `record ( slot_name name, end_lsn pg_lsn )`<br>이름이 `slot_name`인 복제 슬롯의 현재 확인된 위치를 진행시킵니다. 슬롯은 뒤로 이동하지 않으며 현재 삽입 위치를 넘어 이동하지도 않습니다. 슬롯의 이름과 실제로 진행된 위치를 반환합니다. 조금이라도 진행되면 갱신된 슬롯 위치 정보는 다음 체크포인트에서 기록됩니다. 따라서 충돌이 발생하면 슬롯이 이전 위치로 돌아갈 수 있습니다. 지정한 슬롯이 논리 장애 조치 슬롯이면 [`synchronized_standby_slots`](runtime-config-replication.md#GUC-SYNCHRONIZED-STANDBY-SLOTS)에 지정된 모든 물리 슬롯이 WAL 수신을 확인할 때까지 함수가 반환되지 않습니다. |
| <a id="PG-REPLICATION-ORIGIN-CREATE"></a><br>`pg_replication_origin_create ( node_name text )` → `oid`<br>주어진 외부 이름으로 복제 원본을 만들고 할당된 내부 ID를 반환합니다. 이름은 512바이트보다 길지 않아야 합니다. |
| <a id="PG-REPLICATION-ORIGIN-DROP"></a><br>`pg_replication_origin_drop ( node_name text )` → `void`<br>연결된 재생 진행 상황을 포함하여 이전에 만든 복제 원본을 삭제합니다. |
| `pg_replication_origin_oid ( node_name text )` → `oid`<br>이름으로 복제 원본을 찾아 내부 ID를 반환합니다. 그런 복제 원본이 없으면 `NULL`이 반환됩니다. |
| <a id="PG-REPLICATION-ORIGIN-SESSION-SETUP"></a><br>`pg_replication_origin_session_setup ( node_name text [, pid integer DEFAULT 0] )` → `void`<br>현재 세션을 주어진 원본에서 재생하는 것으로 표시하여 재생 진행 상황을 추적할 수 있게 합니다. 현재 선택된 원본이 없을 때만 사용할 수 있습니다. 취소하려면 `pg_replication_origin_session_reset`을 사용하세요. 여러 프로세스가 같은 복제 원본을 안전하게 사용할 수 있으면(예: 병렬 적용 프로세스) 선택적인 `pid` 매개변수를 사용하여 첫 번째 프로세스의 프로세스 ID를 지정할 수 있습니다. 첫 번째 프로세스는 `0`과 같은 `pid`를 제공해야 하고, 같은 복제 원본을 공유하는 다른 프로세스는 첫 번째 프로세스의 프로세스 ID를 제공해야 합니다. |
| `pg_replication_origin_session_reset ()` → `void`<br>`pg_replication_origin_session_setup()`의 효과를 취소합니다. |
| `pg_replication_origin_session_is_setup ()` → `boolean`<br>현재 세션에서 복제 원본이 선택되어 있으면 참을 반환합니다. |
| <a id="PG-REPLICATION-ORIGIN-SESSION-PROGRESS"></a><br>`pg_replication_origin_session_progress ( flush boolean )` → `pg_lsn`<br>현재 세션에서 선택된 복제 원본의 재생 위치를 반환합니다. 매개변수 `flush`는 대응하는 로컬 트랜잭션이 디스크로 플러시되었음을 보장할지 결정합니다. |
| <a id="PG-REPLICATION-ORIGIN-XACT-SETUP"></a><br>`pg_replication_origin_xact_setup ( origin_lsn pg_lsn, origin_timestamp timestamp with time zone )` → `void`<br>현재 트랜잭션을 주어진 LSN과 타임스탬프에 커밋된 트랜잭션을 재생하는 것으로 표시합니다. `pg_replication_origin_session_setup`을 사용하여 복제 원본을 선택했을 때만 호출할 수 있습니다. |
| <a id="PG-REPLICATION-ORIGIN-XACT-RESET"></a><br>`pg_replication_origin_xact_reset ()` → `void`<br>`pg_replication_origin_xact_setup()`의 효과를 취소합니다. |
| <a id="PG-REPLICATION-ORIGIN-ADVANCE"></a><br>`pg_replication_origin_advance ( node_name text, lsn pg_lsn )` → `void`<br>주어진 노드의 복제 진행 상황을 주어진 위치로 설정합니다. 이는 주로 초기 위치를 설정하거나 구성 변경 등의 뒤에 새 위치를 설정하는 데 유용합니다. 이 함수를 부주의하게 사용하면 데이터가 일관되지 않게 복제될 수 있다는 점에 주의하세요. |
| <a id="PG-REPLICATION-ORIGIN-PROGRESS"></a><br>`pg_replication_origin_progress ( node_name text, flush boolean )` → `pg_lsn`<br>주어진 복제 원본의 재생 위치를 반환합니다. 매개변수 `flush`는 대응하는 로컬 트랜잭션이 디스크로 플러시되었음을 보장할지 결정합니다. |
| <a id="PG-LOGICAL-EMIT-MESSAGE"></a><br>`pg_logical_emit_message ( transactional boolean, prefix text, message text [, flush boolean DEFAULT false] )` → `pg_lsn`<br>`pg_logical_emit_message ( transactional boolean, prefix text, message bytea [, flush boolean DEFAULT false] )` → `pg_lsn`<br>논리 디코딩 메시지를 내보냅니다. 이를 사용하여 WAL을 통해 논리 디코딩 플러그인에 일반 메시지를 전달할 수 있습니다. `transactional` 매개변수는 메시지가 현재 트랜잭션의 일부여야 하는지, 아니면 즉시 기록되어 논리 디코더가 레코드를 읽자마자 디코딩되어야 하는지 지정합니다. `prefix` 매개변수는 논리 디코딩 플러그인이 관심 있는 메시지를 쉽게 인식하는 데 사용할 수 있는 텍스트 접두사입니다. `message` 매개변수는 텍스트나 바이너리 형식으로 주는 메시지의 내용입니다. `flush` 매개변수(기본값은 `false`)는 메시지를 WAL로 즉시 플러시할지 제어합니다. 메시지의 WAL 레코드는 트랜잭션과 함께 플러시되므로 `flush`는 `transactional`과 함께 사용하면 효과가 없습니다. |
| <a id="PG-SYNC-REPLICATION-SLOTS"></a><br>`pg_sync_replication_slots ()` → `void`<br>주 서버의 논리 장애 조치 복제 슬롯을 대기 서버로 동기화합니다. 이 함수는 대기 서버에서만 실행할 수 있습니다. 동기화된 임시 슬롯이 있으면 논리 디코딩에 사용할 수 없으며 승격 후 삭제해야 합니다. 이 함수는 함수 호출을 시작할 때 주 서버에 있던 모든 장애 조치 슬롯이 동기화될 때까지 주기적으로 다시 시도합니다. 자세한 내용은 [47.2.3절](logicaldecoding-explanation.md#LOGICALDECODING-REPLICATION-SLOTS-SYNCHRONIZATION)을 참고하세요. [`sync_replication_slots`](runtime-config-replication.md#GUC-SYNC-REPLICATION-SLOTS)가 활성화되어 있고 slotsync 워커가 이미 슬롯 동기화를 수행하기 위해 실행 중이면 이 함수를 실행할 수 없다는 점에 유의하세요. |

## 9.29.7. 데이터베이스 객체 관리 함수 {#FUNCTIONS-ADMIN-DBOBJECT}

[표 9.103](#FUNCTIONS-ADMIN-DBSIZE)에 나온 함수는 데이터베이스 객체의 디스크 공간 사용량을 계산하거나, 사용량 결과를 표시하거나 이해하는 데 도움을 줍니다. `bigint` 결과는 바이트 단위입니다. 존재하는 객체를 나타내지 않는 OID를 이 함수 가운데 하나에 전달하면 `NULL`이 반환됩니다. 단, `pg_database_size`와 `pg_tablespace_size`는 오류를 발생시킵니다.

<a id="FUNCTIONS-ADMIN-DBSIZE"></a>**표 9.103. 데이터베이스 객체 크기 함수**

| 함수<br>설명 |
| --- |
| `pg_column_size ( "any" )` → `integer`<br>개별 데이터 값을 저장하는 데 사용된 바이트 수를 보여 줍니다. 테이블 열 값에 직접 적용하면 수행된 압축이 반영됩니다. |
| `pg_column_compression ( "any" )` → `text`<br>개별 가변 길이 값을 압축하는 데 사용된 압축 알고리즘을 보여 줍니다. 값이 압축되지 않았으면 `NULL`을 반환합니다. |
| `pg_column_toast_chunk_id ( "any" )` → `oid`<br>디스크에 있는 TOAST된 값의 `chunk_id`를 보여 줍니다. 값이 TOAST되지 않았거나 디스크에 없으면 `NULL`을 반환합니다. TOAST에 관한 자세한 정보는 [66.2절](https://www.postgresql.org/docs/19/storage-toast.html)을 참고하세요. |
| `pg_database_size ( name )` → `bigint`<br>`pg_database_size ( oid )` → `bigint`<br>지정한 이름이나 OID의 데이터베이스가 사용하는 총 디스크 공간을 계산합니다. 이 함수를 사용하려면 지정한 데이터베이스에 대한 `CONNECT` 권한(기본적으로 부여됨)이나 `pg_read_all_stats` 역할의 권한이 있어야 합니다. 데이터베이스가 존재하지 않으면 오류를 발생시킵니다. |
| `pg_indexes_size ( regclass )` → `bigint`<br>지정한 테이블에 연결된 인덱스가 사용하는 총 디스크 공간을 계산합니다. |
| `pg_relation_size ( relation regclass [, fork text ] )` → `bigint`<br>지정한 릴레이션의 "포크" 하나가 사용하는 디스크 공간을 계산합니다. (대부분의 목적에는 모든 포크의 크기를 합산하는 상위 수준 함수 `pg_total_relation_size`나 `pg_table_size`를 사용하는 것이 더 편리하다는 점에 유의하세요.) 인수가 하나이면 릴레이션의 주 데이터 포크 크기를 반환합니다. 두 번째 인수를 제공하여 검사할 포크를 지정할 수 있습니다.<br>• `main`은 릴레이션의 주 데이터 포크 크기를 반환합니다.<br>• `fsm`은 릴레이션과 연결된 여유 공간 맵([66.3절](https://www.postgresql.org/docs/19/storage-fsm.html) 참고)의 크기를 반환합니다.<br>• `vm`은 릴레이션과 연결된 가시성 맵([66.4절](https://www.postgresql.org/docs/19/storage-vm.html) 참고)의 크기를 반환합니다.<br>• `init`은 릴레이션과 연결된 초기화 포크가 있으면 그 크기를 반환합니다. |
| `pg_size_bytes ( text )` → `bigint`<br>(`pg_size_pretty`가 반환하는 것 같은) 사람이 읽을 수 있는 형식의 크기를 바이트로 변환합니다. 유효한 단위는 `bytes`, `B`, `kB`, `MB`, `GB`, `TB`, `PB`입니다. |
| `pg_size_pretty ( bigint )` → `text`<br>`pg_size_pretty ( numeric )` → `text`<br>바이트 단위 크기를 크기 단위(적절히 bytes, kB, MB, GB, TB 또는 PB)가 있는, 사람이 더 쉽게 읽을 수 있는 형식으로 변환합니다. 단위는 10의 거듭제곱이 아니라 2의 거듭제곱이므로 1kB는 1024바이트, 1MB는 1024<sup>2</sup> = 1048576바이트라는 점에 유의하세요. |
| `pg_table_size ( regclass )` → `bigint`<br>지정한 테이블이 사용하는 디스크 공간을 인덱스를 제외하고(하지만 TOAST 테이블이 있으면 TOAST 테이블, 여유 공간 맵, 가시성 맵은 포함하여) 계산합니다. |
| `pg_tablespace_size ( name )` → `bigint`<br>`pg_tablespace_size ( oid )` → `bigint`<br>지정한 이름이나 OID의 테이블스페이스에서 사용되는 총 디스크 공간을 계산합니다. 이 함수를 사용하려면, 현재 데이터베이스의 기본 테이블스페이스가 아닌 한 지정한 테이블스페이스에 대한 `CREATE` 권한이나 `pg_read_all_stats` 역할의 권한이 있어야 합니다. 테이블스페이스가 존재하지 않으면 오류를 발생시킵니다. |
| `pg_total_relation_size ( regclass )` → `bigint`<br>모든 인덱스와 TOAST 데이터를 포함하여 지정한 테이블이 사용하는 총 디스크 공간을 계산합니다. 결과는 `pg_table_size + pg_indexes_size`와 동등합니다. |

위에서 테이블이나 인덱스에 작용하는 함수는 `regclass` 인수를 받으며, 이는 단지 `pg_class` 시스템 카탈로그에 있는 테이블이나 인덱스의 OID입니다. 하지만 `regclass` 데이터 타입의 입력 변환기가 대신 처리해 주므로 OID를 직접 찾아볼 필요는 없습니다. 자세한 내용은 [8.19절](datatype-oid.md)을 참고하세요.

[표 9.104](#FUNCTIONS-ADMIN-DBLOCATION)에 나온 함수는 데이터베이스 객체와 연결된 특정 디스크 파일을 식별하는 데 도움을 줍니다.

<a id="FUNCTIONS-ADMIN-DBLOCATION"></a>**표 9.104. 데이터베이스 객체 위치 함수**

| 함수<br>설명 |
| --- |
| `pg_relation_filenode ( relation regclass )` → `oid`<br>지정한 릴레이션에 현재 할당된 "filenode" 번호를 반환합니다. filenode는 릴레이션에 사용되는 파일 이름의 기본 구성 요소입니다(자세한 정보는 [66.1절](https://www.postgresql.org/docs/19/storage-file-layout.html) 참고). 대부분의 릴레이션에서 결과는 `pg_class.relfilenode`와 같지만, 특정 시스템 카탈로그에서는 `relfilenode`가 0이므로 올바른 값을 얻으려면 이 함수를 사용해야 합니다. 뷰처럼 저장소가 없는 릴레이션을 전달하면 함수는 NULL을 반환합니다. |
| `pg_relation_filepath ( relation regclass )` → `text`<br>릴레이션의 전체 파일 경로 이름(데이터베이스 클러스터의 데이터 디렉터리 `PGDATA`에 상대적)을 반환합니다. |
| `pg_filenode_relation ( tablespace oid, filenode oid )` → `regclass`<br>릴레이션이 저장된 테이블스페이스 OID와 filenode가 주어지면 릴레이션의 OID를 반환합니다. 이는 본질적으로 `pg_relation_filepath`의 역매핑입니다. 데이터베이스의 기본 테이블스페이스에 있는 릴레이션의 경우 테이블스페이스를 0으로 지정할 수 있습니다. 현재 데이터베이스에 주어진 값과 연결된 릴레이션이 없거나 임시 릴레이션을 다루는 경우 `NULL`을 반환합니다. |

[표 9.105](#FUNCTIONS-ADMIN-COLLATION)에 콜레이션을 관리하는 데 사용하는 함수가 나열되어 있습니다.

<a id="FUNCTIONS-ADMIN-COLLATION"></a>**표 9.105. 콜레이션 관리 함수**

| 함수<br>설명 |
| --- |
| `pg_collation_actual_version ( oid )` → `text`<br>현재 운영 체제에 설치된 콜레이션 객체의 실제 버전을 반환합니다. 이 값이 `pg_collation.collversion`의 값과 다르면 콜레이션에 의존하는 객체를 다시 빌드해야 할 수 있습니다. [ALTER COLLATION](sql-altercollation.md)도 참고하세요. |
| `pg_database_collation_actual_version ( oid )` → `text`<br>현재 운영 체제에 설치된 데이터베이스 콜레이션의 실제 버전을 반환합니다. 이 값이 `pg_database.datcollversion`의 값과 다르면 콜레이션에 의존하는 객체를 다시 빌드해야 할 수 있습니다. [ALTER DATABASE](sql-alterdatabase.md)도 참고하세요. |
| `pg_import_system_collations ( schema regnamespace )` → `integer`<br>운영 체제에서 찾은 모든 로캘을 기반으로 시스템 카탈로그 `pg_collation`에 콜레이션을 추가합니다. 이는 `initdb`가 사용하는 것입니다. 자세한 내용은 [23.2.2절](collation.md#COLLATION-MANAGING)을 참고하세요. 나중에 운영 체제에 로캘을 추가로 설치하면 이 함수를 다시 실행하여 새 로캘에 대한 콜레이션을 추가할 수 있습니다. `pg_collation`의 기존 항목과 일치하는 로캘은 건너뜁니다. (하지만 운영 체제에 더 이상 존재하지 않는 로캘을 기반으로 한 콜레이션 객체는 이 함수가 제거하지 않습니다.) `schema` 매개변수는 일반적으로 `pg_catalog`이지만 필수 사항은 아니며, 콜레이션을 다른 스키마에 설치할 수도 있습니다. 함수는 새로 만든 콜레이션 객체의 수를 반환합니다. 이 함수의 사용은 슈퍼유저로 제한됩니다. |

[표 9.106](#FUNCTIONS-ADMIN-STATSMOD)에 통계를 조작하는 데 사용하는 함수가 나열되어 있습니다. 이 함수들은 복구 중에 실행할 수 없습니다.

!!! warning "Warning"

    이러한 통계 조작 함수로 변경한 내용은 [autovacuum](routine-vacuuming.md#AUTOVACUUM)(또는 수동 `VACUUM`이나 `ANALYZE`)이 덮어쓸 가능성이 높으므로 일시적인 것으로 간주해야 합니다.

<a id="FUNCTIONS-ADMIN-STATSMOD"></a>**표 9.106. 데이터베이스 객체 통계 조작 함수**

| 함수<br>설명 |
| --- |
| `pg_restore_relation_stats ( VARIADIC kwargs "any" )` → `boolean`<br>테이블 수준 통계를 갱신합니다. 보통 이러한 통계는 자동으로 수집되거나 [VACUUM](sql-vacuum.md) 또는 [ANALYZE](sql-analyze.md)의 일부로 갱신되므로 이 함수를 호출할 필요가 없습니다. 하지만 복원한 뒤 아직 `ANALYZE`를 실행하지 않았다면 최적화기가 더 나은 플랜을 선택할 수 있게 하는 데 유용합니다.<br>추적하는 통계는 버전마다 바뀔 수 있으므로 인수는 `argname`과 `argvalue`의 쌍으로 다음과 같은 형식으로 전달됩니다.<br>`SELECT pg_restore_relation_stats(`<br>`    'arg1name', 'arg1value'::arg1type,`<br>`    'arg2name', 'arg2value'::arg2type,`<br>`    'arg3name', 'arg3value'::arg3type);`<br>예를 들어 테이블 `mytable`의 `relpages`와 `reltuples` 값을 설정하려면 다음과 같이 합니다.<br>`SELECT pg_restore_relation_stats(`<br>`    'schemaname', 'myschema',`<br>`    'relname',    'mytable',`<br>`    'relpages',   173::integer,`<br>`    'reltuples',  10000::real);`<br>인수 `schemaname`과 `relname`은 필수이며 테이블을 지정합니다. 다른 인수는 [`pg_class`](https://www.postgresql.org/docs/19/catalog-pg-class.html)의 특정 열에 해당하는 통계의 이름과 값입니다. 현재 지원하는 릴레이션 통계는 `integer` 타입 값의 `relpages`, `real` 타입 값의 `reltuples`, `integer` 타입 값의 `relallvisible`, `integer` 타입 값의 `relallfrozen`입니다.<br>또한 이 함수는 통계가 유래한 서버 버전을 지정하는 `integer` 타입의 인수 이름 `version`을 받아들입니다. 이는 이전 버전의 PostgreSQL에서 통계를 옮기는 데 도움이 될 것으로 예상됩니다.<br>사소한 오류는 `WARNING`으로 보고되고 무시되며, 나머지 통계는 계속 복원됩니다. 지정한 모든 통계가 성공적으로 복원되면 `true`를, 그러지 않으면 `false`를 반환합니다.<br>호출자는 테이블에 대한 `MAINTAIN` 권한이 있거나 데이터베이스의 소유자여야 합니다. |
| `pg_clear_relation_stats ( schemaname text, relname text )` → `void`<br>테이블을 새로 만든 것처럼 주어진 릴레이션의 테이블 수준 통계를 지웁니다.<br>호출자는 테이블에 대한 `MAINTAIN` 권한이 있거나 데이터베이스의 소유자여야 합니다. |
| `pg_restore_attribute_stats ( VARIADIC kwargs "any" )` → `boolean`<br>열 수준 통계를 만들거나 갱신합니다. 보통 이러한 통계는 자동으로 수집되거나 [VACUUM](sql-vacuum.md) 또는 [ANALYZE](sql-analyze.md)의 일부로 갱신되므로 이 함수를 호출할 필요가 없습니다. 하지만 복원한 뒤 아직 `ANALYZE`를 실행하지 않았다면 최적화기가 더 나은 플랜을 선택할 수 있게 하는 데 유용합니다.<br>추적하는 통계는 버전마다 바뀔 수 있으므로 인수는 `argname`과 `argvalue`의 쌍으로 다음과 같은 형식으로 전달됩니다.<br>`SELECT pg_restore_attribute_stats(`<br>`    'arg1name', 'arg1value'::arg1type,`<br>`    'arg2name', 'arg2value'::arg2type,`<br>`    'arg3name', 'arg3value'::arg3type);`<br>예를 들어 테이블 `mytable`의 속성 `col1`에 대한 `avg_width`와 `null_frac` 값을 설정하려면 다음과 같이 합니다.<br>`SELECT pg_restore_attribute_stats(`<br>`    'schemaname', 'myschema',`<br>`    'relname',    'mytable',`<br>`    'attname',    'col1',`<br>`    'inherited',  false,`<br>`    'avg_width',  125::integer,`<br>`    'null_frac',  0.5::real);`<br>필수 인수는 다음과 같습니다. 테이블을 지정하는 `text` 타입 값의 `schemaname`과 `relname`, 열을 지정하는 `text` 타입 값의 `attname` 또는 `smallint` 타입 값의 `attnum`, 그리고 통계에 자식 테이블의 값이 포함되는지 지정하는 `inherited`입니다. 다른 인수는 [`pg_stats`](https://www.postgresql.org/docs/19/view-pg-stats.html)의 열에 해당하는 통계의 이름과 값입니다.<br>또한 이 함수는 통계가 유래한 서버 버전을 지정하는 `integer` 타입의 인수 이름 `version`을 받아들입니다. 이는 이전 버전의 PostgreSQL에서 통계를 옮기는 데 도움이 될 것으로 예상됩니다.<br>사소한 오류는 `WARNING`으로 보고되고 무시되며, 나머지 통계는 계속 복원됩니다. 지정한 모든 통계가 성공적으로 복원되면 `true`를, 그러지 않으면 `false`를 반환합니다.<br>호출자는 테이블에 대한 `MAINTAIN` 권한이 있거나 데이터베이스의 소유자여야 합니다. |
| `pg_clear_attribute_stats ( schemaname text, relname text, attname text, inherited boolean )` → `void`<br>테이블을 새로 만든 것처럼 주어진 릴레이션과 속성의 열 수준 통계를 지웁니다.<br>호출자는 테이블에 대한 `MAINTAIN` 권한이 있거나 데이터베이스의 소유자여야 합니다. |
| `pg_restore_extended_stats ( VARIADIC kwargs "any" )` → `boolean`<br>통계 객체의 통계를 만들거나 갱신합니다. 보통 이러한 통계는 자동으로 수집되거나 [VACUUM](sql-vacuum.md) 또는 [ANALYZE](sql-analyze.md)의 일부로 갱신되므로 이 함수를 호출할 필요가 없습니다. 하지만 복원한 뒤 아직 `ANALYZE`를 실행하지 않았다면 최적화기가 더 나은 플랜을 선택할 수 있게 하는 데 유용합니다.<br>추적하는 통계는 버전마다 바뀔 수 있으므로 인수는 `argname`과 `argvalue`의 쌍으로 다음과 같은 형식으로 전달됩니다.<br>`SELECT pg_restore_extended_stats(`<br>`    'arg1name', 'arg1value'::arg1type,`<br>`    'arg2name', 'arg2value'::arg2type,`<br>`    'arg3name', 'arg3value'::arg3type);`<br>예를 들어 통계 객체 `myschema.mystatsobj`의 몇 가지 값을 설정하려면 다음과 같이 합니다.<br>`SELECT pg_restore_extended_stats(`<br>`    'schemaname',            'tab_schema',`<br>`    'relname',               'tab_name',`<br>`    'statistics_schemaname', 'stats_schema',`<br>`    'statistics_name',       'stats_name',`<br>`    'inherited',             false,`<br>`    'n_distinct',            '[{"attributes" : [2,3], "ndistinct" : 4}]'::pg_ndistinct,`<br>`    'dependencies',          '{"2 => 1": 1.000000, "2 => -1": 1.000000, "2 => -2": 1.000000}'::pg_dependencies,`<br>`    'exprs',                 '[`<br>`                               {`<br>`                                   "avg_width": "4",`<br>`                                   "null_frac": "0.5",`<br>`                                   "n_distinct": "-0.75",`<br>`                                   "correlation": "-0.6",`<br>`                                   "histogram_bounds": "{-1,0}",`<br>`                                   "most_common_vals": "{1}",`<br>`                                   "most_common_elems": null,`<br>`                                   "most_common_freqs": "{0.5}",`<br>`                                   "elem_count_histogram": null,`<br>`                                   "most_common_elem_freqs": null`<br>`                               },`<br>`                               {`<br>`                                   "avg_width": "4",`<br>`                                   "null_frac": "0.25",`<br>`                                   "n_distinct": "-0.5",`<br>`                                   "correlation": "1",`<br>`                                   "histogram_bounds": null,`<br>`                                   "most_common_vals": "{2}",`<br>`                                   "most_common_elems": null,`<br>`                                   "most_common_freqs": "{0.5}",`<br>`                                   "elem_count_histogram": null,`<br>`                                   "most_common_elem_freqs": null`<br>`                               }`<br>`                              ]'::jsonb);`<br>필수 인수는 다음과 같습니다. 통계가 관련된 테이블의 스키마를 나타내는 `name` 타입 값의 `schemaname`, 통계가 관련된 테이블을 나타내는 `name` 타입 값의 `relname`, 통계 객체의 스키마를 지정하는 `name` 타입 값의 `statistics_schemaname`, 통계 객체의 이름을 지정하는 `name` 타입 값의 `statistics_name`, 그리고 통계에 자식 테이블의 값이 포함되는지 지정하는 `inherited`입니다.<br>다른 인수는 [`pg_stats_ext`](https://www.postgresql.org/docs/19/view-pg-stats-ext.html)의 열에 해당하는 통계의 이름과 값입니다. 이 함수는 현재 `n_distinct`, `dependencies`, `most_common_vals`, `most_common_freqs`, `most_common_base_freqs`를 지원합니다. 확장 통계 객체에 있는 표현식의 통계를 받아들이기 위해 `jsonb` 타입의 매개변수 `exprs`를 사용할 수 있습니다. 이는 표현식의 수가 확장 통계 객체의 정의와 일치하는 1차원 배열이어야 하며, [`pg_stats_ext_exprs`](https://www.postgresql.org/docs/19/view-pg-stats-ext-exprs.html)의 각 통계 열에 대한 json 요소로 이루어져야 합니다.<br>또한 이 함수는 통계가 유래한 서버 버전을 지정하는 `integer` 타입의 인수 이름 `version`을 받아들입니다. 이는 이전 버전의 PostgreSQL에서 통계를 옮기는 데 도움이 될 것으로 예상됩니다.<br>사소한 오류는 `WARNING`으로 보고되고 무시되며, 나머지 통계는 계속 복원됩니다. 지정한 모든 통계가 성공적으로 복원되면 `true`를, 그러지 않으면 `false`를 반환합니다.<br>호출자는 테이블에 대한 `MAINTAIN` 권한이 있거나 데이터베이스의 소유자여야 합니다. |
| `pg_clear_extended_stats ( schemaname name, relname name, statistics_schemaname name, statistics_name name, inherited boolean )` → `void`<br>객체를 새로 만든 것처럼 확장 통계 객체의 데이터를 지웁니다. 필수 인수는 통계를 지울 릴레이션의 스키마와 테이블 이름을 지정하는 `schemaname`과 `relname`, 그리고 지울 확장 통계 객체의 스키마와 확장 통계 이름을 지정하는 `statistics_schemaname`과 `statistics_name`입니다.<br>호출자는 테이블에 대한 `MAINTAIN` 권한이 있거나 데이터베이스의 소유자여야 합니다. |

[표 9.107](#FUNCTIONS-INFO-PARTITION)에 파티션된 테이블의 구조에 관한 정보를 제공하는 함수가 나열되어 있습니다.

<a id="FUNCTIONS-INFO-PARTITION"></a>**표 9.107. 파티셔닝 정보 함수**

| 함수<br>설명 |
| --- |
| `pg_partition_tree ( regclass )` → `setof record ( relid regclass, parentrelid regclass, isleaf boolean, level integer )`<br>주어진 파티션된 테이블이나 파티션된 인덱스의 파티션 트리에 있는 테이블이나 인덱스를 파티션마다 한 행씩 나열합니다. 제공되는 정보에는 파티션의 OID, 직계 부모의 OID, 파티션이 리프인지 알려 주는 불리언 값, 계층 구조에서의 수준을 알려 주는 정수가 포함됩니다. 수준 값은 입력 테이블이나 인덱스의 경우 0, 그 직계 자식 파티션의 경우 1, 그 파티션의 파티션은 2와 같은 식입니다. 릴레이션이 존재하지 않거나 파티션이나 파티션된 테이블이 아니면 행을 반환하지 않습니다. |
| `pg_partition_ancestors ( regclass )` → `setof regclass`<br>릴레이션 자체를 포함하여 주어진 파티션의 조상 릴레이션을 나열합니다. 릴레이션이 존재하지 않거나 파티션이나 파티션된 테이블이 아니면 행을 반환하지 않습니다. |
| `pg_partition_root ( regclass )` → `regclass`<br>주어진 릴레이션이 속하는 파티션 트리의 최상위 부모를 반환합니다. 릴레이션이 존재하지 않거나 파티션이나 파티션된 테이블이 아니면 `NULL`을 반환합니다. |

예를 들어 파티션된 테이블 `measurement`에 들어 있는 데이터의 총 크기를 확인하려면 다음 쿼리를 사용할 수 있습니다.

```sql
SELECT pg_size_pretty(sum(pg_relation_size(relid))) AS total_size
  FROM pg_partition_tree('measurement');
```

## 9.29.8. 인덱스 유지 관리 함수 {#FUNCTIONS-ADMIN-INDEX}

[표 9.108](#FUNCTIONS-ADMIN-INDEX-TABLE)에 인덱스 유지 관리 작업에 사용할 수 있는 함수가 나와 있습니다. (이러한 유지 관리 작업은 보통 autovacuum이 자동으로 수행하며, 이 함수들은 특수한 경우에만 필요하다는 점에 유의하세요.) 이 함수들은 복구 중에 실행할 수 없습니다. 이 함수들의 사용은 슈퍼유저와 주어진 인덱스의 소유자로 제한됩니다.

<a id="FUNCTIONS-ADMIN-INDEX-TABLE"></a>**표 9.108. 인덱스 유지 관리 함수**

| 함수<br>설명 |
| --- |
| `brin_summarize_new_values ( index regclass )` → `integer`<br>지정한 BRIN 인덱스를 스캔하여 현재 인덱스가 요약하지 않은 기본 테이블의 페이지 범위를 찾습니다. 그런 범위마다 해당 테이블 페이지를 스캔하여 새 요약 인덱스 튜플을 만듭니다. 인덱스에 삽입된 새 페이지 범위 요약의 수를 반환합니다. |
| `brin_summarize_range ( index regclass, blockNumber bigint )` → `integer`<br>주어진 블록을 포함하는 페이지 범위가 아직 요약되지 않았으면 요약합니다. 주어진 테이블 블록 번호를 포함하는 페이지 범위만 처리한다는 점을 제외하면 `brin_summarize_new_values`와 비슷합니다. |
| `brin_desummarize_range ( index regclass, blockNumber bigint )` → `void`<br>주어진 테이블 블록을 포함하는 페이지 범위를 요약하는 BRIN 인덱스 튜플이 있으면 제거합니다. |
| `gin_clean_pending_list ( index regclass )` → `bigint`<br>지정한 GIN 인덱스의 "대기" 목록에 있는 항목을 주 GIN 데이터 구조로 한꺼번에 옮겨 목록을 정리합니다. 대기 목록에서 제거된 페이지 수를 반환합니다. 인수가 `fastupdate` 옵션을 비활성화하고 만든 GIN 인덱스이면, 인덱스에 대기 목록이 없으므로 정리가 일어나지 않고 결과는 0입니다. 대기 목록과 `fastupdate` 옵션에 관한 자세한 내용은 [65.4.4.1절](https://www.postgresql.org/docs/19/gin.html#GIN-FAST-UPDATE)과 [65.4.5절](https://www.postgresql.org/docs/19/gin.html#GIN-TIPS)을 참고하세요. |

## 9.29.9. 일반 파일 접근 함수 {#FUNCTIONS-ADMIN-GENFILE}

[표 9.109](#FUNCTIONS-ADMIN-GENFILE-TABLE)에 나온 함수는 서버를 호스팅하는 컴퓨터의 파일에 대한 네이티브 접근을 제공합니다. 사용자가 슈퍼유저이거나 `pg_read_server_files` 역할을 부여받지 않은 한, 데이터베이스 클러스터 디렉터리와 `log_directory` 안의 파일에만 접근할 수 있습니다. 클러스터 디렉터리의 파일에는 상대 경로를, 로그 파일에는 `log_directory` 구성 설정과 일치하는 경로를 사용하세요.

사용자에게 `pg_read_file()`이나 관련 함수에 대한 EXECUTE 권한을 부여하면 데이터베이스 서버 프로세스가 읽을 수 있는 서버의 모든 파일을 읽을 수 있게 된다는 점에 유의하세요. 이 함수들은 데이터베이스 안의 모든 권한 검사를 우회합니다. 이는 예를 들어 그런 접근 권한이 있는 사용자가 인증 정보가 저장된 `pg_authid` 테이블의 내용은 물론 데이터베이스의 모든 테이블 데이터를 읽을 수 있다는 의미입니다. 따라서 이 함수들에 대한 접근 권한을 부여하는 것은 신중하게 고려해야 합니다.

이 함수들에 대한 권한을 부여할 때, 선택적 매개변수가 있는 표 항목은 대부분 매개변수 목록이 다른 여러 물리적 함수로 구현되어 있다는 점에 유의하세요. 사용하려면 그런 함수마다 권한을 따로 부여해야 합니다. psql의 `\df` 명령은 실제 함수 시그니처를 확인하는 데 유용할 수 있습니다.

이 함수들 가운데 일부는 파일이나 디렉터리가 존재하지 않을 때의 동작을 지정하는 선택적인 `missing_ok` 매개변수를 받습니다. `true`이면 함수는 적절히 `NULL`이나 빈 결과 집합을 반환합니다. `false`이면 오류가 발생합니다. ("파일을 찾을 수 없음" 이외의 실패 조건은 어느 경우든 오류로 보고됩니다.) 기본값은 `false`입니다.

<a id="FUNCTIONS-ADMIN-GENFILE-TABLE"></a>**표 9.109. 일반 파일 접근 함수**

| 함수<br>설명 |
| --- |
| `pg_ls_dir ( dirname text [, missing_ok boolean, include_dot_dirs boolean ] )` → `setof text`<br>지정한 디렉터리에 있는 모든 파일(과 디렉터리 및 다른 특수 파일)의 이름을 반환합니다. `include_dot_dirs` 매개변수는 결과 집합에 "."과 ".."을 포함할지 나타내며, 기본값은 제외하는 것입니다. 이들을 포함하면 `missing_ok`가 `true`일 때 빈 디렉터리와 존재하지 않는 디렉터리를 구별하는 데 유용할 수 있습니다.<br>이 함수는 기본적으로 슈퍼유저로 제한되지만, 다른 사용자에게 함수를 실행할 수 있도록 EXECUTE를 부여할 수 있습니다. |
| `pg_ls_logdir ()` → `setof record ( name text, size bigint, modification timestamp with time zone )`<br>서버의 로그 디렉터리에 있는 각 일반 파일의 이름, 크기, 마지막 수정 시간(mtime)을 반환합니다. 점으로 시작하는 파일 이름, 디렉터리, 다른 특수 파일은 제외됩니다.<br>이 함수는 기본적으로 슈퍼유저와 `pg_monitor` 역할의 권한을 가진 역할로 제한되지만, 다른 사용자에게 함수를 실행할 수 있도록 EXECUTE를 부여할 수 있습니다. |
| `pg_ls_waldir ()` → `setof record ( name text, size bigint, modification timestamp with time zone )`<br>서버의 미리 쓰기 로그(WAL) 디렉터리에 있는 각 일반 파일의 이름, 크기, 마지막 수정 시간(mtime)을 반환합니다. 점으로 시작하는 파일 이름, 디렉터리, 다른 특수 파일은 제외됩니다.<br>이 함수는 기본적으로 슈퍼유저와 `pg_monitor` 역할의 권한을 가진 역할로 제한되지만, 다른 사용자에게 함수를 실행할 수 있도록 EXECUTE를 부여할 수 있습니다. |
| `pg_ls_logicalmapdir ()` → `setof record ( name text, size bigint, modification timestamp with time zone )`<br>서버의 `pg_logical/mappings` 디렉터리에 있는 각 일반 파일의 이름, 크기, 마지막 수정 시간(mtime)을 반환합니다. 점으로 시작하는 파일 이름, 디렉터리, 다른 특수 파일은 제외됩니다.<br>이 함수는 기본적으로 슈퍼유저와 `pg_monitor` 역할의 멤버로 제한되지만, 다른 사용자에게 함수를 실행할 수 있도록 EXECUTE를 부여할 수 있습니다. |
| `pg_ls_logicalsnapdir ()` → `setof record ( name text, size bigint, modification timestamp with time zone )`<br>서버의 `pg_logical/snapshots` 디렉터리에 있는 각 일반 파일의 이름, 크기, 마지막 수정 시간(mtime)을 반환합니다. 점으로 시작하는 파일 이름, 디렉터리, 다른 특수 파일은 제외됩니다.<br>이 함수는 기본적으로 슈퍼유저와 `pg_monitor` 역할의 멤버로 제한되지만, 다른 사용자에게 함수를 실행할 수 있도록 EXECUTE를 부여할 수 있습니다. |
| `pg_ls_replslotdir ( slot_name text )` → `setof record ( name text, size bigint, modification timestamp with time zone )`<br>서버의 `pg_replslot/slot_name` 디렉터리에 있는 각 일반 파일의 이름, 크기, 마지막 수정 시간(mtime)을 반환합니다. 여기에서 `slot_name`은 함수의 입력으로 제공한 복제 슬롯의 이름입니다. 점으로 시작하는 파일 이름, 디렉터리, 다른 특수 파일은 제외됩니다.<br>이 함수는 기본적으로 슈퍼유저와 `pg_monitor` 역할의 멤버로 제한되지만, 다른 사용자에게 함수를 실행할 수 있도록 EXECUTE를 부여할 수 있습니다. |
| `pg_ls_summariesdir ()` → `setof record ( name text, size bigint, modification timestamp with time zone )`<br>서버의 WAL 요약 디렉터리(`pg_wal/summaries`)에 있는 각 일반 파일의 이름, 크기, 마지막 수정 시간(mtime)을 반환합니다. 점으로 시작하는 파일 이름, 디렉터리, 다른 특수 파일은 제외됩니다.<br>이 함수는 기본적으로 슈퍼유저와 `pg_monitor` 역할의 멤버로 제한되지만, 다른 사용자에게 함수를 실행할 수 있도록 EXECUTE를 부여할 수 있습니다. |
| `pg_ls_archive_statusdir ()` → `setof record ( name text, size bigint, modification timestamp with time zone )`<br>서버의 WAL 보관 상태 디렉터리(`pg_wal/archive_status`)에 있는 각 일반 파일의 이름, 크기, 마지막 수정 시간(mtime)을 반환합니다. 점으로 시작하는 파일 이름, 디렉터리, 다른 특수 파일은 제외됩니다.<br>이 함수는 기본적으로 슈퍼유저와 `pg_monitor` 역할의 멤버로 제한되지만, 다른 사용자에게 함수를 실행할 수 있도록 EXECUTE를 부여할 수 있습니다. |
| `pg_ls_tmpdir ( [ tablespace oid ] )` → `setof record ( name text, size bigint, modification timestamp with time zone )`<br>지정한 `tablespace`의 임시 파일 디렉터리에 있는 각 일반 파일의 이름, 크기, 마지막 수정 시간(mtime)을 반환합니다. `tablespace`를 제공하지 않으면 `pg_default` 테이블스페이스를 검사합니다. 점으로 시작하는 파일 이름, 디렉터리, 다른 특수 파일은 제외됩니다.<br>이 함수는 기본적으로 슈퍼유저와 `pg_monitor` 역할의 멤버로 제한되지만, 다른 사용자에게 함수를 실행할 수 있도록 EXECUTE를 부여할 수 있습니다. |
| `pg_read_file ( filename text [, offset bigint, length bigint ] [, missing_ok boolean ] )` → `text`<br>주어진 바이트 `offset`부터 시작하여 최대 `length`바이트(파일의 끝에 먼저 도달하면 더 적음)를 반환하는 방식으로 텍스트 파일의 전부나 일부를 반환합니다. `offset`이 음수이면 파일의 끝을 기준으로 합니다. `offset`과 `length`를 생략하면 전체 파일이 반환됩니다. 파일에서 읽은 바이트는 데이터베이스 인코딩의 문자열로 해석되며, 그 인코딩에서 유효하지 않으면 오류가 발생합니다.<br>이 함수는 기본적으로 슈퍼유저로 제한되지만, 다른 사용자에게 함수를 실행할 수 있도록 EXECUTE를 부여할 수 있습니다. |
| `pg_read_binary_file ( filename text [, offset bigint, length bigint ] [, missing_ok boolean ] )` → `bytea`<br>파일의 전부나 일부를 반환합니다. 이 함수는 임의의 바이너리 데이터를 읽을 수 있고 결과를 `text`가 아니라 `bytea`로 반환한다는 점을 제외하면 `pg_read_file`과 동일합니다. 따라서 인코딩 검사를 수행하지 않습니다.<br>이 함수는 기본적으로 슈퍼유저로 제한되지만, 다른 사용자에게 함수를 실행할 수 있도록 EXECUTE를 부여할 수 있습니다.<br>`convert_from` 함수와 함께 사용하면 이 함수로 지정한 인코딩의 텍스트 파일을 읽어 데이터베이스의 인코딩으로 변환할 수 있습니다.<br>`SELECT convert_from(pg_read_binary_file('file_in_utf8.txt'), 'UTF8');` |
| `pg_stat_file ( filename text [, missing_ok boolean ] )` → `record ( size bigint, access timestamp with time zone, modification timestamp with time zone, change timestamp with time zone, creation timestamp with time zone, isdir boolean )`<br>파일의 크기, 마지막 접근 타임스탬프, 마지막 수정 타임스탬프, 마지막 파일 상태 변경 타임스탬프(Unix 플랫폼만 해당), 파일 생성 타임스탬프(Windows만 해당), 디렉터리인지 나타내는 플래그가 들어 있는 레코드를 반환합니다.<br>이 함수는 기본적으로 슈퍼유저로 제한되지만, 다른 사용자에게 함수를 실행할 수 있도록 EXECUTE를 부여할 수 있습니다. |

## 9.29.10. 권고 잠금 함수 {#FUNCTIONS-ADVISORY-LOCKS}

[표 9.110](#FUNCTIONS-ADVISORY-LOCKS-TABLE)에 나온 함수는 권고 잠금을 관리합니다. 이 함수들의 올바른 사용에 관한 자세한 내용은 [13.3.5절](explicit-locking.md#ADVISORY-LOCKS)을 참고하세요.

이 함수들은 모두 애플리케이션이 정의한 리소스를 잠그는 데 사용하기 위한 것이며, 리소스는 단일 64비트 키 값이나 두 개의 32비트 키 값으로 식별할 수 있습니다(이 두 키 공간은 겹치지 않는다는 점에 유의하세요). 다른 세션이 이미 같은 리소스 식별자에 대해 충돌하는 잠금을 보유하고 있으면, 함수에 따라 리소스를 사용할 수 있게 될 때까지 기다리거나 `false` 결과를 반환합니다. 잠금은 공유이거나 배타적일 수 있습니다. 공유 잠금은 같은 리소스에 대한 다른 공유 잠금과 충돌하지 않고 배타적 잠금과만 충돌합니다. 잠금은 세션 수준에서 획득하거나(해제하거나 세션이 끝날 때까지 보유) 트랜잭션 수준에서 획득할 수 있습니다(현재 트랜잭션이 끝날 때까지 보유하며 수동으로 해제하는 방법은 없음). 여러 세션 수준 잠금 요청은 누적되므로, 같은 리소스 식별자를 세 번 잠갔으면 세션이 끝나기 전에 리소스를 해제하기 위해 잠금 해제 요청도 세 번 있어야 합니다.

<a id="FUNCTIONS-ADVISORY-LOCKS-TABLE"></a>**표 9.110. 권고 잠금 함수**

| 함수<br>설명 |
| --- |
| `pg_advisory_lock ( key bigint )` → `void`<br>`pg_advisory_lock ( key1 integer, key2 integer )` → `void`<br>배타적 세션 수준 권고 잠금을 획득하며, 필요하면 기다립니다. |
| `pg_advisory_lock_shared ( key bigint )` → `void`<br>`pg_advisory_lock_shared ( key1 integer, key2 integer )` → `void`<br>공유 세션 수준 권고 잠금을 획득하며, 필요하면 기다립니다. |
| `pg_advisory_unlock ( key bigint )` → `boolean`<br>`pg_advisory_unlock ( key1 integer, key2 integer )` → `boolean`<br>이전에 획득한 배타적 세션 수준 권고 잠금을 해제합니다. 잠금이 성공적으로 해제되면 `true`를 반환합니다. 잠금을 보유하고 있지 않았으면 `false`를 반환하고, 추가로 서버가 SQL 경고를 보고합니다. |
| `pg_advisory_unlock_all ()` → `void`<br>현재 세션이 보유한 모든 세션 수준 권고 잠금을 해제합니다. (이 함수는 클라이언트가 비정상적으로 연결을 끊더라도 세션이 끝날 때 암시적으로 호출됩니다.) |
| `pg_advisory_unlock_shared ( key bigint )` → `boolean`<br>`pg_advisory_unlock_shared ( key1 integer, key2 integer )` → `boolean`<br>이전에 획득한 공유 세션 수준 권고 잠금을 해제합니다. 잠금이 성공적으로 해제되면 `true`를 반환합니다. 잠금을 보유하고 있지 않았으면 `false`를 반환하고, 추가로 서버가 SQL 경고를 보고합니다. |
| `pg_advisory_xact_lock ( key bigint )` → `void`<br>`pg_advisory_xact_lock ( key1 integer, key2 integer )` → `void`<br>배타적 트랜잭션 수준 권고 잠금을 획득하며, 필요하면 기다립니다. |
| `pg_advisory_xact_lock_shared ( key bigint )` → `void`<br>`pg_advisory_xact_lock_shared ( key1 integer, key2 integer )` → `void`<br>공유 트랜잭션 수준 권고 잠금을 획득하며, 필요하면 기다립니다. |
| `pg_try_advisory_lock ( key bigint )` → `boolean`<br>`pg_try_advisory_lock ( key1 integer, key2 integer )` → `boolean`<br>가능하면 배타적 세션 수준 권고 잠금을 획득합니다. 잠금을 즉시 획득하고 `true`를 반환하거나, 잠금을 즉시 획득할 수 없으면 기다리지 않고 `false`를 반환합니다. |
| `pg_try_advisory_lock_shared ( key bigint )` → `boolean`<br>`pg_try_advisory_lock_shared ( key1 integer, key2 integer )` → `boolean`<br>가능하면 공유 세션 수준 권고 잠금을 획득합니다. 잠금을 즉시 획득하고 `true`를 반환하거나, 잠금을 즉시 획득할 수 없으면 기다리지 않고 `false`를 반환합니다. |
| `pg_try_advisory_xact_lock ( key bigint )` → `boolean`<br>`pg_try_advisory_xact_lock ( key1 integer, key2 integer )` → `boolean`<br>가능하면 배타적 트랜잭션 수준 권고 잠금을 획득합니다. 잠금을 즉시 획득하고 `true`를 반환하거나, 잠금을 즉시 획득할 수 없으면 기다리지 않고 `false`를 반환합니다. |
| `pg_try_advisory_xact_lock_shared ( key bigint )` → `boolean`<br>`pg_try_advisory_xact_lock_shared ( key1 integer, key2 integer )` → `boolean`<br>가능하면 공유 트랜잭션 수준 권고 잠금을 획득합니다. 잠금을 즉시 획득하고 `true`를 반환하거나, 잠금을 즉시 획득할 수 없으면 기다리지 않고 `false`를 반환합니다. |
