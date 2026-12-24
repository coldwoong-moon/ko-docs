<!-- 원문: https://docs.astral.sh/ruff/installation/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# Ruff 설치하기

Ruff는 PyPI에서 [`ruff`](https://pypi.org/project/ruff/)로 제공됩니다.

[`uvx`](https://docs.astral.sh/uv/)로 Ruff를 직접 호출할 수 있습니다.

```shell
uvx ruff@0.17.8 check   # Lint all files in the current directory.
uvx ruff@0.17.8 format  # Format all files in the current directory.
```

또는 `uv`(권장), `pip`, `pipx`로 설치할 수 있습니다.

```console
$ # Install Ruff globally.
$ uv tool install ruff@latest

$ # Or add Ruff to your project.
$ uv add --dev ruff

$ # With pip.
$ pip install ruff

$ # With pipx.
$ pipx install ruff
```

설치한 후에는 명령줄에서 Ruff를 실행할 수 있습니다.

```console
$ ruff check   # Lint all files in the current directory.
$ ruff format  # Format all files in the current directory.
```

버전 `0.5.0`부터는 독립형 설치 프로그램으로도 Ruff를 설치할 수 있습니다.

```console
$ # On macOS and Linux.
$ curl -LsSf https://astral.sh/ruff/install.sh | sh

$ # On Windows.
$ powershell -c "irm https://astral.sh/ruff/install.ps1 | iex"

$ # For a specific version.
$ curl -LsSf https://astral.sh/ruff/0.5.0/install.sh | sh
$ powershell -c "irm https://astral.sh/ruff/0.5.0/install.ps1 | iex"
```

**macOS Homebrew**와 **Linuxbrew** 사용자는 Homebrew에서도
[`ruff`](https://formulae.brew.sh/formula/ruff)로 Ruff를 사용할 수 있습니다.

```console
$ brew install ruff
```

**Conda** 사용자는 `conda-forge`에서도 [`ruff`](https://anaconda.org/conda-forge/ruff)로 Ruff를 사용할 수
있습니다.

```console
$ conda install -c conda-forge ruff
```

**pkgx** 사용자는 `pkgx` 레지스트리에서도
[`ruff`](https://pkgx.dev/pkgs/github.com/charliermarsh/ruff/)로 Ruff를 사용할 수 있습니다.

```console
$ pkgx install ruff
```

**Arch Linux** 사용자는 공식 저장소에서도 [`ruff`](https://archlinux.org/packages/extra/x86_64/ruff/)로 Ruff를
사용할 수 있습니다.

```console
$ pacman -S ruff
```

**Alpine** 사용자는 커뮤니티 저장소에서도
[`ruff`](https://pkgs.alpinelinux.org/package/edge/community/x86_64/ruff)로 Ruff를 사용할 수 있습니다.

```console
$ apk add ruff
```

**openSUSE Tumbleweed** 사용자는 배포판 저장소에서도 Ruff를 사용할 수 있습니다.

```console
$ sudo zypper install python3-ruff
```

**Docker**에서는 `ghcr.io/astral-sh/ruff`로 게시되며, 각 릴리스의 태그와 최신 릴리스를 나타내는 `latest` 태그가
붙습니다.

```console
$ docker run -v .:/io --rm ghcr.io/astral-sh/ruff check
$ docker run -v .:/io --rm ghcr.io/astral-sh/ruff:0.3.0 check

$ # Or, for Podman on SELinux.
$ docker run -v .:/io:Z --rm ghcr.io/astral-sh/ruff check
```

[![패키징 상태](https://repology.org/badge/vertical-allrepos/ruff-python-linter.svg?exclude_unsupported=1)](https://repology.org/project/ruff-python-linter/versions)
