<!-- 원문: https://grafana.com/docs/grafana/latest/administration/cli/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# Grafana 서버 CLI로 Grafana 관리하기

Grafana 서버와 함께 제공되는 작은 실행 파일인 Grafana 서버 CLI로 Grafana 인스턴스를 관리할 수 있습니다.

Grafana 서버 CLI에는 `plugins` 및 `admin` 명령과 전역 옵션이 있습니다. 목록을 표시하려면 다음을 실행하세요.

```
grafana cli -h
```

자세한 내용은 계속 읽어 보세요.

## Grafana 서버 CLI 실행하기

Grafana 서버가 실행 중인 것과 같은 머신에서 Grafana 서버 CLI를 실행할 수 있습니다.

CLI를 실행하는 방법에는 다음과 같은 옵션이 있습니다.

- Grafana 바이너리의 경로를 `PATH` 환경 변수에 추가합니다.
- 현재 디렉터리가 `bin` 디렉터리이면 `./grafana cli`를 실행합니다.
- 그렇지 않으면 바이너리의 전체 경로를 지정할 수 있습니다. 예를 들어 Linux에서는 `/usr/share/grafana/bin/grafana`, Windows에서는 `C:\Program Files\GrafanaLabs\grafana\bin\grafana.exe`입니다.

Grafana 서버 CLI 명령의 일반 구문은 다음과 같습니다.

```bash
grafana cli [global options] command [command options] [arguments...]
```

!!! note

    플러그인 설치나 제거 같은 일부 명령은 Linux에서 `sudo`가 필요합니다.
    Windows를 사용하는 경우 Windows PowerShell을 관리자 권한으로 실행하세요.

## 전역 옵션

Grafana 서버 CLI를 사용하면 특정 Grafana 기본 설정을 일시적으로 재정의할 수 있습니다. `--help`와 `--version`을 제외한 대부분의 전역 옵션은 개발자만 사용합니다.

각 전역 옵션은 해당 옵션을 사용한 명령에만 적용됩니다. 예를 들어 `--pluginsDir value`는 Grafana가 플러그인을 저장하는 위치를 영구적으로 변경하지 않습니다. 옵션을 적용한 명령에 대해서만 변경합니다.

### Grafana 서버 CLI 도움말 표시하기

`--help` 또는 `-h`는 기본 경로와 Docker 설정 정보를 포함한 도움말을 표시합니다.

**예제:**

```bash
grafana cli -h
```

### Grafana 서버 CLI 버전 표시하기

`--version` 또는 `-v`는 현재 실행 중인 Grafana 서버 CLI의 버전을 출력합니다.

**예제:**

```bash
grafana cli -v
```

### 기본 플러그인 디렉터리 재정의하기

`--pluginsDir value`는 로컬 Grafana 인스턴스가 플러그인을 저장하는 경로를 재정의합니다. 기본 디렉터리(`/var/lib/grafana/plugins`)가 아닌 다른 위치에서 플러그인을 설치, 업데이트 또는 제거하려면 이 옵션을 사용하세요. `GF_PLUGIN_DIR` 환경 변수로 이 옵션을 설정할 수도 있습니다.

**예제:**

```bash
grafana cli --pluginsDir "/var/lib/grafana/devplugins" plugins install <plugin-id>
```

### 기본 플러그인 저장소 URL 재정의하기

`--repo value`를 사용하면 기본 Grafana 저장소가 아닌 다른 저장소에서 플러그인을 다운로드하여 설치하거나 업데이트할 수 있습니다. `GF_PLUGIN_REPO` 환경 변수로 이 옵션을 설정할 수도 있습니다.

**예제:**

```bash
grafana cli --repo "https://example.com/plugins" plugins install <plugin-id>
```

### 기본 플러그인 .zip URL 재정의하기

`--pluginUrl value`를 사용하면 플러그인이 포함된 .zip 파일을 기본 Grafana 소스에서 다운로드하는 대신 로컬 URL에서 다운로드할 수 있습니다. `GF_PLUGIN_URL` 환경 변수로 이 옵션을 설정할 수도 있습니다.

**예제:**

```bash
grafana cli --pluginUrl https://company.com/grafana/plugins/<plugin-id>-<plugin-version>.zip plugins install <plugin-id>
```

