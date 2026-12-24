<!-- 원문: https://docs.langchain.com/langsmith/self-host-restricted-network-build | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# 제한된 네트워크에 빌드 머신 설정하기

모든 패키지, 인터프리터, 이미지를 내부 레지스트리에서 가져오도록 pip, uv, Python, LangGraph CLI를 구성한 다음, 공용 인터넷 접근 없이 Python 또는 JavaScript Agent Server 이미지를 빌드합니다.

제한된 네트워크의 빌드 머신에는 pypi.org, npmjs.org, GitHub, Docker Hub로 가는 경로가 없습니다. 모든 패키지, 도구, 인터프리터, 컨테이너 이미지는 Artifactory나 Nexus 같은 내부 레지스트리에서 가져옵니다. 해당 머신의 각 도구가 내부 레지스트리를 사용하도록 구성한 다음 [LangGraph CLI](cli.md)로 [Agent Server](agent-server.md) 이미지를 빌드하세요.

pip, uv, uv의 Python 다운로드, 이미지 빌드는 각각 자체 설정을 읽습니다. 하나만 구성하면 나머지는 계속 공용 인터넷을 가리킵니다. 각 절을 순서대로 진행한 다음 [설정 확인하기](#verify-the-setup)의 검사를 실행하세요. LangGraph CLI는 Python 패키지이므로 JavaScript 프로젝트에도 pip와 uv 설정이 필요합니다.

!!! tip

    이 페이지는 빌드 머신을 다룹니다. 빌드한 이미지를 실행하려면 [컨트롤 플레인으로 배포하기](deploy-with-control-plane.md) 또는 [독립형 서버 셀프 호스팅하기](deploy-standalone-server.md)를 참고하세요. 실행 중인 배포에 필요한 이그레스는 [청구와 운영 텔레메트리를 위한 이그레스](self-host-egress.md)를 참고하세요.

## 사전 준비 사항

시작하기 전에 플랫폼 팀에서 다음 정보를 받으세요.

- **PyPI 저장소 URL**: Python 패키지를 프록시하거나 호스팅하는 내부 인덱스로, 이 페이지에서는 `<PYPI_INDEX_URL>`로 표기합니다. 예: `https://pypi.example.internal/simple`.
- **컨테이너 레지스트리**: 레지스트리 호스트와 (있는 경우) 포트로, `<DOCKER_REGISTRY>`로 표기합니다. Agent Server 기본 이미지의 미러가 있어야 합니다. [Agent Server 빌드용 추가 이미지](self-host-mirroring-images.md#additional-images-for-agent-server-builds)를 참고하세요.
- **npm 레지스트리 URL(JavaScript만 해당)**: npm 패키지를 프록시하거나 호스팅하는 내부 레지스트리로, `<NPM_REGISTRY_URL>`로 표기합니다. 예: `https://npm.example.internal`. Corepack이 뒤에 경로를 덧붙이므로 끝의 슬래시는 빼세요.
- **CA 번들**: 내부 인증 기관(CA)의 PEM 파일 경로로, `<CA_BUNDLE_PATH>`로 표기합니다. 내부 레지스트리는 보통 조직 자체 CA가 서명한 인증서를 제공하며, 운영 체제와 도구는 기본적으로 이를 신뢰하지 않습니다.
- **루트 접근**: 빌드 머신에서 `sudo`를 사용할 수 있는지 여부입니다. sudo가 없으면 이 페이지의 사용자별 파일 위치를 사용하세요. OS 패키지와 CA 설치는 플랫폼 팀에 요청하세요.
- **Python 버전**: OS 패키지 저장소가 제공하는 버전입니다.

## 내부 CA 신뢰하기

이후의 모든 단계는 HTTPS로 내부 레지스트리에 연결합니다. 머신이 내부 CA를 신뢰하기 전까지는 이런 연결이 인증서 오류로 실패하므로 CA를 먼저 설치하세요.

1. `<CA_BUNDLE_PATH>`를 운영 체제 신뢰 저장소에 추가하세요. 명령은 OS에 따라 다릅니다. 예를 들어 Debian과 Ubuntu에서는 파일을 `.crt` 확장자로 `/usr/local/share/ca-certificates/`에 복사하세요. 그런 다음 `sudo update-ca-certificates`를 실행하세요.
1. Linux에서는 Docker가 내부 레지스트리를 신뢰하도록 CA를 `/etc/docker/certs.d/<DOCKER_REGISTRY>/ca.crt`에 복사하세요. 자세한 내용은 Docker의 [Verify repository client with certificates](https://docs.docker.com/engine/security/certificates/)를 참고하세요.

pip와 uv에는 각각 별도의 CA 설정이 필요하며, [pip 구성하기](#configure-pip)와 [uv 구성하기](#configure-uv)에서 다룹니다.

## Python 인터프리터 제공하기

Agent Server 이미지에는 자체 Python 인터프리터가 포함됩니다. 빌드 머신에는 pip, uv, LangGraph CLI를 실행하기 위해서만 Python 3.10 이상이 필요합니다. OS 저장소에서 설치하세요. 예를 들어 RHEL 계열 배포판에서는 다음과 같습니다.

```bash
sudo dnf install python3.12
```

일부 배포판에서는 `venv`가 Debian과 Ubuntu의 `python3-venv`처럼 별도의 OS 패키지로 제공됩니다. uv 설치에 사용되므로 이것도 설치하세요. OS 저장소에서 지원되는 Python 버전을 제공하지 않으면 uv의 [Installing Python](https://docs.astral.sh/uv/guides/install-python/) 안내를 참고하세요.

## pip 구성하기

pip 구성 파일에서 인덱스를 한 번만 설정하세요. 명령마다 `--index-url`로 긴 URL을 전달하면 실수하기 쉽고, 두 플래그 사이에 공백이 빠지면 오해를 부르는 `404`가 발생합니다.

`~/.config/pip/pip.conf`를 만드세요. 머신의 모든 사용자에게 설정을 적용하려면 대신 `/etc/pip.conf`를 만드세요.

```ini
[global]
index-url = <PYPI_INDEX_URL>
cert = <CA_BUNDLE_PATH>
```

- **`index-url`**: pypi.org를 대신하는 패키지 인덱스입니다.
- **`cert`**: pip가 인덱스를 검증하는 데 사용하는 CA 번들입니다. 이전 pip 릴리스는 OS 신뢰 저장소를 읽지 않으므로 명시적으로 설정하세요.

인덱스가 일반 HTTP를 사용한다면 인덱스 호스트 이름으로 `trusted-host = <host>`를 추가하세요. 파일 위치와 키의 전체 목록은 pip의 [Configuration](https://pip.pypa.io/en/stable/topics/configuration/) 문서를 참고하세요.

## 내부 인덱스에서 uv 설치하기

내부 인덱스에서 uv를 Python 패키지로 설치하세요. uv 설치 스크립트(`curl ... | sh`)는 `releases.astral.sh`나 GitHub에서 uv 바이너리를 다운로드하므로 제한된 네트워크에서 동작하지 않습니다.

PyPI는 바이너리가 포함된 휠로 uv를 호스팅합니다. 시스템 Python을 건드리지 않도록 uv를 자체 가상 환경에 설치하세요. 그런 다음 바이너리를 `PATH`에 링크하세요.

```bash
python3 -m venv ~/.local/share/uv-bootstrap
~/.local/share/uv-bootstrap/bin/pip install uv
mkdir -p ~/.local/bin
ln -s ~/.local/share/uv-bootstrap/bin/uv ~/.local/bin/uv
ln -s ~/.local/share/uv-bootstrap/bin/uvx ~/.local/bin/uvx
```

`pip install`은 이전 절의 `pip.conf`를 읽으므로 `<PYPI_INDEX_URL>`에서 패키지를 확인합니다.

`uv self update`는 설치 스크립트로 설치한 uv에서만 동작합니다. 이 uv를 업그레이드하려면 `~/.local/share/uv-bootstrap/bin/pip install --upgrade uv`를 실행하세요.

## uv 구성하기

uv는 `pip.conf`나 `PIP_INDEX_URL`을 읽지 않습니다. 자체 설정이 없으면 uv는 pypi.org에서 패키지를 확인합니다.

`~/.bashrc` 같은 셸 프로필에서 다음을 한 번 설정하세요.

```bash
export UV_DEFAULT_INDEX="<PYPI_INDEX_URL>"
export UV_SYSTEM_CERTS=true
export UV_PYTHON_DOWNLOADS=never
```

- **`UV_DEFAULT_INDEX`**: 기본 인덱스로 pypi.org를 대신합니다.
- **`UV_SYSTEM_CERTS`**: 내부 CA가 있는 OS 신뢰 저장소에서 인증서를 로드합니다. 기본적으로 uv는 번들로 제공되는 루트만 신뢰합니다.
- **`UV_PYTHON_DOWNLOADS`**: uv가 Python을 다운로드하지 않고 `PATH`의 인터프리터를 사용하게 합니다. 이 설정이 없으면 uv가 누락된 인터프리터를 GitHub에서 다운로드하려고 하며, 제한된 네트워크에서는 세 번의 재시도 후 요청이 실패합니다.

!!! note

    `UV_SYSTEM_CERTS`에는 uv 0.11.0 이상이 필요합니다. 이전 버전은 `UV_NATIVE_TLS=true`를 사용하며, 이후 버전에서도 사용 중단 경고와 함께 계속 허용됩니다.

내부 CA만 신뢰하려면 `UV_SYSTEM_CERTS` 대신 `SSL_CERT_FILE=<CA_BUNDLE_PATH>`를 설정하세요. `SSL_CERT_FILE`은 uv의 번들 루트와 OS 신뢰 저장소를 모두 대체합니다. 모든 설정은 uv의 [환경 변수 레퍼런스](https://docs.astral.sh/uv/reference/environment/)를 참고하세요.

## Agent Server 이미지 빌드하기

이미지 빌드는 Docker 안에서 실행되므로 빌드 머신의 pip와 uv 설정, OS 신뢰 저장소가 적용되지 않습니다. 대신 `langgraph.json`에서 기본 이미지, 패키지 레지스트리, 내부 CA를 설정하세요.

빌드를 준비하려면 다음과 같이 하세요.

1. LangGraph CLI를 설치하세요. `UV_DEFAULT_INDEX`에서 패키지를 확인합니다.

    ```bash
    uv tool install langgraph-cli
    ```

1. 내부 레지스트리에 로그인하세요.

    ```bash
    docker login <DOCKER_REGISTRY>
    ```

1. CA 번들을 프로젝트 디렉터리의 `langgraph.json` 옆에 복사하세요. 빌드는 프로젝트 디렉터리의 파일만 복사할 수 있습니다.

    ```bash
    cp <CA_BUNDLE_PATH> internal-ca.pem
    ```

그런 다음 프로젝트 언어에 맞는 단계를 따르세요.

### Python 프로젝트 빌드하기

!!! warning

    `pip_config_file`에만 의존하지 마세요. CLI는 기본적으로(`pip_installer`가 `auto`로 설정됨) `uv pip install`로 의존성을 설치하며, uv는 pip 구성 파일을 읽지 않습니다. 그러면 빌드가 pypi.org에서 패키지를 확인하려다 실패합니다. `pip_installer`를 `pip`로 설정해도 해결되지 않습니다. 서버 패키지를 설치하는 단계가 여전히 기본 인덱스를 읽기 때문입니다. 대신 `dockerfile_lines`에서 `UV_DEFAULT_INDEX` 빌드 인수를 설정하세요.

이미지를 빌드하려면 다음과 같이 하세요.

1. `langgraph.json`에서 `base_image`와 `dockerfile_lines`를 설정하세요.

    ```json
    {
      "dependencies": ["."],
      "graphs": {
        "agent": "./agent.py:graph"
      },
      "python_version": "3.12",
      "base_image": "<DOCKER_REGISTRY>/langchain/langgraph-api",
      "dockerfile_lines": [
        "COPY internal-ca.pem /tmp/internal-ca.pem",
        "RUN cat /tmp/internal-ca.pem >> /etc/ssl/certs/ca-certificates.crt && rm /tmp/internal-ca.pem",
        "ARG SSL_CERT_FILE=/etc/ssl/certs/ca-certificates.crt",
        "ARG UV_DEFAULT_INDEX=<PYPI_INDEX_URL>"
      ]
    }
    ```

    - **`base_image`**: 태그가 없는 미러링된 Agent Server 이미지입니다. CLI는 `python_version`과, 설정한 경우 `api_version` 또는 `image_distro`로 만든 태그를 덧붙입니다. 위 구성에서는 빌드가 `<DOCKER_REGISTRY>/langchain/langgraph-api:3.12`를 가져오므로 레지스트리에 해당 태그가 있어야 합니다.
    - **`dockerfile_lines`**: CLI가 `FROM` 뒤에 삽입하는 줄입니다. `COPY`와 `RUN` 줄은 내부 CA를 이미지의 시스템 CA 번들에 덧붙이며, 공용 루트는 유지됩니다. 두 `ARG` 줄은 `uv.lock` 파일을 사용한 설치를 포함해 빌드의 모든 설치 단계에 적용됩니다. `SSL_CERT_FILE`은 uv가 평소에는 무시하는 시스템 번들을 가리키게 하고, `UV_DEFAULT_INDEX`는 uv가 내부 인덱스를 가리키게 합니다. `ARG` 값은 `docker history`에서 볼 수 있으므로 `<PYPI_INDEX_URL>`에 자격 증명을 넣지 마세요.

    인덱스가 공용 CA의 인증서를 사용한다면 `COPY`, `RUN`, `SSL_CERT_FILE` 줄을 빼세요. 에이전트가 런타임에 내부 HTTPS 서비스를 호출한다면 [런타임에 내부 CA 신뢰하기](#trust-the-internal-ca-at-runtime)를 참고하세요.

1. 이미지를 빌드하세요.

    ```bash
    langgraph build -t my-agent
    ```

### JavaScript 프로젝트 빌드하기

빌드는 프로젝트의 잠금 파일과 일치하는 패키지 관리자로 패키지를 설치합니다. Node.js는 시스템 CA 번들을 읽지 않으므로, 빌드는 대신 `NODE_EXTRA_CA_CERTS`를 통해 내부 CA를 신뢰합니다.

이미지를 빌드하려면 다음과 같이 하세요.

1. `langgraph.json`에서 `base_image`와 `dockerfile_lines`를 설정하세요.

    ```json
    {
      "dependencies": ["."],
      "graphs": {
        "agent": "./src/agent.ts:graph"
      },
      "node_version": "20",
      "base_image": "<DOCKER_REGISTRY>/langchain/langgraphjs-api",
      "dockerfile_lines": [
        "COPY internal-ca.pem /etc/ssl/certs/internal-ca.pem",
        "ARG NODE_EXTRA_CA_CERTS=/etc/ssl/certs/internal-ca.pem",
        "ARG NPM_CONFIG_REGISTRY=<NPM_REGISTRY_URL>"
      ]
    }
    ```

    - **`base_image`**: 태그가 없는 미러링된 JavaScript Agent Server 이미지입니다. 위 구성에서는 빌드가 `<DOCKER_REGISTRY>/langchain/langgraphjs-api:20`을 가져오므로 레지스트리에 해당 태그가 있어야 합니다.
    - **`dockerfile_lines`**: `COPY` 줄은 내부 CA를 이미지에 넣고, `NODE_EXTRA_CA_CERTS`는 이를 Node.js가 신뢰하는 루트에 추가합니다. `NPM_CONFIG_REGISTRY`는 npm과 pnpm이 내부 레지스트리를 가리키게 합니다. `ARG` 값은 `docker history`에서 볼 수 있으므로 `<NPM_REGISTRY_URL>`에 자격 증명을 넣지 마세요.

    레지스트리가 공용 CA의 인증서를 사용한다면 `COPY`와 `NODE_EXTRA_CA_CERTS` 줄을 빼세요.

1. 패키지 관리자에 맞는 설정을 추가하세요. 이미지는 Corepack을 통해 pnpm과 Yarn을 실행하며, Corepack은 npm 레지스트리에서 패키지 관리자 자체를 다운로드합니다.

    - **npm**(`package-lock.json` 또는 잠금 파일 없음): 다른 설정이 필요 없습니다. `package-lock.json`에 공용 URL이 기록되어 있어도 npm은 `NPM_CONFIG_REGISTRY`에서 가져옵니다.
    - **pnpm**(`pnpm-lock.yaml`): `dockerfile_lines`에 `"ARG COREPACK_NPM_REGISTRY=<NPM_REGISTRY_URL>"`을 추가하세요. `package.json`에서 pnpm을 고정하세요. 예: `"packageManager": "pnpm@9.15.9"`.
    - **Yarn 1**(`yarn.lock`): 같은 `COREPACK_NPM_REGISTRY` 줄을 추가하고 Yarn을 고정하세요. 예: `"packageManager": "yarn@1.22.22"`. Yarn 1은 `yarn.lock`에 기록된 URL에서 다운로드하므로 `<NPM_REGISTRY_URL>`을 대상으로 잠금 파일을 다시 생성하세요.
    - **Yarn 2 이상**(`yarn.lock`): `NPM_CONFIG_REGISTRY` 줄을 `"ARG YARN_NPM_REGISTRY_SERVER=<NPM_REGISTRY_URL>"`로 바꾸고, `COREPACK_NPM_REGISTRY` 줄을 추가하고, Yarn을 고정하세요. 예: `"packageManager": "yarn@4.9.2"`.

    빌드는 `.npmrc` 파일을 포함한 전체 프로젝트 디렉터리를 이미지에 복사합니다. 프로젝트의 `.npmrc`에 레지스트리 토큰을 저장하지 마세요.

1. 이미지를 빌드하세요.

    ```bash
    langgraph build -t my-agent
    ```

### 런타임에 내부 CA 신뢰하기

`ARG` 값은 이미지를 빌드하는 동안에만 적용되며 실행 중인 컨테이너는 이를 상속하지 않습니다. 에이전트가 런타임에 내부 HTTPS 서비스를 호출한다면, 실행 중인 에이전트가 내부 CA를 신뢰하도록 CA 설정을 `ENV`로 선언하세요.

- **Python**: `SSL_CERT_FILE` 줄을 `ARG`에서 `ENV`로 바꾸세요. `httpx`로 만든 클라이언트가 이를 읽습니다. `requests`는 `SSL_CERT_FILE`을 무시하므로, 에이전트가 `requests`를 사용한다면 `"ENV REQUESTS_CA_BUNDLE=/etc/ssl/certs/ca-certificates.crt"`도 추가하세요.
- **JavaScript**: `NODE_EXTRA_CA_CERTS` 줄을 `ARG`에서 `ENV`로 바꾸세요.

모든 `langgraph.json` 키는 [LangGraph CLI 구성 파일](cli.md#configuration-file) 레퍼런스를 참고하세요.

## 설정 확인하기

설정을 마친 후와 작업 세션을 시작할 때마다 다음 검사를 실행하세요. 각 검사는 한 절을 확인하고 예상 출력을 보여줍니다.

### CA 신뢰 확인하기

```bash
curl -sS -o /dev/null -w '%{http_code}\n' <PYPI_INDEX_URL>/
```

```text
200
```

여기에서 인증서 오류가 나면 CA가 OS 신뢰 저장소에 없는 것입니다.

### pip 확인하기

```bash
python3 -m pip download --no-deps -d /tmp/pip-check idna
```

```text
Looking in indexes: <PYPI_INDEX_URL>
Collecting idna
...
Successfully downloaded idna
```

첫 줄에 `<PYPI_INDEX_URL>`이 표시되어야 합니다. 없으면 pip가 pypi.org를 사용하고 있는 것입니다.

### uv 설치 확인하기

```bash
uv --version
```

```text
uv 0.13.0
```

출력에 설치된 버전이 표시됩니다. `command not found` 오류는 `~/.local/bin`이 `PATH`에 없다는 뜻입니다.

### uv 구성 확인하기

```bash
echo idna | uv pip compile - --emit-index-url
```

```text
# This file was autogenerated by uv via the following command:
#    uv pip compile - --emit-index-url
--index-url <PYPI_INDEX_URL>

idna==3.20
```

`--index-url` 줄에 `<PYPI_INDEX_URL>`이 표시되어야 하며, 확인된 버전이 나오면 TLS가 동작하는 것입니다.

### Python 인터프리터 확인하기

```bash
uv python find 3.12
```

출력은 `/usr/bin/python3.12` 같은 인터프리터 경로입니다. 누락된 버전이 즉시 실패하는지 확인하려면 다음을 실행하세요.

```bash
uv venv --python 3.99 /tmp/uv-check
```

```text
error: No interpreter found for Python 3.99 in managed installations or search path
```

### 이미지 빌드 확인하기

```bash
langgraph dockerfile Dockerfile
grep -E '^(FROM|COPY|RUN cat|ARG|ENV (SSL_CERT_FILE|REQUESTS_CA_BUNDLE|NODE_EXTRA_CA_CERTS))' Dockerfile
```

Python 프로젝트의 경우:

```text
FROM <DOCKER_REGISTRY>/langchain/langgraph-api:3.12
COPY internal-ca.pem /tmp/internal-ca.pem
RUN cat /tmp/internal-ca.pem >> /etc/ssl/certs/ca-certificates.crt && rm /tmp/internal-ca.pem
ARG SSL_CERT_FILE=/etc/ssl/certs/ca-certificates.crt
ARG UV_DEFAULT_INDEX=<PYPI_INDEX_URL>
```

npm을 사용하는 JavaScript 프로젝트의 경우:

```text
FROM <DOCKER_REGISTRY>/langchain/langgraphjs-api:20
COPY internal-ca.pem /etc/ssl/certs/internal-ca.pem
ARG NODE_EXTRA_CA_CERTS=/etc/ssl/certs/internal-ca.pem
ARG NPM_CONFIG_REGISTRY=<NPM_REGISTRY_URL>
```

`FROM`은 내부 레지스트리를 가리켜야 하며 `dockerfile_lines`의 모든 줄이 있어야 합니다. [런타임 신뢰](#trust-the-internal-ca-at-runtime)를 위해 CA 줄을 `ENV`로 바꿨다면 `ARG` 대신 `ENV`로 표시됩니다.

## 다음 단계

`langgraph build`는 이미지를 빌드 머신에 남깁니다. 이미지를 실행하려면 다음을 참고하세요.

- **[이미지 푸시하기](deploy-with-control-plane.md#step-3-push-to-container-registry)**: 클러스터나 호스트가 가져올 수 있는 레지스트리에 이미지를 푸시합니다.
- **[컨트롤 플레인으로 배포하기](deploy-with-control-plane.md#step-4-deploy-with-the-control-plane-ui)**: LangSmith UI에서 푸시한 이미지로 배포를 만듭니다.
- **[독립형 서버 셀프 호스팅하기](deploy-standalone-server.md)**: Kubernetes, Docker 또는 Docker Compose에서 컨트롤 플레인 없이 이미지를 실행합니다.
- **[청구와 운영 텔레메트리를 위한 이그레스](self-host-egress.md)**: 실행 중인 배포에 필요한 이그레스를 허용하거나 오프라인(에어갭) 라이선스를 문의합니다.
- **[사용자 지정 TLS 인증서](self-host-custom-tls-certificates.md)**: LangSmith 설치에 내부 CA를 마운트합니다.
