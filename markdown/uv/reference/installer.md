<!-- 원문: https://docs.astral.sh/uv/reference/installer/ | uv 0.14.0 | 라이선스: MIT 또는 Apache-2.0 | 번역 상태: 완료 -->

# uv 설치 프로그램

## 설치 경로 변경하기

기본적으로 uv는 사용자 [실행 파일 디렉터리](storage.md#executable-directory)에 설치됩니다.

설치 경로를 변경하려면 `UV_INSTALL_DIR`을 사용하세요:

=== "macOS 및 Linux"

    ```console
    $ curl -LsSf https://astral.sh/uv/install.sh | env UV_INSTALL_DIR="/custom/path" sh
    ```

=== "Windows"

    ```pwsh-session
    PS> powershell -ExecutionPolicy ByPass -c {$env:UV_INSTALL_DIR = "C:\Custom\Path";irm https://astral.sh/uv/install.ps1 | iex}
    ```

!!! note

    설치 경로를 변경하면 uv 바이너리가 설치되는 위치만 바뀝니다. uv는 여전히 데이터(캐시, Python 설치본, 도구 등)를 기본
    위치에 저장합니다. 이러한 위치와 사용자 정의 방법에 대한 자세한 내용은 [스토리지 레퍼런스](storage.md)를
    참조하세요.

## 셸 수정 비활성화하기

설치 프로그램은 uv 바이너리가 `PATH`에 포함되도록 셸 프로필을 업데이트할 수도 있습니다. 이 동작을 비활성화하려면
`UV_NO_MODIFY_PATH`를 사용하세요. 예:

```console
$ curl -LsSf https://astral.sh/uv/install.sh | env UV_NO_MODIFY_PATH=1 sh
```

`UV_NO_MODIFY_PATH`로 설치하면 `uv self update` 같은 이후 작업에서도 셸 프로필을 수정하지 않습니다.

## 관리되지 않는 설치

CI 같은 임시 환경에서는 `UV_UNMANAGED_INSTALL`을 사용하여, 설치 프로그램이 셸 프로필이나 환경 변수를 수정하지 못하게
하면서 특정 경로에 uv를 설치하세요:

```console
$ curl -LsSf https://astral.sh/uv/install.sh | env UV_UNMANAGED_INSTALL="/custom/path" sh
```

`UV_UNMANAGED_INSTALL`을 사용하면 (`uv self update`를 통한) 자체 업데이트도 비활성화됩니다.

## 설치 스크립트에 옵션 전달하기

여러 플랫폼에서 일관되게 사용할 수 있으므로 환경 변수를 사용하는 것을 권장합니다. 하지만 설치 스크립트에 옵션을 직접
전달할 수도 있습니다. 예를 들어 사용 가능한 옵션을 보려면 다음과 같이 합니다:

```console
$ curl -LsSf https://astral.sh/uv/install.sh | sh -s -- --help
```