### 전송 계층 보안 재정의하기

**경고:** TLS를 끄는 것은 심각한 보안 위험입니다. 이 옵션의 사용은 권장하지 않습니다.

`--insecure`를 사용하면 전송 계층 보안(TLS) 검증을 끌 수 있습니다(안전하지 않음). 기본이 아닌 소스에서 플러그인을 다운로드하는 경우 이 옵션이 필요할 수 있습니다.

**예제:**

```bash
grafana cli --insecure --pluginUrl https://company.com/grafana/plugins/<plugin-id>-<plugin-version>.zip plugins install <plugin-id>
```

### 디버그 로깅 활성화하기

`--debug`는 디버그 로깅을 활성화합니다. 디버그 출력이 반환되어 터미널에 표시됩니다.

**예제:**

```bash
grafana cli --debug plugins install <plugin-id>
```

### 설정 재정의하기

`--configOverrides`는 환경 변수 재정의처럼 작동하는 명령줄 인수입니다.

예를 들어 로깅을 다른 파일로 리디렉션하거나(Grafana Cloud에서 플러그인 설치를 기록하려는 경우 등), 관리자 비밀번호를 재설정할 때 일부 중요한 설정 값(데이터베이스 위치 등)이 기본값이 아닌 경우에 사용할 수 있습니다.

**예제:**

```bash
grafana cli --configOverrides cfg:default.paths.log=/dev/null plugins install <plugin-id>
```

### homepath 값 재정의하기

Grafana 설치/홈 경로를 설정합니다. 기본값은 작업 디렉터리입니다. CLI를 사용할 때 Grafana 설치 디렉터리에 있다면 이 옵션을 사용할 필요가 없습니다.

**예제:**

```bash
grafana cli --homepath "/usr/share/grafana" admin reset-admin-password <new password>
```

### 설정 파일 재정의하기

