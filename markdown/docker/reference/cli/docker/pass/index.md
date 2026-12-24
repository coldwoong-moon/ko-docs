<!-- 원문: https://docs.docker.com/reference/cli/docker/pass/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# docker pass

| 설명 | 로컬 OS 키체인의 시크릿을 관리합니다. |
| - | - |
| **사용법** | `docker pass set\|get\|ls\|rm\|run` |

## 설명

Docker Pass는 로컬 OS 키체인, 비밀번호 관리자, 원격 볼트(vault) 같은 다양한 백엔드에서 시크릿을 안전하게 가져와 필요할 때 컨테이너와 호스트 명령에 주입하는 도우미입니다. 각 백엔드는 플러그인으로 구현됩니다.

### 설치

Docker Desktop에는 Secrets Engine과 `docker pass`가 기본으로 통합되어 있습니다. Docker CE에서는 Docker 공식 저장소에서 패키지를 별도로 설치합니다. 이때 Docker Engine(`dockerd`) 29.2.0 이상이 필요합니다. 해당 저장소에서 Docker Engine을 설치하지 않았다면 공식 편의 스크립트로 저장소를 추가합니다.

```shell
curl -fsSL https://get.docker.com | sh -s -- --setup-repo
```

apt(Debian/Ubuntu):

```shell
sudo apt-get update
sudo apt-get install docker-secrets-engine docker-secrets-engine-plugins
```

dnf(Fedora):

```shell
sudo dnf install docker-secrets-engine docker-secrets-engine-plugins
```

그런 다음 사용자에 대해 서비스를 활성화합니다.

```shell
systemctl --user daemon-reload
systemctl --user enable --now docker-secrets-engine.service
```

