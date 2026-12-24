<!-- 원문: https://grafana.com/docs/grafana/latest/upgrade-guide/upgrade-v13/upgrade-v13.0/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# Grafana v13.0으로 업그레이드하기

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

!!! warning

    **Git Sync 얼리 어답터:** Grafana v13.0.0의 마이그레이션 버그로 인해 Git Sync를 활성화한 상태로 Grafana v12.x.x에서 업그레이드하면 대시보드와 폴더가 손실되거나 이전 상태로 되돌아갈 수 있습니다. v13.0.0에서 v13.0.1로 업그레이드해도 손실된 데이터는 복구되지 **않습니다**. 이미 업그레이드했다면 먼저 데이터베이스를 복원한 다음 v13.0.1로 업그레이드해야 합니다.

    이 버그는 Grafana v12.x.x에서 Git Sync 기능 플래그(`provisioning`, `kubernetesClientDashboardsFolders`, `kubernetesDashboards`)를 활성화한 자체 관리형 인스턴스에만 영향을 줍니다.

    Grafana v13.0.0은 배포가 중단되었으며, 수정 사항은 Grafana v13.0.1에 포함되었습니다.

    영향을 받는다면 다음 복구 경로를 사용하세요.

    - **인스턴스에서 로컬 콘텐츠와 Git Sync 콘텐츠를 함께 사용한 경우:** 업그레이드하기 전에 만든 데이터베이스 백업에서 복원한 다음 Grafana v13.0.1로 업그레이드합니다.
    - **인스턴스에서 전체 인스턴스 Git Sync를 사용한 경우:** Grafana v13.0.1로 업그레이드하고 Git 저장소에서 다시 동기화합니다.
    - **확실하지 않은 경우:** v13.0.1로 업그레이드하기 전에 데이터베이스 백업에서 복원합니다.

### React 19 관련 업데이트

