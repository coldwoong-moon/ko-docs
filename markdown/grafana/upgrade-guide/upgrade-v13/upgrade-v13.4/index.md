<!-- 원문: https://grafana.com/docs/grafana/latest/upgrade-guide/upgrade-v13/upgrade-v13.4/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# Grafana v13.4로 업그레이드하기

최신 수정 사항과 개선 사항을 계속 적용받을 수 있도록 Grafana를 자주 업그레이드하는 것이 좋습니다.
Grafana 업그레이드는 하위 호환되므로 업그레이드 과정이 간단하며, 대시보드와 그래프는 변경되지 않습니다.

모든 Grafana 버전에서 완료해야 하는 공통 작업 외에, 특정 버전에서 완료해야 하는 추가 업그레이드 작업이 있을 수 있습니다.

!!! note

    일부 릴리스에는 호환성을 깨는 변경 사항이 있을 수 있습니다. 이러한 변경 사항은 모두 [새로운 기능](https://grafana.com/docs/grafana/latest/whatsnew/) 문서에 정리되어 있습니다.

v9.2 이전의 Grafana 버전에 대해서는 [릴리스 노트](https://grafana.com/docs/grafana/latest/whatsnew/)에 추가 정보를 게시했습니다.

가능한 경우 풀 리퀘스트나 이슈 링크와 함께 모든 변경 사항을 [변경 로그](https://github.com/grafana/grafana/blob/main/CHANGELOG.md)에 나열합니다.

!!! note

    가능하면 테스트 환경이나 개발 환경에서 Grafana 업그레이드 과정을 시험해 보는 것이 좋습니다.

## Grafana 백업하기

이 주제에서는 설정, 플러그인 데이터, Grafana 데이터베이스를 포함한 로컬 Grafana 배포를 백업하는 방법을 설명합니다.

### Grafana 설정 파일 백업하기

Grafana 배포에서 수정했을 수 있는 Grafana 설정 파일을 백업 디렉터리에 복사합니다.

Grafana 설정 파일은 다음 디렉터리에 있습니다.

- 기본 설정: `$WORKING_DIR/defaults.ini`(이 파일은 변경하지 마세요)
- 사용자 지정 설정: `$WORKING_DIR/custom.ini`

설정 파일의 위치에 대한 자세한 내용은 [설정 파일 위치](../../../setup-grafana/configure-grafana/index.md#configuration-file-location)를 참고하세요.

!!! note

    `deb` 또는 `rpm` 패키지를 사용하여 Grafana를 설치했다면 설정 파일은 `/etc/grafana/grafana.ini`에 있습니다. 이 경로는 Grafana `init.d` 스크립트에서 `--config` 파일 매개변수로 지정됩니다.

### 플러그인 데이터 백업하기

Grafana에 플러그인을 설치하면 플러그인마다 관련 파일과 데이터가 있는 폴더가 만들어집니다. 이 위치의 모든 파일과 폴더를 백업 저장소에 재귀적으로 복사합니다.

Grafana 플러그인 파일은 다음 디렉터리에 있습니다.

- 바이너리 또는 소스 설치에서 플러그인의 기본 위치: `$WORKING_DIR/data/plugins`
- `deb` 또는 `rpm` 패키지에서 플러그인의 기본 위치: `/var/lib/grafana/plugins`. 이 경로는 Grafana init.d 스크립트에서 `--config` 파일 매개변수로 지정됩니다.

### Grafana 데이터베이스 백업하기

필요한 경우 이전 버전으로 되돌릴 수 있도록 Grafana 데이터베이스를 백업하는 것이 좋습니다.

#### SQLite

기본 Grafana 데이터베이스는 디스크의 단일 파일에 데이터를 저장하는 SQLite입니다. 이 파일을 백업하려면 백업 저장소에 복사합니다.

!!! note

    데이터 무결성을 보장하려면 SQLite 데이터베이스를 백업하기 전에 Grafana 서비스를 종료하세요.

SQLite 데이터베이스 파일은 다음 디렉터리 중 하나에 있습니다.

- 바이너리 또는 소스 설치에서 SQLite 데이터의 기본 위치: `$WORKING_DIR/data/grafana.db`
- `deb` 또는 `rpm` 패키지에서 SQLite 데이터의 기본 위치: `/var/lib/grafana/grafana.db`. 이 경로는 Grafana
    init.d 스크립트에서 `--config` 파일 매개변수로 지정됩니다.

#### MySQL

MySQL Grafana 데이터베이스를 백업하거나 복원하려면 다음 명령을 실행합니다.

```bash
backup:
> mysqldump -u root -p[root_password] [grafana] > grafana_backup.sql

restore:
> mysql -u root -p grafana < grafana_backup.sql
```

#### Postgres

Postgres Grafana 데이터베이스를 백업하거나 복원하려면 다음 명령을 실행합니다.

```bash
backup:
> pg_dump grafana > grafana_backup

restore:
> psql grafana < grafana_backup
```

## Grafana 업그레이드하기

다음 절에서는 설치 방법에 따라 Grafana를 업그레이드하는 방법을 안내합니다. 설정 파일의 위치에 대한 자세한 내용은 [설정 파일 위치](../../../setup-grafana/configure-grafana/index.md#configuration-file-location)를 참고하세요.

### Debian

Debian 패키지(`.deb`)로 설치한 Grafana를 업그레이드하려면 다음 단계를 완료합니다.

1. 현재 Grafana 설치에서 사용자 지정 설정 변경 사항을 `<grafana_install_dir>/grafana.ini`라는 파일에 저장합니다.

    이렇게 하면 설정 변경 사항을 잃을 위험 없이 Grafana를 업그레이드할 수 있습니다.

1. Grafana 최신 버전을 [다운로드](https://grafana.com/grafana/download?platform=linux)합니다.

1. 다음 `dpkg -i` 명령을 실행합니다.

    ```bash
    wget <debian package url>
    sudo apt-get install -y adduser
    sudo dpkg -i grafana_<version>_amd64.deb
    ```

### APT 저장소

Grafana Labs APT 저장소에서 설치한 Grafana를 업그레이드하려면 다음 단계를 완료합니다.

1. 현재 Grafana 설치에서 사용자 지정 설정 변경 사항을 `<grafana_install_dir>/grafana.ini`라는 파일에 저장합니다.

    이렇게 하면 설정 변경 사항을 잃을 위험 없이 Grafana를 업그레이드할 수 있습니다.

1. 다음 명령을 실행합니다.

    ```bash
    sudo apt-get update
    sudo apt-get upgrade
    ```

`apt-get upgrade`를 실행하면 Grafana가 자동으로 업데이트됩니다.

### 바이너리 .tar 파일

바이너리 `.tar.gz` 패키지로 설치한 Grafana를 업그레이드하려면 다음 단계를 완료합니다.

1. 현재 Grafana 설치에서 사용자 지정 설정 변경 사항을 사용자 지정 설정 파일인 `custom.ini` 또는 `grafana.ini`에 저장합니다.

    이렇게 하면 설정 변경 사항을 잃을 위험 없이 Grafana를 업그레이드할 수 있습니다.

1. 바이너리 `.tar.gz` 패키지를 [다운로드](https://grafana.com/grafana/download)합니다.

1. 다운로드한 패키지의 압축을 풀어 기존 파일을 덮어씁니다.

### RPM 또는 YUM

RPM 또는 YUM으로 설치한 Grafana를 업그레이드하려면 다음 단계를 완료합니다.

1. 현재 Grafana 설치에서 사용자 지정 설정 변경 사항을 `<grafana_install_dir>/grafana.ini`라는 파일에 저장합니다.

    이렇게 하면 설정 변경 사항을 잃을 위험 없이 Grafana를 업그레이드할 수 있습니다.

1. 설치 방식에 따라 다음 단계 중 하나를 수행합니다.
    - [RPM 패키지를 다운로드](https://grafana.com/grafana/download)하여 Grafana를 설치했다면 [Red Hat, RHEL, Fedora에 Grafana 설치하기](../../../setup-grafana/installation/redhat-rhel-fedora/index.md) 또는 [SUSE 또는 openSUSE에 Grafana 설치하기](../../../setup-grafana/installation/suse-opensuse/index.md)에 설명된 단계를 완료하여 Grafana를 업그레이드합니다.
    - Grafana YUM 저장소를 사용했다면 다음 명령을 실행합니다.

        ```bash
        sudo yum update grafana
        ```

    - openSUSE 또는 SUSE에 Grafana를 설치했다면 다음 명령을 실행합니다.

        ```bash
        sudo zypper update
        ```

### Docker

Docker 컨테이너에서 실행 중인 Grafana를 업그레이드하려면 다음 단계를 완료합니다.

1. Grafana [환경 변수](../../../setup-grafana/configure-grafana/index.md#override-configuration-with-environment-variables)를 사용하여 사용자 지정 설정을 저장합니다. 이 방법을 권장합니다. 또는 배포된 컨테이너에 접근하여 설정 파일을 직접 확인할 수도 있습니다.

    이렇게 하면 설정 변경 사항을 잃을 위험 없이 Grafana를 업그레이드할 수 있습니다.

1. 다음과 비슷한 명령을 실행합니다.

    !!! note

        이것은 예시입니다. 입력하는 매개변수는 Grafana 컨테이너를 설정한 방식에 따라 달라집니다.

    ```bash
    docker pull grafana/grafana
    docker stop my-grafana-container
    docker rm my-grafana-container
    docker run -d --name=my-grafana-container --restart=always -v /var/lib/grafana:/var/lib/grafana grafana/grafana
    ```

### Windows

Windows에 설치한 Grafana를 업그레이드하려면 다음 단계를 완료합니다.

1. 현재 Grafana 설치에서 사용자 지정 설정 변경 사항을 `<grafana_install_dir>/conf/custom.ini`라는 파일에 저장합니다.

    이렇게 하면 설정 변경 사항을 잃을 위험 없이 Grafana를 업그레이드할 수 있습니다.

1. Windows 바이너리 패키지를 [다운로드](https://grafana.com/grafana/download)합니다.

1. 패키지의 내용을 Grafana를 설치한 위치에 풉니다.

    메시지가 표시되면 기존 파일과 폴더를 덮어써도 됩니다.

### Mac

Mac에 설치한 Grafana를 업그레이드하려면 다음 단계를 완료합니다.

1. 현재 Grafana 설치에서 사용자 지정 설정 변경 사항을 사용자 지정 설정 파일인 `custom.ini`에 저장합니다.

    이렇게 하면 설정 변경 사항을 잃을 위험 없이 Grafana를 업그레이드할 수 있습니다.

1. Mac 바이너리 패키지를 [다운로드](https://grafana.com/grafana/download)합니다.

1. 패키지의 내용을 Grafana를 설치한 위치에 풉니다.

    메시지가 표시되면 기존 파일과 폴더를 덮어써도 됩니다.

## Grafana 플러그인 업데이트하기

새 버전의 Grafana에서는 이전 플러그인이 제대로 작동하지 않을 수 있으므로, Grafana를 업그레이드한 후 모든 플러그인을 업데이트하는 것이 좋습니다.

플러그인을 업데이트하려면 다음 명령을 실행합니다.

```bash
grafana cli plugins update-all
```

## 기술 참고 사항

### 어노테이션 테이블 마이그레이션

**Grafana v13.4로 업그레이드할 때 시작 시간 증가와 디스크 사용량 증가에 대비하세요**

Grafana v13.4로 업그레이드하면 `annotation` 테이블에 `alert_uid` 열과 `(org_id, alert_uid)` 인덱스가 추가됩니다. Grafana는 시작할 때 실행하는 데이터베이스 마이그레이션 중에 인덱스를 만들기 때문에, `annotation` 테이블이 크면 Grafana가 시작하는 데 더 오래 걸립니다. 시작한 후에는 Alerting이 백그라운드에서 기존 경보 어노테이션의 `alert_uid`를 채우며, 이때 해당 행이 업데이트됩니다.

PostgreSQL에서는 인덱스를 만드는 동안 빌드가 끝날 때까지 `annotation` 테이블의 삽입, 업데이트, 삭제도 차단됩니다. 그동안 데이터베이스를 공유하는 다른 Grafana 인스턴스는 어노테이션으로 기록되는 경보 상태 변경을 포함하여 어노테이션을 저장할 수 없습니다.

어노테이션 데이터세트가 큰 환경에서는 다음과 같은 일이 생길 수 있습니다.

- 인덱스를 만드는 동안 Grafana 시작 시간 증가
- PostgreSQL에서 인덱스를 만드는 동안 어노테이션 쓰기 차단
- 새 인덱스와 업데이트된 경보 어노테이션 행으로 인한 데이터베이스 데이터 볼륨의 디스크 사용량 증가
- 업그레이드 과정의 다운타임 증가

#### 영향을 받는지 어떻게 알 수 있나요?

데이터베이스에 큰 `annotation` 테이블이 있다면 영향을 받습니다.

어노테이션 테이블의 크기를 확인하려면 데이터베이스에 연결하여 테이블 크기를 확인합니다.

PostgreSQL에서는 다음 쿼리를 실행합니다.

```sql
SELECT
    pg_size_pretty(pg_relation_size('annotation'))       AS table_size,
    pg_size_pretty(pg_indexes_size('annotation'))        AS indexes_size,
    pg_size_pretty(pg_total_relation_size('annotation')) AS total_size;
```

MySQL에서는 다음 쿼리를 실행합니다.

```sql
SELECT
    ROUND(data_length / 1024 / 1024, 2) AS table_size_mb,
    ROUND(index_length / 1024 / 1024, 2) AS indexes_size_mb,
    ROUND((data_length + index_length) / 1024 / 1024, 2) AS total_size_mb
FROM information_schema.tables
WHERE table_schema = DATABASE()
    AND table_name = 'annotation';
```

SQLite는 모든 테이블을 단일 파일에 저장하므로 데이터베이스 파일 크기를 직접 확인합니다. 터미널에서 다음 명령을 실행할 수 있습니다.

```bash
ls -lh <PATH/TO/GRAFANA.DB>
```

총크기가 수 기가바이트 이상이면 업그레이드하기 전에 그에 맞게 계획을 세워야 합니다.

#### 업그레이드하기 전에 무엇을 해야 하나요?

업그레이드하기 전에 다음 단계를 수행합니다.

1. **사용 가능한 디스크 공간 확인**: 데이터베이스 데이터 볼륨에 새 인덱스와 업데이트되는 경보 어노테이션 행을 위한 여유 디스크 공간이 있는지 확인합니다.

1. **어노테이션 데이터 검토**: 과거의 어노테이션을 모두 보관해야 하는지 검토합니다.

1. **오래된 어노테이션 정리(선택 사항)**: 필요하지 않은 어노테이션이 있으면 업그레이드하기 전에 제거합니다. 테이블이 작을수록 인덱스를 더 빨리 만들 수 있습니다.

1. **PostgreSQL에서 열과 인덱스 직접 만들기(선택 사항)**: 업그레이드하는 동안 어노테이션 쓰기가 차단되지 않게 하려면 업그레이드하기 전에 열과 인덱스를 만듭니다. 자세한 내용은 [PostgreSQL에서 업그레이드하기 전에 열과 인덱스 만들기](#create-the-column-and-index-before-upgrading-on-postgresql)를 참고하세요.

1. **데이터베이스 백업**: 업그레이드를 수행하기 전에 항상 Grafana 데이터베이스를 백업합니다. 자세한 내용은 [Grafana 백업하기](#back-up-grafana)를 참고하세요.

#### PostgreSQL에서 업그레이드하기 전에 열과 인덱스 만들기

PostgreSQL에서는 현재 버전의 Grafana를 계속 실행하면서 `alert_uid` 열과 그 인덱스를 직접 만들 수 있습니다. 쓰기를 차단하지 않고 인덱스를 만들려면 `CREATE INDEX CONCURRENTLY`를 사용합니다. Grafana v13.4는 시작할 때 열과 인덱스가 이미 있음을 확인하고 두 마이그레이션을 모두 건너뜁니다.

Grafana는 열과 인덱스를 이름으로만 확인합니다. 다음 단계에 나온 이름, 타입, 따옴표를 정확히 그대로 사용하세요. 그렇지 않으면 Grafana가 두 번째 인덱스를 만들거나 마이그레이션이 실패합니다.

시작하기 전에 다음을 갖추었는지 확인합니다.

- `annotation` 테이블을 소유한 PostgreSQL 사용자. 예를 들어 Grafana가 연결할 때 사용하는 사용자입니다.
- `psql`처럼 각 문을 트랜잭션 밖에서 개별적으로 실행하는 클라이언트. PostgreSQL은 트랜잭션 블록 안에서 `CREATE INDEX CONCURRENTLY`를 허용하지 않습니다.

열과 인덱스를 만들려면 다음 단계를 완료합니다.

1. **열 추가**

    열을 추가할 때 테이블에 짧은 배타적 잠금이 걸립니다. 오래 실행되는 쿼리가 `annotation`에 잠금을 보유하고 있으면 `ALTER TABLE`이 대기하고, 다른 쿼리는 그 뒤에 줄을 섭니다. 대신 문이 빠르게 실패하도록 잠금 타임아웃을 설정하고, 타임아웃되면 다시 시도합니다.

    ```sql
    SET lock_timeout = '5s';
    ALTER TABLE "annotation" ADD COLUMN "alert_uid" VARCHAR(253) NOT NULL DEFAULT '';
    ```

    이 열은 기본값이 상수이므로 PostgreSQL은 테이블을 다시 쓰지 않고 열을 추가합니다. 현재 버전의 Grafana는 새 열을 무시합니다.

1. **인덱스를 동시에 만들기**

    `CREATE INDEX CONCURRENTLY`는 일반 인덱스 빌드보다 오래 걸리며, 데이터베이스에서 이미 실행 중인 트랜잭션이 끝날 때까지 기다린 후 완료됩니다.

    다음 문을 실행합니다. 인덱스 이름은 대소문자를 구분하므로 이름을 감싼 큰따옴표를 유지하세요.

    ```sql
    CREATE INDEX CONCURRENTLY "IDX_annotation_org_id_alert_uid" ON "annotation" ("org_id", "alert_uid");
    ```

1. **인덱스가 유효한지 확인**

    동시 인덱스 빌드가 실패하거나 취소되면 PostgreSQL은 유효하지 않은 인덱스를 남깁니다. Grafana는 인덱스가 유효한지가 아니라 존재하는지만 확인하므로, 마이그레이션을 건너뛰고 유효하지 않은 인덱스를 그대로 두게 됩니다.

    다음 쿼리를 실행하여 `indisvalid`가 `t`인지 확인합니다.

    ```sql
    SELECT indexrelid::regclass AS index_name, indisvalid
    FROM pg_index
    WHERE indexrelid = '"IDX_annotation_org_id_alert_uid"'::regclass;
    ```

    `indisvalid`가 `f`이면 인덱스를 삭제하고 이전 단계를 반복합니다.

    ```sql
    DROP INDEX CONCURRENTLY "IDX_annotation_org_id_alert_uid";
    ```

1. **Grafana 업그레이드**

    Grafana v13.4로 업그레이드합니다. 시작하는 동안 Grafana 서버 로그에 `Add alert_uid column to annotation table` 마이그레이션과 `Add index for org_id_alert_uid on annotation table` 마이그레이션 모두에 대해 다음 메시지가 표시됩니다.

    ```text
    Skipping migration: Already executed, but not recorded in migration log
    ```

#### 업그레이드한 후에는 무엇을 해야 하나요?

Grafana v13.4로 업그레이드한 후 Alerting은 백그라운드에서 기존 경보 어노테이션의 `alert_uid`를 일괄 처리로 채웁니다. 이 작업은 Grafana를 차단하지 않습니다. 작업이 끝나기 전에 Grafana가 다시 시작되면 다음에 시작할 때 이어서 진행합니다.

아직 대기 중인 경보 어노테이션이 몇 개인지 확인하려면 다음 쿼리를 실행합니다.

```sql
SELECT count(*) FROM annotation WHERE alert_id > 0 AND alert_uid = '';
```

쿼리가 `0`을 반환하면 유지 관리 시간대에 데이터베이스 유지 관리 작업을 수행하여 업데이트된 행에서 디스크 공간을 회수할 수 있습니다.

PostgreSQL에서는 `annotation` 테이블에 `VACUUM FULL` 작업을 실행합니다.

```sql
VACUUM FULL annotation;
```

MySQL에서는 `annotation` 테이블에 `OPTIMIZE TABLE` 작업을 실행합니다.

```sql
OPTIMIZE TABLE annotation;
```

SQLite에서는 데이터베이스에 `VACUUM` 작업을 실행합니다.

```sql
VACUUM;
```

이러한 작업은 테이블을 잠가야 하며 테이블 크기에 따라 상당한 시간이 걸릴 수 있습니다. 트래픽이 적은 시간대에 실행하도록 계획하세요.
