<!-- 원문: https://www.postgresql.org/docs/19/view-pg-settings.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 53.27. `pg_settings` {#VIEW-PG-SETTINGS}

`pg_settings` 뷰는 서버의 런타임 매개변수에 접근할 수 있게 해 줍니다. 본질적으로 [`SHOW`](sql-show.md) 명령과 [`SET`](sql-set.md) 명령에 대한 대체 인터페이스입니다. 또한 최솟값과 최댓값처럼 [`SHOW`](sql-show.md)에서 직접 얻을 수 없는, 각 매개변수에 관한 일부 사실에도 접근할 수 있게 해 줍니다.

**표 53.27. `pg_settings` 열**

| 열 타입<br>설명 |
| --- |
| `name text`<br>런타임 구성 매개변수 이름입니다 |
| `setting text`<br>매개변수의 현재 값입니다 |
| `unit text`<br>매개변수의 암시적 단위입니다 |
| `category text`<br>매개변수의 논리적 그룹입니다 |
| `short_desc text`<br>매개변수에 대한 간략한 설명입니다 |
| `extra_desc text`<br>매개변수에 대한 추가적인, 더 자세한 설명입니다 |
| `context text`<br>매개변수의 값을 설정하는 데 필요한 컨텍스트입니다(아래 참고) |
| `vartype text`<br>매개변수 타입입니다(`bool`, `enum`, `integer`, `real`, `string`) |
| `source text`<br>현재 매개변수 값의 출처입니다 |
| `min_val text`<br>매개변수에 허용되는 최솟값입니다(숫자가 아닌 값이면 null) |
| `max_val text`<br>매개변수에 허용되는 최댓값입니다(숫자가 아닌 값이면 null) |
| `enumvals text[]`<br>열거형 매개변수에 허용되는 값입니다(열거형이 아닌 값이면 null) |
| `boot_val text`<br>매개변수를 달리 설정하지 않은 경우 서버 시작 시 가정하는 매개변수 값입니다 |
| `reset_val text`<br>현재 세션에서 [`RESET`](sql-reset.md)이 매개변수를 재설정할 값입니다 |
| `sourcefile text`<br>현재 값이 설정된 구성 파일입니다(구성 파일이 아닌 출처에서 설정된 값이거나, 슈퍼유저가 아니고 `pg_read_all_settings`의 권한도 없는 사용자가 살펴볼 때는 null). 구성 파일에서 `include` 지시문을 사용할 때 도움이 됩니다 |
| `sourceline int4`<br>현재 값이 설정된 구성 파일 안의 줄 번호입니다(구성 파일이 아닌 출처에서 설정된 값이거나, 슈퍼유저가 아니고 `pg_read_all_settings`의 권한도 없는 사용자가 살펴볼 때는 null). |
| `pending_restart bool`<br>구성 파일에서 값이 변경되었지만 재시작이 필요하면 `true`, 그렇지 않으면 `false`입니다. |

`context`에 가능한 값은 여러 가지입니다. 설정을 변경하기 어려운 순서대로 나열하면 다음과 같습니다.

`internal`
:   이 설정들은 직접 변경할 수 없으며, 내부적으로 결정된 값을 반영합니다. 일부는 다른 구성 옵션으로 서버를 다시 빌드하거나 initdb에 제공하는 옵션을 변경하여 조정할 수 있습니다.

`postmaster`
:   이 설정들은 서버가 시작할 때만 적용할 수 있으므로, 변경하려면 서버를 재시작해야 합니다. 이 설정들의 값은 보통 `postgresql.conf` 파일에 저장하거나 서버를 시작할 때 명령줄로 전달합니다. 물론 아래쪽에 있는 `context` 유형의 설정도 서버 시작 시에 설정할 수 있습니다.

`sighup`
:   이 설정들은 서버를 재시작하지 않고 `postgresql.conf`에서 변경할 수 있습니다. postmaster에 SIGHUP 신호를 보내면 `postgresql.conf`를 다시 읽고 변경 사항을 적용합니다. postmaster는 자식 프로세스에도 SIGHUP 신호를 전달하므로 모든 자식 프로세스가 새 값을 받아들입니다.

