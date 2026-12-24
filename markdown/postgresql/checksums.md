<!-- 원문: https://www.postgresql.org/docs/19/checksums.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 28.2. 데이터 체크섬 {#CHECKSUMS}

기본적으로 데이터 페이지는 체크섬으로 보호되지만, 선택적으로 클러스터에 대해 이를 비활성화할 수 있습니다. 활성화되어 있으면 각 데이터 페이지에는 페이지를 쓸 때 업데이트되고 페이지를 읽을 때마다 확인되는 체크섬이 포함됩니다. 데이터 페이지만 체크섬으로 보호되며, 내부 자료 구조와 임시 파일은 보호되지 않습니다.

체크섬은 [initdb](app-initdb.md#APP-INITDB-DATA-CHECKSUMS)를 사용하여 클러스터를 초기화할 때 비활성화할 수 있습니다. 나중에 오프라인 작업으로 활성화하거나 비활성화할 수도 있습니다. 데이터 체크섬은 전체 클러스터 수준에서 활성화하거나 비활성화하며, 데이터베이스, 테이블 또는 복제된 클러스터 멤버에 대해 개별적으로 지정할 수 없습니다.

클러스터에 있는 체크섬의 현재 상태는 `SHOW data_checksums` 명령을 실행하여 읽기 전용 구성 변수 [data_checksums](runtime-config-preset.md#GUC-DATA-CHECKSUMS)의 값을 보고 확인할 수 있습니다. [`pg_control_init`](functions-info.md#FUNCTIONS-PG-CONTROL-INIT)을 사용하여 클러스터를 초기화한 시점의 데이터 체크섬 상태를 살펴볼 수도 있습니다.

페이지 손상에서 복구하려고 할 때는 체크섬 보호를 우회해야 할 수 있습니다. 그렇게 하려면 구성 매개변수 [ignore_checksum_failure](runtime-config-developer.md#GUC-IGNORE-CHECKSUM-FAILURE)를 일시적으로 설정하세요.

## 28.2.1. 체크섬의 오프라인 활성화 {#CHECKSUMS-OFFLINE-ENABLE-DISABLE}

[pg_checksums](app-pgchecksums.md) 애플리케이션을 사용하여 오프라인 클러스터에서 데이터 체크섬을 활성화하거나 비활성화하고 체크섬을 확인할 수 있습니다. 복제된 클러스터에서는 클러스터를 다시 시작하기 전에 모든 노드에서 같은 작업을 실행해야 합니다.
