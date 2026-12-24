<!-- 원문: https://grafana.com/docs/grafana/latest/upgrade-guide/upgrade-v12/upgrade-v12.0/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# Grafana v12.0으로 업그레이드하기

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

### Grafana 데이터 소스 UID 형식 강제 적용

**데이터 소스 UID가 올바른 표준을 따르는지 확인하세요**

Grafana 객체의 UID를 정의하는 표준 방식은 수년 전부터 있었습니다(적어도 [Grafana v5부터](https://github.com/grafana/grafana/issues/7883)). 내부 코드는 모두 이 형식을 준수하지만, 데이터 소스를 만들고 업데이트할 수 있는 REST API와 프로비저닝 경로에서는 이 형식을 엄격하게 강제하지 않았습니다.

Grafana v11.1에서는 잘못된 UID 형식을 사용하여 데이터 소스 인스턴스를 만들거나 업데이트할 때마다 Grafana 서버 로그에 전송되는 경고를 [도입했습니다](https://github.com/grafana/grafana/pull/86598).

Grafana v11.2에서는 기본적으로 꺼져 있는 `failWrongDSUID`라는 새 기능 플래그를 [추가했습니다](https://github.com/grafana/grafana/pull/89363/files). 이 플래그를 활성화하면 REST API와 프로비저닝이 UID가 잘못된 데이터 소스 인스턴스를 만들거나 업데이트하는 모든 요청을 거부합니다.

Grafana v12.0에서는 기능 플래그 `failWrongDSUID`를 기본적으로 켭니다.

#### 올바른 UID 형식

정확한 정규식 정의는 [`grafana/grafana` 저장소](https://github.com/grafana/grafana/blob/c92f5169d1c83508beb777f71a93336179fe426e/pkg/util/shortid_generator.go#L32-L45)에서 확인할 수 있습니다.

데이터 소스 UID에는 다음 문자만 사용할 수 있습니다.

- 라틴 문자(`a-Z`)
- 숫자(`0-9`)
- 대시 기호(`-`)

#### 영향을 받는지 어떻게 알 수 있나요?

- `/api/datasources` API를 사용하여 모든 데이터 소스를 가져올 수 있습니다. `uid` 필드를 검토하면서 [문서](../../../developer-resources/api-reference/http-api/api-legacy/data_source.md#get-all-data-sources)에 나온 올바른 형식과 비교합니다. 다음 스크립트가 도움이 될 수 있지만, 인증이 빠져 있으므로 [직접 추가해야](../../../developer-resources/api-reference/http-api/index.md#authenticating-api-requests) 합니다.

```
curl http://localhost:3000/api/datasources | jq '.[] | select((.uid | test("^[a-zA-Z0-9\\-_]+$") | not) or (.uid | length > 40)) | {id, uid, name, type}'
```

- 또는 서버 로그에서 `Invalid datasource uid` [오류](https://github.com/grafana/grafana/blob/68751ed3107c4d15d33f34b15183ee276611785c/pkg/services/datasources/service/store.go#L429)를 확인할 수 있습니다.

#### 영향을 받으면 어떻게 해야 하나요?

올바른 UID로 새 데이터 소스를 만들고, 대시보드와 경보 규칙이 이 데이터 소스를 사용하도록 업데이트해야 합니다.

#### 새 데이터 소스나 업데이트한 데이터 소스를 사용하도록 대시보드를 업데이트하려면 어떻게 하나요?

- 해당 데이터 소스를 사용하는 대시보드로 이동하여, 패널 아래의 선택기에서 새 데이터 소스나 업데이트한 데이터 소스를 선택해 업데이트합니다.

또는

- 검색 및 바꾸기를 사용하여 대시보드의 JSON 모델을 직접 업데이트합니다.

    [대시보드 json 모델](../../../visualizations/dashboards/build-dashboards/view-dashboard-json-model/index.md)로 이동하여 이전 `uid`를 모두 새로 만든 `uid`로 주의해서 바꿉니다.

    [그림: 대시보드의 JSON 모델 업데이트하기](https://grafana.com/media/docs/grafana/screenshot-grafana-11-datasource-uid-enforcement.png)

#### 새 데이터 소스나 업데이트한 데이터 소스를 사용하도록 경보 규칙을 업데이트하려면 어떻게 하나요?

조정하려는 경보 규칙을 열고 쿼리/경보 조건에 사용 중인 데이터 소스를 찾습니다. 그런 다음 드롭다운 목록에서 새 데이터 소스를 선택하고 경보 규칙을 저장합니다.

### 플러그인 CLI 설치 명령의 버전 호환성 검사 강화

Grafana 10.2부터 `grafana cli plugins install`로 플러그인을 설치할 때 호환되는 버전을 확인하는 엔드포인트가 변경되어, Grafana 의존성 버전이 더는 고려되지 않았습니다. 이 때문에 `plugin.json` 파일의 `grafanaDependency` 프로퍼티를 통해 플러그인이 정의한 호환성 기준으로는 완전히 호환되지 않는 플러그인을 CLI가 설치하는 경우가 있었을 수 있습니다.

#### 호환성 검사를 무시하려면 어떻게 하나요?

호환되지 않는다고 선언된 플러그인은 설치하지 *않는 것*이 좋습니다. 하지만 호환되지 않는다고 선언된 플러그인을 강제로 설치해야 한다면 [ZIP 파일에서 플러그인 설치하기](../../../administration/plugin-management/index.md#install-a-plugin-from-a-zip-file) 안내를 참고하세요.

### 어노테이션 테이블 마이그레이션

**Grafana v11.x에서 업그레이드할 때 디스크 사용량 증가에 대비하세요**

Grafana v11.x에서 Grafana v12.x로 업그레이드하면 `annotation` 테이블 전체가 다시 쓰입니다. 이 마이그레이션은 새 `dashboard_uid` 열을 채우며, 이로 인해 데이터베이스가 테이블 전체를 다시 쓰고 인덱스를 다시 만듭니다.

어노테이션 데이터세트가 큰 환경에서는 일시적으로 디스크 사용량이 크게 증가할 수 있으며, 그 결과 다음과 같은 문제가 생길 수 있습니다.

- 데이터베이스 데이터 볼륨의 디스크 공간이 빠르게 소모됨
- 데이터베이스 마이그레이션 실패(예: "could not extend file: No space left on device")
- Grafana 시작 실패
- 업그레이드 과정의 다운타임 증가

#### 영향을 받는지 어떻게 알 수 있나요?

Grafana v11.x에서 v12.x로 업그레이드하고 데이터베이스에 큰 `annotation` 테이블이 있다면 영향을 받습니다.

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

1. **사용 가능한 디스크 공간 확인**: 데이터베이스 데이터 볼륨에 현재 `annotation` 테이블 크기의 최소 2~3배에 해당하는 여유 디스크 공간이 있는지 확인합니다.

1. **어노테이션 데이터 검토**: 과거의 어노테이션을 모두 보관해야 하는지 검토합니다.

1. **오래된 어노테이션 정리(선택 사항)**: 필요하지 않은 어노테이션이 있으면 업그레이드하기 전에 제거합니다.

1. **데이터베이스 백업**: 업그레이드를 수행하기 전에 항상 Grafana 데이터베이스를 백업합니다. 자세한 내용은 [Grafana 백업하기](#back-up-grafana)를 참고하세요.

#### 업그레이드한 후에는 무엇을 해야 하나요?

Grafana v12.x로 업그레이드를 마친 후 유지 관리 시간대에 데이터베이스 유지 관리 작업을 수행하여 디스크 공간을 회수할 수 있습니다.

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