`superuser-backend`
:   이 설정들은 서버를 재시작하지 않고 `postgresql.conf`에서 변경할 수 있습니다. 또한 특정 세션에 대해 연결 요청 패킷에서 (예를 들어 libpq의 `PGOPTIONS` 환경 변수를 통해) 설정할 수 있지만, 연결하는 사용자가 슈퍼유저이거나 적절한 `SET` 권한을 부여받은 경우에만 가능합니다. 하지만 이 설정들은 세션이 시작된 뒤에는 그 세션에서 절대 변경되지 않습니다. `postgresql.conf`에서 변경했다면 postmaster에 SIGHUP 신호를 보내 `postgresql.conf`를 다시 읽게 하세요. 새 값은 이후에 시작되는 세션에만 영향을 줍니다.

`backend`
:   이 설정들은 서버를 재시작하지 않고 `postgresql.conf`에서 변경할 수 있습니다. 또한 특정 세션에 대해 연결 요청 패킷에서 (예를 들어 libpq의 `PGOPTIONS` 환경 변수를 통해) 설정할 수 있습니다. 모든 사용자가 자신의 세션에 대해 이런 변경을 할 수 있습니다. 하지만 이 설정들은 세션이 시작된 뒤에는 그 세션에서 절대 변경되지 않습니다. `postgresql.conf`에서 변경했다면 postmaster에 SIGHUP 신호를 보내 `postgresql.conf`를 다시 읽게 하세요. 새 값은 이후에 시작되는 세션에만 영향을 줍니다.

`superuser`
:   이 설정들은 `postgresql.conf`에서, 또는 세션 안에서 `SET` 명령을 통해 설정할 수 있습니다. 하지만 슈퍼유저와 적절한 `SET` 권한이 있는 사용자만 `SET`을 통해 변경할 수 있습니다. `postgresql.conf`의 변경 사항은 `SET`으로 세션 로컬 값을 설정하지 않은 경우에만 기존 세션에 영향을 줍니다.

`user`
:   이 설정들은 `postgresql.conf`에서, 또는 세션 안에서 `SET` 명령을 통해 설정할 수 있습니다. 모든 사용자가 자신의 세션 로컬 값을 변경할 수 있습니다. `postgresql.conf`의 변경 사항은 `SET`으로 세션 로컬 값을 설정하지 않은 경우에만 기존 세션에 영향을 줍니다.

이 매개변수들을 변경하는 다양한 방법에 관한 자세한 정보는 [19.1절](config-setting.md)을 참고하세요.

이 뷰에는 삽입하거나 이 뷰에서 삭제할 수 없지만 업데이트할 수는 있습니다. `pg_settings`의 행에 적용한 `UPDATE`는 그 이름의 매개변수에 대해 `SET` 명령을 실행하는 것과 같습니다. 변경은 현재 세션에서 사용하는 값에만 영향을 줍니다. 나중에 중단되는 트랜잭션 안에서 `UPDATE`를 실행하면, 트랜잭션이 롤백될 때 `UPDATE` 명령의 효과가 사라집니다. 둘러싼 트랜잭션이 커밋되면, 다른 `UPDATE`나 `SET`으로 재정의하지 않는 한 그 효과는 세션이 끝날 때까지 유지됩니다.

이 뷰는 [사용자 정의 옵션](runtime-config-custom.md)을 정의하는 확장 모듈이 쿼리를 실행하는 백엔드 프로세스에 (예를 들어 [shared_preload_libraries](runtime-config-client.md#GUC-SHARED-PRELOAD-LIBRARIES)에 언급되거나, 확장의 C 함수 호출 또는 [`LOAD`](sql-load.md) 명령을 통해) 로드되지 않았으면 그 옵션을 표시하지 않습니다. 예를 들어 [아카이브 모듈](https://www.postgresql.org/docs/19/archive-modules.html)은 보통 일반 세션이 아니라 아카이버 프로세스만 로드하므로, 쿼리를 실행하는 백엔드 프로세스에 로드하기 위한 특별한 조치를 취하지 않는 한 이 뷰는 그런 모듈이 정의한 사용자 정의 옵션을 표시하지 않습니다.