[Grafana 13의 React 19 마이그레이션](https://grafana.com/blog/react-19-is-coming-to-grafana-what-plugin-developers-need-to-know/#next-steps-and-how-to-learn-more)에 따라, 플러그인이 제대로 작동하고 Grafana 13 업그레이드 중에 중단이 발생하지 않도록 다음과 같이 업데이트하세요.

최상의 결과를 얻으려면 다음 순서를 따르세요.

#### 실행 중인 버전의 최신 패치 버전으로 Grafana 업그레이드하기

React 19로 업그레이드하는 데 필요한 변경 사항이 사용 중인 Grafana 버전에 적용되어 있도록, Grafana 인스턴스에서 사용할 수 있는 최신 마이너 버전으로 업데이트합니다. 사용 가능한 버전은 [다운로드 페이지](https://grafana.com/grafana/download)에서 확인할 수 있습니다.

#### 모든 플러그인 업데이트하기

설치된 모든 플러그인을 업데이트하고 여전히 제대로 작동하는지 확인합니다. 플러그인의 최신 버전을 사용하면 React 19 지원이 수월해집니다.

#### Grafana 13으로 업그레이드하기

마지막으로 Grafana 13 업그레이드를 계속 진행할 수 있습니다.

### 레거시 `/api` 엔드포인트 사용 중단

Grafana는 기존 API를 새로운 `/apis` 모델로 마이그레이션하고 있습니다. 이 모델은 표준화된 API 구조와 일관된 API 버전 관리를 따르는 Kubernetes 방식의 API 계층입니다. 자세한 내용은 [Grafana의 새로운 API 구조](../../../developer-resources/api-reference/http-api/apis.md) 문서를 참고하세요.

**레거시 API는 당분간 비활성화되지 않습니다**. 레거시 API는 향후 메이저 릴리스에서 제거할 계획이며, 중단을 방지할 수 있도록 호환성을 깨는 변경 사항은 충분히 미리 공지합니다.

자세한 내용과 마이그레이션 안내는 [새 API로 마이그레이션하기](../../../developer-resources/api-reference/http-api/apis-migration.md)를 참고하세요.

### 사용 중단된 데이터 소스 API 비활성화

숫자 `id`로 데이터 소스를 참조하는 데이터 소스 API는 Grafana 9부터 사용 중단되었습니다.
Grafana 13에서는 이러한 API가 기본적으로 비활성화됩니다.

#### 영향을 받는 경우

`uid`가 아닌 숫자 `id`로 데이터 소스를 참조하는 데이터 소스 API 엔드포인트를 사용하는 경우입니다.

#### 마이그레이션

숫자 `id` 대신 `uid`로 데이터 소스를 참조하도록 API 호출을 업데이트합니다.
사용 중단된 API를 일시적으로 다시 활성화하려면 `datasourceLegacyIdApi` 기능 플래그를 활성화합니다.
사용 중단된 API와 기능 토글은 모두 향후 릴리스에서 제거됩니다.

### Image Renderer 플러그인 지원 제거

Grafana 13에서는 Image Renderer 플러그인 지원이 제거되었습니다.

#### 영향을 받는 경우

Image Renderer를 Grafana 플러그인으로 실행하는 경우입니다.
업그레이드한 후에는 이 플러그인으로 스크린샷이나 예약 보고서를 렌더링할 수 없습니다.

#### 마이그레이션

이미지 렌더러를 Grafana와 함께 별도의 서비스로 배포합니다.
설정 방법은 [이미지 렌더링 설정하기](https://grafana.com/docs/grafana/latest/setup-grafana/image-rendering/#set-up-image-rendering)를 참고하세요.

### Image Renderer 기본 인증을 JWT로 변경

이전에는 Image Renderer가 스크린샷과 PDF를 생성할 때 데이터베이스에 저장된 불투명 토큰을 사용하여 Grafana에 인증했습니다. Grafana v13.0에서는 `renderAuthJWT` 기능 토글이 기본적으로 활성화되어, 데이터베이스에 의존하지 않는 상태 비저장 JSON 웹 토큰(JWT)으로 인증 방식이 전환됩니다.

#### 필요한 조치

Grafana v13.0으로 업그레이드한 후 Image Renderer를 사용한다면, Grafana 설정 파일에서 `[rendering]renderer_token`을 비어 있지 않고 기본값(`-`)도 아닌 값으로 설정하고, Image Renderer에도 같은 토큰 값을 설정해야 합니다. 변경 사항을 적용하려면 Grafana 인스턴스를 다시 시작합니다.

자세한 내용은 [Image Renderer 보안 설정 문서](https://grafana.com/docs/grafana/latest/setup-grafana/image-rendering/#security)를 참고하세요.

#### 이전 동작으로 되돌리기

Grafana v13.0으로 업그레이드한 후 불투명 토큰 인증으로 되돌리려면 Grafana 설정 파일에서 기능 토글을 비활성화합니다.

```ini
[feature_toggles]
renderAuthJWT = false
```

변경 사항을 적용하려면 Grafana 인스턴스를 다시 시작합니다.

### 폴더와 대시보드의 통합 저장소

Grafana v13.0은 시작할 때 폴더와 대시보드를 레거시 SQL 데이터베이스에서 통합 저장소로 자동 마이그레이션합니다.
마이그레이션은 한 번 실행되며 `unifiedstorage_migration_log` 테이블에서 추적됩니다.

마이그레이션이 완료되면 다음 레거시 테이블은 사용 중단됩니다.

- `dashboard`
- `dashboard_acl`
- `dashboard_provisioning`
- `dashboard_version`
- `dashboard_tag`
- `library_element_connection`
- `folder`

이러한 테이블은 향후 릴리스에서 제거됩니다.

마이그레이션 후 이전 Grafana 버전으로 다운그레이드하면, 이전 버전은 오래된 레거시 테이블을 읽으므로 통합 저장소에서 변경한 내용이 반영되지 않습니다.
롤백하려면 업그레이드하기 전에 만든 데이터베이스 백업에서 복원하세요.

백업을 복원하지 않고 다운그레이드한 다음 다시 업그레이드하면, 다운그레이드 기간에 만들거나 수정한 폴더와 대시보드는 자동으로 마이그레이션되지 않습니다.
백업이 없다면 Grafana 지원팀에 도움을 요청하세요.

#### SQLite 배포

SQLite를 사용한다면 잠금 경합으로 인해 `database is locked` 또는 `database table is locked` 오류와 함께 마이그레이션이 실패할 수 있습니다.
Grafana는 Parquet 버퍼를 사용하여 자동으로 다시 시도하지만, 오류가 계속되면 설정 파일의 `[unified_storage]` 섹션에서 `migration_cache_size_kb`를 늘리거나 `migration_parquet_buffer`를 활성화합니다.

| 설정 | 설명 | 기본값 |
| -------------------------- | -------------------------------------------------------------------------------------------------------- | ----------------- |
| `migration_cache_size_kb` | 마이그레이션 중의 SQLite 페이지 캐시 크기입니다. | `1000000`(약 1GB) |
| `migration_parquet_buffer` | 데이터를 임시 Parquet 파일에 거치게 하여 읽기 단계와 쓰기 단계를 분리함으로써 잠금 경합을 방지합니다. | `false` |

### `grafana-cli` 및 `grafana-server` 명령 제거

Grafana v10.0부터 사용 중단된 `grafana-cli`와 `grafana-server` 명령이 Grafana v13.0에서 제거되었습니다.
스크립트, systemd 유닛, Docker 엔트리포인트, CI 파이프라인, 기타 자동화가 대신 `grafana cli`와 `grafana server`를 사용하도록 업데이트하세요.

### 레거시 Alertmanager 설정 API 엔드포인트 변경

Grafana v13.0에서는 여러 레거시 Alertmanager 설정 API 엔드포인트가 제거되거나 제한됩니다.

- `DELETE /api/alertmanager/grafana/config/api/v1/alerts`가 제거되었습니다.
- `POST /api/alertmanager/grafana/config/api/v1/receivers/test`가 제거되었습니다.
- `GET /api/alertmanager/grafana/config/api/v1/alerts`는 관리자 사용자로 제한됩니다.
- `GET /api/alertmanager/grafana/config/history`는 관리자 사용자로 제한됩니다.
- `POST /api/alertmanager/grafana/config/history/{id}/_activate`는 관리자 사용자로 제한됩니다.

#### 영향을 받는 경우

자동화 스크립트, Terraform 프로바이더, 사용자 지정 도구에서 이러한 엔드포인트 중 하나를 호출하는 경우입니다.

#### 마이그레이션

`notifications.alerting.grafana.app/v1beta1` 아래의 Kubernetes 방식 리소스 API로 마이그레이션합니다.

| 리소스 | API 경로 |
| --------------------- | ---------------------------------------------------------------------------------------------- |
| 수신자 | `/apis/notifications.alerting.grafana.app/v1beta1/namespaces/{namespace}/receivers` |
| 알림 정책 | `/apis/notifications.alerting.grafana.app/v1beta1/namespaces/{namespace}/routingtrees` |
| 템플릿 | `/apis/notifications.alerting.grafana.app/v1beta1/namespaces/{namespace}/templategroups` |
| 음소거 시간대 | `/apis/notifications.alerting.grafana.app/v1beta1/namespaces/{namespace}/timeintervals` |
| 억제 규칙 | `/apis/notifications.alerting.grafana.app/v1beta1/namespaces/{namespace}/inhibitionrules` |
| 수신자 테스트 | `/apis/notifications.alerting.grafana.app/v1beta1/namespaces/{namespace}/receivers/{uid}/test` |

### Alertmanager 상태 엔드포인트에 새 권한 필요

#### 영향을 받는 경우

`GET /api/alertmanager/grafana/api/v2/status` 엔드포인트를 사용하고, 접근하는 데 `alert.notifications:read` 권한에 의존하는 경우입니다.

#### 설명

이전에는 `GET /api/alertmanager/grafana/api/v2/status` 엔드포인트에 레거시 `alert.notifications:read` 권한이 필요했습니다. 이제는 전용 `alert.notifications.system-status:read` 권한이 필요합니다. 이 새 권한은 기본적으로 Admin 사용자에게 부여되는 `fixed:alerting.notifications:writer` 역할에 포함되어 있습니다.

#### 마이그레이션

이 엔드포인트에 접근해야 하는 사용자 지정 역할이 있다면 해당 역할에 `alert.notifications.system-status:read` 액션을 추가합니다. Admin 사용자는 내장된 경보 알림 작성자 역할을 통해 이 권한을 자동으로 받으므로 영향을 받지 않습니다.

### 사용자 지정 역할에 대한 RBAC 적용 방식 변경

Grafana v13.0은 사용자 지정 역할, Terraform으로 관리하는 역할, 역할 프로비저닝에 대한 RBAC 적용을 강화합니다. 사용 중단된 권한이 포함된 역할은 생성, 업데이트, 삭제, 할당 작업 중에 실패할 수 있습니다. 영향을 받는 역할을 미리 검토하고 업데이트하는 것이 좋습니다.

#### 영향을 받는 경우

Terraform, API 또는 프로비저닝을 통해 사용자 지정 RBAC 역할을 관리하며, 그 역할에 다음 중 하나가 포함된 경우입니다.

- 전역 역할에 있는 데이터 소스 UID 범위의 권한(`datasources:uid:<uid>`)
- `fixed:annotations.dashboard:writer` 또는 `fixed:annotations.dashboard:reader`
- `annotations:type:dashboard`
- `annotations:*`

#### 마이그레이션

**전역 역할의 데이터 소스 권한:** Terraform으로 관리하는 `grafana_role`이 `global = true`와 `datasources:uid:<uid>`를 함께 사용한다면, 새 UID를 사용하여 역할을 비전역 역할로 다시 만듭니다. Grafana는 기존 역할의 범위를 그대로 변경할 수 없습니다. 가능하면 데이터 소스 권한 리소스에 `datasource_type`을 설정합니다.

**대시보드 어노테이션 고정 역할:** 설정에서 `fixed:annotations.dashboard:writer`와 `fixed:annotations.dashboard:reader`를 제거합니다. 대신 대시보드 또는 폴더 권한(View, Edit, Admin)을 사용하여 대시보드 어노테이션 접근을 제어합니다. 조직 수준 어노테이션에는 `annotations:type:organization`을 사용합니다.

**`annotations:*` 와일드카드 범위:** 구체적인 범위로 바꿉니다. 조직 어노테이션에는 `annotations:type:organization`을, 대시보드 어노테이션에는 대시보드 또는 폴더 권한을 사용합니다. `annotations:*`를 제거한 후에는 Terraform에서 다시 만들지 마세요.

Grafana가 업데이트나 삭제를 거부하여 역할이 멈춰 있다면, Terraform 또는 API 업데이트가 성공하기 전에 제거해야 하는 사용 중단된 권한이 역할에 포함되어 있을 수 있습니다. Grafana 지원팀에 도움을 요청하세요.

자세한 예시와 문제 해결 방법은 [Grafana 13의 RBAC 동작 변경 사항](https://grafana.com/docs/grafana/latest/whatsnew/whats-new-in-v13/whats-new-in-v13-0/#rbac-behavior-changes-with-grafana-13)을 참고하세요.
