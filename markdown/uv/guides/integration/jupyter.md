<!-- 원문: https://docs.astral.sh/uv/guides/integration/jupyter/ | uv 0.14.0 | 라이선스: MIT 또는 Apache-2.0 | 번역 상태: 완료 -->


# Jupyter와 함께 uv 사용하기

[Jupyter](https://jupyter.org/) 노트북은 대화형 컴퓨팅, 데이터 분석, 시각화에 널리 쓰이는 도구입니다. 프로젝트와
상호 작용하거나 독립 실행형 도구로 사용하는 등, 몇 가지 방법으로 uv와 함께 Jupyter를 사용할 수 있습니다.

## 프로젝트에서 Jupyter 사용하기

[프로젝트](../../concepts/projects/index.md)에서 작업하고 있다면, 다음과 같이 프로젝트의 가상 환경에 접근할 수
있는 Jupyter 서버를 시작할 수 있습니다:

```console
$ uv run --with jupyter jupyter lab
```

기본적으로 `jupyter lab`은 [http://localhost:8888/lab](http://localhost:8888/lab)에서 서버를 시작합니다.

노트북 안에서는 프로젝트의 다른 파일에서와 마찬가지로 프로젝트의 모듈을 임포트할 수 있습니다. 예를 들어 프로젝트가
`requests`에 의존한다면, `import requests`는 프로젝트의 가상 환경에서 `requests`를 임포트합니다.

프로젝트의 가상 환경에 읽기 전용으로 접근하기만 하면 된다면 더 할 일이 없습니다. 하지만 노트북 안에서 추가 패키지를
설치해야 한다면 몇 가지 더 고려할 사항이 있습니다.

### 커널 만들기

노트북 안에서 패키지를 설치해야 한다면 프로젝트 전용 커널을 만드는 것을 권장합니다. 커널을 사용하면 Jupyter 서버는
하나의 환경에서 실행되고 개별 노트북은 각자의 별도 환경에서 실행될 수 있습니다.

uv에서는 `uv run --with jupyter jupyter lab`처럼 Jupyter 자체는 격리된 환경에 설치하면서 프로젝트용 커널을 만들
수 있습니다. 프로젝트용 커널을 만들면 노트북이 올바른 환경에 연결되고, 노트북 안에서 설치한 모든 패키지가 프로젝트의
가상 환경에 설치됩니다.

커널을 만들려면 `ipykernel`을 개발 의존성으로 설치해야 합니다:

```console
$ uv add --dev ipykernel
```

그런 다음 다음과 같이 `project`용 커널을 만들 수 있습니다:

```console
$ uv run ipython kernel install --user --env VIRTUAL_ENV $(pwd)/.venv --name=project
```

이제 다음과 같이 서버를 시작합니다:

```console
$ uv run --with jupyter jupyter lab
```

노트북을 만들 때 드롭다운에서 `project` 커널을 선택하세요. 그런 다음 `!uv add pydantic`을 사용하여 프로젝트의
의존성에 `pydantic`을 추가하거나, `!uv pip install pydantic`을 사용하여 프로젝트의 `pyproject.toml`이나
`uv.lock` 파일에 변경 사항을 남기지 않고 프로젝트의 가상 환경에 `pydantic`을 설치하세요. 두 명령 모두 노트북
안에서 `import pydantic`이 작동하게 합니다.

### 커널 없이 패키지 설치하기

커널을 만들고 싶지 않더라도 노트북 안에서 패키지를 설치할 수 있습니다. 하지만 몇 가지 주의할 점이 있습니다.

`uv run --with jupyter`는 격리된 환경에서 실행되지만, 노트북 자체에서는 커널이 없더라도 `!uv add`와 관련 명령이
_프로젝트의_ 환경을 수정합니다.

예를 들어 노트북 안에서 `!uv add pydantic`을 실행하면 프로젝트의 의존성과 가상 환경에 `pydantic`이 추가되므로,
추가 구성이나 서버 재시작 없이 `import pydantic`이 바로 작동합니다.

하지만 Jupyter 서버가 "활성" 환경이므로 `!uv pip install`은 프로젝트 환경이 아니라 _Jupyter의_ 환경에 패키지를
설치합니다. 이러한 의존성은 Jupyter 서버가 실행되는 동안 유지되지만 다음에 `jupyter`를 호출할 때는 사라질 수
있습니다.

`%pip` 매직 등으로 pip에 의존하는 노트북을 다룬다면, Jupyter 서버를 시작하기 전에 `uv venv --seed`를 실행하여
프로젝트의 가상 환경에 pip을 포함할 수 있습니다. 예를 들어 다음과 같이 했다면:

```console
$ uv venv --seed
$ uv run --with jupyter jupyter lab
```

이후 노트북 안에서 `%pip install`을 호출하면 프로젝트의 가상 환경에 패키지가 설치됩니다. 하지만 이러한 변경 사항은
프로젝트의 `pyproject.toml`이나 `uv.lock` 파일에 반영되지 _않습니다_.

## 독립 실행형 도구로 Jupyter 사용하기

Python 코드 조각을 대화형으로 실행하는 등 노트북이 임시로 필요하다면, 언제든지 `uv tool run jupyter lab`으로
Jupyter 서버를 시작할 수 있습니다. 이 명령은 격리된 환경에서 Jupyter 서버를 실행합니다.

## 프로젝트가 아닌 환경에서 Jupyter 사용하기

[프로젝트](../../concepts/projects/index.md)와 연결되지 않은 가상 환경(예: `pyproject.toml`이나 `uv.lock`이
없는 환경)에서 Jupyter를 실행해야 한다면, 환경에 Jupyter를 직접 추가하면 됩니다. 예:

=== "macOS 및 Linux"

    ```console
    $ uv venv --seed
    $ uv pip install pydantic
    $ uv pip install jupyterlab
    $ .venv/bin/jupyter lab
    ```

=== "Windows"

    ```pwsh-session
    PS> uv venv --seed
    PS> uv pip install pydantic
    PS> uv pip install jupyterlab
    PS> .venv\Scripts\jupyter lab
    ```

이제 노트북 안에서 `import pydantic`이 작동하며, `!uv pip install`이나 `!pip install`로도 추가 패키지를 설치할
수 있습니다.

## VS Code에서 Jupyter 사용하기

VS Code 같은 에디터 안에서 Jupyter 노트북을 사용할 수도 있습니다. uv가 관리하는 프로젝트를 VS Code의 Jupyter
노트북에 연결하려면 다음과 같이 프로젝트용 커널을 만드는 것을 권장합니다:

```console
# Create a project.
$ uv init project

# Move into the project directory.
$ cd project

# Add ipykernel as a dev dependency.
$ uv add --dev ipykernel

# Open the project in VS Code.
$ code .
```

VS Code에서 프로젝트 디렉터리를 연 다음, 명령 팔레트에서 "Create: New Jupyter Notebook"을 선택하여 새 Jupyter
노트북을 만들 수 있습니다. 커널을 선택하라는 메시지가 표시되면 "Python Environments"를 선택하고 앞에서 만든 가상
환경(예: macOS와 Linux에서는 `.venv/bin/python`, Windows에서는 `.venv\Scripts\python`)을 선택하세요.

!!! note

    VS Code에는 프로젝트 환경에 `ipykernel`이 있어야 합니다. `ipykernel`을 개발 의존성으로 추가하고 싶지 않다면
    `uv pip install ipykernel`로 프로젝트 환경에 직접 설치할 수 있습니다.

노트북 안에서 프로젝트의 환경을 조작해야 한다면 `uv`를 명시적인 개발 의존성으로 추가해야 할 수 있습니다:

```console
$ uv add --dev uv
```

이제 `!uv add pydantic`을 사용하여 프로젝트의 의존성에 `pydantic`을 추가하거나, `!uv pip install pydantic`을
사용하여 프로젝트의 `pyproject.toml`이나 `uv.lock` 파일을 업데이트하지 않고 프로젝트의 가상 환경에 `pydantic`을
설치할 수 있습니다.
