<!-- 원문: https://docs.astral.sh/uv/concepts/authentication/cli/ | uv 0.14.0 | 라이선스: MIT 또는 Apache-2.0 | 번역 상태: 완료 -->

# `uv auth` CLI

uv는 서비스의 자격 증명을 저장하고 가져오기 위한 고수준 인터페이스를 제공합니다.

## 서비스에 로그인하기

서비스의 자격 증명을 추가하려면 `uv auth login` 명령을 사용하세요:

```console
$ uv auth login example.com
```

그러면 자격 증명을 입력하라는 메시지가 표시됩니다.

`--username`과 `--password` 옵션을 사용하거나, `__token__`이나 임의의 사용자 이름을 사용하는 서비스에서는 `--token`
옵션을 사용하여 자격 증명을 제공할 수도 있습니다.

!!! note

    시크릿은 stdin으로 제공하는 것을 권장합니다. 값을 stdin에서 읽어야 함을 나타내려면 `-`를 사용하세요. 예를 들어
    `--password`의 경우 다음과 같습니다:

    ```console
    $ echo 'my-password' | uv auth login example.com --password -
    ```

    `--token`에도 같은 패턴을 사용할 수 있습니다.

자격 증명이 추가되면 uv는 해당 서비스에서 콘텐츠를 가져와야 하는 패키징 작업에 이를 사용합니다. 현재는 HTTPS Basic
인증만 지원됩니다. 자격 증명은 아직 Git 요청에는 사용되지 않습니다.

!!! note

    uv는 자격 증명을 검증하지 않으므로, 자격 증명이 잘못되었더라도 명령은 성공합니다.

## 서비스에서 로그아웃하기

자격 증명을 제거하려면 `uv auth logout` 명령을 사용하세요:

```console
$ uv auth logout example.com
```

!!! note

    자격 증명은 로컬 저장소에서 제거되지만 원격 서버에서 무효화되지는 않습니다.

## 서비스의 자격 증명 표시하기

주어진 URL에 저장된 자격 증명을 표시하려면 `uv auth token` 명령을 사용하세요:

```console
$ uv auth token example.com
```

로그인할 때 사용자 이름을 사용했다면 이때도 제공해야 합니다. 예:

```console
$ uv auth token --username foo example.com
```

## 외부 도구에서 자격 증명 사용하기

`uv auth helper`를 사용하면 자격 증명 도우미를 지원하는 도구가 uv에 HTTP 자격 증명을 요청할 수 있습니다. 현재 uv는
[Bazel 자격 증명 도우미 프로토콜](https://github.com/bazelbuild/proposals/blob/main/designs/2022-06-07-bazel-credential-helpers.md)을
지원합니다.

이 명령은 외부 도구가 호출하도록 만들어졌습니다. stdin에서 JSON 요청을 읽고 stdout에 JSON 응답을 씁니다. 일치하는 자격
증명이 있으면 응답에 `Authorization` 헤더가 포함됩니다:

```console
$ echo '{"uri": "https://example.com/path"}' | uv --preview-features auth-helper auth helper --protocol=bazel get
{"headers":{"Authorization":["Basic ..."]}}
```

자격 증명을 찾지 못하면 uv는 빈 헤더 집합을 반환합니다:

```json
{ "headers": {} }
```

!!! note

    `uv auth helper`는 실험적입니다. 경고를 비활성화하려면 `--preview-features auth-helper`나
    `UV_PREVIEW_FEATURES=auth-helper`를 사용하세요.

Bazel에서 이 명령을 사용하는 방법은 [Bazel 통합 가이드](../../guides/integration/bazel.md)에서 설명합니다.

## 저장 백엔드 구성하기

자격 증명은 uv [자격 증명 저장소](http.md#the-uv-credentials-store)에 저장됩니다.

기본적으로 자격 증명은 일반 텍스트 파일에 기록됩니다. `UV_PREVIEW_FEATURES=native-auth`로 암호화된 시스템 네이티브
저장 백엔드를 활성화할 수 있습니다.
