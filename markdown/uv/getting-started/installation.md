<!-- 원문: https://docs.astral.sh/uv/getting-started/installation/ | uv 0.14.0 | 라이선스: MIT 또는 Apache-2.0 | 번역 상태: 완료 -->

# uv 설치하기

## 설치 방법

독립 실행형 설치 프로그램이나 원하는 패키지 매니저로 uv를 설치하세요.

### 독립 실행형 설치 프로그램

uv는 uv를 다운로드하고 설치하는 독립 실행형 설치 프로그램을 제공합니다:

=== "macOS 및 Linux"

    `curl`로 스크립트를 다운로드하고 `sh`로 실행합니다:

    ```console
    $ curl -LsSf https://astral.sh/uv/install.sh | sh
    ```

    시스템에 `curl`이 없다면 `wget`을 사용할 수 있습니다:

    ```console
    $ wget -qO- https://astral.sh/uv/install.sh | sh
    ```

    URL에 버전을 포함하여 특정 버전을 요청합니다:

    ```console
    $ curl -LsSf https://astral.sh/uv/0.14.0/install.sh | sh
    ```

=== "Windows"

    `irm`으로 스크립트를 다운로드하고 `iex`로 실행합니다:

    ```pwsh-session
    PS> powershell -ExecutionPolicy ByPass -c "irm https://astral.sh/uv/install.ps1 | iex"
    ```

    [실행 정책](https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.core/about/about_execution_policies?view=powershell-7.4#powershell-execution-policies)을
    변경하면 인터넷에서 받은 스크립트를 실행할 수 있습니다.

    URL에 버전을 포함하여 특정 버전을 요청합니다:

    ```pwsh-session
    PS> powershell -ExecutionPolicy ByPass -c "irm https://astral.sh/uv/0.14.0/install.ps1 | iex"
    ```

!!! tip

    설치 스크립트는 사용하기 전에 살펴볼 수 있습니다:

    === "macOS 및 Linux"

        ```console
        $ curl -LsSf https://astral.sh/uv/install.sh | less
        ```

    === "Windows"

        ```pwsh-session
        PS> powershell -c "irm https://astral.sh/uv/install.ps1 | more"
        ```

    또는 설치 프로그램이나 바이너리를 [GitHub](#github-releases)에서 직접 다운로드할 수 있습니다.

uv 설치를 사용자 정의하는 방법은 [설치 프로그램](../reference/installer.md) 레퍼런스 문서를
참조하세요.

### PyPI

편의를 위해 uv는 [PyPI](https://pypi.org/project/uv/)에도 게시됩니다.

PyPI에서 설치한다면 `pipx` 등을 사용하여 격리된 환경에 uv를 설치하는 것을 권장합니다:

```console
$ pipx install uv
```

`pip`을 사용할 수도 있습니다:

```console
$ pip install uv
```

!!! note

    uv는 여러 플랫폼용으로 미리 빌드된 배포판(wheel)을 제공합니다. 특정 플랫폼용 wheel이 없으면 소스에서
    uv를 빌드하며, 이때 Rust 툴체인이 필요합니다. 소스에서 uv를 빌드하는 방법은
    [기여 환경 설정 가이드](https://github.com/astral-sh/uv/blob/main/CONTRIBUTING.md#setup)를
    참조하세요.

### Homebrew

uv는 Homebrew 코어 패키지에서 사용할 수 있습니다.

```console
$ brew install uv
```

### MacPorts

uv는 [MacPorts](https://ports.macports.org/port/uv/)에서 사용할 수 있습니다.

```console
$ sudo port install uv
```

### WinGet

uv는 [WinGet](https://winstall.app/apps/astral-sh.uv)에서 사용할 수 있습니다.

```console
$ winget install --id=astral-sh.uv  -e
```

### Scoop

uv는 [Scoop](https://scoop.sh/#/apps?q=uv)에서 사용할 수 있습니다.

```console
$ scoop install main/uv
```

### Docker

uv는 [`ghcr.io/astral-sh/uv`](https://github.com/astral-sh/uv/pkgs/container/uv)에서 Docker
이미지를 제공합니다.

자세한 내용은 [Docker에서 uv 사용하기](../guides/integration/docker.md) 가이드를 참조하세요.

### GitHub Releases

uv 릴리스 아티팩트는 [GitHub Releases](https://github.com/astral-sh/uv/releases)에서 직접 다운로드할
수 있습니다.

각 릴리스 페이지에는 지원하는 모든 플랫폼용 바이너리와, `astral.sh` 대신 `github.com`을 통해 독립 실행형
설치 프로그램을 사용하는 방법이 있습니다.

### Cargo

uv는 [crates.io](https://crates.io)에서 사용할 수 있습니다.

```console
$ cargo install --locked uv
```

!!! note

    이 방법은 소스에서 uv를 빌드하므로 호환되는 Rust 툴체인이 필요합니다.

## uv 업그레이드하기

독립 실행형 설치 프로그램으로 uv를 설치했다면 필요할 때 스스로 업데이트할 수 있습니다:

```console
$ uv self update
```

!!! tip

    uv를 업데이트하면 설치 프로그램이 다시 실행되며 셸 프로필이 수정될 수 있습니다. 이 동작을 비활성화하려면
    `UV_NO_MODIFY_PATH=1`을 설정하세요.

다른 설치 방법을 사용했다면 자체 업데이트가 비활성화됩니다. 대신 해당 패키지 매니저의 업그레이드 방법을
사용하세요. 예를 들어 `pip`에서는 다음과 같습니다:

```console
$ pip install --upgrade uv
```

## 셸 자동 완성

!!! tip

    `echo $SHELL`을 실행하면 사용 중인 셸을 확인할 수 있습니다.

uv 명령의 셸 자동 완성을 활성화하려면 다음 중 하나를 실행하세요:

=== "Bash"

    ```bash
    echo 'eval "$(uv generate-shell-completion bash)"' >> ~/.bashrc
    ```

=== "Zsh"

    ```bash
    echo 'eval "$(uv generate-shell-completion zsh)"' >> ~/.zshrc
    ```

=== "fish"

    ```bash
    echo 'uv generate-shell-completion fish | source' > ~/.config/fish/completions/uv.fish
    ```

=== "Elvish"

    ```bash
    echo 'eval (uv generate-shell-completion elvish | slurp)' >> ~/.elvish/rc.elv
    ```

=== "PowerShell / pwsh"

    ```powershell
    if (!(Test-Path -Path $PROFILE)) {
      New-Item -ItemType File -Path $PROFILE -Force
    }
    Add-Content -Path $PROFILE -Value '(& uv generate-shell-completion powershell) | Out-String | Invoke-Expression'
    ```

uvx의 셸 자동 완성을 활성화하려면 다음 중 하나를 실행하세요:

=== "Bash"

    ```bash
    echo 'eval "$(uvx --generate-shell-completion bash)"' >> ~/.bashrc
    ```

=== "Zsh"

    ```bash
    echo 'eval "$(uvx --generate-shell-completion zsh)"' >> ~/.zshrc
    ```

=== "fish"

    ```bash
    echo 'uvx --generate-shell-completion fish | source' > ~/.config/fish/completions/uvx.fish
    ```

=== "Elvish"

    ```bash
    echo 'eval (uvx --generate-shell-completion elvish | slurp)' >> ~/.elvish/rc.elv
    ```

=== "PowerShell / pwsh"

    ```powershell
    if (!(Test-Path -Path $PROFILE)) {
      New-Item -ItemType File -Path $PROFILE -Force
    }
    Add-Content -Path $PROFILE -Value '(& uvx --generate-shell-completion powershell) | Out-String | Invoke-Expression'
    ```

그런 다음 셸을 다시 시작하거나 셸 구성 파일을 source 하세요.

## 제거

시스템에서 uv를 제거해야 한다면 다음 단계를 따르세요:

1.  저장된 데이터를 정리합니다(선택 사항):

    ```console
    $ uv cache clean
    $ rm -r "$(uv python dir)"
    $ rm -r "$(uv tool dir)"
    ```

    !!! tip

        바이너리를 제거하기 전에 uv가 저장한 데이터를 제거하는 것이 좋을 수 있습니다. uv가 데이터를 저장하는
        위치는 [저장소 레퍼런스](../reference/storage.md)를 참조하세요.

2.  uv, uvx, uvw 바이너리를 제거합니다:

    === "macOS 및 Linux"

        ```console
        $ rm ~/.local/bin/uv ~/.local/bin/uvx
        ```

    === "Windows"

        ```pwsh-session
        PS> rm $HOME\.local\bin\uv.exe
        PS> rm $HOME\.local\bin\uvx.exe
        PS> rm $HOME\.local\bin\uvw.exe
        ```

    !!! note

        0.5.0 이전에는 uv가 `~/.cargo/bin`에 설치되었습니다. 제거하려면 그곳의 바이너리를 삭제하면 됩니다.
        이전 버전에서 업그레이드해도 `~/.cargo/bin`의 바이너리는 자동으로 제거되지 않습니다.

## 다음 단계

[첫 단계](first-steps.md)를 확인하거나 바로 [가이드](../guides/index.md)로 이동하여 uv를 사용해
보세요.