`--config value`는 Grafana가 설정 파일이 있을 것으로 예상하는 기본 위치를 재정의합니다. 값은 디렉터리가 아니라 설정 파일의 경로여야 합니다. Grafana 설정과 기본 설정 파일 위치에 대한 자세한 내용은 [설정](https://grafana.com/docs/grafana/latest/setup-grafana/configure-grafana/)을 참고하세요.

**예제:**

```bash
grafana cli --config "/etc/grafana/grafana.ini" admin reset-admin-password mynewpassword
```

## Plugins 명령

Grafana CLI를 사용하면 Grafana 플러그인을 설치, 업그레이드 및 관리할 수 있습니다. 플러그인 설치에 대한 자세한 내용은 [플러그인 페이지](plugin-management/index.md)를 참고하세요.

나열된 모든 명령은 Grafana 기본 저장소와 디렉터리에 적용됩니다. [전역 옵션](#global-options)으로 기본값을 재정의할 수 있습니다.

### 사용 가능한 플러그인 나열하기

```bash
grafana cli plugins list-remote
```

### 플러그인의 사용 가능한 버전 나열하기

플러그인 저장소에서 사용할 수 있는 플러그인 버전을 나열하려면 다음을 실행하세요.

```sh
grafana cli plugins list-versions <plugin-id>
```

`<plugin-id>`를 플러그인의 ID로 바꾸세요.

### 플러그인의 최신 버전 설치하기

```bash
grafana cli plugins install <plugin-id>
```

### 플러그인의 특정 버전 설치하기

```bash
grafana cli plugins install <plugin-id> <version>
```

### 설치된 플러그인 나열하기

```bash
grafana cli plugins ls
```

### 설치된 모든 플러그인 업데이트하기

```bash
grafana cli plugins update-all
```

### 플러그인 하나 업데이트하기

```bash
grafana cli plugins update <plugin-id>
```

### 플러그인 하나 제거하기

```bash
grafana cli plugins remove <plugin-id>
```

## Admin 명령

Admin 명령을 사용하면 관리자 비밀번호를 재설정하고 데이터베이스의 데이터를 마이그레이션할 수 있습니다.

### 모든 admin 명령 표시하기

```bash
grafana cli admin
```

### 관리자 비밀번호 재설정하기

`grafana cli admin reset-admin-password <new password>`는 CLI를 사용하여 관리자 사용자의 비밀번호를 재설정합니다. 관리자 비밀번호를 잃어버린 경우 이 작업이 필요할 수 있습니다. 기본적으로 이 명령은 관리자 사용자의 기본 ID인 1을 사용합니다. 관리자 사용자의 ID를 알고 있으면 `--user-id` 플래그로 사용자 ID를 지정할 수 있습니다. `--user-id` 플래그를 지정하지 않았고 명령이 관리자 사용자를 찾을 수 없으면 현재 관리자 사용자의 사용자 이름과 ID 목록을 반환합니다. 이 목록에서 관리자 사용자의 ID를 확인한 다음 `--user-id` 플래그와 함께 명령을 다시 실행할 수 있습니다.

새 비밀번호가 셸 기록과 프로세스 목록에 남지 않게 하려면 `--password-from-stdin` 플래그를 사용하여 비밀번호를 인수로 전달하는 대신 표준 입력에서 읽으세요. 이 플래그를 설정하면 명령은 입력의 첫 번째 줄만 읽고 비밀번호 인수는 모두 무시합니다. 예를 들어 파일에서 새 비밀번호를 읽으려면 파일을 표준 입력으로 리디렉션하세요.

```sh
grafana cli admin reset-admin-password --password-from-stdin < <PASSWORD_FILE>
```

`<PASSWORD_FILE>`을 첫 번째 줄에 새 비밀번호가 있는 파일의 경로로 바꾸세요.

homepath와 설정 파일 경로를 설정하는 데 두 개의 플래그를 사용하는 경우 명령을 실행하면 다음 오류가 반환됩니다.

> Could not find config defaults, make sure homepath command line parameter is set or working directory is homepath

이를 해결하려면 `--homepath` 전역 옵션을 사용하여 이 명령에 대한 Grafana 기본 homepath를 지정하세요.

```bash
grafana cli --homepath "/usr/share/grafana" admin reset-admin-password <new password>
```

관리자 비밀번호를 잃어버린 것이 아니라면 User Preferences 또는 **Server Admin > User** 탭에서 사용자 비밀번호를 변경하는 것이 좋습니다.

스크립트에서 비밀번호를 설정해야 하는 경우 `--password-from-stdin` 플래그나 [Grafana User API](https://grafana.com/docs/grafana/latest/developer-resources/api-reference/http-api/api-legacy/user/#change-password)를 사용할 수 있습니다.

#### 관리자 비밀번호 재설정하기

Homebrew를 사용하여 Grafana를 설치한 경우 다음 명령으로 관리자 비밀번호를 재설정할 수 있습니다.

```bash
/opt/homebrew/opt/grafana/bin/grafana cli --config /opt/homebrew/etc/grafana/grafana.ini --homepath /opt/homebrew/opt/grafana/share/grafana --configOverrides cfg:default.paths.data=/opt/homebrew/var/lib/grafana admin reset-admin-password <new password>
```

#### Grafana Operator로 배포하고 외부 데이터베이스를 사용하는 Grafana의 관리자 비밀번호 재설정하기

Grafana Operator로 Grafana를 배포하고 외부 PostgreSQL 또는 MySQL 데이터베이스를 사용하도록 Grafana를 설정한 경우 명령에 homepath와 설정 파일을 모두 지정하세요.

```bash
grafana cli  --homepath /usr/share/grafana --config /etc/grafana/grafana.ini admin reset-admin-password <new password>
```

이렇게 하지 않으면 CLI는 다음과 같이 동작합니다.

- 데이터베이스 연결 정보가 Grafana homepath 외부의 디렉터리에 있으므로 이를 확인하지 못합니다.
- `/var/lib/grafana`에 기본 SQLite 데이터베이스를 설정하고 외부 데이터베이스 대신 해당 데이터베이스의 비밀번호를 재설정합니다.

### 데이터 마이그레이션 및 비밀번호 암호화하기

`data-migration`은 데이터베이스의 데이터를 마이그레이션하거나 정리하는 스크립트를 실행합니다.

`encrypt-datasource-passwords`는 보안되지 않은 필드의 비밀번호를 secure_json_data 필드로 마이그레이션합니다. 오류가 없으면 `ok`를 반환합니다. 여러 번 실행해도 안전합니다.

**예제:**

```bash
grafana cli admin data-migration encrypt-datasource-passwords
```
