<!-- 원문: https://docs.astral.sh/uv/pip/packages/ | uv 0.14.0 | 라이선스: MIT 또는 Apache-2.0 | 번역 상태: 완료 -->

# 패키지 관리하기

## 패키지 설치하기

가상 환경에 패키지(예: Flask)를 설치하려면 다음과 같이 합니다:

```console
$ uv pip install flask
```

선택적 의존성을 활성화하여 패키지를 설치하려면(예: "dotenv" extra를 사용하는 Flask) 다음과 같이 합니다:

```console
$ uv pip install "flask[dotenv]"
```

여러 패키지(예: Flask와 Ruff)를 설치하려면 다음과 같이 합니다:

```console
$ uv pip install flask ruff
```

제약 조건을 지정하여 패키지를 설치하려면(예: Ruff v0.2.0 이상) 다음과 같이 합니다:

```console
$ uv pip install 'ruff>=0.2.0'
```

특정 버전의 패키지(예: Ruff v0.3.0)를 설치하려면 다음과 같이 합니다:

```console
$ uv pip install 'ruff==0.3.0'
```

디스크에서 패키지를 설치하려면 다음과 같이 합니다:

```console
$ uv pip install "ruff @ ./projects/ruff"
```

GitHub에서 패키지를 설치하려면 다음과 같이 합니다:

```console
$ uv pip install "git+https://github.com/astral-sh/ruff"
```

GitHub의 특정 참조에서 패키지를 설치하려면 다음과 같이 합니다:

```console
$ # Install a tag
$ uv pip install "git+https://github.com/astral-sh/ruff@v0.2.0"

$ # Install a commit
$ uv pip install "git+https://github.com/astral-sh/ruff@1fadefa67b26508cc59cf38e6130bde2243c929d"

$ # Install a branch
$ uv pip install "git+https://github.com/astral-sh/ruff@main"
```

비공개 저장소에서 설치하는 방법은 [Git 인증](../concepts/authentication/git.md) 문서를 참조하세요.

## 편집 가능 패키지

편집 가능 패키지는 소스 코드의 변경 사항을 적용하기 위해 다시 설치할 필요가 없습니다.

현재 프로젝트를 편집 가능 패키지로 설치하려면 다음과 같이 합니다:

```console
$ uv pip install -e .
```

다른 디렉터리의 프로젝트를 편집 가능 패키지로 설치하려면 다음과 같이 합니다:

```console
$ uv pip install -e "ruff @ ./project/ruff"
```

## 파일에서 패키지 설치하기

표준 파일 형식에서 여러 패키지를 한 번에 설치할 수 있습니다.

`requirements.txt` 파일에서 설치합니다:

```console
$ uv pip install -r requirements.txt
```

`requirements.txt` 파일에 대한 자세한 내용은 [`uv pip compile`](compile.md) 문서를 참조하세요.

`pyproject.toml` 파일에서 설치합니다:

```console
$ uv pip install -r pyproject.toml
```

선택적 의존성(예: "foo" extra)을 활성화하여 `pyproject.toml` 파일에서 설치합니다:

```console
$ uv pip install -r pyproject.toml --extra foo
```

모든 선택적 의존성을 활성화하여 `pyproject.toml` 파일에서 설치합니다:

```console
$ uv pip install -r pyproject.toml --all-extras
```

현재 프로젝트 디렉터리의 `pyproject.toml`에 있는 의존성 그룹(예: 그룹 `foo`)을 설치하려면 다음과 같이 합니다:

```console
$ uv pip install --group foo
```

그룹을 가져올 프로젝트 디렉터리를 지정하려면 다음과 같이 합니다:

```console
$ uv pip install --project some/path/ --group foo --group bar
```

또는 그룹마다 `pyproject.toml`의 경로를 지정할 수 있습니다:

```console
$ uv pip install --group some/path/pyproject.toml:foo --group other/pyproject.toml:bar
```

!!! note

    pip과 마찬가지로 `--group` 플래그는 `-r`이나 `-e` 같은 플래그로 지정한 다른 소스에는 적용되지 않습니다. 예를 들어
    `uv pip install -r some/path/pyproject.toml --group foo`는 `some/path/pyproject.toml`이 **아니라**
    `./pyproject.toml`에서 `foo`를 가져옵니다.

## 패키지 제거하기

패키지(예: Flask)를 제거하려면 다음과 같이 합니다:

```console
$ uv pip uninstall flask
```

여러 패키지(예: Flask와 Ruff)를 제거하려면 다음과 같이 합니다:

```console
$ uv pip uninstall flask ruff
```