전체 지침은 [Secrets Engine README](https://github.com/docker/secrets-engine/blob/main/README.md)를 참고하세요.

### 시크릿 참조

시크릿 참조는 `se://` URI 스킴으로 작성하며, 특정 시크릿 하나를 식별하거나 realm 구조에 대한 패턴으로 여러 시크릿과 일치합니다. 예를 들면 다음과 같습니다.

- `se://docker/auth/hub/alice`: 특정 시크릿인 Alice의 Docker Hub 자격 증명으로 해석됩니다.
- `se://docker/auth/hub/*`: Docker Hub 바로 아래에 저장된 모든 자격 증명과 일치합니다.
- `se://docker/auth/**`: 모든 레지스트리의 모든 Docker 인증 시크릿과 일치합니다.

해석은 참조와 일치하는 패턴을 가진 모든 플러그인으로 퍼져 나가므로, 둘 이상의 플러그인이 같은 ID로 시크릿을 저장했다면 특정 ID라도 여러 값을 반환할 수 있습니다. Compose 파일이나 애플리케이션 구성을 다시 작성하지 않고도 같은 참조를 여러 환경과 스토리지 백엔드에서 재사용할 수 있습니다. 예를 들어 개발 환경에서는 로컬 OS 키체인을 기준으로, CI나 서버에서는 프로덕션 볼트를 기준으로 해석될 수 있습니다.

엔진은 두 가지 컨텍스트에서 이러한 참조를 해석합니다.

#### 컨테이너

Docker가 환경 변수 값을 받는 곳이라면 어디에나 `se://<id|pattern>`을 쓸 수 있으며, 엔진은 컨테이너가 시작되기 직전에 이를 해석합니다.

`docker run -e`를 사용하는 경우:

```sh
docker run --rm -e OPENAI_API_KEY=se://openai/api-key busybox sh -c 'echo "$OPENAI_API_KEY"'
```

Compose 파일의 `environment:` 아래에 쓰는 경우:

```yaml
services:
  app:
    image: your/image
    environment:
      DB_PASSWORD: se://postgres/prod/app-user
```

참고: `docker compose build`는 아직 지원되지 않습니다.

#### 호스트 명령

`docker pass run`은 임의의 호스트 프로세스를 감싸고, 프로세스를 exec하기 전에 해당 환경의 `se://` 참조를 해석합니다. 값이 `se://<id|pattern>` 형식인 모든 환경 변수는 해석된 시크릿으로 대체되고, 그 밖의 모든 것은 그대로 전달됩니다.

```sh
GH_TOKEN=se://gh-token docker pass run -- gh repo list
```

#### 식별자

시크릿 ID는 경로와 비슷한 계층적 문자열입니다. 구성 요소는 `/`로 구분하며, 각 구성 요소에는 `A-Z`, `a-z`, `0-9`, `.`, `-`, `_`, `:`을 사용할 수 있습니다. 맨 앞이나 맨 뒤의 구분자, 빈 구성 요소는 허용되지 않습니다. 일치 여부는 대소문자를 구분합니다. 예측 가능한 realm/네임스페이스 구조(예: `docker/auth/<registry>`, `docker/db/<env>/password`)를 사용하면 자동화와 접근 제어가 쉬워집니다.

#### 패턴

패턴은 식별자와 같은 규칙을 따르며, 다음 두 가지 토큰이 추가됩니다.

- `*`: 정확히 하나의 구성 요소와 일치합니다.
- `**`: 0개 이상의 구성 요소와 일치합니다.

와일드카드는 구성 요소 전체를 차지해야 하며(예: `auth/*/token`은 유효하지만 `auth/foo*`는 유효하지 않음), 하나의 구성 요소에는 `*`나 `**` 중 최대 하나만 포함할 수 있습니다.

패턴 예시:

- `docker/auth/**`: 모든 하위 realm의 모든 Docker 인증 시크릿.
- `myrealm/*/password`: `myrealm` 아래 한 단계 깊이에 있는 비밀번호 항목.
- `**`: 모두 일치.

#### 라우팅

컨테이너가 `se://<id|pattern>`을 참조하면 엔진은 선언된 패턴이 `<id|pattern>`과 일치하는 모든 플러그인에 조회를 분산하고 응답을 병합합니다. 일치하는 플러그인이 없으면 조회가 실패하고 컨테이너가 시작되지 않습니다.

### 플러그인 관리

CLI를 사용해 로드된 플러그인과 사용 가능한 플러그인을 확인합니다.

```sh
docker pass plugins ls
```

**configurable**로 표시된 플러그인은 런타임에 활성화하거나 비활성화할 수 있습니다.

```sh
docker pass plugins enable <name>
docker pass plugins disable <name>
```

### 플러그인

#### OS 키체인

- **플러그인 이름:** `docker-pass`
- **스토리지 백엔드:** 플랫폼별 API로 접근하는 로컬 OS 키체인:

    - **Windows:** Windows Credential Manager API
    - **macOS:** Keychain Services API
    - **Linux:** `org.freedesktop.secrets` API(DBus와 `gnome-keyring` 또는 `kdewallet` 같은 Secret Service 제공자 필요)

- **용도:** `docker pass`로 직접 저장한 시크릿(및 1Password 서비스 계정 토큰처럼 다른 플러그인이 사용하는 내부 시크릿)을 보관합니다. 항상 켜져 있으며 구성할 수 없습니다.

#### 1Password(구성 가능)

각 항목은 최대 세 가지 후보 ID로 요청된 패턴과 일치하는지 확인됩니다.

1. **원시 항목 ID**: 1Password가 할당하는 불투명한 영숫자 ID(예: `alphanumeric_26char`).
2. **`<vault-id>/<title>`**: 볼트의 ID와 항목의 정규화된 제목을 결합한 것.
3. **`<vault-name>/<title>`**: 볼트의 표시 이름과 항목의 정규화된 제목을 결합한 것.

정규화(볼트 이름과 제목에 적용)는 1Password의 [시크릿 참조 구문](https://developer.1password.com/docs/cli/secret-reference-syntax/)을 따릅니다. 공백은 `-`가 되고, `(`와 `)`는 제거되며, `/`와 `&`는 `_`가 되고, `[a-zA-Z0-9-._]`에 속하지 않는 나머지 문자는 모두 제거되며, 결과는 소문자로 변환됩니다. 1Password의 일치 규칙을 따르므로 이 플러그인은 대소문자를 구분하지 않으며, 기존 `op://` 참조를 그대로 재사용할 수 있습니다. 유효한 ID가 되지 않는 후보는 조용히 건너뛰므로, 이름이 특이한 항목도 다른 형식 중 하나로 일치시킬 수 있습니다.

##### CLI 버전

- **플러그인 이름:** `1password-cli`
- **인증 방식:** [`op` CLI](https://developer.1password.com/docs/cli/)에 위임합니다. `op`가 설치되어 있고 활성 1Password 세션이 있어야 합니다. macOS에서는 보통 생체 인증 잠금 해제를 활성화한 1Password 데스크톱 앱을, 다른 플랫폼에서는 `op signin`을 의미합니다.
- **설정:** 관리할 토큰이 없습니다. 로컬 `op`에 로그인되어 있으면 플러그인이 시크릿을 해석할 수 있습니다.
- **동작:** Docker Desktop이 시작되면 플러그인이 모든 항목을 처음으로 가져오며, 이때 1Password 권한 부여 프롬프트가 표시됩니다. 이렇게 만들어진 캐시는 이후 주기적으로 갱신됩니다.
- **치명적 오류:** 플러그인은 몇 가지 상황을 복구할 수 없는 것으로 간주하고 재시도하는 대신 스스로 중지합니다.

    - `PATH`에서 `op` 바이너리를 찾을 수 없는 경우,
    - 사용자가 1Password 권한 부여 프롬프트를 닫거나 시간이 초과되도록 둔 경우.

    이런 일이 발생하면 `docker pass plugins ls`에서 플러그인이 비정상 종료된 것으로 보고됩니다. 근본 문제를 해결한 뒤(`op` 설치, 로그인, 프롬프트 수락) `docker pass plugins enable 1password-cli`로 플러그인을 다시 활성화합니다.

- **활성화/비활성화:**

    ```sh
    docker pass plugins enable 1password-cli
    docker pass plugins disable 1password-cli
    ```

##### 서비스 계정 토큰 버전

- **플러그인 이름:** `1password-sdk`
- **인증 방식:** 노출하려는 볼트로 범위를 한정한 [서비스 계정 토큰](https://developer.1password.com/docs/service-accounts/get-started/)과 함께 공식 1Password Go SDK를 사용합니다.
- **설정:** 표준 입력으로 토큰을 한 번 제공합니다. 토큰은 OS 키체인에 저장되고 같은 단계에서 플러그인이 활성화됩니다.

    ```sh
    echo "$OP_SERVICE_ACCOUNT_TOKEN" | docker pass plugins 1password setup
    ```

- **해체:** 토큰을 제거하고 플러그인을 비활성화합니다.

    ```sh
    docker pass plugins 1password purge
    ```

### 피드백과 SDK

[github.com/docker/secrets-engine](https://github.com/docker/secrets-engine)의 Go SDK를 사용하면 자체 코드에 시크릿 해석을 통합하거나, 사용자 지정 클라이언트를 빌드하거나, 새 플러그인을 작성할 수 있습니다.

기능 요청이 있거나 버그를 발견했다면 [github.com/docker/secrets-engine/issues](https://github.com/docker/secrets-engine/issues)에 이슈를 등록하세요.

## 예제

### 컨테이너에서 키체인 시크릿 사용하기

시크릿을 생성합니다.

```console
$ docker pass set GH_TOKEN=123456789
```

STDIN에서 시크릿을 생성합니다.

```console
echo "my_val" | docker pass set GH_TOKEN
```

시크릿을 사용하는 컨테이너를 실행합니다.

```console
$ docker run -e GH_TOKEN= -dt --name demo busybox
```

컨테이너 내부에서 시크릿을 확인합니다.

```console
$ docker exec demo sh -c 'echo $GH_TOKEN'
123456789
```

시크릿을 다른 환경 변수에 명시적으로 할당합니다.

```console
$ docker run -e GITHUB_TOKEN=se://GH_TOKEN -dt --name demo busybox
```

### Compose에서 키체인 시크릿 사용하기

시크릿을 저장합니다.

```console
$ docker pass set myapp/anthropic/api-key=sk-ant-...
$ docker pass set myapp/postgres/password=s3cr3t
```

```yaml
services:
  api:
    image: service1
    environment:
      - ANTHROPIC_API_KEY=se://myapp/anthropic/api-key
      - POSTGRES_PASSWORD=se://myapp/postgres/password

  worker:
    image: service2
    command: worker
    environment:
      - ANTHROPIC_API_KEY=se://myapp/anthropic/api-key

  db:
    image: postgres:17
    environment:
      - POSTGRES_PASSWORD=se://myapp/postgres/password
```

## 하위 명령

| 명령 | 설명 |
| - | - |
| [`docker pass get`](get.md) | 키 저장소에서 시크릿 가져오기 |
| [`docker pass ls`](ls.md) | 로컬 키체인의 모든 시크릿 목록 표시 |
| [`docker pass plugins`](plugins/index.md) | 시크릿 엔진 플러그인 관리 |
| [`docker pass rm`](rm.md) | 로컬 키체인에서 시크릿 제거 |
| [`docker pass run`](run.md) | `se://` 환경 참조를 해석하여 명령 실행 |
| [`docker pass set`](set.md) | 시크릿 설정 |
