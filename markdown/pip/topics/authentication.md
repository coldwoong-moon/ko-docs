<!-- 원문: https://pip.pypa.io/en/stable/topics/authentication.html | pip 26.3.1 | 라이선스: MIT | 번역 상태: 완료 -->

# 인증

## 기본 HTTP 인증

Pip은 HTTP 기반의 기본 인증 자격 증명을 지원합니다. URL에 사용자 이름(과 선택적으로 비밀번호)을 제공하면 됩니다.

```python
https://username:password@pypi.company.com/simple
```

한 부분으로 된 인증 토큰만 필요한 인덱스에서는 토큰을 “사용자 이름”으로 제공하고 비밀번호는 제공하지 않습니다.

```python
https://0123456789abcdef@pypi.company.com/simple
```

### 특수 문자 퍼센트 인코딩

버전 10.0에 추가.

일부 특수 문자는 URL의 자격 증명 부분에서 유효하지 않습니다. 로그인 자격 증명의 사용자나 비밀번호 부분에 이러한 [특수 문자](https://en.wikipedia.org/wiki/Percent-encoding#Percent-encoding_reserved_characters)가 포함되어 있으면 퍼센트 인코딩해야 합니다. 예를 들어 사용자 이름이 `user`이고 비밀번호가 `he//o`인 사용자가 `pypi.company.com/simple`의 저장소에 접근하는 경우, 자격 증명이 포함된 URL은 다음과 같습니다.

```python
https://user:he%2F%2Fo@pypi.company.com/simple
```

## netrc 지원

Pip은 사용자의 `.netrc` 파일에서 자격 증명을 불러오는 것을 지원합니다. URL에 자격 증명이 없으면 pip은 사용자의 `.netrc` 파일에서 URL의 호스트 이름에 대한 인증 자격 증명을 가져오려고 시도합니다. 이 동작은 내부적으로 사용하는 [requests](https://pypi.org/project/requests)에서 비롯되며, requests는 이를 다시 [Python 표준 라이브러리의 `netrc` 모듈](https://docs.python.org/3/library/netrc.html)에 위임합니다.

참고

[netrc에 대한 표준 라이브러리 문서](https://docs.python.org/3/library/netrc.html)에 언급된 것처럼 `.netrc` 파일에는 ASCII 문자만 허용됩니다. 비밀번호에는 공백과 출력할 수 없는 문자가 허용되지 않습니다.

다음은 호스트 `example.com`에 대해 비밀번호 `qwerty`를 사용하는 `daniel`이라는 사용자의 `.netrc` 예시입니다.

```python
machine example.com
login daniel
password qwerty
```

`.netrc` 파일 형식에 대한 자세한 내용은 GNU [`ftp` 매뉴얼 페이지](https://www.gnu.org/software/inetutils/manual/html_node/The-_002enetrc-file.html)에서 확인할 수 있습니다.

## 키링 지원

Pip은 [keyring](https://pypi.org/project/keyring) 라이브러리를 사용하여 키링에 저장된 자격 증명을 불러오는 것을 지원합니다. `--keyring-provider`에 `auto`, `disabled`, `import`, `subprocess` 중 하나의 값을 전달하면 활성화할 수 있습니다. 기본값인 `auto`는 `--no-input`을 준수하여 이 옵션이 사용되면 키링을 전혀 조회하지 않습니다. 그렇지 않으면 `import`, `subprocess`, `disabled` 제공자를 (이 순서대로) 시도하고 처음으로 작동하는 것을 사용합니다.

### pip의 키링 사용 구성하기

키링 구성은 시스템 전체에 적용되는 경우가 많으므로, 보통은 구성 파일을 사용하여 키링 사용을 구성합니다.

더 보기

[구성](configuration.md)에서 pip 구성의 작동 방식을 설명합니다.

```bash
$ pip config set --global global.keyring-provider subprocess

# A different user on the same system which has PYTHONPATH configured and
# wanting to use keyring installed that way could then run
$ pip config set --user global.keyring-provider import

# For a specific virtual environment you might want to use disable it again
# because you will only be using PyPI and the private repo (and mirror)
# requires 2FA with a keycard and a pincode
$ pip config set --site global.index https://pypi.org/simple
$ pip config set --site global.keyring-provider disabled

# configuring it via environment variable is also possible
$ export PIP_KEYRING_PROVIDER=disabled
```

### keyring의 Python 모듈 사용하기

`keyring-provider`를 `import`로 설정하면 pip이 Python 인터페이스를 통해 `keyring`과 통신합니다.

```bash
# install keyring from PyPI
$ pip install keyring --index-url https://pypi.org/simple
$ echo "your-password" | keyring set pypi.company.com your-username
$ pip install your-package --keyring-provider import --index-url https://pypi.company.com/
```

### keyring을 명령줄 애플리케이션으로 사용하기

`keyring-provider`를 `subprocess`로 설정하면 pip이 `PATH`에 있는 `keyring` 명령을 찾아 사용합니다.

이 사용 사례에서는 `keyring`의 명령줄 인터페이스가 요구하므로 URL에 사용자 이름이 *반드시* 포함되어야 합니다. 아래 예시나 이 페이지 맨 위의 기본 HTTP 인증 섹션을 참고하세요.

```bash
# Install keyring from PyPI using pipx, which we assume is installed properly
# you can also create a venv somewhere and add it to the PATH yourself instead
$ pipx install keyring --index-url https://pypi.org/simple

# For Azure DevOps, also install its keyring backend.
$ pipx inject keyring artifacts-keyring --index-url https://pypi.org/simple

# For Google Artifact Registry, also install and initialize its keyring backend.
$ pipx inject keyring keyrings.google-artifactregistry-auth --index-url https://pypi.org/simple
$ gcloud auth login

# Note that a username is required in the index URL.
$ pip install your-package --keyring-provider subprocess --index-url https://username@pypi.example.com/
```

### 주의할 점

`auto` 제공자는 보수적이어서 `--no-input`이 사용되면 키링을 전혀 조회하지 않습니다. 키링이 콘솔에서 사용자에게 입력을 요청하는 등 사용자 상호작용을 요구할 수 있기 때문입니다. 서드파티 도구는 자주 Pip을 대신 호출하며, 올바르게 동작하는 도구이고 참고할 정보가 많지 않으므로 실제로 `--no-input`을 전달합니다. (Keyring에는 사용자 입력이 필요 없는 백엔드를 요청하는 API가 있습니다.) 하지만 사용자는 자신의 시스템에 대해 더 많은 정보를 가지고 있습니다!

`auto`(또는 `disabled`)가 아닌 키링 제공자를 요청하여 키링 사용을 강제할 수 있습니다. 그러면 `import`와 `subprocess`가 남습니다. `--keyring-provider import`를 전달하거나 다음 방법 중 하나를 사용하면 됩니다.

```bash
# via config file, possibly with --user, --global or --site
$ pip config set global.keyring-provider subprocess
# or via environment variable
$ export PIP_KEYRING_PROVIDER=import
```

경고

이렇게 하면 pipx나 Pipenv 같은 도구가 멈춘 것처럼 보일 수 있으므로 주의하세요. 이러한 도구는 pip을 실행하는 하위 프로세스의 출력을 숨기고 자체 진행 표시기를 보여줍니다. 그런 상황에서는 키링 백엔드가 사용자 입력을 기다리고 있는지 알 수 없습니다.

`keyring`(Python 패키지)은 pip과 별도로 설치해야 합니다. 키링에 저장된 자격 증명이 있어야 keyring을 내려받아 설치할 수 있는 경우에는 부트스트랩 문제가 생길 수 있습니다.

따라서 pip의 키링 지원을 사용하려는 사용자는 [keyring](https://pypi.org/project/keyring)을 내려받아 설치할 방법을 갖추고 있어야 합니다.
