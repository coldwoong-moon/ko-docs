<!-- 원문: https://docs.docker.com/reference/cli/docker/login/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# docker login

| 설명 | 레지스트리 인증 |
| - | - |
| **사용법** | `docker login [OPTIONS] [SERVER]` |

## 설명

레지스트리에 인증합니다.

자격 증명이 있는 모든 공개 또는 비공개 레지스트리에 인증할 수 있습니다. 이미지를 풀하거나 푸시할 때 인증이 필요할 수 있습니다. `docker scout`나 `docker build` 같은 다른 명령도 구독 전용 기능이나 Docker 조직과 관련된 데이터에 접근하려면 인증이 필요할 수 있습니다.

인증 자격 증명은 구성된 [자격 증명 저장소](#credential-stores)에 저장됩니다. Docker Desktop을 사용하는 경우 자격 증명은 운영 체제의 네이티브 키체인에 자동으로 저장됩니다. Docker Desktop을 사용하지 않는 경우 Docker 구성 파일에서 자격 증명 저장소를 구성할 수 있습니다. 이 파일은 Linux에서는 `$HOME/.docker/config.json`, Windows에서는 `%USERPROFILE%/.docker/config.json`에 있습니다. 자격 증명 저장소를 구성하지 않으면 Docker는 자격 증명을 `config.json` 파일에 base64로 인코딩된 형식으로 저장합니다. 이 방법은 자격 증명 저장소를 구성해 사용하는 것보다 안전하지 않습니다.

`docker login`은 특정 레지스트리의 자격 증명을 처리하는 데 도움이 되는 [자격 증명 헬퍼](#credential-helpers)도 지원합니다.

### 인증 방법

사용자 이름과 액세스 토큰 또는 비밀번호를 사용해 레지스트리에 인증할 수 있습니다. Docker Hub는 비밀번호를 입력하지 않고 Docker 계정에 로그인하는 웹 기반 로그인 흐름도 지원합니다. Docker Hub의 경우 `--username` 플래그를 지정하지 않으면 `docker login` 명령은 기본적으로 디바이스 코드 흐름을 사용합니다. 디바이스 코드 흐름은 안전한 로그인 방법입니다. [디바이스 코드를 사용해 Docker Hub에 인증하기](#authenticate-to-docker-hub-with-web-based-login)를 참고하세요.

### 자격 증명 저장소

Docker Engine은 운영 체제의 네이티브 키체인 같은 외부 자격 증명 저장소에 사용자 자격 증명을 보관할 수 있습니다. 외부 저장소를 사용하는 것이 Docker 구성 파일에 자격 증명을 저장하는 것보다 안전합니다.

자격 증명 저장소를 사용하려면 특정 키체인이나 외부 저장소와 상호 작용하는 외부 헬퍼 프로그램이 필요합니다. Docker를 사용하려면 헬퍼 프로그램이 클라이언트 호스트의 `$PATH`에 있어야 합니다.

헬퍼는 `docker-credential-helpers` [릴리스 페이지](https://github.com/docker/docker-credential-helpers/releases)에서 다운로드할 수 있습니다. 다음 자격 증명 저장소용 헬퍼를 사용할 수 있습니다.

- D-Bus Secret Service
- Apple macOS 키체인
- Microsoft Windows Credential Manager
- [pass](https://www.passwordstore.org/)

Docker Desktop에서는 자격 증명 저장소가 이미 설치되고 구성되어 있습니다. Docker Desktop이 사용하는 자격 증명 저장소를 변경하려는 경우가 아니면 다음 단계를 건너뛸 수 있습니다.

#### 자격 증명 저장소 구성하기

Docker Engine이 자격 증명 저장소를 사용하도록 하려면 `$HOME/.docker/config.json`에 이를 지정해야 합니다. 구성 속성의 값은 사용할 프로그램의 접미사(즉, `docker-credential-` 뒤의 모든 부분)여야 합니다. 예를 들어 `docker-credential-osxkeychain`을 사용하려면 다음과 같이 합니다.

```json
{
  "credsStore": "osxkeychain"
}
```

현재 로그인되어 있으면 `docker logout`을 실행해 파일에서 자격 증명을 제거하고 `docker login`을 다시 실행합니다.

#### 기본 동작

기본적으로 Docker는 각 플랫폼에서 네이티브 바이너리를 찾습니다. 즉, macOS에서는 `osxkeychain`, Windows에서는 `wincred`, Linux에서는 `pass`를 찾습니다. 특별한 경우로, Linux에서 `pass` 바이너리를 찾을 수 없으면 Docker는 `secretservice` 바이너리로 대체합니다. 이러한 바이너리가 모두 없으면 base64로 인코딩된 자격 증명을 `config.json` 구성 파일에 저장합니다.

#### 자격 증명 헬퍼 프로토콜

자격 증명 헬퍼는 자격 증명 헬퍼 프로토콜을 구현하는 어떤 프로그램이나 스크립트든 될 수 있습니다. 이 프로토콜은 Git에서 영감을 받았지만 공유하는 정보가 다릅니다.

헬퍼는 항상 명령의 첫 번째 인수를 사용해 작업을 식별합니다. 이 인수에 사용할 수 있는 값은 `store`, `get`, `erase` 세 가지뿐입니다.

`store` 명령은 표준 입력에서 JSON 페이로드를 받습니다. 이 페이로드에는 자격 증명을 식별하는 서버 주소, 사용자 이름, 그리고 비밀번호 또는 ID 토큰(identity token)이 담깁니다.

```json
{
  "ServerURL": "https://index.docker.io/v1",
  "Username": "david",
  "Secret": "passw0rd1"
}
```

저장할 시크릿이 ID 토큰이면 Username을 `<token>`으로 설정해야 합니다.

`store` 명령은 `STDOUT`에 오류 메시지를 쓸 수 있으며, 문제가 있으면 Docker Engine이 이를 표시합니다.

`get` 명령은 표준 입력에서 문자열 페이로드를 받습니다. 이 페이로드에는 Docker Engine이 자격 증명을 필요로 하는 서버 주소가 담깁니다. 페이로드의 예는 `https://index.docker.io/v1`입니다.

`get` 명령은 `STDOUT`에 JSON 페이로드를 씁니다. Docker는 이 페이로드에서 사용자 이름과 비밀번호를 읽습니다.

```json
{
  "Username": "david",
  "Secret": "passw0rd1"
}
```

`erase` 명령은 `STDIN`에서 문자열 페이로드를 받습니다. 이 페이로드에는 Docker Engine이 자격 증명을 제거하려는 서버 주소가 담깁니다. 페이로드의 예는 `https://index.docker.io/v1`입니다.

`erase` 명령은 `STDOUT`에 오류 메시지를 쓸 수 있으며, 문제가 있으면 Docker Engine이 이를 표시합니다.

### 자격 증명 헬퍼

자격 증명 헬퍼는 [자격 증명 저장소](#credential-stores)와 비슷하지만, 특정 레지스트리의 자격 증명을 처리하도록 지정된 프로그램으로 동작합니다. 지정한 레지스트리의 자격 증명과 관련된 작업에는 기본 자격 증명 저장소가 사용되지 않습니다.

#### 자격 증명 헬퍼 구성하기

현재 로그인되어 있으면 `docker logout`을 실행해 기본 저장소에서 자격 증명을 제거합니다.

자격 증명 헬퍼는 `credsStore`와 비슷한 방식으로 지정하지만 한 번에 여러 헬퍼를 구성할 수 있습니다. 키는 레지스트리 도메인을 지정하고, 값은 사용할 프로그램의 접미사(즉, `docker-credential-` 뒤의 모든 부분)를 지정합니다. 예를 들면 다음과 같습니다.

```json
{
  "credHelpers": {
    "myregistry.example.com": "secretservice",
    "docker.internal.example": "pass",
  }
}
```

## 옵션

| 옵션 | 기본값 | 설명 |
| - | - | - |
| `-p, --password` |  | 비밀번호 또는 개인 액세스 토큰(PAT). 표준 입력에서 읽으려면 `-` |
| [`--password-stdin`](#password-stdin) |  | 표준 입력에서 비밀번호 또는 개인 액세스 토큰(PAT) 받기 |
| [`-u, --username`](#username) |  | 사용자 이름 |

## 예제

### 웹 기반 로그인으로 Docker Hub에 인증하기

기본적으로 `docker login` 명령은 디바이스 코드 흐름을 사용해 Docker Hub에 인증합니다. 이 흐름을 사용하면 비밀번호를 입력하지 않고 Docker Hub에 인증할 수 있습니다. 대신 웹 브라우저에서 URL을 방문해 코드를 입력하고 인증합니다.

```console
$ docker login

USING WEB-BASED LOGIN
To sign in with credentials on the command line, use 'docker login -u <username>'

Your one-time device confirmation code is: LNFR-PGCJ
Press ENTER to open your browser or submit your device code here: https://login.docker.com/activate

Waiting for authentication in the browser…
```

브라우저에 코드를 입력하면 현재 Docker Hub 웹사이트나 Docker Desktop에 로그인되어 있는 계정으로 Docker Hub에 인증됩니다. 로그인되어 있지 않으면 디바이스 코드를 입력한 후 로그인하라는 프롬프트가 표시됩니다.

### 자체 호스팅 레지스트리에 인증하기

자체 호스팅 레지스트리에 인증하려면 서버 이름을 추가해 지정할 수 있습니다.

```console
$ docker login registry.example.com
```

기본적으로 `docker login` 명령은 레지스트리가 포트 443 또는 80에서 수신 대기한다고 가정합니다. 레지스트리가 다른 포트에서 수신 대기하면 서버 이름에 포트 번호를 추가해 지정할 수 있습니다.

```console
$ docker login registry.example.com:1337
```

!!! note "Note"

    레지스트리 주소에는 URL 경로 구성 요소를 포함하지 말고 호스트 이름과 (선택적으로) 포트만 포함해야 합니다. URL 경로 구성 요소가 있는 레지스트리 주소는 오류를 일으킬 수 있습니다. 예를 들어 `docker login registry.example.com/foo/`는 잘못된 것이고 `docker login registry.example.com`은 올바른 것입니다.

    이 규칙의 예외는 Docker Hub 레지스트리로, 역사적인 이유로 주소에 `/v1/` 경로 구성 요소를 사용할 수 있습니다.

### 사용자 이름과 비밀번호로 레지스트리에 인증하기 {#username}

사용자 이름과 비밀번호로 레지스트리에 인증하려면 `--username` 또는 `-u` 플래그를 사용할 수 있습니다. 다음 예제는 사용자 이름 `moby`로 Docker Hub에 인증합니다. 비밀번호는 대화형으로 입력합니다.

```console
$ docker login -u moby
```

### STDIN으로 비밀번호 제공하기(--password-stdin) {#password-stdin}

`docker login` 명령을 비대화형으로 실행하려면 `--password-stdin` 플래그를 설정해 `STDIN`으로 비밀번호를 제공할 수 있습니다. `STDIN`을 사용하면 비밀번호가 셸 히스토리나 로그 파일에 남지 않습니다.

다음 예제는 파일에서 비밀번호를 읽어 `STDIN`을 사용해 `docker login` 명령에 전달합니다.

```console
$ cat ~/my_password.txt | docker login --username foo --password-stdin
```

`--password` 또는 `-p`의 값으로 `-`를 전달해 `STDIN`에서 비밀번호를 읽을 수도 있습니다.

```console
$ cat ~/my_password.txt | docker login --username foo --password -
```
