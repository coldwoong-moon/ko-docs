<!-- 원문: https://docs.astral.sh/uv/guides/integration/azure/ | uv 0.14.0 | 라이선스: MIT 또는 Apache-2.0 | 번역 상태: 완료 -->


# Azure Artifacts

uv는
[개인용 액세스 토큰](https://learn.microsoft.com/en-us/azure/devops/organizations/accounts/use-personal-access-tokens-to-authenticate?view=azure-devops&tabs=Windows)(PAT)이나
[`keyring`](https://github.com/jaraco/keyring) 패키지를 사용하여
[Azure Artifacts](https://learn.microsoft.com/en-us/azure/devops/artifacts/start-using-azure-artifacts?view=azure-devops&tabs=nuget%2Cnugetserver)에서
패키지를 설치할 수 있습니다.

Azure Artifacts를 사용하려면 프로젝트에 인덱스를 추가하세요:

```toml title="pyproject.toml"
[[tool.uv.index]]
name = "private-registry"
url = "https://pkgs.dev.azure.com/<ORGANIZATION>/<PROJECT>/_packaging/<FEED>/pypi/simple/"
```

## Azure 액세스 토큰으로 인증하기

사용할 수 있는 개인용 액세스 토큰(PAT)이 있다면(예:
[Azure 파이프라인의 `$(System.AccessToken)`](https://learn.microsoft.com/en-us/azure/devops/pipelines/build/variables?view=azure-devops&tabs=yaml#systemaccesstoken)),
"Basic" HTTP 인증 방식으로 자격 증명을 제공할 수 있습니다. URL의 비밀번호 필드에 PAT를 포함하세요. 사용자 이름도
포함해야 하지만 어떤 문자열이든 상관없습니다.

예를 들어 토큰이 `$AZURE_ARTIFACTS_TOKEN` 환경 변수에 저장되어 있다면 다음과 같이 인덱스의 자격 증명을 설정하세요:

```bash
export UV_INDEX_PRIVATE_REGISTRY_USERNAME=dummy
export UV_INDEX_PRIVATE_REGISTRY_PASSWORD="$AZURE_ARTIFACTS_TOKEN"
```

!!! note

    `PRIVATE_REGISTRY`는 `pyproject.toml`에 정의된 인덱스의 이름과 일치해야 합니다.

## `keyring`과 `artifacts-keyring`으로 인증하기

[`artifacts-keyring` 플러그인](https://github.com/Microsoft/artifacts-keyring)과 함께
[`keyring`](https://github.com/jaraco/keyring) 패키지를 사용하여 Artifacts에 인증할 수도 있습니다. 이 두 패키지는
Azure Artifacts에 인증하는 데 필요하므로, Artifacts가 아닌 다른 소스에서 미리 설치해야 합니다.

`artifacts-keyring` 플러그인은
[Azure Artifacts Credential Provider 도구](https://github.com/microsoft/artifacts-credprovider)를 감쌉니다. 이
자격 증명 제공자는 대화형 로그인을 포함한 몇 가지 인증 모드를 지원합니다. 구성 방법은
[도구의 문서](https://github.com/microsoft/artifacts-credprovider)를 참조하세요.

uv는 [subprocess 모드](https://docs.astral.sh/uv/reference/settings/#keyring-provider)에서만 `keyring` 패키지 사용을 지원합니다.
`keyring` 실행 파일은 `PATH`에 있어야 합니다. 즉, 전역으로 설치되었거나 활성 환경에 설치되어 있어야 합니다.
`keyring` CLI는 URL에 사용자 이름을 요구하며, 그 값은 `VssSessionToken`이어야 합니다.

```bash
# Pre-install keyring and the Artifacts plugin from the public PyPI
uv tool install keyring --with artifacts-keyring

# Enable keyring authentication
export UV_KEYRING_PROVIDER=subprocess

# Set the username for the index
export UV_INDEX_PRIVATE_REGISTRY_USERNAME=VssSessionToken
```

!!! note

    [`tool.uv.keyring-provider`](https://docs.astral.sh/uv/reference/settings/#keyring-provider) 설정을 사용하여 `uv.toml`이나
    `pyproject.toml`에서 keyring을 활성화할 수 있습니다.

    마찬가지로 인덱스의 사용자 이름을 인덱스 URL에 직접 추가할 수 있습니다.

## 패키지 게시하기

직접 만든 패키지를 Azure Artifacts에 게시하려면 [빌드 및 게시 가이드](../package.md)에서 설명한 대로 `uv publish`를
사용할 수 있습니다.

먼저 패키지를 게시할 인덱스에 `publish-url`을 추가하세요. 예:

```toml title="pyproject.toml" hl_lines="4"
[[tool.uv.index]]
name = "private-registry"
url = "https://pkgs.dev.azure.com/<ORGANIZATION>/<PROJECT>/_packaging/<FEED>/pypi/simple/"
publish-url = "https://pkgs.dev.azure.com/<ORGANIZATION>/<PROJECT>/_packaging/<FEED>/pypi/upload/"
```

그런 다음 (keyring을 사용하지 않는다면) 자격 증명을 구성하세요:

```console
$ export UV_PUBLISH_USERNAME=dummy
$ export UV_PUBLISH_PASSWORD="$AZURE_ARTIFACTS_TOKEN"
```

그리고 패키지를 게시하세요:

```console
$ uv publish --index private-registry
```

프로젝트에 `publish-url`을 추가하지 않고 `uv publish`를 사용하려면 `UV_PUBLISH_URL`을 설정할 수 있습니다:

```console
$ export UV_PUBLISH_URL=https://pkgs.dev.azure.com/<ORGANIZATION>/<PROJECT>/_packaging/<FEED>/pypi/upload/
$ uv publish
```

이 방법에서는 uv가 아티팩트를 업로드하기 전에 패키지가 이미 게시되었는지 확인할 수 없으므로 권장하지 않습니다.
