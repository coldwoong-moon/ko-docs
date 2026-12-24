<!-- 원문: https://docs.astral.sh/uv/guides/integration/aws/ | uv 0.14.0 | 라이선스: MIT 또는 Apache-2.0 | 번역 상태: 완료 -->


# AWS CodeArtifact

uv는 액세스 토큰이나 [`keyring`](https://github.com/jaraco/keyring) 패키지를 사용하여
[AWS CodeArtifact](https://docs.aws.amazon.com/codeartifact/latest/ug/using-python.html)에서 패키지를 설치할 수
있습니다.

!!! note

    이 가이드에서는 [`awscli`](https://aws.amazon.com/cli/)가 설치되고 인증되어 있다고 가정합니다.

인덱스는 다음과 같이 선언할 수 있습니다:

```toml title="pyproject.toml"
[[tool.uv.index]]
name = "private-registry"
url = "https://<DOMAIN>-<ACCOUNT_ID>.d.codeartifact.<REGION>.amazonaws.com/pypi/<REPOSITORY>/simple/"
```

## AWS 액세스 토큰으로 인증하기

"Basic" HTTP 인증 방식으로 자격 증명을 제공할 수 있습니다. URL의 비밀번호 필드에 액세스 토큰을 포함하세요. 사용자
이름은 `aws`여야 하며, 그렇지 않으면 인증에 실패합니다.

`awscli`로 토큰을 생성합니다:

```bash
export AWS_CODEARTIFACT_TOKEN="$(
    aws codeartifact get-authorization-token \
    --domain <DOMAIN> \
    --domain-owner <ACCOUNT_ID> \
    --query authorizationToken \
    --output text
)"
```

!!! note

    이것은 기본적인 예제입니다. 토큰을 생성하려면 `--region` 같은 추가 매개변수를 전달해야 할 수 있습니다.

그런 다음 다음과 같이 인덱스의 자격 증명을 설정합니다:

```bash
export UV_INDEX_PRIVATE_REGISTRY_USERNAME=aws
export UV_INDEX_PRIVATE_REGISTRY_PASSWORD="$AWS_CODEARTIFACT_TOKEN"
```

!!! note

    `PRIVATE_REGISTRY`는 `pyproject.toml`에 정의된 인덱스의 이름과 일치해야 합니다.

## `keyring`과 `keyrings.codeartifact`로 인증하기

[`keyrings.codeartifact` 플러그인](https://github.com/jmkeyes/keyrings.codeartifact)과 함께
[`keyring`](https://github.com/jaraco/keyring) 패키지를 사용하여 CodeArtifact에 인증할 수도 있습니다. 이 두 패키지는
CodeArtifact에 인증하는 데 필요하므로, CodeArtifact가 아닌 다른 소스에서 미리 설치해야 합니다.

`keyrings.codeartifact` 플러그인은 [boto3](https://pypi.org/project/boto3/)를 감싸 수명이 짧은 액세스 토큰을
생성하고, 시스템 keyring에 안전하게 저장하고, 만료되면 갱신합니다.

uv는 [subprocess 모드](https://docs.astral.sh/uv/reference/settings/#keyring-provider)에서만 `keyring` 패키지 사용을 지원합니다.
`keyring` 실행 파일은 `PATH`에 있어야 합니다. 즉, 전역으로 설치되었거나 활성 환경에 설치되어 있어야 합니다.
`keyring` CLI는 URL에 사용자 이름을 요구하며, 그 값은 `aws`여야 합니다.

```bash
# Pre-install keyring and AWS CodeArtifact plugin from the public PyPI
uv tool install keyring --with keyrings.codeartifact

# Enable keyring authentication
export UV_KEYRING_PROVIDER=subprocess

# Set the username for the index
export UV_INDEX_PRIVATE_REGISTRY_USERNAME=aws
```

!!! note

    [`tool.uv.keyring-provider`](https://docs.astral.sh/uv/reference/settings/#keyring-provider) 설정을 사용하여 `uv.toml`이나
    `pyproject.toml`에서 keyring을 활성화할 수 있습니다.

    마찬가지로 인덱스의 사용자 이름을 인덱스 URL에 직접 추가할 수 있습니다.

## 패키지 게시하기

직접 만든 패키지를 AWS CodeArtifact에 게시하려면 [빌드 및 게시 가이드](../package.md)에서 설명한 대로
`uv publish`를 사용할 수 있습니다.

먼저 패키지를 게시할 인덱스에 `publish-url`을 추가하세요. 예:

```toml title="pyproject.toml" hl_lines="4"
[[tool.uv.index]]
name = "private-registry"
url = "https://<DOMAIN>-<ACCOUNT_ID>.d.codeartifact.<REGION>.amazonaws.com/pypi/<REPOSITORY>/simple/"
publish-url = "https://<DOMAIN>-<ACCOUNT_ID>.d.codeartifact.<REGION>.amazonaws.com/pypi/<REPOSITORY>/"
```

그런 다음 (keyring을 사용하지 않는다면) 자격 증명을 구성하세요:

```console
$ export UV_PUBLISH_USERNAME=aws
$ export UV_PUBLISH_PASSWORD="$AWS_CODEARTIFACT_TOKEN"
```

그리고 패키지를 게시하세요:

```console
$ uv publish --index private-registry
```

프로젝트에 `publish-url`을 추가하지 않고 `uv publish`를 사용하려면 `UV_PUBLISH_URL`을 설정할 수 있습니다:

```console
$ export UV_PUBLISH_URL=https://<DOMAIN>-<ACCOUNT_ID>.d.codeartifact.<REGION>.amazonaws.com/pypi/<REPOSITORY>/
$ uv publish
```

이 방법에서는 uv가 아티팩트를 업로드하기 전에 패키지가 이미 게시되었는지 확인할 수 없으므로 권장하지 않습니다.
