<!-- 원문: https://www.postgresql.org/docs/19/view-pg-aios.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 53.2. `pg_aios` {#VIEW-PG-AIOS}

`pg_aios` 뷰는 현재 사용 중인 모든 [비동기 I/O(asynchronous I/O)](glossary.md#GLOSSARY-AIO) 핸들을 나열합니다. I/O 핸들은 준비 중이거나, 실행 중이거나, 완료 과정에 있는 I/O 작업을 참조하는 데 사용됩니다. `pg_aios`에는 I/O 핸들마다 행이 하나씩 들어 있습니다.

이 뷰는 주로 PostgreSQL 개발자에게 유용하지만, PostgreSQL을 튜닝할 때도 유용할 수 있습니다.

**표 53.2. `pg_aios` 열**

| 열 타입<br>설명 |
| --- |
| `pid int4`<br>이 I/O를 실행하는 서버 프로세스의 프로세스 ID입니다. |
| `io_id int4`<br>I/O 핸들의 식별자입니다. 핸들은 I/O가 완료되면(또는 I/O가 시작되기 전에 핸들이 해제되면) 재사용됩니다. 재사용될 때 [`pg_aios.io_generation`](#VIEW-PG-AIOS-IO-GENERATION)이 증가합니다. |
| <a id="VIEW-PG-AIOS-IO-GENERATION"></a><br>`io_generation int8`<br>I/O 핸들의 세대입니다. |
| `state text`<br>I/O 핸들의 상태는 다음과 같습니다.<br>• `HANDED_OUT`: 코드에서 참조하지만 아직 사용되지 않음<br>• `DEFINED`: 실행에 필요한 정보가 알려짐<br>• `STAGED`: 실행할 준비가 됨<br>• `SUBMITTED`: 실행하도록 제출됨<br>• `COMPLETED_IO`: 끝났지만 결과가 아직 처리되지 않음<br>• `COMPLETED_SHARED`: 공유 완료 처리가 완료됨<br>• `COMPLETED_LOCAL`: 백엔드 로컬 완료 처리가 완료됨 |
| `operation text`<br>I/O 핸들을 사용하여 수행하는 작업은 다음과 같습니다.<br>• `invalid`: 아직 알 수 없음<br>• `readv`: 벡터 읽기<br>• `writev`: 벡터 쓰기 |
| `off int8`<br>I/O 작업의 오프셋입니다. |
| `length int8`<br>I/O 작업의 길이입니다. |
| `target text`<br>I/O가 대상으로 하는 객체의 종류는 다음과 같습니다.<br>• `smgr`: 릴레이션에 대한 I/O |
| `handle_data_len int2`<br>I/O 작업과 연관된 데이터의 길이입니다. [shared_buffers](runtime-config-resource.md#GUC-SHARED-BUFFERS)와 [temp_buffers](runtime-config-resource.md#GUC-TEMP-BUFFERS)에 대한 I/O의 경우 I/O가 작업하는 버퍼의 수를 나타냅니다. |
| `raw_result int4`<br>I/O 작업의 저수준 결과이며, 작업이 아직 완료되지 않았으면 NULL입니다. |
| `result text`<br>I/O 작업의 고수준 결과는 다음과 같습니다.<br>• `UNKNOWN`은 작업의 결과를 아직 알 수 없음을 의미합니다.<br>• `OK`는 I/O가 성공적으로 완료되었음을 의미합니다.<br>• `PARTIAL`은 I/O가 오류 없이 완료되었지만 모든 데이터를 처리하지는 않았음을 의미합니다. 일반적으로 호출자는 재시도하여 나머지 작업을 별도의 I/O로 수행해야 합니다.<br>• `WARNING`은 I/O가 오류 없이 완료되었지만 I/O의 실행이 경고를 일으켰음을 의미합니다. 예를 들어 [zero_damaged_pages](runtime-config-developer.md#GUC-ZERO-DAMAGED-PAGES)를 활성화한 상태에서 손상된 버퍼를 만난 경우입니다.<br>• `ERROR`는 I/O가 오류로 실패했음을 의미합니다. |
| `target_desc text`<br>I/O 작업이 대상으로 하는 것에 대한 설명입니다. |
| `f_sync bool`<br>I/O가 동기적으로 실행되는지를 나타내는 플래그입니다. |
| `f_localmem bool`<br>I/O가 프로세스 로컬 메모리를 참조하는지를 나타내는 플래그입니다. |
| `f_buffered bool`<br>I/O가 버퍼링된 I/O인지를 나타내는 플래그입니다. |

`pg_aios` 뷰는 읽기 전용입니다.

기본적으로 `pg_aios` 뷰는 슈퍼유저 또는 `pg_read_all_stats` 역할의 권한을 가진 역할만 읽을 수 있습니다.
