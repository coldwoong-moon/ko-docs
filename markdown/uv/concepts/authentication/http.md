<!-- 원문: https://docs.astral.sh/uv/concepts/authentication/http/ | uv 0.14.0 | 라이선스: MIT 또는 Apache-2.0 | 번역 상태: 완료 -->

# HTTP 자격 증명

uv는 패키지 레지스트리를 조회할 때 HTTP를 통한 자격 증명을 지원합니다.

인증은 다음 소스에서 가져올 수 있으며, 우선순위 순서는 다음과 같습니다:

- URL. 예: `https://<user>:<password>@<hostname>/...`
- [netrc](#netrc-files) 구성 파일
- uv 자격 증명 저장소
- [keyring 제공자](#keyring-providers)(기본적으로 꺼져 있음)

다음 상황에서 지정된 호스트에 인증이 사용될 수 있습니다:

- `[index]`
- `index-url`
- `extra-index-url`
- `find-links`
- `package @ https://...`

## netrc 파일

[`.netrc`](https://everything.curl.dev/usingcurl/netrc.html) 파일은 시스템에 자격 증명을 저장하는 데 오래전부터
사용된 일반 텍스트 형식입니다.

`.netrc` 파일에서 자격 증명을 읽는 기능은 항상 활성화되어 있습니다. uv는 `NETRC` 환경 변수가 정의되어 있으면 그 파일
경로를, 그렇지 않으면 `~/.netrc`를 사용합니다.

## uv 자격 증명 저장소

uv는 [`uv auth` 명령](cli.md)을 사용하여 저장소에서 자격 증명을 읽고 쓸 수 있습니다.

자격 증명은 uv의 상태 디렉터리에 있는 일반 텍스트 파일에 저장됩니다. 예를 들어 Unix에서는
`~/.local/share/uv/credentials/credentials.toml`입니다. 이 파일은 현재 직접 편집하도록 만들어지지 않았습니다.

!!! note

    시스템 네이티브의 안전한 저장 메커니즘이 [미리 보기](../preview.md) 상태입니다. 아직 실험적이며 활발히 개발되고
    있습니다. 앞으로 이것이 기본 저장 메커니즘이 될 예정입니다.

    활성화하면 uv는 운영 체제 고유의 시크릿 저장 메커니즘을 사용합니다. macOS에서는 Keychain Services를, Windows에서는
    Windows Credential Manager를, Linux에서는 DBus 기반 Secret Service API를 사용합니다.

    현재 uv는 시크릿 저장소에 자신이 추가한 자격 증명만 네이티브 저장소에서 검색합니다. 다른 애플리케이션이 저장한 자격
    증명은 가져오지 않습니다.

    이 저장 메커니즘을 사용하려면 `UV_PREVIEW_FEATURES=native-auth`를 설정하세요.

## keyring 제공자

keyring 제공자는 널리 쓰이는 Python 패키지 [keyring](https://github.com/jaraco/keyring)과 일치하는 인터페이스에서
자격 증명을 가져올 수 있게 하는 `pip`의 개념입니다.

"subprocess" keyring 제공자는 `keyring` 명령을 호출하여 자격 증명을 가져옵니다. uv는 현재 다른 유형의 keyring
제공자를 지원하지 않습니다.

제공자를 사용하려면 `--keyring-provider subprocess`, `UV_KEYRING_PROVIDER=subprocess`,
`tool.uv.keyring-provider = "subprocess"` 중 하나를 설정하세요.

## 자격 증명의 유지

단일 인덱스 URL이나 네트워크 위치(스킴, 호스트, 포트)에 대한 인증을 찾으면, 명령이 실행되는 동안 캐시되어 그 인덱스나
네트워크 위치에 대한 다른 쿼리에 사용됩니다. 인증은 uv를 여러 번 호출하는 사이에 캐시되지 않습니다.

`uv add`를 사용할 때 uv는 인덱스 자격 증명을 `pyproject.toml`이나 `uv.lock`에 _저장하지 않습니다_. 이러한 파일은 소스
관리와 배포판에 포함되는 경우가 많으므로 자격 증명을 포함하는 것은 일반적으로 안전하지 않습니다. 하지만 직접 URL, 즉
`package @ https://username:password:example.com/foo.whl`의 자격 증명은 _저장합니다_. 현재로서는 그러한 자격
증명을 달리 제공할 방법이 없기 때문입니다.

`uv add` 중에 인덱스 URL에 자격 증명이 포함되어 있었다면, 이후 작업에서 uv가 인증이 필요한 인덱스에서 의존성을 가져오지
못할 수 있습니다. 인덱스의 영구 인증에 대한 자세한 내용은
[인덱스 인증 문서](../indexes.md#authentication)를 참조하세요.

## 더 알아보기

인덱스 URL 인증에 대한 자세한 내용은 [인덱스 인증 문서](../indexes.md#authentication)를 참조하세요.

`pip`과의 차이점에 대한 자세한 내용은
[`pip` 호환성 가이드](../../pip/compatibility.md#registry-authentication)를 참조하세요.
